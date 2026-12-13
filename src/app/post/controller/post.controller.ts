import type {PostService} from "../service/post.service.js";
import postService from "../service/post.service.js";
import type {Request,Response,NextFunction} from "express";
import {validateBody} from "../../../lib/validation/validation.js";
import {createPostDto, updatePostDto} from "../dto/dto.js";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/DI/tokens.js";

@injectable()
export class PostController{


    constructor(
        @inject(TOKENS.PostService) private readonly postService: PostService
    ) {
    }

    async createPost(req:Request,res:Response, next:NextFunction){
        try{
            const data = validateBody(createPostDto,req.body);
            const post = await this.postService.createPost(req.user!.id,data);
            return res.status(201).json({
                message:"Post created successfully",
                success:true,
                data:post,
            });
        }catch (err){
            next(err);
        }
    }

    async getAllPosts(req:Request,res:Response, next:NextFunction){
        try {
            const posts = await this.postService.getAllPosts(req.user!.id);
            return res.status(200).json({
                message:"Post list successfully",
                success:true,
                data:posts,
            });
        }catch (err){
            next(err);
        }
    }

    async getPostById(req:Request,res:Response, next:NextFunction){
        try{
            const post = await this.postService.getPostById(<string>req.params.postId);
            return res.status(200).json({
                message:"Post get successfully",
                success:true,
                data:post,
            });
        }catch(err){
            next(err);
        }
    }

    async updatePost(req:Request,res:Response, next:NextFunction){
        try{
            const data = validateBody(updatePostDto,req.body);
            const post = await this.postService.updatePost(
                req.user!.id,
                <string>req.params.postId,
                data,
            );
            return res.status(200).json({
                message: "Post updated successfully",
                success: true,
                data: post,
            });
        }catch (err){
            next(err);
        }
    }

    async deletePost(req:Request,res:Response, next:NextFunction){
        try{
            const result = await this.postService.deletePost(
                req.user!.id,
                <string>req.params.postId
            );
            return res.status(200).json({
                message: "Post deleted successfully",
                success: true,
                data: result,
            });
        }catch(err){
            next(err);
        }
    }
}
