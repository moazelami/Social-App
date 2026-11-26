// @ts-ignore
import  {Mailjet} from 'node-mailjet';
import type {IMailProvider} from "./mail.interface.js";

interface IMailjetConfig {
    apiKey: string;
    apiSecret: string;
    fromEmail: string;
    fromName: string;
}

export class MailjetProvider implements IMailProvider{
    private client: Mailjet;
    private readonly fromEmail:string;
    private readonly fromName:string;

    constructor(config:IMailjetConfig) {
        this.client = new Mailjet({
            apiKey: config.apiKey,
            apiSecret: config.apiSecret,
        });
        this.fromName = config.fromName;
        this.fromEmail = config.fromEmail;
    }

    async sendEmail(email:string,subject:string , html:string){
        this.client.post('send',{version:'v3.1'}).request({
            Messages:[{
                From:{
                    Email: this.fromEmail, Name: this.fromName,
                }, To:[{
                    Email: email,
                },],Subject:subject,
                HTMLPart: html
            },],
        });
    }
}