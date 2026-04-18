"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.url_mongo = exports.port = void 0;
const dotenv_1 = require("dotenv");
const node_env = process.env.NODE_ENV;
(0, dotenv_1.config)({ path: resolve(__dirname, `../../.env.${node_env}`) });
exports.port = Number(process.env.PORT);
exports.url_mongo = process.env.URL_MONGOOSE;
