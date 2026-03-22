import { DomainException } from './domain.exception.js';
import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class UserNotFoundException extends DomainException {
  constructor() {
    super(ApiMessageFail.USER_NOT_FOUND, ApiHttpStatus.NOT_FOUND);
    this.name = 'UserNotFoundException';
  }
}
