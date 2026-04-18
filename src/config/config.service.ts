import {resolve}  from "path";
import {config} from "dotenv"

const node_env = process.env.NODE_ENV
config({path:resolve(__dirname,`../../.env.${node_env}`)})

export const port :number =Number(process.env.PORT )
export const url_mongo:string = process.env.URL_MONGOOSE ! // هنا بقوله انا متاكد ان الى جاى مش هيبقى undefinedعلى ضمانتى 
export const salt_round :number = Number(process.env.SALT_ROUND)
export const secret_key :string = process.env.SECRET_KEY !
export const email :string= process.env.EMAIL!
export const password :string= process.env.PASSWORD!



