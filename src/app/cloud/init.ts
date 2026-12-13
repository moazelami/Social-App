import {S3CloudProvider} from "../../pkg/cloud/s3.cloud.js";
import {env} from "../../lib/config/env.js";

//singleton pattern
export const s3CloudProvider = new S3CloudProvider({
    region:env.aws.region,
    secretAccessKey:env.aws.secretKey,
    accessKey:env.aws.accessKey,
    bucketName:env.aws.bucketName,
    endpoint: env.aws.endpoint,
});