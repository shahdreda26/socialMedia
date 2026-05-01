import { NextFunction, Request, Response } from "express";
import { IUser } from "../../DB/model/user.model";
import { ISignUpType, ISignInType, confirmEmailType, resendOtpType } from "./auth.validation";
import { userRepository } from "../../DB/repository/user.repository";
import { Hash, compareHash } from "../../common/utils/security/hash.security";
import { encrypt } from "../../common/utils/security/encrypt.security";
import { client_id, user_secret_key, user_refresh_secret_key,admin_refresh_secret_key,admin_secret_key } from "../../config/config.service"
import { generateOtp, sendEmail } from "../../common/utils/email/send.email";
import { emailTemplate } from "../../common/utils/email/email.template";
import { eventEmitter } from "../../common/utils/email/email.event";
import { emailEnum } from "../../common/enums/email.enum"
import redisService from "../../common/service/redis.service";
import { successResponse } from "../../common/service/response.service";
import { providerEnum, roleEnum } from "../../common/enums/user.enum";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { AppError } from "../../common/utils/globalHandler";
import tokenService from "../../common/utils/token.service";
import { randomUUID } from "crypto"

class userService {

    private readonly _userRepo = new userRepository()
    private readonly _redisService = redisService
    private readonly _tokenService = tokenService

    constructor() { }
    
    sendEmailOtp = async ({ email, subject } :{email:string , subject:emailEnum}) => {
        const isBlocked = await this._redisService.ttl(this._redisService.block_otp_key(email)) as number//blocked or not  هل انت
        if (isBlocked && isBlocked > 0) {// الطريقه دى اوnumber الى فوق 
            throw new AppError(`blocked , try again after ${isBlocked} second`);
        }
        const otpTtl = await this._redisService.ttl(this._redisService.otp_key({ email, subject }))//check مكنش عنده  otp قديم
        if (otpTtl && otpTtl > 0) {
            throw new AppError(`you can resend otp after ${otpTtl} second`);
        }
        const maxOtp = await this._redisService.getValue(this._redisService.max_otp_key(email))//check على عدد المحاولات
        if (maxOtp >= 3) {
            await this._redisService.setValue({ key: this._redisService.block_otp_key(email), value: "1", ttl: 60 })
            throw new AppError("you have exceeded the maximum number");
        }
    
        const otp = await generateOtp()
        eventEmitter.emit(emailEnum.confirmEmail, async () => {
            sendEmail({
                to: email,
                subject: "welcome to saraha app",
                html: emailTemplate(otp)
            })
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject }), value: Hash({ plainText: `${otp}`}), ttl: 60 * 3 })
            await this._redisService.incr(this._redisService.max_otp_key(email))
        })
    }

    signUp = async (req: Request, res: Response, next: NextFunction) => {

        let { firstName,lastName, email, password, age, gender, address, phone, cpassword }: ISignUpType = req.body

        await this._userRepo.checkUser(email)
        const otp = await generateOtp()

        eventEmitter.emit(emailEnum.confirmEmail, async () => {
            await sendEmail({ to: email, subject: "email confirmation", html: emailTemplate(otp) })
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: emailEnum.confirmEmail }), value: Hash({ plainText: `${otp}`}), ttl: 60 * 3 })// cash لمده دقيقتين 
            await this._redisService.setValue({ key: this._redisService.max_otp_key(email), value: "1", ttl: 60 })

        })

        let hash = Hash({ plainText: password, salt: 15 })
        //الى انا بضيفه object مع الsave(),_id زى db الخاصه بالmethods بتضم ال 
        const user = await this._userRepo.create({
            firstName,
            lastName,
            email,
            password: hash,
            cpassword,
            age,
            gender,
            address,
            phone: phone ? encrypt(phone) : null
        } as Partial<IUser>)


        res.status(200).json({ message: "signUp successfully", user })
    }

    signIn = async (req: Request, res: Response, next: NextFunction) => {

        let { email, password }: ISignInType = req.body

        const user = await this._userRepo.findOne({ filter: { email,provider:providerEnum.local,isConfirmed:{$exists:true} } })

        if (!user) {
            throw new AppError("user not exist" );
        }

        if (!compareHash({ plainText: password, hashText: user.password })) {
            throw new AppError("invalid password", 400 );
        }
        const jwt_id = randomUUID() 

        const access_token = this._tokenService.generate_token({ // create access token
            payload: {
                id: user._id, email: user.email
            },
            secret_key: user?.role==roleEnum.user?user_secret_key:admin_secret_key,
            options: {
                expiresIn: 60 * 20,
                jwtid: jwt_id
            }
        })

        const refresh_token = this._tokenService.generate_token({ // create refresh token 
            payload: {
                id: user._id, email: user.email
            },
            secret_key: user?.role==roleEnum.user?user_refresh_secret_key:admin_refresh_secret_key,
            options: {
                expiresIn: "1y",
                jwtid: jwt_id //سوا expire عشان اما يطلع الاتنين يبوظوا 
            }
        })
        res.status(201).json({ message: "success signIn", data: { user, access_token,refresh_token } })


    }
    
    confirmEmail = async (req: Request, res: Response, next: NextFunction) => { 
        const { email, code }:confirmEmailType = req.body
    
        const optExist = await this._redisService.getValue(this._redisService.otp_key({ email }))
    
        if (!optExist) {
            throw new AppError("otp expired or invalid",  400 );
        }
    
        if (!compareHash({ plainText: `${code}`, hashText: optExist })) {
            throw new AppError("invalid otp",  400 );
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: { email, provider: providerEnum.local, isConfirmed: { $exists: false } },  // معندهوش الisConfirmed field   
            update: { isConfirmed: true },
            options: { new: true }
        })
        if (!user) {
            throw new AppError("user not exist", 400 );
        }
        await this._redisService.deleteKey(this._redisService.otp_key({ email, subject: emailEnum.confirmEmail }) )//confirm هيبقى ملوش لازمه بعد الوقت الى انا محددهفعشان كدا همسحه وهيبقى بعد اول 
        successResponse({ res, statusCode: 201, message: "email isConfirmed successfully", data: user })
    }

    resendOtp = async (req: Request, res: Response, next: NextFunction) => {
        const { email }:resendOtpType = req.body
    
        const user = await this._userRepo.findOne({
            filter: { email, provider:providerEnum.local, isConfirmed: { $exists: false } }  // معندهوش الconfirmed field   
        })
        if (!user) {
            throw new AppError("user not exist",  400 );
        }
        await this.sendEmailOtp({ email, subject: emailEnum.confirmEmail })
        successResponse({ res })
    
    }
  //google console cloud هجيب منه ال clientID   
    signUpWithGmail = async (req: Request, res: Response, next: NextFunction) => { 

        const { idToken } = req.body
    
        const client = new OAuth2Client()//google identity
    
        const ticket = await client.verifyIdToken({
            idToken,
            audience: client_id
        })
        
        const payload = ticket.getPayload() // الداتا الى بدخلها 
       
        const { email, email_verified,name } = payload as TokenPayload
    
        let user = await this._userRepo.findOne({filter: { email:email! } })
        if (!user) {
            //register lo mesh mwgood
            user = await this._userRepo.create({
                    email : email !,
                    isConfirmed: email_verified!,
                    userName:name! ,
                    provider: providerEnum.google!  
            })}

        if (user.provider == providerEnum.local) {
            throw new AppError("please log in on system only",  400 );
    
        }
        //login create token
        const access_token = this._tokenService.generate_token({
            payload: {
                id: user._id, email: user.email
            },
            secret_key:user?.role==roleEnum.user?user_secret_key:admin_secret_key,
            options: {
                expiresIn: 60 * 2
            }
        })
          
        successResponse({ res, statusCode: 201, message: "success singup by google", data: user })
    }
    
     forgetPassword = async (req: Request, res: Response, next: NextFunction) => {//انا نسيت كلمه السر وعايزه واحده جديده
        const { email } = req.body
        const user = await this._userRepo.findOne({
            filter: {
                email,
                isConfirmed: { $exists: true },
                provider:providerEnum.local
            }
        })
        if (!user) {
            throw new AppError("user not exist",  400 );
        }
        await this.sendEmailOtp({ email, subject: emailEnum.forgetPassword })
    
        successResponse({ res })
    }
    
    resetPassword = async (req: Request, res: Response, next: NextFunction) => { //بعد ال forget password ببعتله ال code , new password
        const { email, code, newPassword } = req.body
        const otpValue = await this._redisService.getValue(this._redisService.otp_key({ email, subject: emailEnum.forgetPassword })) // هل كان موجود عندى ولا لا
        if (!otpValue) {
            throw new AppError("otp expire");
        }
        if (!compareHash({ plainText: code, hashText: otpValue })) {// هل القيمه الى موجوده زى الى داخله
            throw new AppError("invalid otp");
        }
    
        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                isConfirmed: { $exists: true },
                provider: providerEnum.local
            },
            update: {
                password: Hash({ plainText: newPassword }),
                changeCredential: new Date()
            }
        })
        if (!user) {
            throw new AppError("user not exist",  400 );
        }
        await this._redisService.deleteKey(this._redisService.otp_key({ email, subject: emailEnum.forgetPassword }))// امسح القديم لانى مش محتاجه عندى خلاص
        successResponse({ res })
    }
    

}

export default new userService();// instance of class userService --> اما اناديه مش هحتاج اخد new instance
// export default userService // class userService -->parameter انا باعته constructor عشان اقدر انادى الكلاس دا وبستخدم دا اماnew instance هحتاج اخد 

//mongoose middleware بيتنفذ بشكل تلقائى قبل او بعد عمليه معينه بيطبق على مستوى الداتابيز
//pre and post hooks بسميه
// types --> document & aggregate & query & model --> this كلهم ليهم 
//instance هستخدم طريقه الdocument تعود على الthis
// updateOne & deleteOne by default query middleware -->if document {document:true , query:false}
// create = save() in hooks