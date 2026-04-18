"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareHash = exports.Hash = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const Hash = ({ plainText, salt = 12 }) => {
    return bcrypt_1.default.hashSync(plainText.toString(), Number(salt));
};
exports.Hash = Hash;
const compareHash = ({ plainText, hashText }) => {
    return bcrypt_1.default.compareSync(plainText, hashText);
};
exports.compareHash = compareHash;
