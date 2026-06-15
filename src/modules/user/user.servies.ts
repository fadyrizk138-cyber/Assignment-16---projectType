import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces/user.interfaces.js";
import { redisService, RedisService } from "../../common/services/redis.servies.js";
import { TokenService } from "../../common/services/token.servies.js";
import { LogoutEnum } from "../../common/Enums/token.enum.js";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../../config/config.js";
import { conflicetException } from "../../common/Exceptions/doemin.exception.js";



class  Userservies{

    private readonly redis = RedisService
    private readonly tokenservies=TokenService
    constructor(){   
        this.redis = redisService
        this.tokenservies = new TokenService()
    }

    async profile(user:HydratedDocument<IUser>):Promise<any>{
        return user.toJSON() 
    }

    async logout({ flag }: { flag: LogoutEnum }, user: HydratedDocument<IUser>, { jti, iat, sub }: { jti: string, iat: number, sub: string }): Promise<number> {
  let status = 200
  switch (flag) {
    case LogoutEnum.ALL:
      user.changeCredentialsTime = new Date()
      await user.save()
      await this.redis.deleteKey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)))
      break;
    default:
      await this.tokenservies.createRevokeToken({
        userId: sub,
        jti,
        ttl: iat + REFRESH_TOKEN_EXPIRES_IN
      })
      status = 201
      break;
  }

  return status
}


async rotateToken(user: HydratedDocument<IUser>, { sub, jti, iat }: { jti: string, iat: number, sub: string }, issuer: string) {

  if ((iat + ACCESS_TOKEN_EXPIRES_IN) * 1000 >= Date.now() + (30000)) {
    throw new conflicetException("Current access token still valid")
  }
  
  await this.tokenservies.createRevokeToken({
    userId: sub,
    jti,
    ttl: iat + REFRESH_TOKEN_EXPIRES_IN
  })
  
  return await this.tokenservies.createLoginCredentials(user, issuer)
}
    
}

export default new Userservies()