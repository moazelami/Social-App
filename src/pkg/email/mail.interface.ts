export interface IMailProvider{
    sendEmail(email:string , subject:string,html:string):Promise<void>;

}