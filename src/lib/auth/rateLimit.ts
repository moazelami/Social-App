
import type { Request, Response, NextFunction } from "express";

interface RateLimitBucket {
    count: number;
    resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

export const rateLimit = (
    max = 10,
    windowMs = 15 * 60 * 1000
) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const now = Date.now();
        const key = `${req.ip}:${req.method}:${req.baseUrl}${req.path}`;

        if (buckets.size > 5000) {
            for (const [bucketKey, bucket] of buckets) {
                if (bucket.resetAt <= now) {
                    buckets.delete(bucketKey);
                }
            }
        }

        const bucket = buckets.get(key);

        if (!bucket || bucket.resetAt <= now) {
            buckets.set(key, {
                count: 1,
                resetAt: now + windowMs,
            });
            return next();
        }

        if (bucket.count >= max) {
            res.setHeader(
                "Retry-After",
                Math.ceil((bucket.resetAt - now) / 1000)
            );

            res.status(429).json({
                message: "Too many requests, please try again later.",
                success: false,
            });
            return;
        }

        bucket.count += 1;
        next();
    };
};
