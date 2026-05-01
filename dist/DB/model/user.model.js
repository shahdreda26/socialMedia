"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const user_enum_1 = require("../../common/enums/user.enum");
const hash_security_1 = require("../../common/utils/security/hash.security");
const send_email_1 = require("../../common/utils/email/send.email");
const email_enum_1 = require("../../common/enums/email.enum");
const email_event_1 = require("../../common/utils/email/email.event");
const email_template_1 = require("../../common/utils/email/email.template");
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
        required: function () {
            return this.provider == user_enum_1.providerEnum.local ? true : false;
        }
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
        required: function () {
            return this.provider == user_enum_1.providerEnum.local ? true : false;
        }
    },
    phone: {
        type: Number,
        trim: true,
        required: function () {
            return this.provider == user_enum_1.providerEnum.local ? true : false;
        }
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
    isConfirmed: Boolean,
    deletedAt: Date
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
userSchema.virtual("userName").get(function () {
    return this.firstName + " " + this.lastName;
})
    .set(function (value) {
    this.set({ firstName: value.split(" ")[0], lastName: value.split(" ")[1] });
});
userSchema.pre("save", function () {
    console.log("---------------pre hooks1------------");
    console.log(this.isNew);
    this.is_new = this.isNew;
    if (this.isModified("password")) {
        this.password = (0, hash_security_1.Hash)({ plainText: this.password });
    }
});
userSchema.post("save", async function () {
    console.log("---------------post hooks------------");
    const that = this;
    console.log(that.is_new);
    if (that.is_new) {
        const otp = await (0, send_email_1.generateOtp)();
        email_event_1.eventEmitter.emit(email_enum_1.emailEnum.confirmEmail, async () => {
            (0, send_email_1.sendEmail)({
                to: this.email,
                subject: "welcome to saraha app",
                html: (0, email_template_1.emailTemplate)(otp)
            });
        });
    }
});
exports.userModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
