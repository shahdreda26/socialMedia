"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = require("../../DB/repository/user.repository");
const hash_security_1 = require("../../common/utils/security/hash.security");
const encrypt_security_1 = require("../../common/utils/security/encrypt.security");
const config_service_1 = require("../../config/config.service");
const send_email_1 = require("../../common/utils/email/send.email");
const email_template_1 = require("../../common/utils/email/email.template");
const email_event_1 = require("../../common/utils/email/email.event");
const email_enum_1 = require("../../common/enums/email.enum");
const redis_service_1 = __importDefault(require("../../common/service/redis.service"));
const response_service_1 = require("../../common/service/response.service");
const user_enum_1 = require("../../common/enums/user.enum");
const google_auth_library_1 = require("google-auth-library");
const globalHandler_1 = require("../../common/utils/globalHandler");
const token_service_1 = __importDefault(require("../../common/utils/token.service"));
const crypto_1 = require("crypto");
class userService {
    _userRepo = new user_repository_1.userRepository();
    _redisService = redis_service_1.default;
    _tokenService = token_service_1.default;
    constructor() { }
    sendEmailOtp = async ({ email, subject }) => {
        const isBlocked = await this._redisService.ttl(this._redisService.block_otp_key(email));
        if (isBlocked && isBlocked > 0) {
            throw new globalHandler_1.AppError(`blocked , try again after ${isBlocked} second`);
        }
        const otpTtl = await this._redisService.ttl(this._redisService.otp_key({ email, subject }));
        if (otpTtl && otpTtl > 0) {
            throw new globalHandler_1.AppError(`you can resend otp after ${otpTtl} second`);
        }
        const maxOtp = await this._redisService.getValue(this._redisService.max_otp_key(email));
        if (maxOtp >= 3) {
            await this._redisService.setValue({ key: this._redisService.block_otp_key(email), value: "1", ttl: 60 });
            throw new globalHandler_1.AppError("you have exceeded the maximum number");
        }
        const otp = await (0, send_email_1.generateOtp)();
        email_event_1.eventEmitter.emit(email_enum_1.emailEnum.confirmEmail, async () => {
            (0, send_email_1.sendEmail)({
                to: email,
                subject: "welcome to saraha app",
                html: (0, email_template_1.emailTemplate)(otp)
            });
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject }), value: (0, hash_security_1.Hash)({ plainText: `${otp}` }), ttl: 60 * 3 });
            await this._redisService.incr(this._redisService.max_otp_key(email));
        });
    };
    signUp = async (req, res, next) => {
        let { firstName, lastName, email, password, age, gender, address, phone, cpassword } = req.body;
        await this._userRepo.checkUser(email);
        const otp = await (0, send_email_1.generateOtp)();
        email_event_1.eventEmitter.emit(email_enum_1.emailEnum.confirmEmail, async () => {
            await (0, send_email_1.sendEmail)({ to: email, subject: "email confirmation", html: (0, email_template_1.emailTemplate)(otp) });
            await this._redisService.setValue({ key: this._redisService.otp_key({ email, subject: email_enum_1.emailEnum.confirmEmail }), value: (0, hash_security_1.Hash)({ plainText: `${otp}` }), ttl: 60 * 3 });
            await this._redisService.setValue({ key: this._redisService.max_otp_key(email), value: "1", ttl: 60 });
        });
        let hash = (0, hash_security_1.Hash)({ plainText: password, salt: 15 });
        const user = await this._userRepo.create({
            firstName,
            lastName,
            email,
            password: hash,
            cpassword,
            age,
            gender,
            address,
            phone: phone ? (0, encrypt_security_1.encrypt)(phone) : null
        });
        res.status(200).json({ message: "signUp successfully", user });
    };
    signIn = async (req, res, next) => {
        let { email, password } = req.body;
        const user = await this._userRepo.findOne({ filter: { email, provider: user_enum_1.providerEnum.local, isConfirmed: { $exists: true } } });
        if (!user) {
            throw new globalHandler_1.AppError("user not exist");
        }
        if (!(0, hash_security_1.compareHash)({ plainText: password, hashText: user.password })) {
            throw new globalHandler_1.AppError("invalid password", 400);
        }
        const jwt_id = (0, crypto_1.randomUUID)();
        const access_token = this._tokenService.generate_token({
            payload: {
                id: user._id, email: user.email
            },
            secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.user_secret_key : config_service_1.admin_secret_key,
            options: {
                expiresIn: 60 * 20,
                jwtid: jwt_id
            }
        });
        const refresh_token = this._tokenService.generate_token({
            payload: {
                id: user._id, email: user.email
            },
            secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.user_refresh_secret_key : config_service_1.admin_refresh_secret_key,
            options: {
                expiresIn: "1y",
                jwtid: jwt_id
            }
        });
        res.status(201).json({ message: "success signIn", data: { user, access_token, refresh_token } });
    };
    confirmEmail = async (req, res, next) => {
        const { email, code } = req.body;
        const optExist = await this._redisService.getValue(this._redisService.otp_key({ email }));
        if (!optExist) {
            throw new globalHandler_1.AppError("otp expired or invalid", 400);
        }
        if (!(0, hash_security_1.compareHash)({ plainText: `${code}`, hashText: optExist })) {
            throw new globalHandler_1.AppError("invalid otp", 400);
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: { email, provider: user_enum_1.providerEnum.local, isConfirmed: { $exists: false } },
            update: { isConfirmed: true },
            options: { new: true }
        });
        if (!user) {
            throw new globalHandler_1.AppError("user not exist", 400);
        }
        await this._redisService.deleteKey(this._redisService.otp_key({ email, subject: email_enum_1.emailEnum.confirmEmail }));
        (0, response_service_1.successResponse)({ res, statusCode: 201, message: "email isConfirmed successfully", data: user });
    };
    resendOtp = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userRepo.findOne({
            filter: { email, provider: user_enum_1.providerEnum.local, isConfirmed: { $exists: false } }
        });
        if (!user) {
            throw new globalHandler_1.AppError("user not exist", 400);
        }
        await this.sendEmailOtp({ email, subject: email_enum_1.emailEnum.confirmEmail });
        (0, response_service_1.successResponse)({ res });
    };
    signUpWithGmail = async (req, res, next) => {
        const { idToken } = req.body;
        const client = new google_auth_library_1.OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: config_service_1.client_id
        });
        const payload = ticket.getPayload();
        const { email, email_verified, name } = payload;
        let user = await this._userRepo.findOne({ filter: { email: email } });
        if (!user) {
            user = await this._userRepo.create({
                email: email,
                isConfirmed: email_verified,
                userName: name,
                provider: user_enum_1.providerEnum.google
            });
        }
        if (user.provider == user_enum_1.providerEnum.local) {
            throw new globalHandler_1.AppError("please log in on system only", 400);
        }
        const access_token = this._tokenService.generate_token({
            payload: {
                id: user._id, email: user.email
            },
            secret_key: user?.role == user_enum_1.roleEnum.user ? config_service_1.user_secret_key : config_service_1.admin_secret_key,
            options: {
                expiresIn: 60 * 2
            }
        });
        (0, response_service_1.successResponse)({ res, statusCode: 201, message: "success singup by google", data: user });
    };
    forgetPassword = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userRepo.findOne({
            filter: {
                email,
                isConfirmed: { $exists: true },
                provider: user_enum_1.providerEnum.local
            }
        });
        if (!user) {
            throw new globalHandler_1.AppError("user not exist", 400);
        }
        await this.sendEmailOtp({ email, subject: email_enum_1.emailEnum.forgetPassword });
        (0, response_service_1.successResponse)({ res });
    };
    resetPassword = async (req, res, next) => {
        const { email, code, newPassword } = req.body;
        const otpValue = await this._redisService.getValue(this._redisService.otp_key({ email, subject: email_enum_1.emailEnum.forgetPassword }));
        if (!otpValue) {
            throw new globalHandler_1.AppError("otp expire");
        }
        if (!(0, hash_security_1.compareHash)({ plainText: code, hashText: otpValue })) {
            throw new globalHandler_1.AppError("invalid otp");
        }
        const user = await this._userRepo.findOneAndUpdate({
            filter: {
                email,
                isConfirmed: { $exists: true },
                provider: user_enum_1.providerEnum.local
            },
            update: {
                password: (0, hash_security_1.Hash)({ plainText: newPassword }),
                changeCredential: new Date()
            }
        });
        if (!user) {
            throw new globalHandler_1.AppError("user not exist", 400);
        }
        await this._redisService.deleteKey(this._redisService.otp_key({ email, subject: email_enum_1.emailEnum.forgetPassword }));
        (0, response_service_1.successResponse)({ res });
    };
}
exports.default = new userService();
