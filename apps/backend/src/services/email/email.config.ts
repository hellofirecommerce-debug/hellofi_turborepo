/**
 * Real mails go out only from the live server: NODE_ENV=production AND
 * EMAIL_ENABLED=true. Staging and development only write a line in the log.
 */
export const canSendEmail = () =>
  process.env.NODE_ENV === "production" && process.env.EMAIL_ENABLED === "true";
