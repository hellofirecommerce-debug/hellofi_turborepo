// Sends one mail with Amazon SES.
import { SendEmailCommand, SESClient } from "@aws-sdk/client-ses";
import { canSendEmail } from "./email.config";
import { toText } from "./html";
import type { Mail } from "./layout";

const FROM = "HelloFi Recommerce <contact@hellofi.in>";
const FROM_OTP = "HelloFi Recommerce <noreply@hellofi.in>";
const REPLY_TO = "contact@hellofi.in";

/** the HelloFi team gets the "new order" mails here */
export const ADMIN_EMAIL = process.env.EMAIL_ADMIN || "contact@hellofi.in";

let client: SESClient | null = null;
const ses = () =>
  (client ??= new SESClient({
    region: process.env.AWS_SES_REGION || "ap-south-1",
    credentials: {
      accessKeyId: process.env.AWS_SES_KEY_ID ?? "",
      secretAccessKey: process.env.AWS_SES_SECRET_KEY ?? "",
    },
  }));

const hide = (email: string) => email.replace(/^(.).*(?=@)/, "$1***");

/** false = emails are off on this server */
export async function sendMail(to: string, mail: Mail, isOtp = false) {
  if (!canSendEmail()) {
    console.log(`📧 [email off] "${mail.subject}" → ${hide(to)}`);
    return false;
  }
  const text = (Data: string) => ({ Data, Charset: "UTF-8" });
  await ses().send(
    new SendEmailCommand({
      Source: isOtp ? FROM_OTP : FROM,
      Destination: { ToAddresses: [to] },
      ReplyToAddresses: [REPLY_TO],
      Message: {
        Subject: text(mail.subject),
        Body: { Html: text(mail.html), Text: text(toText(mail.html)) },
      },
    }),
  );
  console.log(`✅ [email] "${mail.subject}" → ${hide(to)}`);
  return true;
}
