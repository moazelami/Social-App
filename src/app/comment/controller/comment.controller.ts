
import type { Request, Response, NextFunction } from "express";
import { createCommentDto, updateCommentDto } from "../dto/dto.js";
import {validateBody} from "../../../lib/validation/validation.js";
import {inject, injectable} from "tsyringe";
import type {CommentService} from "../service/comment.service.js";
import {TOKENS} from "../../../lib/DI/tokens.js";

@injectable()
export class CommentController {

    constructor(@inject(TOKENS.CommentService) private readonly commentService: CommentService) {

    }
    async createComment(req: Request, res: Response, next: NextFunction) {
        try {
            const data = validateBody(createCommentDto, req.body);

            const comment = await this.commentService.createComment(
                req.user!.id,
                req.params.postId as string,
                data
            );

            return res.status(201).json({
                message: "Comment created successfully",
                success: true,
                data: comment,
            });
        } catch (err) {
            next(err);
        }
    }

    async getPostComments(req: Request, res: Response, next: NextFunction) {
        try {
            const comments = await this.commentService.getPostComments(
                req.params.postId as string
            );

            return res.status(200).json({
                success: true,
                data: comments,
            });
        } catch (err) {
            next(err);
        }
    }

    async getCommentById(req: Request, res: Response, next: NextFunction) {
        try {
            const comment = await this.commentService.getCommentById(
                req.params.commentId as string
            );

            return res.status(200).json({
                success: true,
                data: comment,
            });
        } catch (err) {
            next(err);
        }
    }

    async updateComment(req: Request, res: Response, next: NextFunction) {
        try {
            const data = validateBody(updateCommentDto, req.body);

            const comment = await this.commentService.updateComment(
                req.user!.id,
                req.params.commentId as string,
                data
            );

            return res.status(200).json({
                message: "Comment updated successfully",
                success: true,
                data: comment,
            });
        } catch (err) {
            next(err);
        }
    }

    async deleteComment(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await this.commentService.deleteComment(
                req.user!.id,
                req.params.commentId as string
            );

            return res.status(200).json({
                ...result,
                success: true,
            });
        } catch (err) {
            next(err);
        }
    }
}

