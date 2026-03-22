import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../../shared/interfaces/api-response.interface.js';
import { ApiStatus } from '../../shared/enums/api-status.enum.js';
import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageSuccess } from '../../shared/enums/api-message.enum.js';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse<Response>();
    const statusCode = response.statusCode as ApiHttpStatus;

    return next.handle().pipe(
      map((data: T) => ({
        status: ApiStatus.SUCCESS,
        statusCode,
        data,
        message: ApiMessageSuccess.SUCCESSFUL,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
