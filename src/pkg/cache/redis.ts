import Redis from "ioredis";
import type {ICacheProvider} from "./cache.interface.js";

interface IRedisConfig {
    host: string;
    port: number;
    password: string;
}

export class RedisCacheProvider implements ICacheProvider {
    // @ts-ignore
    private  client: Redis;

    
    constructor(config:IRedisConfig) {
        // @ts-ignore
        this.client = new Redis({
            host: config.host,
            port: config.port,
            password: config.password,
            lazyConnect: true,
            maxLoadingRetryTime: 3
        });
        this.client.on('error',(err:Error)=>console.log('Redis error',  err.message));
        this.client.connect()
            .catch((err:Error) => console.log('fail to connect redis', err.message));
    }

    // async ensureConnected() {
    //     if (this.client.status === 'ready') return;
    //
    //     if (!this.connecting) {
    //         this.connecting = this.client.connect().finally(() => {
    //             this.connecting = null;
    //         });
    //     }
    //
    //     await this.connecting;
    // }
    
    async set(key:string , value:string ,ttl:number) {
        // await this.ensureConnected();
        return this.client.set(key, value, 'EX', ttl);
    }

    async get(key:string) {
        //await this.ensureConnected();
        return this.client.get(key);
    }

    async del(key:string) {
        //await this.ensureConnected();
        return this.client.del(key);
    }

    async ttl(key:string){
        return this.client.ttl(key);
    }

    // async disconnect() {
    //     if (this.client.status === 'ready') {
    //         await this.client.quit();
    //         return;
    //     }
    //
    //     this.client.disconnect();
    // }
}
