import { DomainException } from './domain.exception.js';
import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class InvalidCredentialsException extends DomainException {
  constructor() {
    super(ApiMessageFail.INVALID_CREDENTIALS, ApiHttpStatus.UNAUTHORIZED);
    this.name = 'InvalidCredentialsException';
  }
}
