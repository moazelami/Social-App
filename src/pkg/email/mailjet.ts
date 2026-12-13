import Mailjet from 'node-mailjet';
import type { Client } from 'node-mailjet';
import type {INotificatoinProvider} from "./notification.interface.js";
import { env } from '../../lib/config/env.js';

interface IMailjetConfig {
    apiKey: string;
    apiSecret: string;
    fromEmail: string;
    fromName: string;
}

export class MailjetProvider implements INotificatoinProvider {
    private client: Client;

    private readonly fromEmail: string;
    private readonly fromName: string;

    constructor(config: IMailjetConfig) {
        // @ts-expect-error node-mailjet v6 CommonJS/ESM typing mismatch
        this.client = new Mailjet({
            apiKey: config.apiKey,
            apiSecret: config.apiSecret,
        }) as Client;

        this.fromName = config.fromName;
        this.fromEmail = config.fromEmail;
    }

    async sendEmail(to: string, title: string, body: string): Promise<void> {
        await this.client.post('send', { version: 'v3.1' }).request({
            Messages: [{
                From: {
                    Email: this.fromEmail,
                    Name: this.fromName,
                },
                To: [{ Email: to }],
                Subject: title,
                HTMLPart: body,
            }],
        });
    }
}

export default new MailjetProvider(env.mailjet);