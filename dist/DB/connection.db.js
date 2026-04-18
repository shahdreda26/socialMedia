"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectionDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const config_service_1 = require("../config/config.service");
const connectionDB = async () => {
    try {
        await mongoose_1.default.connect(config_service_1.url_mongo);
        console.log('database Connection successfully');
    }
    catch (error) {
        console.log(error);
    }
};
exports.connectionDB = connectionDB;
