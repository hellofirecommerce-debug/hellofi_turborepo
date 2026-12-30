import { AdminModule, hasPermission } from "@repo/validations";
import { GraphQLContext } from "../../types";
import { throwAuthError, throwForbiddenError } from "../../lib/utils/error";
import AdminLastEditService from "../../services/admin/admin.lastEdit.service";
import { EDIT_RULES, UNTRACKED } from "./lastEdit/lastEdit.entities";

type Resolver = (
  parent: any,
  args: any,
  context: GraphQLContext,
  info: any,
) => any;
type ResolverMap = Record<string, Resolver>;
type ModuleResolvers = { Query?: ResolverMap; Mutation?: ResolverMap };

interface Options {
  /** other sections whose VIEW access may also read these queries */
  readAlso?: AdminModule[];
  /** queries any logged-in staff user may read (dropdown data like brands) */
  openReads?: boolean;
  /** fields used by the customer website → left public, not checked */
  publicFields?: string[];
  /** extra rule on top of the access level: return a message to refuse */
  refuse?: (admin: ReturnType<typeof requireStaff>) => string | null;
}

const requireStaff = (context: GraphQLContext) => {
  const admin = context.req?.admin;
  if (!admin) return throwAuthError("Unauthorized. Admins only.");
  return admin;
};

const wrapAll = (
  map: ResolverMap | undefined,
  publicFields: string[],
  check: (context: GraphQLContext) => void,
): ResolverMap => {
  const out: ResolverMap = {};
  for (const [name, resolve] of Object.entries(map ?? {})) {
    out[name] = publicFields.includes(name)
      ? resolve
      : (parent, args, context, info) => {
          check(context);
          return resolve(parent, args, context, info);
        };
  }
  return out;
};

/** checks access like wrapAll and also saves which account made the change */
const wrapMutations = (
  map: ResolverMap | undefined,
  publicFields: string[],
  check: (context: GraphQLContext) => void,
): ResolverMap => {
  const tracked: ResolverMap = {};
  for (const [name, resolve] of Object.entries(map ?? {})) {
    if (publicFields.includes(name)) {
      tracked[name] = resolve;
      continue;
    }
    if (!EDIT_RULES[name] && !UNTRACKED.has(name)) {
      console.warn(
        `⚠️ [last edit] "${name}" is missing in lastEdit.entities.ts`,
      );
    }
    tracked[name] = (parent, args, context, info) =>
      AdminLastEditService.track(name, args, context.req.admin!, () =>
        resolve(parent, args, context, info),
      );
  }
  return wrapAll(tracked, publicFields, check);
};

/**
 * Locks every query and mutation of an admin section:
 *  - queries   → VIEW access to the section
 *  - mutations → MANAGE access to the section
 * SUPERADMIN passes everything.
 */
export const protect = (
  resolvers: ModuleResolvers,
  module: AdminModule,
  options: Options = {},
) => {
  const { readAlso = [], openReads = false, publicFields = [], refuse } = options;
  const checkExtra = (admin: ReturnType<typeof requireStaff>) => {
    const message = refuse?.(admin);
    if (message) throwForbiddenError(message);
  };

  return {
    Query: wrapAll(resolvers.Query, publicFields, (context) => {
      const admin = requireStaff(context);
      if (openReads) return;
      const allowed = [module, ...readAlso].some((m) =>
        hasPermission(admin, m, "VIEW"),
      );
      if (!allowed) throwForbiddenError();
      checkExtra(admin);
    }),
    Mutation: wrapMutations(resolvers.Mutation, publicFields, (context) => {
      const admin = requireStaff(context);
      if (!hasPermission(admin, module, "MANAGE")) {
        throwForbiddenError("You have view-only access to this section");
      }
      checkExtra(admin);
    }),
  };
};

/** only SUPERADMIN */
export const superAdminOnly = (resolvers: ModuleResolvers) => {
  const check = (context: GraphQLContext) => {
    const admin = requireStaff(context);
    if (admin.userType !== "SUPERADMIN") {
      throwForbiddenError("Only a super admin can manage users");
    }
  };
  return {
    Query: wrapAll(resolvers.Query, [], check),
    Mutation: wrapMutations(resolvers.Mutation, [], check),
  };
};
