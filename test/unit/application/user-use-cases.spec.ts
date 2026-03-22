import { CreateUserUseCase } from '../../../src/application/use-cases/user/create-user.use-case.js';
import { GetUserUseCase } from '../../../src/application/use-cases/user/get-user.use-case.js';
import { GetAllUsersUseCase } from '../../../src/application/use-cases/user/get-all-users.use-case.js';
import { UpdateUserUseCase } from '../../../src/application/use-cases/user/update-user.use-case.js';
import { DeleteUserUseCase } from '../../../src/application/use-cases/user/delete-user.use-case.js';
import { MockUserRepository } from '../../mocks/mock-user.repository.js';
import { MockPasswordHasher } from '../../mocks/mock-password-hasher.js';
import { UserAlreadyExistsException } from '../../../src/core/exceptions/user-already-exists.exception.js';
import { UserNotFoundException } from '../../../src/core/exceptions/user-not-found.exception.js';
import { User } from '../../../src/core/entities/user.entity.js';
import { UserRole } from '../../../src/shared/enums/user-role.enum.js';

describe('User Use Cases', () => {
  let userRepository: MockUserRepository;
  let passwordHasher: MockPasswordHasher;

  beforeEach(() => {
    userRepository = new MockUserRepository();
    passwordHasher = new MockPasswordHasher();
  });

  describe('CreateUserUseCase', () => {
    let useCase: CreateUserUseCase;

    beforeEach(() => {
      useCase = new CreateUserUseCase(userRepository, passwordHasher);
    });

    it('should create a user successfully', async () => {
      const result = await useCase.execute({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Doe');
      expect(result.email).toBe('john@example.com');
      expect(result.role).toBe(UserRole.USER);
      expect(result.isActive).toBe(true);
      expect(result.id).toBeDefined();
    });

    it('should throw UserAlreadyExistsException if email exists', async () => {
      const existingUser = User.reconstitute({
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
      userRepository.seed([existingUser]);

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

  describe('GetUserUseCase', () => {
    let useCase: GetUserUseCase;

    beforeEach(() => {
      useCase = new GetUserUseCase(userRepository);
    });

    it('should return a user by id', async () => {
      const user = User.reconstitute({
        id: 'test-id',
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

      const result = await useCase.execute('test-id');
      expect(result.id).toBe('test-id');
      expect(result.firstName).toBe('John');
    });

    it('should throw UserNotFoundException if user not found', async () => {
      await expect(useCase.execute('nonexistent')).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('GetAllUsersUseCase', () => {
    let useCase: GetAllUsersUseCase;

    beforeEach(() => {
      useCase = new GetAllUsersUseCase(userRepository);
    });

    it('should return all users', async () => {
      const user1 = User.reconstitute({
        id: 'id-1',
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
      const user2 = User.reconstitute({
        id: 'id-2',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        password: 'hashed',
        role: UserRole.ADMIN,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      userRepository.seed([user1, user2]);

      const result = await useCase.execute();
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no users', async () => {
      const result = await useCase.execute();
      expect(result).toHaveLength(0);
    });
  });

  describe('UpdateUserUseCase', () => {
    let useCase: UpdateUserUseCase;

    beforeEach(() => {
      useCase = new UpdateUserUseCase(userRepository);
    });

    it('should update user profile', async () => {
      const user = User.reconstitute({
        id: 'test-id',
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
        id: 'test-id',
        dto: { firstName: 'Jane' },
      });

      expect(result.firstName).toBe('Jane');
      expect(result.lastName).toBe('Doe');
    });

    it('should throw UserNotFoundException if user not found', async () => {
      await expect(
        useCase.execute({ id: 'nonexistent', dto: { firstName: 'Jane' } }),
      ).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('DeleteUserUseCase', () => {
    let useCase: DeleteUserUseCase;

    beforeEach(() => {
      useCase = new DeleteUserUseCase(userRepository);
    });

    it('should delete a user', async () => {
      const user = User.reconstitute({
        id: 'test-id',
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

      await useCase.execute('test-id');
      const allUsers = await userRepository.findAll();
      expect(allUsers).toHaveLength(0);
    });

    it('should throw UserNotFoundException if user not found', async () => {
      await expect(useCase.execute('nonexistent')).rejects.toThrow(UserNotFoundException);
    });
  });
});
