import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { LoginUseCase } from '../../application/use-cases/auth/login.use-case.js';
import { RegisterUseCase } from '../../application/use-cases/auth/register.use-case.js';
import { RefreshTokenUseCase } from '../../application/use-cases/auth/refresh-token.use-case.js';
import { ValidateOAuthUserUseCase } from '../../application/use-cases/auth/validate-oauth-user.use-case.js';
import { AuthController } from '../../presentation/controllers/auth.controller.js';
import { JwtStrategy } from '../../presentation/strategies/jwt.strategy.js';
import { GoogleStrategy } from '../../presentation/strategies/google.strategy.js';
import { GithubStrategy } from '../../presentation/strategies/github.strategy.js';
import { UserModule } from '../user/user.module.js';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' }), UserModule],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    RegisterUseCase,
    RefreshTokenUseCase,
    ValidateOAuthUserUseCase,
    JwtStrategy,
    GoogleStrategy,
    GithubStrategy,
  ],
})
export class AuthModule {}
