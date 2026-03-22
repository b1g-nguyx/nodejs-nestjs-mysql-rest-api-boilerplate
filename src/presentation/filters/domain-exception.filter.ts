import { ExceptionFilter, Catch, ArgumentsHost, Logger } from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../../core/exceptions/domain.exception.js';
import { ApiStatus } from '../../shared/enums/api-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(exception: DomainException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status = exception.code;
    const message = exception.message as ApiMessageFail;

    this.logger.warn(`Domain exception: ${message} (Status: ${status})`);

    response.status(status).json({
      status: ApiStatus.FAIL,
      statusCode: status,
      data: null,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
