import type {Purpose} from "../enum/enum.js";

export interface IOtp{
    code: string;
    email:string;
    purpose:Purpose;
    expireAt: Date;
}