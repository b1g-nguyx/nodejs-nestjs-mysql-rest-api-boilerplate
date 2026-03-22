import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { UserResponseDto } from '../../dtos/user-response.dto.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { UserMapper } from '../../mappers/user.mapper.js';

@Injectable()
export class GetAllUsersUseCase implements IUseCase<void, UserResponseDto[]> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(): Promise<UserResponseDto[]> {
    const users = await this.userRepository.findAll();
    return users.map((u) => UserMapper.toResponseDto(u));
  }
}
