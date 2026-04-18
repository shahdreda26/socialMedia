import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/globalHandler"

type reqTytpe = keyof Request // body | query | params |...

type schemaType = Partial<Record<reqTytpe, ZodType>> // (body--> string ,{}) & partial --> بتخلى ال key is optional

export const validation = (schema: schemaType) => {

    return (req: Request, res: Response, next: NextFunction) => {

        const validationError = []// عشان الايرور يرجعلى كله مره واحده
        
        for (const key of Object.keys(schema) as reqTytpe[]) {// req[key] لازم يجيلى body | params |..
            
            if (!schema[key]) continue // اما تروح تلاقيها فاضيه متكملش الكود
           
            const result = schema[key].safeParse(req[key])
            
            if (!result.success) {
                validationError.push(result.error.message,)
            }
        } 
        if (validationError.length) {
            throw new AppError(JSON.parse(validationError as unknown as string), 400);// parse = عشان نشوف زى ما متعودين عليه & as unknown as string لانى مينفعش احول من array of string to string على طول كدا
        }
        next()
    }
}