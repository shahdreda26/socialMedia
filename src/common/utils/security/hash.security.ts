import bcrypt from "bcrypt"
import { salt_round } from "../../../config/config.service";

export const Hash = ({ plainText, salt = salt_round }: { plainText: string, salt?: number }) => {
    return bcrypt.hashSync(plainText.toString(), salt);
}

export const compareHash = ({ plainText, hashText }: { plainText: string, hashText: string }) => {
    return bcrypt.compareSync(plainText, hashText);
}