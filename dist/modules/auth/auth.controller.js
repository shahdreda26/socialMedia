"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth_router = void 0;
const express_1 = __importDefault(require("express"));
const auth_service_1 = __importDefault(require("./auth.service"));
const schemaValidation = __importStar(require("./auth.validation"));
const validation_1 = require("../../common/middelware/validation");
exports.auth_router = (0, express_1.default)();
exports.auth_router.post("/signup", (0, validation_1.validation)(schemaValidation.signUpSchema), auth_service_1.default.signUp);
exports.auth_router.post("/sign-in", (0, validation_1.validation)(schemaValidation.signInSchema), auth_service_1.default.signIn);
exports.auth_router.patch("/confirm-email", (0, validation_1.validation)(schemaValidation.confirmEmailSchema), auth_service_1.default.confirmEmail);
exports.auth_router.patch("/resend-otp", (0, validation_1.validation)(schemaValidation.resendOtpSchema), auth_service_1.default.resendOtp);
exports.auth_router.post("/forget-password", auth_service_1.default.forgetPassword);
exports.auth_router.post("/reset-password", auth_service_1.default.resetPassword);
exports.auth_router.post("/signup/gmail", auth_service_1.default.signUpWithGmail);
