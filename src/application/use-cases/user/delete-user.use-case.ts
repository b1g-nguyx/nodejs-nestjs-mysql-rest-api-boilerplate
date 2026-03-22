import { Inject, Injectable } from '@nestjs/common';
import { IUseCase } from '../../interfaces/use-case.interface.js';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { INJECTION_TOKENS } from '../../../core/constants/injection-tokens.js';
import { UserNotFoundException } from '../../../core/exceptions/user-not-found.exception.js';

@Injectable()
export class DeleteUserUseCase implements IUseCase<string, void> {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new UserNotFoundException();
    }
    await this.userRepository.delete(id);
  }
}
