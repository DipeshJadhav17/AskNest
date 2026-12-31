import nodemailer from "nodemailer";
import "dotenv/config";

export default async function sendEmail(to, subject, text) {
  if (!process.env.SMTP_USER) return console.log(`[dev email] ${to}\n${text}`);
  const mail = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await mail.sendMail({ from: process.env.SMTP_USER, to, subject, text });
}
