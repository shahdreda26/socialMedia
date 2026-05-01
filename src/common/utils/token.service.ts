
import jwt, { VerifyOptions, SignOptions, Secret, JwtPayload } from "jsonwebtoken"

class TokenService{

      constructor(){}
      generate_token = ({ payload, secret_key, options}:
      {
            payload: object,
            secret_key: Secret,
            options?: SignOptions
      }) => {
      return jwt.sign(payload, secret_key, options)
}

      verify_token = ({ token, secret_key, options}:
      {
            token: string,
            secret_key: Secret,
            options?: VerifyOptions
      }):JwtPayload => {
      return jwt.verify(token, secret_key, options) as JwtPayload
} 
} 

export default  new TokenService()