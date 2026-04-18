"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const globalHandler_1 = require("../utils/globalHandler");
const validation = (schema) => {
    return (req, res, next) => {
        const validationError = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            const result = schema[key].safeParse(req[key]);
            if (!result.success) {
                validationError.push(result.error.message);
            }
        }
        if (validationError.length) {
            throw new globalHandler_1.AppError(JSON.parse(validationError), 400);
        }
        next();
    };
};
exports.validation = validation;
