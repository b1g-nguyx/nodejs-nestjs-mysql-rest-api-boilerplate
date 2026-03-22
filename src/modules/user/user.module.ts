import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserOrmEntity } from '../../infrastructure/database/entities/user.orm-entity.js';
import { UserTypeOrmRepository } from '../../infrastructure/database/repositories/user-typeorm.repository.js';
import { INJECTION_TOKENS } from '../../core/constants/injection-tokens.js';
import { CreateUserUseCase } from '../../application/use-cases/user/create-user.use-case.js';
import { GetUserUseCase } from '../../application/use-cases/user/get-user.use-case.js';
import { GetAllUsersUseCase } from '../../application/use-cases/user/get-all-users.use-case.js';
import { UpdateUserUseCase } from '../../application/use-cases/user/update-user.use-case.js';
import { DeleteUserUseCase } from '../../application/use-cases/user/delete-user.use-case.js';
import { UserController } from '../../presentation/controllers/user.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  controllers: [UserController],
  providers: [
    {
      provide: INJECTION_TOKENS.USER_REPOSITORY,
      useClass: UserTypeOrmRepository,
    },
    CreateUserUseCase,
    GetUserUseCase,
    GetAllUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
  exports: [INJECTION_TOKENS.USER_REPOSITORY],
})
export class UserModule {}
