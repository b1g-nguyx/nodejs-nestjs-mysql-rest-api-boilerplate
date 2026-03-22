import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { CreateUserDto } from '../../dtos/create-user.dto.js';
import { UserResponseDto } from '../../dtos/user-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { IPasswordHasher } from '../../../core/services/password-hasher.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { User } from '../../../core/entities/user.entity.js';
import { Password } from '../../../core/value-objects/password.vo.js';
import { UserAlreadyExistsException } from '../../../core/exceptions/user-already-exists.exception.js';
import { UserRole } from '../../../shared/enums/user-role.enum.js';
import { UserMapper } from '../../mappers/user.mapper.js';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreateUserUseCase implements IUseCase<CreateUserDto, UserResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute(input: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.existsByEmail(input.email);
    if (existingUser) {
      throw new UserAlreadyExistsException();
    }

    // Validate password strength via domain VO
    Password.create(input.password);

    const hashedPassword = await this.passwordHasher.hash(input.password);

    const user = User.reconstitute({
      id: uuidv4(),
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      password: hashedPassword,
      role: (input.role as UserRole) ?? UserRole.USER,
      oauthProvider: null,
      oauthId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const savedUser = await this.userRepository.save(user);
    return UserMapper.toResponseDto(savedUser);
  }
}
