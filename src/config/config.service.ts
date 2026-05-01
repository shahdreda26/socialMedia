import { resolve } from "path";
import { config } from "dotenv";

const NODE_ENV = process.env.NODE_ENV || "development";

config({
  path: resolve(process.cwd(), `config/.env.${NODE_ENV}`)
});
export const port :number =Number(process.env.PORT )
export const url_mongo:string = process.env.URL_MONGOOSE ! // هنا بقوله انا متاكد ان الى جاى مش هيبقى undefinedعلى ضمانتى 
export const salt_round :number = Number(process.env.SALT_ROUND)

export const Prefix_user :string = process.env.PREFIX_USER!
export const Prefix_admin :string = process.env.PREFIX_ADMIN!

export const user_secret_key :string = process.env.USER_SECRET_KEY !
export const user_refresh_secret_key :string = process.env.USER_REFRESH_SECRET_KEY !

export const admin_secret_key :string = process.env.ADMIN_SECRET_KEY !
export const admin_refresh_secret_key :string = process.env.ADMIN_REFRESH_SECRET_KEY !

export const email :string= process.env.EMAIL!
export const password :string= process.env.PASSWORD!

export const client_id : string = process.env.CLIENT_ID!



