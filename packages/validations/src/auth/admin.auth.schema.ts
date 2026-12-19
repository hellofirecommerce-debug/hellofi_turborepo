import * as z from "zod";

const deviceInfoSchema = z
  .object({
    deviceId: z.string().optional(),
    deviceInfo: z.string().optional(),
    ipAddress: z.string().optional(),
  })
  .optional();

export const adminLoginSchema = z.object({
  // email or username
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email or username is required")
    .max(120),
  password: z
    .string()
    .min(1, "Password is required")
    .max(64, "Password is too long"),
  deviceInfo: deviceInfoSchema,
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
