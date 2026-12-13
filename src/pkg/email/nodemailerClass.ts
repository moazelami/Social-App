import {createTransport, type Transporter} from "nodemailer";
import type {INotificatoinProvider} from "./notification.interface.js";

interface INodemailerConfig {
    host: string;
    port: number;
    user: string;
    password: string;
    fromEmail: string;
}

export class NodemailerProvider implements INotificatoinProvider {
    private client:Transporter;
    private readonly fromEmail: string;

    constructor(config:INodemailerConfig) {
        this.client =createTransport({
            host: config.host,
            port: config.port,
            secure: false,
            auth: {
                user: config.user,
                pass: config.password,
            }
        });
        this.fromEmail = config.fromEmail;
    }
    async sendEmail(to:string , title:string, body:string) {
        await this.client.sendMail({
            from: this.fromEmail,
            to: to,
            subject: title,
            html: body,
        });
    }
}