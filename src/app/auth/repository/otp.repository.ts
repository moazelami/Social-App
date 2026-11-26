import {OTP} from "../model/otp.model.js";
import type {IOtp} from "../interface/otp.interface.js";
import type {Purpose} from "../enum/enum.js";

export class OtpRepository {
    constructor() {
    }

      createOTP = async (otpData:IOtp)=>{
        return await OTP.create(otpData);
    };

     getOtpByEmail = async (email:string, purpose:Purpose)=>{
         return await OTP.findOne({ email, purpose }).sort({createdAt:-1});
    };

    deleteOtp = async (email:string, purpose: Purpose)=>{
        return await OTP.deleteMany({email , purpose});
    };


     findOTP = async (email:string, code:string, purpose:Purpose) => {
        return await OTP.findOne({email , code , purpose}).sort({createdAt: -1});
    };

}

export default new OtpRepository();