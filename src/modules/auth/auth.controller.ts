import Router from "express";
import userService from "./auth.service"
import * as schemaValidation from "./auth.validation";
import { validation } from "../../common/middelware/validation";

//logic code : controller send request --> services --> repositroy --> db

export const auth_router = Router()

auth_router.post("/signup",validation(schemaValidation.signUpSchema), userService.signUp)

auth_router.post("/sign-in",validation(schemaValidation.signInSchema), userService.signIn);

auth_router.patch("/confirm-email",validation(schemaValidation.confirmEmailSchema ), userService.confirmEmail);

auth_router.patch("/resend-otp",validation(schemaValidation.resendOtpSchema), userService.resendOtp);

auth_router.post("/forget-password", userService.forgetPassword);

auth_router.post("/reset-password", userService.resetPassword);

auth_router.post("/signup/gmail", userService.signUpWithGmail);

