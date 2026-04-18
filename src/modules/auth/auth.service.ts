import { NextFunction, Request, Response } from "express";
import { IUser } from "../../DB/model/user.model";
import { ISignUpType, ISignInType } from "./auth.validation";
import { userRepository } from "../../DB/repository/user.repository";
import { Hash, compareHash } from "../../common/utils/security/hash.security";
import { encrypt } from "../../common/utils/security/encrypt.security";
import {secret_key} from "../../config/config.service"
import {generate_token} from "../../common/utils/token.service"
import { generateOtp, sendEmail } from "../../common/utils/email/send.email";
import { emailTemplate } from "../../common/utils/email/email.template";

class userService {
    private readonly _userModel = new userRepository()

    constructor() { }

    signUp = async (req: Request, res: Response, next: NextFunction) => {

        let { userName, email, password, age, gender, address, phone, cpassword }: ISignUpType = req.body

        await this._userModel.checkUser(email)

        let hash = Hash({ plainText: password, salt: 15 })
        //الى انا بضيفه object مع الsave(),_id زى db الخاصه بالmethods بتضم ال 
        const user = await this._userModel.create({
            userName,
            email,
            password: hash ,
            cpassword,
            age,
            gender,
            address,
            phone: phone ? encrypt(phone) : null
        } as Partial<IUser>)

        const otp = await generateOtp()

        await sendEmail({to:email,subject:"email confirmation",html:emailTemplate(otp)})
        
        res.status(200).json({ message: "signUp successfully", user })
    }

    signIn = async (req: Request, res: Response, next: NextFunction) => {

        let { email, password }: ISignInType = req.body

        const user = await this._userModel.findOne({filter:{email}})

        if (!user) {
            throw new Error("user not exist");
        }

        if (!compareHash({ plainText: password, hashText: user.password })) {
            throw new Error("invalid password", { cause: 400 });
        }

        const access_token = generate_token({ // create access token
                payload: {
                    id: user._id, email: user.email
                },
                secret_key: secret_key,
                options: {
                    expiresIn: 60 * 20,
                }
            })
        res.status(201).json({ message: "success signIn",data: { user, access_token} })


    }
    
}

export default new userService();// instance of class userService --> اما اناديه مش هحتاج اخد new instance
// export default userService // class userService -->parameter انا باعته constructor عشان اقدر انادى الكلاس دا وبستخدم دا اماnew instance هحتاج اخد 