import type {LoginDto, RegisterDto} from "../dto/dto.js";
import userRepository , {UserRepository} from "../../user/repository/user.repository.js";
import * as bcrypt from 'bcrypt';
import type {IUser} from "../../user/interface/user.interface.js";
import  otpRepository , {OtpRepository} from "../repository/otp.repository.js";
import crypto from 'node:crypto';
import {Purpose} from "../enum/enum.js";
import {toMs} from "../../../pkg/util/time.js";
import {sendEmail} from "../../../lib/email/nodemailer.js";
import logger,{Logger} from '../../../pkg/logger/logger.js'
import {
    codeExpired, expiredOtp,
    googleEmailNotVerified, invalidCode,
    invalidCodeOrEmail,
    invalidEmailOrPassword,
    pleaseVerifyYourAccount
} from "../error.js";
import {userAlreadyVerified, userNotExist} from "../../user/error.js";
import {verifyGoogleToken} from "../../../lib/utils/google.auth.js";
import {comparePassword, hashedPassword} from "../utils/hash.js";
import {generateToken} from "../utils/token.js";
import {generateOtpCode} from "../../../lib/utils/otp.js";
import {Provider} from "../../../lib/enum/enum.js";

export class AuthService {
    private readonly userRepository: UserRepository = userRepository;
    private readonly otpRepository: OtpRepository = otpRepository;
    private readonly logger: Logger = logger;
    constructor() {
    }

    async register(registerDto:RegisterDto) {
        //Check User Exists
        const userExists = await this.userRepository.findByEmail(registerDto.email);
        if (userExists) {
            throw new Error("User Already exists");
        }

        //Password hashing
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        registerDto.password = hashedPassword;
        const createdUser = await userRepository.create(<IUser>registerDto);

        //OTP
        const otp = crypto.randomInt(100000,1000000).toString();
        try{
            await this.otpRepository.createOTP({
                code: otp,
                email: registerDto.email,
                purpose: Purpose.VERIFY,
                expireAt: new Date(Date.now() + toMs(5,'minutes'))
            });
            await sendEmail(registerDto.email ,'Verification Code',`<h1>Your verfication Code is ${otp}</h1>`);
        }catch(error:unknown){
            try{
                await this.otpRepository.deleteOtp(registerDto.email,Purpose.VERIFY);
            }catch (cleanupError:unknown){
                this.logger.error('Failed to remove OTP after registration failure',{
                    error: cleanupError instanceof Error
                        ? cleanupError.message
                        : String(cleanupError)});
            }

            try{
                await this.userRepository.delete({email:registerDto.email});
            }catch(cleanupError:unknown){
                this.logger.error('Failed to remove user after registration failure',{
                    error: cleanupError instanceof Error
                        ? cleanupError.message
                        : String(cleanupError)});
            }
            throw error;
        }
        const {password , ...userWithoutPassword} = registerDto;
        return userWithoutPassword;
    }

     async verifyAccount (email:string , code:string){
        const user = await this.userRepository.findByEmail(email);
        if(!user || user.isDeleted) {
            throw userNotExist;
        }

        if(user.isVerified) {
            throw userAlreadyVerified;
        }

        const otp = await this.otpRepository.getOtpByEmail(email, Purpose.VERIFY);
        if(!otp) throw expiredOtp;
        if(otp.expireAt.getTime() <= Date.now()) {
            await this.otpRepository.deleteOtp(email, Purpose.VERIFY);
            throw expiredOtp;
        }
        if(otp.code !== code) throw invalidCode;
        const updatedUser = await this.userRepository.update({email}, {isVerified: true},{ returnDocument: 'after' });
        if (!updatedUser) throw userNotExist;

        await this.otpRepository.deleteOtp(email, Purpose.VERIFY);

        const {password, ...userWithoutPassword} = updatedUser.toObject();
        return userWithoutPassword;
    };


    async login(email:string, password:string)  {
        const user = await this.userRepository.findByEmail(email);

        if (!user || user.isDeleted || !user.password) {
            throw invalidEmailOrPassword;
        }

        const now = Date.now();

        if (user.bannedUntil && user.bannedUntil.getTime() > now) {
            throw invalidEmailOrPassword;
        }

        if (user.bannedUntil && user.bannedUntil.getTime() <= now) {
            await this.userRepository.update({email}, {
                failedAttempts: 0,
                bannedUntil: null,
            });

            user.failedAttempts = 0;
            user.bannedUntil = null;
        }

        let isMatch = false;

        try {
            isMatch = await comparePassword(password, user.password);
        } catch {
            throw invalidEmailOrPassword;
        }

        if (!isMatch) {
            const failedAttempts = (user.failedAttempts || 0) + 1;

            const update = failedAttempts >= 5
                ? {
                    failedAttempts: 0,
                    bannedUntil: new Date(now + toMs(5, 'minutes')),
                }
                : { failedAttempts, bannedUntil: null };

            await this.userRepository.update({email}, update);
            throw invalidEmailOrPassword;
        }

        if (!user.isVerified) {
            throw pleaseVerifyYourAccount;
        }

        await this.userRepository.update({email}, {
            failedAttempts: 0,
            bannedUntil: null,
        });

        // If 2FA is enabled, send OTP instead of issuing a token.
        if (user.isTwoFactorEnabled) {
            await this.otpRepository.deleteOtp(email, Purpose.LOGIN_2FA);

            const code = generateOtpCode();

            await this.otpRepository.createOTP({
                code,
                email,
                purpose: Purpose.LOGIN_2FA,
                expireAt: new Date(Date.now() + toMs(5, 'minutes')),
            });

            try {
                await sendEmail(
                    email,
                    'Login verification code',
                    `<h1>Your login verification code is ${code}</h1>`
                );
            } catch (err) {
                await this.otpRepository.deleteOtp(email, Purpose.LOGIN_2FA);
                throw err;
            }

            return { requiresTwoFactor: true };
        }

        const token = generateToken({
            id: user.id,
            name: user.userName,
            role: user.role,
        });

        return { requiresTwoFactor: false, token };
    };



    async sendOtp (email:string)  {
        const user = await this.userRepository.findByEmail(email);
        if(!user || user.isDeleted){
            throw userNotExist;
        }

        const purpose = user.isVerified
            ? Purpose.RESET
            : Purpose.VERIFY;
        await this.otpRepository.deleteOtp(email, purpose);

        const otp = generateOtpCode();
        await this.otpRepository.createOTP({
            code: otp,
            email: email,
            purpose,
            expireAt: new Date(Date.now() + toMs(5,'minutes')),
        });

        try {
            const subject = purpose === Purpose.RESET
                ? 'password reset code'
                : 'verification code';
            await sendEmail(email, subject, `<h1>Your ${subject} is ${otp}</h1>`);
        } catch (err) {
            try {
                await this.otpRepository.deleteOtp(email, purpose);
            } catch (cleanupErr) {
                logger.error('Failed to remove OTP after email failure', {
                    error: cleanupErr instanceof Error
                        ? cleanupErr.message
                        : String(cleanupErr)
                });
            }
            throw err;
        }
    }

    async resetPassword (email:string, code:string, newPassword:string)  {
        const user = await this.userRepository.findByEmail(email);
        if (!user || user.isDeleted) {
            throw invalidCodeOrEmail;
        }

        if (!user.isVerified) {
            throw pleaseVerifyYourAccount;
        }

        const otp = await this.otpRepository.findOTP(email, code, Purpose.RESET);
        if (!otp) {
            throw invalidCodeOrEmail;
        }

        if (otp.expireAt.getTime() <= Date.now()) {
            await this.otpRepository.deleteOtp(email, Purpose.RESET);
            throw codeExpired;
        }

        const newHash = await hashedPassword(newPassword);
        await this.userRepository.updatePassword({email}, newHash);

        await this.otpRepository.deleteOtp(email, Purpose.RESET);
    };


    async loginWithGoogle (idToken:string)  {
        //1. verify idToken
        const payload = await verifyGoogleToken(idToken);
        if (!payload?.email || payload.email_verified !== true) {
            throw googleEmailNotVerified;
        }

        const email = payload.email.toLowerCase();
        //2. check if user exists
        const user =  await this.userRepository.findByEmail(email);
        //3. if exists >> generate token
        if(user) {
            if (user.isDeleted) {
                throw invalidEmailOrPassword;
            }

            const token = generateToken({
                id: user._id,
                email: user.email,
            });
            return token;
        }
        //4. if not exists >> create user >> generate token
        const fallbackName:string|undefined = email.split('@')[0]??'';
        const candidateName:string = payload.name?.trim() || fallbackName;
        const name = candidateName.length >= 3 ? candidateName.slice(0, 20) : 'Google User';
        const createdUser = await this.userRepository.create({
            userName:name,
            email,
            provider: Provider.Google,
            isVerified: true,
        });
        return generateToken({
            id: createdUser.id,
            email: createdUser.email,
        });
    }


    async requestTwoFactorEnable (userId:any)  {
        const user = await this.userRepository.findUserById(userId);

        if (!user || user.isDeleted) {
            throw userNotExist;
        }

        if (!user.isVerified) {
            throw pleaseVerifyYourAccount;
        }

        if (user.isTwoFactorEnabled) {
            throw userAlreadyVerified;
        }

        await this.otpRepository.deleteOtp(user.email, Purpose.ENABLE_2FA);

        const code = generateOtpCode();

        await this.otpRepository.createOTP({
            code,
            email: user.email,
            purpose: Purpose.ENABLE_2FA,
            expireAt: new Date(Date.now() + toMs(5, 'minutes')),
        });

        try {
            await sendEmail(
                user.email,
                'Enable two-factor authentication',
                `<h1>Your 2FA verification code is ${code}</h1>`
            );
        } catch (err) {
            await this.otpRepository.deleteOtp(user.email, Purpose.ENABLE_2FA);
            throw err;
        }

        return { message: '2FA verification code sent to your email' };
    };



    async confirmTwoFactorEnable (userId:any, code:string)  {
        const user = await this.userRepository.findUserById(userId);

        if (!user || user.isDeleted) {
            throw userNotExist;
        }

        if (user.isTwoFactorEnabled) {
            throw userAlreadyVerified;
        }

        const otp = await this.otpRepository.findOTP(
            user.email,
            code,
            Purpose.ENABLE_2FA,
        );

        if (!otp) {
            throw invalidCode;
        }

        if (otp.expireAt.getTime() <= Date.now()) {
            await this.otpRepository.deleteOtp(user.email, Purpose.ENABLE_2FA);
            throw expiredOtp;
        }

        const updatedUser = await this.userRepository.update(
            { email: user.email },
            { isTwoFactorEnabled: true }
        );

        if (!updatedUser) {
            throw userNotExist;
        }

        await this.otpRepository.deleteOtp(user.email,Purpose.ENABLE_2FA);

        return {
            isTwoFactorEnabled: updatedUser.isTwoFactorEnabled,
        };
    };


    async confirmTwoFactorLogin (email:string, code:string)  {
        const user = await this.userRepository.findByEmail(email);

        if (
            !user || user.isDeleted || !user.isVerified ||
            !user.isTwoFactorEnabled
        ) {
            throw invalidEmailOrPassword;
        }

        // Check that the account is not currently banned.
        if (user.bannedUntil && user.bannedUntil.getTime() > Date.now()) {
            throw invalidEmailOrPassword;
        }

        const otp = await this.otpRepository.findOTP(email, code, Purpose.LOGIN_2FA);

        if (!otp) {
            throw invalidCodeOrEmail;
        }

        if (otp.expireAt.getTime() <= Date.now()) {
            await this.otpRepository.deleteOtp(email, Purpose.LOGIN_2FA);
            throw expiredOtp;
        }

        // Consume the OTP so it cannot be reused.
        await this.otpRepository.deleteOtp(email, Purpose.LOGIN_2FA);

        return generateToken({
            id: user.id,
            name: user.userName,
            role: user.role,
        });
    };


}

export default  new AuthService();