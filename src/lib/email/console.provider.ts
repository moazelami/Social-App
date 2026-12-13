import type {IMailProvider} from "../../pkg/email/notification.interface.js";

export class ConsoleMailProvider implements IMailProvider {
    async sendEmail(email: string, subject: string, html: string): Promise<void> {
        console.log("\n========== DEV EMAIL ==========");
        console.log("To:", email);
        console.log("Subject:", subject);
        console.log("Content:", html);
        console.log("===============================\n");
    }
}