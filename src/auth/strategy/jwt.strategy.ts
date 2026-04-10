import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthService } from "../auth.service";



@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: 'acess_secret',
        });
    }

    async validate(payload: any) {
        try {
            const { user } = await this.authService.findUserById(payload.sub);
            return user;
        } catch (error) {
            throw new UnauthorizedException("invliad  Token ")
        }
    }
}