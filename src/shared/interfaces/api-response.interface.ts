import { ApiStatus } from '../enums/api-status.enum.js';
import { ApiHttpStatus } from '../enums/api-http-status.enum.js';
import { ApiMessageSuccess, ApiMessageFail } from '../enums/api-message.enum.js';

export interface ApiResponse<T> {
  status: ApiStatus;
  statusCode: ApiHttpStatus;
  data: T;
  message?: ApiMessageSuccess | ApiMessageFail | ApiMessageFail[];
  timestamp: string;
}
