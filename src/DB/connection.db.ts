
import mongoose from "mongoose";
import { url_mongo } from "../config/config.service";

export const connectionDB = async () => {
    try {
        await mongoose.connect(url_mongo)
        console.log('database Connection successfully');
    }
    catch (error) {
        console.log(error);
    }
}
