import { DomainException } from './domain.exception.js';
import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class UserAlreadyExistsException extends DomainException {
  constructor() {
    super(ApiMessageFail.USER_ALREADY_EXISTS, ApiHttpStatus.CONFLICT);
    this.name = 'UserAlreadyExistsException';
  }
}
