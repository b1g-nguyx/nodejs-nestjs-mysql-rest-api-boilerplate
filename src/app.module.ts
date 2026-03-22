import { Module } from '@nestjs/common';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { InfrastructureModule } from './infrastructure/infrastructure.module.js';
import { UserModule } from './modules/user/user.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard.js';
import { RolesGuard } from './presentation/guards/roles.guard.js';
import { DomainExceptionFilter } from './presentation/filters/domain-exception.filter.js';
import { AllExceptionsFilter } from './presentation/filters/all-exceptions.filter.js';
import { TransformInterceptor } from './presentation/interceptors/transform.interceptor.js';
import { LoggingInterceptor } from './presentation/interceptors/logging.interceptor.js';

@Module({
  imports: [InfrastructureModule, UserModule, AuthModule],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
