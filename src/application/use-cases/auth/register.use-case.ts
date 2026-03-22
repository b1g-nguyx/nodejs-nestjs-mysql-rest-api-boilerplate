import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { RegisterDto } from '../../dtos/register.dto.js';
import { TokenResponseDto } from '../../dtos/token-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { IPasswordHasher } from '../../../core/services/password-hasher.interface.js';
import { ITokenService } from '../../ports/token-service.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { User } from '../../../core/entities/user.entity.js';
import { Password } from '../../../core/value-objects/password.vo.js';
import { UserAlreadyExistsException } from '../../../core/exceptions/user-already-exists.exception.js';
import { UserRole } from '../../../shared/enums/user-role.enum.js';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RegisterUseCase implements IUseCase<RegisterDto, TokenResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(INJECTION_TOKENS.TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: RegisterDto): Promise<TokenResponseDto> {
    const existingUser = await this.userRepository.existsByEmail(input.email);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    // Validate password strength
    Password.create(input.password);

    const hashedPassword = await this.passwordHasher.hash(input.password);

    const user = User.reconstitute({
      id: uuidv4(),
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      password: hashedPassword,
      role: UserRole.USER,
      oauthProvider: null,
      oauthId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const savedUser = await this.userRepository.save(user);

    const payload = {
      sub: savedUser.id,
      email: savedUser.email.getValue(),
      role: savedUser.role,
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
