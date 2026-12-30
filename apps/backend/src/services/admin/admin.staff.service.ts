import prisma from "@repo/db";
import bcrypt from "bcrypt";
import {
  CreateStaffInput,
  UpdateStaffInput,
  createStaffSchema,
  updateStaffSchema,
  isPriceFlag,
} from "@repo/validations";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";

const STAFF_TYPES = ["ADMIN", "SUPERADMIN"] as const;

const staffSelect = {
  id: true,
  fName: true,
  lName: true,
  username: true,
  email: true,
  userType: true,
  status: true,
  designation: true,
  bio: true,
  permissions: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { blogs: true } },
};

const uniqueErrorMessage = (error: unknown) => {
  const e = error as { code?: string; meta?: { target?: string[] | string } };
  if (e?.code !== "P2002") return null;
  const target = String(e.meta?.target ?? "");
  if (target.includes("email"))
    return "This email is already used by another account";
  if (target.includes("username")) return "This username is already taken";
  return "This user already exists";
};

// superadmins have everything → no need to store permissions for them
const cleanPermissions = (userType: string, permissions: string[]) => {
  if (userType === "SUPERADMIN") return [];
  // hidden prices only mean something together with inventory access
  const hasInventory = permissions.some(
    (p) => p === "INVENTORY:VIEW" || p === "INVENTORY:MANAGE",
  );
  return [...new Set(permissions)].filter(
    (p) => hasInventory || !isPriceFlag(p),
  );
};

class AdminStaffService {
  async list() {
    try {
      return await prisma.user.findMany({
        where: { userType: { in: [...STAFF_TYPES] } },
        select: staffSelect,
        orderBy: [{ userType: "desc" }, { createdAt: "asc" }],
      });
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async create(payload: CreateStaffInput) {
    try {
      const input = validateOrThrow(createStaffSchema, payload);
      return await prisma.user.create({
        data: {
          fName: input.fName,
          lName: input.lName ?? "",
          username: input.username,
          email: input.email || null,
          password: await bcrypt.hash(input.password, 10),
          userType: input.userType,
          status: "ACTIVE",
          designation: input.designation || null,
          bio: input.bio || null,
          permissions: cleanPermissions(input.userType, input.permissions),
          pincode: "",
          emailVerified: !!input.email,
        },
        select: staffSelect,
      });
    } catch (error) {
      const message = uniqueErrorMessage(error);
      if (message) return throwInputError(message);
      return handleServiceError(error);
    }
  }

  async update(id: string, payload: UpdateStaffInput, currentAdminId: string) {
    try {
      const input = validateOrThrow(updateStaffSchema, payload);
      const existing = await prisma.user.findFirst({
        where: { id, userType: { in: [...STAFF_TYPES] } },
      });
      if (!existing) return throwNotFoundError("User not found");

      const isSelf = id === currentAdminId;
      const status = input.status ?? existing.status;
      if (isSelf && (input.userType !== "SUPERADMIN" || status !== "ACTIVE")) {
        return throwInputError(
          "You can't remove your own super admin access or deactivate yourself",
        );
      }

      const passwordChanged = !!input.password;
      const updated = await prisma.user.update({
        where: { id },
        data: {
          fName: input.fName,
          lName: input.lName ?? "",
          username: input.username,
          email: input.email || null,
          userType: input.userType,
          status,
          designation: input.designation || null,
          bio: input.bio || null,
          permissions: cleanPermissions(input.userType, input.permissions),
          ...(passwordChanged
            ? { password: await bcrypt.hash(input.password as string, 10) }
            : {}),
        },
        select: staffSelect,
      });

      // new password or deactivated → log them out everywhere
      if (!isSelf && (passwordChanged || status !== "ACTIVE")) {
        await prisma.session.deleteMany({ where: { userId: id } });
      }
      return updated;
    } catch (error) {
      const message = uniqueErrorMessage(error);
      if (message) return throwInputError(message);
      return handleServiceError(error);
    }
  }

  async remove(id: string, currentAdminId: string) {
    try {
      if (id === currentAdminId) {
        return throwInputError("You can't delete your own account");
      }
      const existing = await prisma.user.findFirst({
        where: { id, userType: { in: [...STAFF_TYPES] } },
      });
      if (!existing) return throwNotFoundError("User not found");

      // blogs stay; their author becomes empty
      await prisma.$transaction([
        prisma.session.deleteMany({ where: { userId: id } }),
        prisma.user.delete({ where: { id } }),
      ]);
      return { id, message: "User deleted successfully" };
    } catch (error) {
      const e = error as { code?: string };
      if (e?.code === "P2003") {
        return throwInputError(
          "This user has records linked to it. Deactivate the user instead.",
        );
      }
      return handleServiceError(error);
    }
  }
}

export default new AdminStaffService();
