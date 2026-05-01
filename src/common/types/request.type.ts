// export interface AuthRequest extends Request {//req : AuthRequest هضطر استخدم الreq.userدى مش عمليه لانى فى كل مكان هستخدم فيه ال 
//     user?:HydratedDocument<IUser>,
//     decoded?:JwtPayload
// }

import { HydratedDocument } from "mongoose";
import { IUser } from "../../DB/model/user.model";
import { JwtPayload } from "jsonwebtoken";

declare module "express-serve-static-core" // احنا هنعدل على الexpress فى جزء ال request
{
    interface Request {
        user : HydratedDocument<IUser>
        decoded:JwtPayload
    } //عدل فيهrequestالى جواك الى اسمه interface بقوله روح ل 
}