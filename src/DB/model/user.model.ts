import mongoose, { HydratedDocument, Types } from "mongoose";
import { genderEnum, roleEnum, providerEnum } from "../../common/enums/user.enum";
import { Hash } from "../../common/utils/security/hash.security";
import { RestartProcess } from "concurrently";
import { AppError } from "../../common/utils/globalHandler";
import { generateOtp, sendEmail } from "../../common/utils/email/send.email";
import { emailEnum } from "../../common/enums/email.enum";
import { eventEmitter } from "../../common/utils/email/email.event";
import { emailTemplate } from "../../common/utils/email/email.template";


export interface IUser {
    _id: Types.ObjectId,
    firstName: string,
    lastName: string,
    userName: string,
    email: string,
    password: string,
    cpassword: string,
    createdAt: Date,
    updatedAt: Date,
    isConfirmed?: boolean, // ? is optional
    role?: roleEnum,
    gender?: genderEnum,
    age: number,
    phone?: string,
    address?: string,
    provider?: providerEnum,
    deletedAt: Date
}

const userSchema = new mongoose.Schema<IUser>({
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
        required: function (): boolean {
            return this.provider == providerEnum.local ? true : false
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
        required: function (): boolean {
            return this.provider == providerEnum.local ? true : false
        }
    },
    phone: {
        type: Number,
        trim: true,
        required: function (): boolean {
            return this.provider == providerEnum.local ? true : false
        }
    },
    address: {
        type: Number,
        trim: true
    },
    role: {
        type: String,
        enum: roleEnum,
        default: roleEnum.user
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.male
    },
    provider: {
        type: String,
        enum: providerEnum,
        default: providerEnum.local
    },
    isConfirmed: Boolean,
    deletedAt: Date
},
    {
        timestamps: true,
        strict: true,
        strictQuery: true,//ignore ملهاش لازمه يعملها field لو 
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    })

userSchema.virtual("userName").get(function () {
    return this.firstName + " " + this.lastName

})
    .set(function (value: string) {
        this.set({ firstName: value.split(" ")[0], lastName: value.split(" ")[1] })
    })

// userSchema.pre("save", function () {
//     console.log("---------------pre hooks------------")
//     console.log(this);
//     this.password = Hash({ plainText: this.password })
// })

// userSchema.post("save", function () {
//     console.log("---------------post hooks------------")
//     console.log(this);
// })
//-------------------------------------------------------------------

// userSchema.pre("validate", function () {// save بتتنفذ قبل ال validate --> بتتنفذ قبل اى حاجه 
//     console.log("---------------pre validate hook------------")
//     console.log(this);
//     if(this.age<10){
//         throw new AppError("Age is too small");//الى ببقى عاملهbuilt in validation "zod" بتتنفذ قبل ال pre validate
//     }
// })

// // pre validate -> built in validation -> save -> post validate

// userSchema.post("validate", function () {// بتتنفذ بعد ال create على طول 
//     console.log("---------------post validate hook------------")
//     console.log(this);
// })

//----------------------------------------------------------------------------

// userSchema.pre("save", function () {
//     console.log("---------------pre hooks1------------")
//     console.log(this.modifiedPaths());// بيدى الحاجات الى اتعدل عليها مثلا هنا هيقولى ان كله اتعدل 

//     console.log(this);

//     if (this.isModified("password")) {// لو حصل تعديل فى الباسورد هيشه
//         this.password = Hash({ plainText: this.password })
//     }

// })

// userSchema.pre("save", function () {
//     console.log("---------------pre hooks2------------")// هنا هيقولى ان العمر الى اتغير لانى عامله save مرتين
//     console.log(this);
// })

//-----------------------------------------------------------------------------

userSchema.pre("save", function (this: HydratedDocument<IUser> & { is_new: boolean }) {
    console.log("---------------pre hooks1------------")
    console.log(this.isNew);// document اول مره يتكريت ولا لا
    //return true
    this.is_new = this.isNew //true هتكمل معايا فى الى تحته
    if (this.isModified("password")) {
        this.password = Hash({ plainText: this.password })
    }

})

userSchema.post("save", async function () { // بعد ما تحفظ ابعت ايميل
    console.log("---------------post hooks------------")//  مرتين ودا غلط طبعاsave هنا الرساله هتيجى مرتين لانى عامل 
    const that = this as HydratedDocument<IUser> & { is_new: boolean }
    console.log(that.is_new) // return true اول مره بس لانها جايه من فوق بترووو
    //التانيه saveاما ال --> pre & post = false
    if (that.is_new) {
        const otp = await generateOtp()
        eventEmitter.emit(emailEnum.confirmEmail, async () => {
            sendEmail({
                to: this.email,
                subject: "welcome to saraha app",
                html: emailTemplate(otp)
            })
        })
    }

    
})

//---------------------------------------------------------------

// userSchema.pre("findOne", function () {
//     console.log("---------------pre hooks findOne------------")
//     console.log(this);
//     const [paranoid, ...rest] = this.getQuery()
//     if (paranoid == false) {
//         this.setQuery({ ...rest })
//     } else {
//         this.setQuery({ ...rest, deletedAt: { $exists: false } })
//     }

// })


export const userModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)