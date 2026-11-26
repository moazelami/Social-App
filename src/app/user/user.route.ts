import { Router } from "express";
import {guard} from "../../lib/auth/guard.js";
import userController from "./controller/user.controller.js";

const userRouter = Router();

userRouter.get("/me", guard, userController.getMyProfile);
userRouter.get("/:userId", userController.getUserProfile);

userRouter.patch("/me", guard, userController.updateMyProfile);

userRouter.post("/:userId/follow", guard, userController.followUser);

userRouter.delete("/:userId/follow", guard, userController.unfollowUser);

userRouter.get("/search", userController.searchUsers);

userRouter.get("/suggestions", guard, userController.getSuggestedUsers);

userRouter.patch("/me/privacy", guard, userController.updatePrivacy);

export default userRouter;