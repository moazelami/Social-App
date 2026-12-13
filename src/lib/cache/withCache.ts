
import type {Request,Response,NextFunction} from "express";
import {container} from "tsyringe";
import {TOKENS} from "../DI/tokens.js";
import type {ICacheProvider} from "../../pkg/cache/cache.interface.js";

const cacheProvider = container.resolve<ICacheProvider>(TOKENS.CacheProvider);
export const withCache =  (ttl = 3600) => {
    return async (req:Request, res:Response, next:NextFunction) => {
        //const key = `cache:v2:${req.method}:${req.originalUrl}`;
        let key = `${req.method}:${req.originalUrl}`;

        const cached = await cacheProvider.get(key);
        if(cached){
            res.setHeader('X-Cache',"HIT");
            return res.json(JSON.parse(cached));
        }
        // try {
        //     const cached = await cacheProvider.get(key);
        //     if (cached) {
        //         try {
        //             return res.json(JSON.parse(cached));
        //         } catch (err) {
        //             logger.error('Cache parse failed', { key, error: err.message });
        //         }
        //     }
        // } catch (err) {
        //     logger.error('Cache read failed', { key, error: err.message });
        // }

        //interceptor
        //res.json(); >> send client response
        //res.json(); >> cache + send client response
        //get deep copy from implementation res.json before modify
        const originalJson = res.json.bind(res);

        res.json =  (body) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                     cacheProvider.set(key, JSON.stringify(body), ttl);
                    res.setHeader('X-Cache',"MISS");
            }
            return originalJson(body);
        };
        next();
    }
}
