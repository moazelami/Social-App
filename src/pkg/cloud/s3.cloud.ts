import type {ICloudProvider} from "./cloud.interface.js";
import {DeleteObjectCommand, GetObjectAclCommand, PutObjectCommand, S3Client} from "@aws-sdk/client-s3";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {toSeconds} from "../util/time.js";

interface S3Config {
    region: string;
    accessKey: string;
    secretAccessKey: string;
    bucketName: string;
    endpoint: string;
}

export class S3CloudProvider implements ICloudProvider {

    private readonly client:S3Client;
    private  readonly bucketName: string;

    constructor(config:S3Config) {
        this.client = new S3Client({
            region:config.region,
            endpoint:config.endpoint,
            forcePathStyle: true,
            credentials:{
                accessKeyId:config.accessKey,
                secretAccessKey:config.secretAccessKey,
            }
        });
        this.bucketName = config.bucketName;
    }

    public async deleteFile(key: string): Promise<void> {
        const command = new DeleteObjectCommand({
            Bucket:this.bucketName,
            Key: key,
        });
        await this.client.send(command);
    }

    public async getFile(key: string): Promise<Buffer> {
        const command = new GetObjectAclCommand({
            Bucket:this.bucketName,
            Key: key,
        });
        await this.client.send(command);
        return Promise.resolve(new Buffer("88"));
    }

    public async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Body:file.buffer,
            ContentType:file.mimetype,
            Key: `${path}/${new Date().toISOString()}-${file.originalname}`
        });
        await this.client.send(command);
        return command.input.Key as string;
    }

    public async generatePresigneUrl(file:Partial<Express.Multer.File> , path:string){
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: `${path}/${file.originalname}`,
            ContentType: file.mimetype
        });
       return await getSignedUrl(this.client, command, {expiresIn: toSeconds(1, 'minutes')});
    }
}