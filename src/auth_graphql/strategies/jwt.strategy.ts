import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthGraphqlService } from '../auth_graphql.service.js';
import { ConfigService } from '@nestjs/config';
import type { JwtPayload } from '../../auth/jwt-payload.interface.js';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly authGraphqlService: AuthGraphqlService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtPayload) {
    // refresh-токен подписан тем же секретом: без этой проверки он сошёл бы за access
    if (payload.type !== 'access') {
      throw new UnauthorizedException();
    }

    return await this.authGraphqlService.validate(payload.sub);
  }
}
