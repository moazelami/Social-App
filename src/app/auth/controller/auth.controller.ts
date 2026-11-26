
import type { NextFunction, Request, Response } from "express";
import authService from "../service/auth.service.js";
import type { AuthService } from "../service/auth.service.js";

import { validateBody } from "../../../lib/validation/validation.js";

import {
    registerDTO,
    confirmTwoFactorEnableDTO,
    confirmTwoFactorLoginDTO,
    googleLoginDTO,
    loginDTO,
    resetPasswordDTO,
    sendDTO,
    verifyAccountDTO,
} from "../dto/dto.js";

import { toMs } from "../../../pkg/util/time.js";


class AuthController {
    private authService: AuthService = authService;

    constructor() {
        //this.register = this.register.bind(this);
    }
    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = validateBody(registerDTO, req.body);
            const user = await this.authService.register(data);

            res.status(201).json({
                message: "User created successfully",
                success: true,
                data: user,
            });
        } catch (err) {
            next(err);
        }
    };

     verifyAccount = async (req: Request , res: Response , next: NextFunction) => {
        try {
            const data = validateBody(verifyAccountDTO, req.body);
            const { email, code } = data;
            const updatedUser = await this.authService.verifyAccount(email, code);
            res.json({
                message: 'Account verified successfully',
                success: true,
                data: updatedUser
            })
        }catch(err){
            next(err);
        }
    };

      login = async (req:Request, res:Response, next:NextFunction) => {
        try {
            const data = validateBody(loginDTO, req.body);
            const { email, password } = data;

            const result = await this.authService.login(email, password);

            if (result.requiresTwoFactor) {
                return res.json({
                    message: 'Verification code sent to your email',
                    success: true,
                    requiresTwoFactor: true,
                });
            }

            res.cookie('access_token', result.token, {
                httpOnly: true,
                sameSite: 'lax',
                maxAge: toMs(5, 'hours'),
            });

            res.json({
                message: 'Login successful',
                success: true,
                requiresTwoFactor: false,
            });
        } catch (err) {
            next(err);
        }
    };


      sendOtp = async (req: Request , res: Response , next: NextFunction) => {
        try {
            const data = validateBody(sendDTO, req.body);
            const {email} = data;
            await this.authService.sendOtp(email);
            res.json({
                message: 'new OTP sent, check your email',
                success: true,
            });
        }catch(err){
            next(err);
        }
    };

     resetPassword = async (req: Request , res: Response , next: NextFunction) => {
        try{
            const data = validateBody(resetPasswordDTO, req.body);
            const {email, code, newPassword} = data;
            await this.authService.resetPassword(email, code, newPassword);
            res.json({
                message: 'Reset password successful',
                success: true,
            });
        }catch(err){
            next(err);
        }
    };

      loginWithGoogle = async (req:Request, res:Response, next:NextFunction) => {
        try {
            const data = validateBody(googleLoginDTO, req.body);
            const token = await this.authService.loginWithGoogle(data.idToken);
            res.cookie('access-token', token, { httpOnly: true, sameSite: 'lax', maxAge: toMs(5, 'hours') });
            res.json({
                message: 'user login successful',
                success: true,
            });
        } catch (err) {
            next(err);
        }
    };


      requestTwoFactorEnable = async (req:Request, res:Response, next:NextFunction) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
            }

            const result = await this.authService.requestTwoFactorEnable(userId);

            res.json({
                success: true,
                ...result,
            });
        } catch (err) {
            next(err);
        }
    };



     confirmTwoFactorEnable = async (req:Request, res:Response, next:NextFunction) => {
        try {
            const data = validateBody(confirmTwoFactorEnableDTO, req.body);
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
            }

            const result = await this.authService.confirmTwoFactorEnable(
                userId,
                data.code
            );

            res.json({
                success: true,
                message: 'Two-factor authentication enabled successfully',
                data: result,
            });
        } catch (err) {
            next(err);
        }
    };



      confirmTwoFactorLogin = async (req:Request, res:Response, next:NextFunction) => {
        try {
            const data = validateBody(confirmTwoFactorLoginDTO, req.body);

            const token = await this.authService.confirmTwoFactorLogin(
                data.email,
                data.code
            );

            res.cookie('access_token', token, {
                httpOnly: true,
                sameSite: 'lax',
                maxAge: toMs(5, 'hours'),
            });

            res.json({
                message: 'Login successful',
                success: true,
            });
        } catch (err) {
            next(err);
        }
    };
}

export default new AuthController();