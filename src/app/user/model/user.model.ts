import { model , Schema } from "mongoose";
import {Gender, Provider, Role} from "../../../lib/enum/enum.js";
import type {IUser} from "../interface/user.interface.js";


const schema = new Schema<IUser>({
    userName: {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 20
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: function (this): boolean {
            return this.provider === Provider.Local;
        },
        minLength: 8,
    },
    gender: {
        type: Number,
        enum: Gender,
        default: Gender.MALE,
    },
    provider: {
        type: Number,
        enum: Provider,
        default: Provider.Local
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
        failedAttempts: {
            type: Number,
            default: 0,
        },
        bannedUntil: {
            type: Date,
            default: null,
        },
        isTwoFactorEnabled: {
            type: Boolean,
            default: false,
        },
        role: {
            type: Number,
            enum: Role,
            default: Role.USER,
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 160,
        },
        profilePicture: {
            type: String,
            trim: true,
        },
        isPrivate: {
            type: Boolean,
            default: false,
        },
        followers: [{
            type: Schema.Types.ObjectId,
            ref: "User",
            default: [],
        }],
        following: [{
            type: Schema.Types.ObjectId,
            ref: "User",
            default: [],
        }],

},
    // {
    //     timestamps:{
    //         createdAt: true,
    //         updatedAt: true,
    //     }
    // }
    );

export const User = model ('User', schema);