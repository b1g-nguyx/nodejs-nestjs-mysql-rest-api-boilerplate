export enum ApiMessageSuccess {
  SUCCESSFUL = 'successful',
  CREATED_SUCCESSFUL = 'created_successful',
  UPDATE_SUCCESSFUL = 'update_successful',
  DELETE_SUCCESSFUL = 'delete_successful',
}

export enum ApiMessageFail {
  FAILED = 'failed',
  INTERNAL_SERVER_ERROR = 'internal_server_error',
  USER_NOT_FOUND = 'user_not_found',
  USER_ALREADY_EXISTS = 'user_already_exists',
  INVALID_CREDENTIALS = 'invalid_credentials',
  UNAUTHORIZED = 'unauthorized',
  BAD_REQUEST = 'bad_request',
}
