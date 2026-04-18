import { verify_token } from "../utils/token.service"
import { secret_key } from "../../config/config.service"
import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";
import { userRepository } from "../../DB/repository/user.repository";
import { AuthRequest } from "./authorization";

export const authentication = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userModel = new userRepository()

    const { authorization } = req.headers

    if (!authorization) {
        throw new Error("token not exist");
    }

    const token: string = authorization.split(" ")[1]!//[bearer,token]
    if (!token) {
        throw new Error("token missing");
    } 

    const decoded = verify_token({
        token,
        secret_key,
    }) as JwtPayload;

    if (!decoded || !decoded?.id) {
        throw new Error("invalid token");
    }

    const user = await userModel.findById(new Types.ObjectId(decoded.id));
    if (!user) {
        throw new Error("user not found", { cause: 404 });
    }

    req.user = user
    next()
}
