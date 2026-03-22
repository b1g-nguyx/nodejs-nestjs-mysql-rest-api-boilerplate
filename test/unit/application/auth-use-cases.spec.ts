import { LoginUseCase } from '../../../src/application/use-cases/auth/login.use-case.js';
import { RegisterUseCase } from '../../../src/application/use-cases/auth/register.use-case.js';
import { RefreshTokenUseCase } from '../../../src/application/use-cases/auth/refresh-token.use-case.js';
import { MockUserRepository } from '../../mocks/mock-user.repository.js';
import { MockPasswordHasher } from '../../mocks/mock-password-hasher.js';
import { MockTokenService } from '../../mocks/mock-token.service.js';
import { InvalidCredentialsException } from '../../../src/core/exceptions/invalid-credentials.exception.js';
import { UserAlreadyExistsException } from '../../../src/core/exceptions/user-already-exists.exception.js';
import { User } from '../../../src/core/entities/user.entity.js';
import { UserRole } from '../../../src/shared/enums/user-role.enum.js';

describe('Auth Use Cases', () => {
  let userRepository: MockUserRepository;
  let passwordHasher: MockPasswordHasher;
  let tokenService: MockTokenService;

  beforeEach(() => {
    userRepository = new MockUserRepository();
    passwordHasher = new MockPasswordHasher();
    tokenService = new MockTokenService();
  });

  describe('LoginUseCase', () => {
    let useCase: LoginUseCase;

    beforeEach(() => {
      useCase = new LoginUseCase(userRepository, passwordHasher, tokenService);
    });

    it('should return tokens for valid credentials', async () => {
      const user = User.reconstitute({
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'hashed_StrongPass1',
        role: UserRole.USER,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userRepository.seed([user]);

      const result = await useCase.execute({
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.tokenType).toBe('Bearer');
    });

    it('should throw InvalidCredentialsException for wrong password', async () => {
      const user = User.reconstitute({
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'hashed_StrongPass1',
        role: UserRole.USER,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userRepository.seed([user]);

      await expect(
        useCase.execute({ email: 'john@example.com', password: 'WrongPass1' }),
      ).rejects.toThrow(InvalidCredentialsException);
    });

    it('should throw InvalidCredentialsException for non-existent user', async () => {
      await expect(
        useCase.execute({ email: 'nobody@example.com', password: 'StrongPass1' }),
      ).rejects.toThrow(InvalidCredentialsException);
    });
  });

  describe('RegisterUseCase', () => {
    let useCase: RegisterUseCase;

    beforeEach(() => {
      useCase = new RegisterUseCase(userRepository, passwordHasher, tokenService);
    });

    it('should register a new user and return tokens', async () => {
      const result = await useCase.execute({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.tokenType).toBe('Bearer');
    });

    it('should throw UserAlreadyExistsException if email exists', async () => {
      const user = User.reconstitute({
        id: 'existing-id',
        firstName: 'Existing',
        lastName: 'User',
        email: 'john@example.com',
        password: 'hashed',
        role: UserRole.USER,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userRepository.seed([user]);

      await expect(
        useCase.execute({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          password: 'StrongPass1',
        }),
      ).rejects.toThrow(UserAlreadyExistsException);
    });
  });

  describe('RefreshTokenUseCase', () => {
    let useCase: RefreshTokenUseCase;

    beforeEach(() => {
      useCase = new RefreshTokenUseCase(tokenService, userRepository);
    });

    it('should return new tokens for valid refresh token', async () => {
      const user = User.reconstitute({
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'hashed',
        role: UserRole.USER,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userRepository.seed([user]);

      const result = await useCase.execute({
        refreshToken: 'refresh_token_user-id',
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });
  });
});
