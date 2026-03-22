import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { UpdateUserDto } from '../../dtos/update-user.dto.js';
import { UserResponseDto } from '../../dtos/user-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { UserNotFoundException } from '../../../core/exceptions/user-not-found.exception.js';
import { UserMapper } from '../../mappers/user.mapper.js';

export interface UpdateUserInput {
  id: string;
  dto: UpdateUserDto;
}

@Injectable()
export class UpdateUserUseCase implements IUseCase<UpdateUserInput, UserResponseDto> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(input: UpdateUserInput): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(input.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const updatedUser = user.updateProfile({
      firstName: input.dto.firstName,
      lastName: input.dto.lastName,
    });

    const savedUser = await this.userRepository.save(updatedUser);
    return UserMapper.toResponseDto(savedUser);
  }
}
