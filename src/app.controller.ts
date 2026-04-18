// shift + alt +f = formate 

import express from "express"
import helmet from "helmet"
import cors from "cors"
import { rateLimit } from "express-rate-limit"

import type { Application, Request, Response, NextFunction } from "express"
import { global_error_handler, AppError } from "./common/utils/globalHandler"
import { auth_router } from "./modules/auth/auth.controller"
import { connectionDB } from "./DB/connection.db"
import { port } from "./config/config.service"

const app: Application = express()

export const bootstrap = () => {

    const limiter = rateLimit({
        windowMs: 60 * 1000 * 15,
        limit: 50,
        statusCode: 429,
        legacyHeaders: false,
        message: "too many request from this API",
        handler: (req: Request, res: Response, next: NextFunction) => {
            throw new AppError("too many request from this API", 429);
        }
    })

    app.use(express.json(), cors(), helmet(), limiter)


    app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {//handel url
        throw new AppError(`Url ${req.originalUrl}not found`, 404);

    })

    app.get("/", (req: Request, res: Response, next: NextFunction) => {
        res.status(200).json("welcom on Social Media App")
    })

    connectionDB()

    app.use(global_error_handler)

    app.use("/auth", auth_router)


    app.listen(port, () => {
        console.log("server is running on port 3000")
    })
}

