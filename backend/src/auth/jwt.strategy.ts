import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub?: string;
  id?: string;
  email?: string;
  name?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.NEXTAUTH_SECRET ||
        'super-secret-random-string-change-me-12345',
    });
  }

  async validate(payload: JwtPayload) {
    const userId = payload.id || payload.sub || payload.email;
    if (!userId) {
      throw new UnauthorizedException('Invalid token payload');
    }

    return {
      userId,
      email: payload.email,
      name: payload.name,
    };
  }
}
