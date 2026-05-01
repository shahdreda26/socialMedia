import * as z from "zod"
import { genderEnum } from "../../common/enums/user.enum"

export const signUpSchema =
{
    body: z.object({
        //userName : z.string().min(3).max(20),
        firstName : z.string().min(3).max(20),
        lastName : z.string().min(3).max(20),
        password: z.string().min(6).max(25),
        cpassword: z.string().min(6).max(25),
        email:z.string({error: "email is requited"}).email(),
        phone:z.string().optional(),
        gender:z.enum(genderEnum).optional(),
        address:z.string().min(5).max(20).optional(),
        age:z.number().min(18).max(70)
}).refine(//الى عندى صح fields بتاعت validation بتتنفذ امتى لو كل ال
    (data)=>data.password === data.cpassword,{
        message:"password do not match",
        path:['cpassword'],
        when(payload){
            return z.object({
                password:z.string().min(6,"password must be at least 6 characters long"),
                cpasswrod:z.string().min(6,"cpassword must be at least 6 characters long")
            }).safeParse(payload.value).success
        }
    }
)
}

export type ISignUpType = z.infer<typeof signUpSchema.body> 


export const signInSchema =
{
    body: z.object({ 
        password: z.string().min(6).max(25),
        email:z.string({error: "email is requited"}),
       
})}
export type ISignInType = z.infer<typeof signInSchema.body> 

export const confirmEmailSchema =
{
    body: z.object({ 
        code: z.string().regex(/^\d{6}$/),
        email:z.string({error: "email is requited"}),
       
})}
export type confirmEmailType = z.infer<typeof confirmEmailSchema.body> 

export const resendOtpSchema =
{
    body: z.object({ 
        email:z.string({error: "email is requited"}),   
})}
export type resendOtpType = z.infer<typeof resendOtpSchema.body> 

// .superRefine(   // اكتر من condition 
//     (data,ctx)=>{
//         if(data.password!==data.cpassword){
//             ctx.addIssue({
//                 code:["custom"],
//                 path:["cpassword"],
//                 error:"password not match"
//             })
//         }
//         if(data.password.length<6){
//             ctx.addIssue({
//                 code:["custom"],
//                 path:["password"],
//                 error:"password is at least 6"
//             })
//         }
//     }
// )




































// zod  بتنزل ب types بتاعتها & throw error بيعمله من نفسه بيبقى array of object
// zod type انا ممكن اخرج من ال dto بدل ما بعمل فايل --> export type ISignUpType = z.infer<typeof signUpSchema>
// any key inside schema by default required but ممكن اخليها optional ب .optional() --> name: z.string().optional() 
//strictObject() --> لازم الى كتبه جواه يجيلى زى ما هو بالضبط 
//refine -->password,cpassword بقارن بين حاجتين زى --> joi.valid(joi.ref(password))--> z.refine(password)
//signUPSchema.parse(req.body)
// await signUpSchema.parseAsync(req.body)
// safeParse - safeParseAsync --> return object "success : true or false - error"--> دى الى هنشتغل بيها 
