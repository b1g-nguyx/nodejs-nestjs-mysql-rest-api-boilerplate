import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { RefreshTokenDto } from '../../dtos/refresh-token.dto.js';
import { TokenResponseDto } from '../../dtos/token-response.dto.js';
import { ITokenService } from '../../ports/token-service.interface.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { InvalidCredentialsException } from '../../../core/exceptions/invalid-credentials.exception.js';

@Injectable()
export class RefreshTokenUseCase implements IUseCase<RefreshTokenDto, TokenResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: RefreshTokenDto): Promise<TokenResponseDto> {
    let payload: { sub: string };
    try {
      payload = (await this.tokenService.verifyRefreshToken(input.refreshToken)) as { sub: string };
    } catch {
      throw new InvalidCredentialsException();
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new InvalidCredentialsException();
    }

    const newPayload = {
      sub: user.id,
      email: user.email.getValue(),
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateAccessToken(newPayload),
      this.tokenService.generateRefreshToken(newPayload),
    ]);

    const response = new TokenResponseDto();
    response.accessToken = accessToken;
    response.refreshToken = refreshToken;
    response.tokenType = 'Bearer';
    return response;
  }
}
