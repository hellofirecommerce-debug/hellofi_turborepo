import prisma from "@repo/db";
import { hasPermission } from "@repo/validations";
import {
  EDIT_RULES,
  ENTITY_MODULE,
  type Entity,
} from "../../graphql/admin/lastEdit/lastEdit.entities";
import { throwForbiddenError, throwInputError } from "../../lib/utils/error";

type Admin = { userId: string; userType: string; permissions: string[] };

const MAX_IDS = 500;

class AdminLastEditService {
  /**
   * Runs an admin mutation and then saves who made the change.
   * Nothing is saved when the mutation fails, and a problem while saving
   * "who" never breaks the change itself.
   */
  async track<T>(
    mutation: string,
    args: any,
    admin: Admin,
    run: () => Promise<T> | T,
  ): Promise<T> {
    const rules = EDIT_RULES[mutation];
    if (!rules) return run();

    const quiet = async (get: () => any): Promise<string[]> => {
      try {
        const ids = (await get()) ?? [];
        return [...new Set<string>(ids.filter(Boolean))];
      } catch (error) {
        console.error(`❌ [last edit] ${mutation}`, error);
        return [];
      }
    };

    const before = await Promise.all(
      rules.map((r) => (r.before ? quiet(() => r.before!(args)) : [])),
    );
    const result = await run();

    await Promise.all(
      rules.map(async (rule, i) => {
        const ids = rule.ids
          ? await quiet(() => rule.ids!(args, result))
          : before[i]!;
        await quiet(() =>
          rule.removes
            ? this.remove(rule.entity, ids)
            : this.save(rule.entity, ids, admin.userId),
        );
      }),
    );
    return result;
  }

  private async save(entity: Entity, ids: string[], userId: string) {
    if (ids.length === 0) return;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fName: true, lName: true, username: true, email: true },
    });
    const data = {
      editedById: userId,
      editedByName:
        [user?.fName, user?.lName].filter(Boolean).join(" ").trim() ||
        "Unknown",
      editedByUser: user?.username ?? user?.email ?? null,
      editedAt: new Date(),
    };
    await prisma.$transaction(
      ids.map((entityId) =>
        prisma.lastEdit.upsert({
          where: { entity_entityId: { entity, entityId } },
          create: { entity, entityId, ...data },
          update: data,
        }),
      ),
    );
  }

  private async remove(entity: Entity, ids: string[]) {
    await prisma.lastEdit.deleteMany({
      where: { entity, entityId: { in: ids } },
    });
  }

  /** last edits of the given records; the viewer needs access to the section */
  async find(entity: string, ids: string[], admin: Admin) {
    if (!Object.hasOwn(ENTITY_MODULE, entity))
      return throwInputError("Unknown record type");
    if (ids.length > MAX_IDS) return throwInputError("Too many records");

    const section = ENTITY_MODULE[entity as Entity];
    const allowed =
      section === "SUPERADMIN_ONLY"
        ? admin.userType === "SUPERADMIN"
        : hasPermission(admin, section, "VIEW");
    if (!allowed) return throwForbiddenError();

    return prisma.lastEdit.findMany({
      where: { entity, entityId: { in: ids } },
    });
  }
}

export default new AdminLastEditService();
