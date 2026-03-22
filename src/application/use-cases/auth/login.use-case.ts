import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { LoginDto } from '../../dtos/login.dto.js';
import { TokenResponseDto } from '../../dtos/token-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { IPasswordHasher } from '../../../core/services/password-hasher.interface.js';
import { ITokenService } from '../../ports/token-service.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { InvalidCredentialsException } from '../../../core/exceptions/invalid-credentials.exception.js';

@Injectable()
export class LoginUseCase implements IUseCase<LoginDto, TokenResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(INJECTION_TOKENS.TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: LoginDto): Promise<TokenResponseDto> {
    const user = await this.userRepository.findByEmail(input.email);
    if (!user || !user.password) {
      throw new InvalidCredentialsException();
    }

    const isPasswordValid = await this.passwordHasher.compare(
      input.password,
      user.password.getValue(),
    );
    if (!isPasswordValid) {
      throw new InvalidCredentialsException();
    }

    const payload = { sub: user.id, email: user.email.getValue(), role: user.role };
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
