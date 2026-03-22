import { Module, Global } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseModule } from './database/database.module.js';
import { BcryptPasswordHasherService } from './services/bcrypt-password-hasher.service.js';
import { JwtTokenService } from './services/jwt-token.service.js';
import { INJECTION_TOKENS } from '../core/constants/injection-tokens.js';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): JwtModuleOptions =>
        ({
          secret: configService.get<string>('JWT_SECRET'),
          signOptions: {
            expiresIn: configService.get<string>('JWT_EXPIRATION', '15m'),
          },
        }) as JwtModuleOptions,
    }),
  ],
  providers: [
    {
      provide: INJECTION_TOKENS.PASSWORD_HASHER,
      useClass: BcryptPasswordHasherService,
    },
    {
      provide: INJECTION_TOKENS.TOKEN_SERVICE,
      useClass: JwtTokenService,
    },
  ],
  exports: [
    DatabaseModule,
    JwtModule,
    INJECTION_TOKENS.PASSWORD_HASHER,
    INJECTION_TOKENS.TOKEN_SERVICE,
  ],
})
export class InfrastructureModule {}
