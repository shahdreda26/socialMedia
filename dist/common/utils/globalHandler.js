"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.global_error_handler = exports.AppError = void 0;
class AppError extends Error {
    message;
    constructor(message, statusCode) {
        super(message);
        this.message = message;
    }
}
exports.AppError = AppError;
exports.global_error_handler = ((error, req, res, next) => {
    res.status(error.statusCode || 500)
        .json({
        message: error.message,
        stack: error.stack
    });
});
