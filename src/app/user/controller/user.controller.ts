import  {type UserService} from "../service/user.service.js";
import type {Request,Response,NextFunction} from "express";
import {AppError} from "../../../lib/error/error.js";
import {updatePrivacyDto, updateProfileDTO} from "../dto/dto.js";
import {validateBody} from "../../../lib/validation/validation.js";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/DI/tokens.js";

@injectable()
export class UserController{

    constructor(
        @inject(TOKENS.UserService) private readonly userService:UserService
    ) {
    }

    async getMyProfile(req: Request, res: Response, next: NextFunction){
        try{
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            const profile = await this.userService.getMyProfile(userId);

            res.status(200).json({
                success: true,
                data: profile,
            });

        }catch(err){
            next(err);
        }
    }

    async getUserProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const { userId } = req.params;

            if (typeof userId !== "string") {
                throw new AppError("Invalid user ID", 400);
            }


            const profile = await this.userService.getUserProfile(
                userId,
                req.user?.id
            );

            res.status(200).json({
                success: true,
                data: profile,
            });
        } catch (err) {
            next(err);
        }
    }

    async updateMyProfile(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            const data = validateBody(updateProfileDTO, req.body);

            const profile = await this.userService.updateMyProfile(userId, data);

            res.status(200).json({
                success: true,
                data: profile,
            });
        } catch (err) {
            next(err);
        }
    }

    async followUser(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;
            const { userId: targetUserId } = req.params;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            if (typeof targetUserId !== "string") {
                throw new AppError("Invalid user ID", 400);
            }

            const result = await this.userService.followUser(userId, targetUserId);

            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (err) {
            next(err);
        }
    }

    async unfollowUser(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;
            const { userId: targetUserId } = req.params;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            if (typeof targetUserId !== "string") {
                throw new AppError("Invalid user ID", 400);
            }

            const result = await this.userService.unfollowUser(userId, targetUserId);

            res.status(200).json({
                success: true,
                data: result,
            });
        } catch (err) {
            next(err);
        }
    }

    async searchUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const { q } = req.query;

            if (typeof q !== "string") {
                throw new AppError("Invalid search query", 400);
            }

            const users = await this.userService.searchUsers(q);

            res.status(200).json({
                success: true,
                results: users.length,
                data: users,
            });
        } catch (err) {
            next(err);
        }
    }

    async getSuggestedUsers(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            const users = await this.userService.getSuggestedUsers(userId);

            res.status(200).json({
                success: true,
                results: users.length,
                data: users,
            });
        } catch (err) {
            next(err);
        }
    }

    async updatePrivacy(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user?.id;

            if (!userId) {
                throw new AppError("Unauthorized", 401);
            }

            const data = validateBody(updatePrivacyDto, req.body);

            const user = await this.userService.updatePrivacy(
                userId,
                data.isPrivate
            );

            res.status(200).json({
                success: true,
                message: "Privacy settings updated successfully",
                data: user,
            });
        } catch (err) {
            next(err);
        }
    }

    uploadProfilePicture = async (req: Request, res: Response, next: NextFunction)=> {
        try{
            await this.userService.uploadProfilePicture(req.file as Express.Multer.File , req.user?.id);
            res.json({
                message:"profile picture uploaded",
                success:true,
            });
        }catch(err){
            next(err);
        }
    }

    async generatePresignedUrl(req: Request, res: Response, next: NextFunction) {
        try{
            const {fileName , contentType} = req.body;
           const url = await this.userService.generatePresignedUrl({mimetype: contentType, originalname: fileName},req.user?.id);
        }catch (err){
            next(err);
        }
    }

    async deleteProfilePicture(req: Request, res: Response, next: NextFunction) {
        try{
            await this.userService.deleteProfilePicture(req.user?.id);
            res.json({
                message:"profile picture deleted successfully",
                success:true,
            });
        }catch(err){
            next(err);
        }
    }


}
