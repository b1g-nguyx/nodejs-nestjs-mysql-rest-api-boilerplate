import { ApiHttpStatus } from '../../shared/enums/api-http-status.enum.js';
import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class DomainException extends Error {
  public readonly code: ApiHttpStatus;

  constructor(message: ApiMessageFail, code: ApiHttpStatus = ApiHttpStatus.BAD_REQUEST) {
    super(message);
    this.code = code;
    this.name = 'DomainException';
  }
}
