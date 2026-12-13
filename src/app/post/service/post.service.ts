import {PostRepository} from "../repository/post.repository.js";
import postRepository from "../repository/post.repository.js";
import type {CreatePostDto, UpdatePostDto} from "../dto/dto.js";
import {Types} from "mongoose";
import {AppError} from "../../../lib/error/error.js";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/DI/tokens.js";

@injectable()
export class PostService {

    constructor(
        @inject(TOKENS.UserRepository) private readonly postRepository: PostRepository
    ) {
    }

    async createPost(userId: string,data: CreatePostDto) {
        return this.postRepository.create({
            ...data,
            userId:new Types.ObjectId(userId),
        });
    }

    async getAllPosts(userId: string){
        return this.postRepository.getAllByUser(userId);
    }

    async getPostById(postId: string){
        const post = await this.postRepository.getById(postId);

        if(!post){
            throw new AppError("Post not found",404);
        }
        return post;
    }

    async updatePost(userId:string,postId: string,data:UpdatePostDto){
        const post = await this.postRepository.update(
            {_id: postId , userId},
            {$set: data},
            {new: true , runValidators: true}
        );
        if(!post){
            throw new AppError("Post not found or your not the owner",404);
        }
        return post;
    }

    async deletePost(userId:string,postId: string){
        const result = await this.postRepository.delete({
            _id: postId,
            userId,
        });

        if(result.deletedCount === 0){
            throw new AppError("Post not found or your not the owner",404);
        }

        return result;
    }

}
