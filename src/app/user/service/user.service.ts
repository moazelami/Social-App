import {UserRepository} from "../repository/user.repository.js";
import {userNotExist} from "../error.js";
import type {UpdateProfileDto} from "../dto/dto.js";
import {AppError} from "../../../lib/error/error.js";
import type {ICloudProvider} from "../../../pkg/cloud/cloud.interface.js";

import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/DI/tokens.js";

@injectable()
export class UserService{


    constructor(
        @inject(TOKENS.UserRepository)private readonly userRepository: UserRepository,
        @inject(TOKENS.CloudProvider)private readonly cloudProvider: ICloudProvider
        ){}

    async getMyProfile(userId:string){
        const user = await this.userRepository.findUserById({
            _id: userId,
            isDeleted: false
        });

        if(!user){
            throw userNotExist;
        }

        return{
            id: user.id,
            userName: user.userName,
            email: user.email,
            gender: user.gender,
            bio: user.bio,
            profilePicture: user.profilePicture,
            isPrivate: user.isPrivate,
        }
    }

    async getUserProfile(targetUserId:string,viewerId?:string){
        const user = await this.userRepository.findUserById({
            _id: targetUserId,
            isDeleted: false,
        });

        if (!user) {
            throw userNotExist;
        }

        const isOwner = viewerId === user.id;

        if (!user.isPrivate || isOwner) {
            return {
                id: user.id,
                userName: user.userName,
                gender: user.gender,
                bio: user.bio,
                profilePicture: user.profilePicture,
                isPrivate: user.isPrivate,
            };
        }

        return {
            id: user.id,
            userName: user.userName,
            profilePicture: user.profilePicture,
            bio: user.bio,
            isPrivate: true,
            isRestricted: true,
        };
    }

    async updateMyProfile(userId:string,data:UpdateProfileDto){

        const updateData = Object.fromEntries(
            Object.entries(data).filter(([_, value]) => value !== undefined)
        );

        const updatedUser = await this.userRepository.update({
            _id: userId,
            isDeleted: true,
        },
        updateData,
            {
                new: true,
                runValidators: true
            });
        if(!updatedUser){
            throw userNotExist;
        }
        return {
            userName: updatedUser.userName,
            email: updatedUser.email,
            gender: updatedUser.gender,
            bio: updatedUser.bio,
            profilePicture: updatedUser.profilePicture,
            isPrivate: updatedUser.isPrivate,
        }

    }

    async followUser(userId: string, targetUserId: string) {

        if (userId === targetUserId) {
            throw new AppError("You cannot follow yourself", 400);
        }

        const targetUser = await this.userRepository.findUserById({
            _id: targetUserId,
            isDeleted: false,
        });

        if (!targetUser) {
            throw userNotExist;
        }

        const isFollowing = targetUser.followers.some(
            (id) => id.toString() === userId
        );

        if (isFollowing) {
            throw new AppError("You already follow this user", 409);
        }

        await this.userRepository.addFollow(userId, targetUserId);

        return {
            message: "User followed successfully",
        };
    }

    async unfollowUser(userId: string, targetUserId: string) {

        if (userId === targetUserId) {
            throw new AppError("Invalid follow operation", 400);
        }

        const targetUser = await this.userRepository.findUserById({
            _id: targetUserId,
            isDeleted: false,
        });

        if (!targetUser) {
            throw userNotExist;
        }

        const isFollowing = targetUser.followers.some(
            (id) => id.toString() === userId
        );

        if (!isFollowing) {
            throw new AppError("You are not following this user", 400);
        }

        await this.userRepository.removeFollow(userId, targetUserId);

        return {
            message: "User unfollowed successfully",
        };
    }

    async searchUsers(query: string) {

        const normalizedQuery = query.trim();

        if (!normalizedQuery) {
            throw new AppError("Search query is required", 400);
        }

        const users = await this.userRepository.searchUsers(normalizedQuery);

        return users;
    }

    async getSuggestedUsers(userId: string) {
        const currentUser = await this.userRepository.findUserById({
            _id: userId,
            isDeleted: false,
        });

        if (!currentUser) throw userNotExist;

        const excludedIds = [
            userId,
            ...currentUser.following.map(id => id.toString()),
        ];

        return this.userRepository.findSuggestedUsers(excludedIds);
    }

    async updatePrivacy(userId: string, isPrivate: boolean) {
        const updatedUser = await this.userRepository.update(
            {
                _id: userId,
                isDeleted: false,
            },
            {
                isPrivate,
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedUser) throw userNotExist;

        return {
            id: updatedUser.id,
            userName: updatedUser.userName,
            isPrivate: updatedUser.isPrivate,
        };
    }

    async uploadProfilePicture(file: Express.Multer.File , userId: string) {
        const key = await this.cloudProvider.uploadFile(file,`users/${userId}`);
        await this.userRepository.update({_id: userId,isDeleted:false}, {profilePicture:key});
    }

    async generatePresignedUrl(file:Partial<Express.Multer.File> , userId:string){
        return await this.cloudProvider.generatePresigneUrl(file,`users/${userId}`);
    }

    async deleteProfilePicture(userId: string) {
        const user = await this.userRepository.getOne({_id: userId});
        if(!user?.profilePicture){
            throw new AppError('Profile picture not found', 404);
        }
        await this.cloudProvider.deleteFile(user?.profilePicture);
        await this.userRepository.update({_id:userId},{$unset:{profilePicture: ''}});
    }
}