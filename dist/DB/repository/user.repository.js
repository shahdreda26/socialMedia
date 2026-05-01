"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = void 0;
const base_repository_1 = require("./base.repository");
const user_model_1 = require("../model/user.model");
const globalHandler_1 = require("../../common/utils/globalHandler");
class userRepository extends base_repository_1.baseRepository {
    model;
    constructor(model = user_model_1.userModel) {
        super(model);
        this.model = model;
    }
    async checkUser(email) {
        const emailExist = await this.model.findOne({ email });
        if (emailExist) {
            throw new globalHandler_1.AppError("email already exist", 409);
        }
    }
}
exports.userRepository = userRepository;
