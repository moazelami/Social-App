import nodemailer from "nodemailer";
import {env} from "../config/env.js";

if (!env.nodemailer.user || !env.nodemailer.pass) {
    throw new Error("Email credentials (MAIL_U/MAIL_PASS) are not configured.");
}

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: env.nodemailer.user, pass: env.nodemailer.pass },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
    await transporter.sendMail({
        from: `"Social_App"<${env.nodemailer.user}>`,
        to,
        subject,
        html,
    });
};
