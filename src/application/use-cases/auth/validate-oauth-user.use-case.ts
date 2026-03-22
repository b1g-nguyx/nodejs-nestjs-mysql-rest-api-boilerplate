import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { OAuthProfile } from '../../ports/oauth-service.interface.js';
import { TokenResponseDto } from '../../dtos/token-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { ITokenService } from '../../ports/token-service.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { User } from '../../../core/entities/user.entity.js';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ValidateOAuthUserUseCase implements IUseCase<OAuthProfile, TokenResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(INJECTION_TOKENS.TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: OAuthProfile): Promise<TokenResponseDto> {
    let user = await this.userRepository.findByOAuthId(input.provider, input.providerId);

    if (!user) {
      // Check if user exists with same email
      user = await this.userRepository.findByEmail(input.email);

      if (!user) {
        // Create new OAuth user
        user = User.createOAuthUser({
          id: uuidv4(),
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          oauthProvider: input.provider,
          oauthId: input.providerId,
        });
        user = await this.userRepository.save(user);
      }
    }

    const payload = {
      sub: user.id,
      email: user.email.getValue(),
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken(payload),
      this.tokenService.generateRefreshToken(payload),
    ]);

    const response = new TokenResponseDto();
    response.accessToken = accessToken;
    response.refreshToken = refreshToken;
    response.tokenType = 'Bearer';
    return response;
  }
}
