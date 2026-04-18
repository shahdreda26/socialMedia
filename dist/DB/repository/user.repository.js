"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = void 0;
const base_repository_1 = require("./base.repository");
const user_model_1 = require("../model/user.model");
class userRepository extends base_repository_1.baseRepository {
    model;
    constructor(model = user_model_1.userModel) {
        super(model);
        this.model = model;
    }
    async checkUser(email) {
        const existEmail = await this.model.findOne({ filter: email });
        if (existEmail) {
            throw new Error("email already exist");
        }
    }
}
exports.userRepository = userRepository;
