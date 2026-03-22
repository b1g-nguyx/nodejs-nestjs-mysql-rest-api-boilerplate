import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { UserResponseDto } from '../../dtos/user-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { UserNotFoundException } from '../../../core/exceptions/user-not-found.exception.js';
import { UserMapper } from '../../mappers/user.mapper.js';

@Injectable()
export class GetUserUseCase implements IUseCase<string, UserResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new UserNotFoundException();
    }
    return UserMapper.toResponseDto(user);
  }
}
