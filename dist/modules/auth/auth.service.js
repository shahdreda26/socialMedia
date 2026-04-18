"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = require("../../DB/repository/user.repository");
const Hash_1 = require("../../common/utils/security/Hash");
class userService {
    _userModel = new user_repository_1.userRepository();
    constructor() { }
    signUp = async (req, res, next) => {
        let { userName, email, password, age, gender, address, phone } = req.body;
        let hash = (0, Hash_1.Hash)({ plainText: password, salt: 15 });
        const user = await this._userModel.create({ userName, email,
            password: hash,
            age, gender, address,
            phone });
        res.status(200).json({ message: "signUp successfully", data: user });
    };
    signIn = async (req, res, next) => {
        let { email, password } = req.body;
        const user = await this._userModel.checkUser(email);
        if (!user) {
            throw new Error("user not exist");
        }
        if (!(0, Hash_1.compareHash)({ plainText: password, hashText: user.password })) {
            throw new Error("invalid password", { cause: 400 });
        }
        res.status(200).json({ message: "signIn successfully", data: user });
    };
}
exports.default = new userService();
