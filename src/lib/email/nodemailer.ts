import nodemailer from "nodemailer";
import {env} from "../config/env.js";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: env.nodemailer.user,
        pass: env.nodemailer.pass,
    },
});

export const sendEmail = async (to:string ,subject:string ,html:string) => {
    await transporter.sendMail({
        from: `"Social_App"<${env.nodemailer.user}>`,
        to,
        subject,
        html,
    });
};

//console.log(await transporter.verify());