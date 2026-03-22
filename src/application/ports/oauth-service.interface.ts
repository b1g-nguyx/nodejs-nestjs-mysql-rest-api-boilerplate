import { OAuthProvider } from '../../shared/enums/oauth-provider.enum.js';

export interface IOAuthService {
  validateOAuthUser(profile: OAuthProfile): Promise<OAuthProfile>;
}

export interface OAuthProfile {
  email: string;
  firstName: string;
  lastName: string;
  provider: OAuthProvider;
  providerId: string;
}
