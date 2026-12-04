
import type { Request, Response, NextFunction } from "express";
import commentService from "../service/comment.service.js";
import { createCommentDto, updateCommentDto } from "../dto/dto.js";
import {validateBody} from "../../../lib/validation/validation.js";

class CommentController {
    async createComment(req: Request, res: Response, next: NextFunction) {
        try {
            const data = validateBody(createCommentDto, req.body);

            const comment = await commentService.createComment(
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
            const comments = await commentService.getPostComments(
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
            const comment = await commentService.getCommentById(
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

            const comment = await commentService.updateComment(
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
            const result = await commentService.deleteComment(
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

export const commentController = new CommentController();
