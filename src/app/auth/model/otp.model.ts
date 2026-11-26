import {model, Schema} from "mongoose";
import {Purpose} from "../enum/enum.js";

const schema = new Schema({
    code:{
        type: String,
        required: true,
        match: /^\d{6}$/,
    },
    email:{
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    purpose:{
        type: Number,
        enum: Purpose,
        default: Purpose.VERIFY,
    },
    expireAt:{
        type: Date,
        required: true,
        index:{expires: 0}
    }
},
    {
        timestamps: {
            createdAt: true,
            updatedAt: true,
        }
    });

export const OTP = model("OTP", schema);