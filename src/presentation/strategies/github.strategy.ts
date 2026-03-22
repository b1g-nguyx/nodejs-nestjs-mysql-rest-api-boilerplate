import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-github2';
import { ConfigService } from '@nestjs/config';
import { ValidateOAuthUserUseCase } from '../../application/use-cases/auth/validate-oauth-user.use-case.js';
import { OAuthProvider } from '../../shared/enums/oauth-provider.enum.js';

type DoneCallback = (err: Error | null, user?: any) => void;

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    configService: ConfigService,
    private readonly validateOAuthUserUseCase: ValidateOAuthUserUseCase,
  ) {
    super({
      clientID: configService.get<string>('GITHUB_CLIENT_ID')!,
      clientSecret: configService.get<string>('GITHUB_CLIENT_SECRET')!,
      callbackURL: configService.get<string>('GITHUB_CALLBACK_URL')!,
      scope: ['user:email'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: DoneCallback,
  ): Promise<void> {
    try {
      const email = profile.emails?.[0]?.value ?? '';
      const nameParts = (profile.displayName ?? '').split(' ');
      const tokenResponse = await this.validateOAuthUserUseCase.execute({
        email,
        firstName: nameParts[0] ?? '',
        lastName: nameParts.slice(1).join(' ') ?? '',
        provider: OAuthProvider.GITHUB,
        providerId: profile.id,
      });
      done(null, tokenResponse);
    } catch (error) {
      done(error as Error);
    }
  }
}
