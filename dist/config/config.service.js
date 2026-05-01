"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.client_id = exports.password = exports.email = exports.admin_refresh_secret_key = exports.admin_secret_key = exports.user_refresh_secret_key = exports.user_secret_key = exports.Prefix_admin = exports.Prefix_user = exports.salt_round = exports.url_mongo = exports.port = void 0;
const path_1 = require("path");
const dotenv_1 = require("dotenv");
const NODE_ENV = process.env.NODE_ENV || "development";
(0, dotenv_1.config)({
    path: (0, path_1.resolve)(process.cwd(), `config/.env.${NODE_ENV}`)
});
exports.port = Number(process.env.PORT);
exports.url_mongo = process.env.URL_MONGOOSE;
exports.salt_round = Number(process.env.SALT_ROUND);
exports.Prefix_user = process.env.PREFIX_USER;
exports.Prefix_admin = process.env.PREFIX_ADMIN;
exports.user_secret_key = process.env.USER_SECRET_KEY;
exports.user_refresh_secret_key = process.env.USER_REFRESH_SECRET_KEY;
exports.admin_secret_key = process.env.ADMIN_SECRET_KEY;
exports.admin_refresh_secret_key = process.env.ADMIN_REFRESH_SECRET_KEY;
exports.email = process.env.EMAIL;
exports.password = process.env.PASSWORD;
exports.client_id = process.env.CLIENT_ID;
