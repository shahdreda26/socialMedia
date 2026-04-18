import { baseRepository } from "./base.repository"
import { IUser, userModel } from "../model/user.model"
import { Model } from "mongoose"
import { AppError } from "../../common/utils/globalHandler"

export class userRepository extends baseRepository<IUser> {

    constructor(protected readonly model: Model<IUser> = userModel) {

        super(model)
    }

    async checkUser(email: string) {

        const emailExist = await this.model.findOne({ email })

        if (emailExist) {

            throw new AppError("email already exist", 409);
        }
    }


}