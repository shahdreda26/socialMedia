
import type{Request ,Response,NextFunction} from "express"

 export class AppError extends Error{
        constructor(public message:any,statusCode:number){
            super(message)
            this.message=message
            this.cause=statusCode
        }
    }

 export const global_error_handler = ((error:AppError,req:Request,res:Response,next:NextFunction)=>{
        res.status(error.cause as number || 500)
        .json({
          message: error.message ,
          stack: error.stack
        })
    })

