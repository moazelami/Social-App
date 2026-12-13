import { Router } from "express";
import {guard} from "../../lib/auth/guard.js";
import {multerUploadSingle} from "../../lib/media/multer.js";
import type {UserController} from "./controller/user.controller.js";
import {TOKENS} from "../../lib/DI/tokens.js";
import {container} from "tsyringe";

const userController = container.resolve<UserController>(TOKENS.UserController);
const userRouter = Router();

userRouter.get("/me", guard, userController.getMyProfile);
userRouter.get("/:userId", userController.getUserProfile);

userRouter.patch("/me", guard, userController.updateMyProfile);

userRouter.post("/:userId/follow", guard, userController.followUser);

userRouter.delete("/:userId/follow", guard, userController.unfollowUser);

userRouter.get("/search", userController.searchUsers);

userRouter.get("/suggestions", guard, userController.getSuggestedUsers);

userRouter.patch("/me/privacy", guard, userController.updatePrivacy);

userRouter.post('/upload-profile-picture',guard,multerUploadSingle('pp'),userController.uploadProfilePicture)

userRouter.delete('/delete-profile-picture',guard,userController.deleteProfilePicture);
export default userRouter;