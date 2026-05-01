import { createClient, RedisClientType } from "redis";
import { Types } from "mongoose"
import { emailEnum } from "../../common/enums/email.enum"


class redisService {

    private readonly client:RedisClientType

    constructor( ) {// اول ما باخد instance كانى بعمل call of function فهينادى على constructor
         this.client  = createClient({
            url: "redis://127.0.0.1:6379"
        })
        this.handleEvent()
    };

    async connect (){
        this.client.connect();
        console.log("Connected to Redis");
    }

    handleEvent(){//listen عشان يدينى ايرور لاكن السيرفر ميقعش فبعمل عليه 
        this.client.on("error",(error :any)=>{
            console.log("connected to redis fail",error);
        })
    }

revoke_prefix = ({ userId, tokenId }: { userId: Types.ObjectId, tokenId: string }) => {//دا ما هى الا عشان مغلطش وانا بكتب الكى من مكان للتانى
    return `revoke_token::${userId}::${tokenId}` // revoke_token::485632586586=userId ::21485254865324=tokenId
}

 get_token = (userId: Types.ObjectId) => {
    return `revoke_token::${userId}` // revoke_token::485632586586=userId 
}


 otp_key = ({ email, subject = emailEnum.confirmEmail }: { email: string, subject?: emailEnum }) => {
    return `otp::${email} :: ${subject}`
}

 max_otp_key = (email: string) => {
    return `${this.otp_key({ email })} ::max_tries`
}

 block_otp_key = (email: string) => {
    return `${this.otp_key({ email })} ::block`
}

 setValue = async ({ key, value, ttl }: { key: string, value: string|object, ttl: number }) => {

    try {
        const data = typeof value === "string" ? value : JSON.stringify(value);//if value is string return it else convert it to string by json.stringify
        return ttl ? await this.client.set(key, data, { EX: ttl }) : await this.client.set(key, data);// if ttl exist set key with ttl else set key without ttl
    } catch (error) {
        console.log(error, "fail to set value in redis");
    }
}

 updateValue = async ({ key, value, ttl }: { key: string, value: string|object, ttl: number }) => {

    try {
        if (!await this.client.exists(key)) return 0 // if key not exist return 0
        return await this.setValue({ key, value, ttl })
    } catch (error) {
        console.log(error, "fail to update operation in redis");
    }
}


 getValue = async (key: string) => {

    try {
        try {
            return JSON.parse(await this.client.get(key)  as string ) // if value is object
        }
        catch (error) {
            return await this.client.get(key) // if value is string
        }
    } catch (error) {
        console.log(error, "fail to get value from redis");
    }
}

 ttl = async (key: string) => {

    try {
        return await this.client.ttl(key) // == ttl name --> return 15
    }
    catch (error) {
        console.log(error, "fail to get ttl from redis");
    }
}

 exists = async (key: string) => {

    try {
        return await this.client.exists(key) // == exists name --> return 1 if key exists and 0 if key not exist
    }
    catch (error) {
        console.log(error, "fail to get exists from redis");
    }
}

 expire = async ({ key, ttl }: { key: string, ttl: number }) => {

    try {
        return await this.client.expire(key, ttl) // == expire name 20--> return 1 if key expired and 0 if key not exist
    }
    catch (error) {
        console.log(error, "fail to get expire from redis");
    }
}

 deleteKey = async (key: string | string[]) => {

    try {
        if (!key.length) return 0 // if key is undefined or empty يعنى مش هبعت حاجه تتمسح return 0    
        return await this.client.del(key) // == del name --> return 1 if key deleted and 0 if key not exist
    }
    catch (error) {
        console.log(error, "fail to delete key from redis");
    }
}

 keys = async (pattern:string) => {

    try {
        return await this.client.keys(`${pattern}*`) // == keys user* --> return array فيها كل ال keys الى هتبدا ب user
    } catch (error) {
        console.log(error, "fail to get keys from redis");
    }
}

 incr = async (key: string) => {

    try {
        return await this.client.incr(`${key}`) // == keys user* --> return array فيها كل ال keys الى هتبدا ب user
    } catch (error) {
        console.log(error, "fail to increment keys from redis");
    }
}





}

export default new redisService()
