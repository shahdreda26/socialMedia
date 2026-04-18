import Router from "express";
import userService from "./auth.service"
import * as schemaValidation from "./auth.validation";
import { validation } from "../../common/middelware/validation";

//logic code : controller send request --> services --> repositroy --> db

export const auth_router = Router()

auth_router.post("/signup",validation(schemaValidation.signUpSchema), userService.signUp)

auth_router.post("/sign-in",validation(schemaValidation.signInSchema), userService.signIn);




