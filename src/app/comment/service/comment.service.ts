
import { Types } from "mongoose";
import commentRepository, {type CommentRepository } from "../repository/comment.repository.js";

import type { CreateCommentDto, UpdateCommentDto } from "../dto/dto.js";
import { AppError } from "../../../lib/error/error.js";
import postRepository from "../../post/repository/post.repository.js";
import {TOKENS} from "../../../lib/DI/tokens.js";
import {inject, injectable} from "tsyringe";

@injectable()
export class CommentService {

    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
    ) {
    }

    async createComment(userId: string, postId: string, data: CreateCommentDto) {
        const post = await postRepository.getById(postId);

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        if (!post.allowComments) {
            throw new AppError("Comments are disabled for this post", 403);
        }

        return this.commentRepository.create({
            ...data,
            userId: new Types.ObjectId(userId),
            postId: new Types.ObjectId(postId),
        });
    }

    async getPostComments(postId: string) {
        const post = await postRepository.getById(postId);

        if (!post) {
            throw new AppError("Post not found", 404);
        }

        return this.commentRepository.getAllByPost(postId);
    }

    async getCommentById(commentId: string) {
        const comment = await this.commentRepository.getById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        return comment;
    }

    async updateComment(
        userId: string,
        commentId: string,
        data: UpdateCommentDto
    ) {
        const comment = await this.commentRepository.update(
            { _id: commentId, userId },
            { $set: data },
            { new: true, runValidators: true }
        );

        if (!comment) {
            throw new AppError("Comment not found or you are not the owner", 404);
        }

        return comment;
    }

    async deleteComment(userId: string, commentId: string) {
        const comment = await this.commentRepository.getById(commentId);

        if (!comment) {
            throw new AppError("Comment not found", 404);
        }

        const post = await postRepository.getById(comment.postId.toString());

        if (comment.userId.toString() !== userId &&
            post?.userId.toString() !== userId) {
            throw new AppError("You are not allowed to delete this comment", 403);
        }

        await this.commentRepository.delete({ _id: commentId });

        return { message: "Comment deleted successfully" };
    }
}
