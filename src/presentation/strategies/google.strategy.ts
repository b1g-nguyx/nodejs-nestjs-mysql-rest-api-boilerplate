import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { ValidateOAuthUserUseCase } from '../../application/use-cases/auth/validate-oauth-user.use-case.js';
import { OAuthProvider } from '../../shared/enums/oauth-provider.enum.js';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly validateOAuthUserUseCase: ValidateOAuthUserUseCase,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID')!,
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET')!,
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL')!,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const tokenResponse = await this.validateOAuthUserUseCase.execute({
        email: profile.emails?.[0]?.value ?? '',
        firstName: profile.name?.givenName ?? '',
        lastName: profile.name?.familyName ?? '',
        provider: OAuthProvider.GOOGLE,
        providerId: profile.id,
      });
      done(null, tokenResponse);
    } catch (error) {
      done(error as Error, undefined);
    }
  }
}
