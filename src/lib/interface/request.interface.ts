// reopen
import type {IUser} from "../../app/user/interface/user.interface.js";
import type {JwtPayload} from "jsonwebtoken";

declare module 'express-serve-static-core'{

    interface Request {
        user?:Partial<IUser> & JwtPayload;
    }
}