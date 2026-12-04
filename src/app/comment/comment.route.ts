
import { Router } from "express";
import { commentController } from "./controller/comment.controller.js";
import {guard} from "../../lib/auth/guard.js";


const commentRouter = Router();

commentRouter.use(guard);

commentRouter.post("/posts/:postId/comments", commentController.createComment);
commentRouter.get("/posts/:postId/comments", commentController.getPostComments);

commentRouter.get("/comments/:commentId", commentController.getCommentById);
commentRouter.patch("/comments/:commentId", commentController.updateComment);
commentRouter.delete("/comments/:commentId", commentController.deleteComment);

export default commentRouter;
