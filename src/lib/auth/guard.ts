import { AppError } from "../error/error.js";
import { env } from '../config/env.js';
import type {Request,Response,NextFunction} from "express";
import jwt, {type JwtPayload} from 'jsonwebtoken';


export const guard = (req:Request, res:Response, next:NextFunction) => {
    try {
        const token = req.cookies.access_token;
        if (!token) throw new AppError('no token provided', 403);

        req.user = jwt.verify(token, env.jwt.secret) as JwtPayload

        next();
    } catch (err) {
        next(err);
    }
}