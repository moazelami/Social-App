import {injectable} from "tsyringe";

type Level = 'info' | 'error' | 'debug';
type LogMetaData = Record<string , unknown>;

export interface LogEntry{
    level: Level;
    message: string;
    timestamp: string;
}

@injectable()
export class Logger {
    constructor() {
    }

    log(level: Level ,message:string , metaData:LogMetaData={}):void{
        const messageObj: LogEntry & LogMetaData = {
            ...metaData,
            level: level,
            message: message,
            timestamp: new Date().toISOString(),
        }
        console.log(JSON.stringify(messageObj));
    }
    info(message:string , metaData:LogMetaData={}):void{
        this.log('info', message, metaData);
    }
    debug(message:string , metaData:LogMetaData={}):void{
        this.log('debug', message, metaData);
    }
    error(message:string , metaData:LogMetaData={}):void{
        this.log('error', message, metaData);
    }
}

export default new Logger();