import { Router } from "express";
import {guard} from "../../lib/auth/guard.js";
import {container} from "tsyringe";
import type {CommentController} from "./controller/comment.controller.js";
import {TOKENS} from "../../lib/DI/tokens.js";


const commentController = container.resolve<CommentController>(TOKENS.CommentController);
const commentRouter = Router();

commentRouter.use(guard);

commentRouter.post("/posts/:postId/comments", commentController.createComment);
commentRouter.get("/posts/:postId/comments", commentController.getPostComments);

commentRouter.get("/comments/:commentId", commentController.getCommentById);
commentRouter.patch("/comments/:commentId", commentController.updateComment);
commentRouter.delete("/comments/:commentId", commentController.deleteComment);

export default commentRouter;
