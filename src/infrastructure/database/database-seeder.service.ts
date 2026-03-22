import { Injectable, OnApplicationBootstrap, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserOrmEntity } from './entities/user.orm-entity.js';
import { INJECTION_TOKENS } from '../../core/constants/injection-tokens.js';
import { IPasswordHasher } from '../../core/services/password-hasher.interface.js';
import { UserRole } from '../../shared/enums/user-role.enum.js';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class DatabaseSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async onApplicationBootstrap() {
    try {
      await this.seedUsers();
    } catch (error) {
      this.logger.error('Failed to seed database:', error);
    }
  }

  private async seedUsers() {
    const count = await this.userRepository.count();

    if (count > 0) {
      this.logger.log('Database already has users, skipping seed.');
      return;
    }

    this.logger.log('No users found in database. Seeding initial admin user...');

    const adminPassword = 'Admin123@password'; // Phù hợp với validation: >=8 ký tự, 1 hoa, 1 thường, 1 số
    const hashedPassword = await this.passwordHasher.hash(adminPassword);

    const admin = new UserOrmEntity();
    admin.id = uuidv4();
    admin.firstName = 'System';
    admin.lastName = 'Admin';
    admin.email = 'admin@lumo.com';
    admin.password = hashedPassword;
    admin.role = UserRole.ADMIN;
    admin.isActive = true;
    admin.createdAt = new Date();
    admin.updatedAt = new Date();

    await this.userRepository.save(admin);

    this.logger.log('Initial admin user seeded successfully.');
    this.logger.log(`Default credentials: admin@lumo.com / ${adminPassword}`);
  }
}
