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
const config_env_1 = require("./src/config/config.env");
const app = (0, express_1.default)();
const bootstrap = () => {
    const limiter = (0, express_rate_limit_1.rateLimit)({
        windowMs: 60 * 1000 * 15,
        limit: 50,
        statusCode: 429,
        legacyHeaders: false,
        message: "too many request from this API"
    });
    app.use(express_1.default.json(), (0, cors_1.default)(), (0, helmet_1.default)(), limiter);
    app.use("{/*demo}", (req, res, next) => {
        throw new globalHandler_1.AppError(`Url ${req.originalUrl}not found`, 404);
    });
    app.get("/", (req, res, next) => {
        res.status(200).json("welcom on Social Media App");
    });
    (0, connection_db_1.connectionDB)();
    app.use(globalHandler_1.global_error_handler);
    app.use("/auth", auth_controller_1.auth_router);
    app.listen(config_env_1.port, () => {
        console.log("server is running on port 3000");
    });
};
exports.bootstrap = bootstrap;
