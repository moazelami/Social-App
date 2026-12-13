import { Router } from "express";
import {guard} from "../../lib/auth/guard.js";
import {container} from "tsyringe";
import {TOKENS} from "../../lib/DI/tokens.js";
import type {PostController} from "./controller/post.controller.js";

const postController = container.resolve<PostController>(TOKENS.PostController);
const postRouter = Router();
postRouter.use(guard);

postRouter.post("/", postController.createPost);
postRouter.get("/", postController.getAllPosts);
postRouter.get("/:postId", postController.getPostById);
postRouter.patch("/:postId", postController.updatePost);
postRouter.delete("/:postId", postController.deletePost);

export default postRouter;