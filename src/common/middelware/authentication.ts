import { user_secret_key, admin_secret_key, Prefix_user, Prefix_admin } from "../../config/config.service"
import { NextFunction, Response, Request } from "express";
import { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";
import { userRepository } from "../../DB/repository/user.repository";
import { AppError } from "../utils/globalHandler";
import tokenService from "../utils/token.service";
import redisService from "../service/redis.service";


const userModel = new userRepository()

export const authentication = async (req: Request, res: Response, next: NextFunction) => {

    const { authorization } = req.headers

    if (!authorization) {
        throw new AppError("token not exist");
    }

    const [prefix, token]: string[] = authorization.split(" ") //[bearer,token]

    if (!token) {
        throw new AppError("token not found");

    }
    let access_secret_key = ""
    if (prefix == Prefix_user) {
        access_secret_key = user_secret_key
    } else if (prefix == Prefix_admin) {
        access_secret_key = admin_secret_key
    }else{
        throw new AppError("invalid prefix");     
    }

    const decoded = tokenService.verify_token({
        token: token!,
        secret_key: access_secret_key,
    }) as JwtPayload;

    if (!decoded || !decoded?.id) {
        throw new AppError("invalid token");
    }

    const user = await userModel.findById(new Types.ObjectId(decoded.id));
    if (!user) {
        throw new AppError("user not found", 404);
    }

    if (!user?.isConfirmed) {
        throw new AppError("user not confirmed", 404);
    }

    const revokeToken = await redisService.getValue(redisService.revoke_prefix({ userId: user._id, tokenId: decoded.jti! })) // revoke_token::485632586586=userId ::21485254865324=tokenId
    if (revokeToken) {
        throw new Error("token expired revoked")
    }

    req.user = user
    req.decoded = decoded
    next()
}
