import { code, layout, paragraph } from "../layout";

export interface OtpMail {
  name: string;
  otp: string;
  purpose: "login" | "registration" | "password_reset";
  expiryMinutes: number;
}

const SUBJECT = {
  login: "Your HelloFi account verification code",
  registration: "Complete your HelloFi account registration",
  password_reset: "Reset your HelloFi account password",
};

// the code is not in the subject or preview: those show on a locked phone
export const otpCode = (o: OtpMail) =>
  layout({
    subject: SUBJECT[o.purpose],
    title: "Your verification code",
    preview: `Valid for ${o.expiryMinutes} minutes.`,
    body: [
      paragraph(`Hi ${o.name},`),
      paragraph("Use this code to verify your HelloFi account:"),
      code(o.otp),
      paragraph(
        `The code is valid for ${o.expiryMinutes} minutes. Never share it with anyone, HelloFi will never ask for it.`,
      ),
      paragraph(
        "If you did not ask for this code, please ignore this mail. Your account is safe.",
      ),
    ],
  });
