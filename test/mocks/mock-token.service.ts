import {
  ITokenService,
  TokenPayload,
} from '../../src/application/ports/token-service.interface.js';

export class MockTokenService implements ITokenService {
  async generateAccessToken(payload: TokenPayload): Promise<string> {
    return Promise.resolve(`access_token_${payload.sub}`);
  }

  async generateRefreshToken(payload: TokenPayload): Promise<string> {
    return Promise.resolve(`refresh_token_${payload.sub}`);
  }

  async verifyAccessToken(token: string): Promise<TokenPayload> {
    const sub = token.replace('access_token_', '');
    return Promise.resolve({ sub, email: 'test@test.com', role: 'user' });
  }

  async verifyRefreshToken(token: string): Promise<TokenPayload> {
    const sub = token.replace('refresh_token_', '');
    return Promise.resolve({ sub, email: 'test@test.com', role: 'user' });
  }
}
