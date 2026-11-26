import type {AppError} from "./error.js";
import type {Request,Response,NextFunction} from "express";

export const globalErrorHandler = (err:AppError , req:Request ,res:Response , next:NextFunction)=>{
    if(err.isOperational){
        return res.status(err.statusCode).json({
            message: err.message,
            success:false,
        });
    }
    return res.status(500).json({
        message: 'Something went wrong',
        success:false,
    })
}
