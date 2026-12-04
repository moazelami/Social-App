import { Router } from "express";
import {guard} from "../../lib/auth/guard.js";
import postController from "./controller/post.controller.js";
import {createPostDto} from "./dto/dto.js";
import {validateBody} from "../../lib/validation/validation.js";

const postRouter = Router();
postRouter.use(guard);

postRouter.post("/", postController.createPost);
postRouter.get("/", postController.getAllPosts);
postRouter.get("/:postId", postController.getPostById);
postRouter.patch("/:postId", postController.updatePost);
postRouter.delete("/:postId", postController.deletePost);

export default postRouter;