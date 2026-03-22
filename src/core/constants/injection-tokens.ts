export const INJECTION_TOKENS = {
  USER_REPOSITORY: Symbol('IUserRepository'),
  PASSWORD_HASHER: Symbol('IPasswordHasher'),
  TOKEN_SERVICE: Symbol('ITokenService'),
  OAUTH_SERVICE: Symbol('IOAuthService'),
} as const;
