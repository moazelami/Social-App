import { Router } from 'express';
import healthRouter from './app/health/health.route.js';
import {authRouter} from './app/auth/auth.route.js';
import userRouter from './app/user/user.route.js';
import postRouter from './app/post/post.route.js';
import commentRouter from './app/comment/comment.route.js';


const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/user', userRouter);
router.use('/post', postRouter);
router.use('/comment', commentRouter);

export default router;
