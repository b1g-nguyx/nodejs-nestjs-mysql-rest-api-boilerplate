import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';

import { Response } from 'express';
import { ApiStatus } from '../../shared/enums/api-status.enum.js';
import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = ApiHttpStatus.INTERNAL_SERVER_ERROR;
    let message: ApiMessageFail | ApiMessageFail[] = ApiMessageFail.INTERNAL_SERVER_ERROR;

    if (exception instanceof HttpException) {
      status = exception.getStatus() as ApiHttpStatus;
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? (exceptionResponse as ApiMessageFail)
          : (exceptionResponse as { message?: ApiMessageFail | ApiMessageFail[] }).message ||
            ApiMessageFail.BAD_REQUEST;
    }

    if (status === ApiHttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        'Unhandled exception',
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({
      status: ApiStatus.FAIL,
      statusCode: status,
      data: null,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
