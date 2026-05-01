import { Response } from "express";

export const successResponse = ({ res, statusCode = 200, message = "Done", data = undefined }: {
    res: Response,
    data ?: any | undefined,
    message?: string | string[],
    statusCode?: number
}) => {
    console.log("success response executed");
    console.log(message);
    return res.status(statusCode).json({ message, data });
}
