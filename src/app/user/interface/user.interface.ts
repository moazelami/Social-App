import {Gender, Provider, Role} from "../../../lib/enum/enum.js";
import {Types} from "mongoose";


export interface IUser{
    userName: string;
    email: string;
    password: string;
    gender: Gender;
    provider: Provider;
    isVerified: boolean;
    isDeleted: boolean;
    failedAttempts: number;
    bannedUntil:Date | null;
    isTwoFactorEnabled:boolean;
    role: Role;

    // Profile
    bio?: string;
    profilePicture?: string;

    // Privacy
    isPrivate?: boolean;

    followers: Types.ObjectId[];
    following: Types.ObjectId[];
}