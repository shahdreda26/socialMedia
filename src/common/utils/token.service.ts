
import jwt, { VerifyOptions, SignOptions } from "jsonwebtoken"

export const generate_token = ({ payload, secret_key, options = {} }:
      {
            payload: object,
            secret_key: string,
            options?: SignOptions
      }) => {
      return jwt.sign(payload, secret_key, options)
}

export const verify_token = ({ token, secret_key, options = {} }:
      {
            token: string,
            secret_key: string,
            options?: VerifyOptions
      }) => {
      return jwt.verify(token, secret_key, options)
} 