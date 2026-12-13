export interface INotificatoinProvider{
    sendEmail(to:string , title:string,body:string):Promise<void>;

}