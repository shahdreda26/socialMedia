"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_1 = require("../../common/enums/user.enum");
const userSchema = new mongoose_1.default.Schema({
    firstName: {
        type: String,
        trim: true,
        min: 3,
        max: 20
    },
    lastName: {
        type: String,
        trim: true,
        min: 3,
        max: 20
    },
    password: {
        type: String,
        trim: true,
        min: 6,
        max: 25,
        required: true
    },
    email: {
        type: String,
        trim: true,
        required: true,
        unique: true
    },
    age: {
        type: Number,
        trim: true,
        min: 18,
        max: 70,
        required: true
    },
    phone: {
        type: Number,
        trim: true
    },
    address: {
        type: Number,
        trim: true
    },
    role: {
        type: String,
        enum: user_enum_1.roleEnum,
        default: user_enum_1.roleEnum.user
    },
    gender: {
        type: String,
        enum: user_enum_1.genderEnum,
        default: user_enum_1.genderEnum.male
    },
    provider: {
        type: String,
        enum: user_enum_1.providerEnum,
        default: user_enum_1.providerEnum.local
    },
    confirmed: Boolean
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
userSchema.virtual("userName").get(function () {
    return this.firstName + " " + this.lastName;
}).set(function (value) {
    this.set({ firstName: value.split(" ")[0], lastName: value.split(" ")[1] });
});
exports.userModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
