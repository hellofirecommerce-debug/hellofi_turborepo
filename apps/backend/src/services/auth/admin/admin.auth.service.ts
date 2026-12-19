import prisma from "@repo/db";
import { Response, Request } from "express";
import { validateOrThrow } from "../../../lib/utils/validateOrThrow";
import { AdminLoginInput, adminLoginSchema } from "@repo/validations";
import bcrypt from "bcrypt";
import { UserType } from "../../../types";
import {
  handleServiceError,
  throwAuthError,
  throwNotFoundError,
} from "../../../lib/utils/error";
import { GraphQLError } from "graphql/error";
import TokenService from "../common/token.service";
import CookieService from "../common/cookie.service";
import commonAuthService from "../common/common.auth.service";

class AdminAuthService {
  async adminLogin(payload: AdminLoginInput, res: Response) {
    // console.log("This is the pyaload", payload);
    const { email, password } = validateOrThrow<AdminLoginInput>(
      adminLoginSchema,
      payload,
    );

    try {
      // "email" holds the email or the username
      const admin = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username: email }],
          userType: { in: ["ADMIN", "SUPERADMIN"] },
          status: "ACTIVE",
        },
      });
      // same message for both cases → doesn't reveal which usernames exist
      if (!admin?.password) return throwAuthError("Invalid login details");

      const isValidPassword = await bcrypt.compare(
        password,
        admin.password as string,
      );
      if (!isValidPassword) return throwAuthError("Invalid login details");

      const { accessToken, refreshToken } = TokenService.generateTokens(
        admin.id,
        admin.userType as UserType,
      );

      const session = await prisma.session.create({
        data: {
          userId: admin.id,
          sessionToken: accessToken,
          refreshToken: refreshToken,
          expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          sessionTokenExpires: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      CookieService.setAccessTokenCookie(
        res,
        accessToken,
        admin.userType as UserType,
      );

      CookieService.setRefreshTokenCookie(
        res,
        refreshToken,
        admin.userType as UserType,
      );

      return {
        success: true,
        message: "Login successful",
        sessionId: session.id,
        user: {
          id: admin.id,
          fName: admin.fName,
          lName: admin.lName,
          email: admin.email,
          userType: admin.userType,
          status: admin.status,
        },
      };
    } catch (error) {
      handleServiceError(error);
    }
  }
  requireAdmin(req: Request) {
    // console.log("this is req:", req);
    if (!req.admin) return throwAuthError("Unauthorized. Admins only.");
    return req.admin;
  }

  async getAdminMe(req: Request) {
    try {
      const adminId = req?.admin?.userId;
      if (!adminId) return throwAuthError("Unauthorized");

      const admin = await prisma.user.findFirst({
        where: {
          id: adminId,
          userType: { in: ["ADMIN", "SUPERADMIN"] },
          status: "ACTIVE",
        },
        select: {
          id: true,
          fName: true,
          lName: true,
          email: true,
          userType: true,
          status: true,
          username: true,
          designation: true,
          bio: true,
          permissions: true,
        },
      });

      if (!admin) return throwNotFoundError("Admin not found");

      // ← exact token from cookie → find that exact session
      const accessToken = CookieService.getAccessToken(
        req,
        UserType.SUPERADMIN,
      );
      const session = await prisma.session.findFirst({
        where: {
          sessionToken: accessToken, // ← exact match, no wrong session
          userId: adminId,
          expires: { gt: new Date() },
        },
        select: { expires: true },
      });

      return {
        ...admin,
        sessionExpires: session?.expires ?? null,
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  async logout(req: Request, res: Response) {
    return commonAuthService.logout(req, res, UserType.SUPERADMIN);
  }

  async getAndVerifyAdminAccessToken(req: Request) {
    return commonAuthService.getAndVerifyAccessToken(req, UserType.SUPERADMIN);
  }

  async refreshAdminAccessToken(req: Request, res: Response) {
    return commonAuthService.refreshAccessToken(req, res, UserType.SUPERADMIN);
  }
  async createAdmin(payload: {
    fName: string;
    lName: string;
    email: string;
    password: string;
    contact: string;
    pincode: string;
    userType: "ADMIN" | "SUPERADMIN";
  }) {
    try {
      const existing = await prisma.user.findFirst({
        where: { email: payload.email, userType: "SUPERADMIN" },
      });
      if (existing)
        return throwAuthError("Admin already exists with this email");

      const hashedPassword = await bcrypt.hash(payload.password, 10);

      const admin = await prisma.user.create({
        data: {
          fName: payload.fName,
          lName: payload.lName,
          email: payload.email,
          password: hashedPassword,
          contact: payload.contact,
          pincode: payload.pincode,
          userType: payload.userType,
          status: "ACTIVE",
          emailVerified: true,
        },
      });

      return {
        success: true,
        message: "Admin created successfully",
        user: {
          id: admin.id,
          fName: admin.fName,
          lName: admin.lName,
          email: admin.email,
          userType: admin.userType,
          status: admin.status,
        },
      };
    } catch (error) {
      handleServiceError(error);
    }
  }
}

export default new AdminAuthService();
