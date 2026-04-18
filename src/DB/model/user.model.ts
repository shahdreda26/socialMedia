import mongoose, { Types } from "mongoose";
import { genderEnum, roleEnum ,providerEnum } from "../../common/enums/user.enum";


export interface IUser{
    _id:Types.ObjectId,
    firstName : string,
    lastName : string,
    userName:string,
    email:string,
    password: string,
    cpassword:string,
    createdAt:Date,
    updatedAt:Date,
    confirmed?: boolean, // ? is optional
    role ?:roleEnum,
    gender ?:genderEnum,
    age:number,
    phone?:string,
    address?:string,
    provider?:providerEnum
}

const userSchema = new mongoose.Schema<IUser>({
    firstName:{
        type:String,
        trim:true,
        min:3,
        max:20
    },
    lastName:{
        type:String,
        trim:true,
        min:3,
        max:20
    },
    password:{
        type:String,
        trim:true,
        min:6,
        max:25,
        required:true
    },
    email:{
        type:String,
        trim:true,
        required:true,
        unique:true
    },
    age:{
        type:Number,
        trim:true,
        min:18,
        max:70,
        required:true
    },
    phone:{
       type:Number,
        trim:true 
    },
    address:{
        type:Number,
        trim:true 
    },
    role:{
        type:String,
        enum:roleEnum,
        default:roleEnum.user
    },
    gender:{
        type:String,
        enum:genderEnum,
        default:genderEnum.male
    },
    provider:{
        type:String,
        enum:providerEnum,
        default:providerEnum.local
    },
    confirmed:Boolean
},
{
    timestamps:true,
    strict:true,
    strictQuery:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}
})

userSchema.virtual("userName").get(function(){
    return this.firstName + " " +this.lastName 
}).set(function (value:string){
   this.set({firstName:value.split(" ")[0],lastName:value.split(" ")[1]})
})
    

export const userModel = mongoose.models.User  || mongoose.model<IUser>("User",userSchema)