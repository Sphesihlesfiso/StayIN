import { configDotenv } from "dotenv";
import { MailtrapClient } from "mailtrap";

configDotenv();

const TOKEN = process.env.MAIL_TRAP_TOKEN;

if (!TOKEN) {
  throw new Error("MAIL_TRAP_TOKEN is missing.");
}

export const mailTrapClient = new MailtrapClient({
  token: TOKEN,
});

export const sender = {
  email: process.env.MAIL_TRAP_FROM_EMAIL!,
  name: "StayIn",
};