"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = require("express-rate-limit");
const globalHandler_1 = require("./common/utils/globalHandler");
const auth_controller_1 = require("./modules/auth/auth.controller");
const connection_db_1 = require("./DB/connection.db");
const config_service_1 = require("./config/config.service");
const redis_service_1 = __importDefault(require("./common/service/redis.service"));
const user_model_1 = require("./DB/model/user.model");
const app = (0, express_1.default)();
const bootstrap = async () => {
    const limiter = (0, express_rate_limit_1.rateLimit)({
        windowMs: 60 * 1000 * 15,
        limit: 50,
        statusCode: 429,
        legacyHeaders: false,
        message: "too many request from this API",
        handler: (req, res, next) => {
            throw new globalHandler_1.AppError("too many request from this API", 429);
        }
    });
    app.use(express_1.default.json(), (0, cors_1.default)(), (0, helmet_1.default)(), limiter);
    app.use("{/*demo}", (req, res, next) => {
        throw new globalHandler_1.AppError(`Url ${req.originalUrl}not found`, 404);
    });
    app.get("/", (req, res, next) => {
        res.status(200).json("welcom on Social Media App");
    });
    async function test() {
        const user = new user_model_1.userModel({
            firstName: "shahd",
            email: `shahd__${Date.now()}@gmail.com`,
            age: 22,
            phone: "01209586794",
            password: "123456",
        });
        await user.save();
        user.age = 25;
        await user.save();
        console.log("user created");
    }
    test();
    await (0, connection_db_1.connectionDB)();
    await redis_service_1.default.connect();
    app.use(globalHandler_1.global_error_handler);
    app.use("/auth", auth_controller_1.auth_router);
    app.listen(config_service_1.port, () => {
        console.log("server is running on port 3000");
    });
};
exports.bootstrap = bootstrap;
