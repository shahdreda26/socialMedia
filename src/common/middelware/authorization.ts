import { NextFunction, Request, Response } from "express"
import { roleEnum } from "../../common/enums/user.enum";

export const authorization = (roles: roleEnum[] = []) => {
    return async (req: Request, res: Response, next: NextFunction) => {

        if (!req.user) {
            throw new Error("user not found");
        }
        
        const role = req.user.role

        if (!role || !roles.includes(role)) {
            throw new Error("unAuthorization");
        }
        next()
    }
}