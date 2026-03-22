import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserOrmEntity } from './entities/user.orm-entity.js';
import { DatabaseSeederService } from './database-seeder.service.js';
import { DatabaseMigrationService } from './database-migration.service.js';
import * as mysql from 'mysql2/promise';
import { join } from 'path';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const dbHost = configService.get<string>('DB_HOST', 'localhost');
        const dbPort = configService.get<number>('DB_PORT', 3306);
        const dbUser = configService.get<string>('DB_USERNAME', 'lumo');
        const dbPassword = configService.get<string>('DB_PASSWORD', 'lumo_password');
        const dbName = configService.get<string>('DB_DATABASE', 'lumo');

        // Automatically create database if not exists
        try {
          const connection = await mysql.createConnection({
            host: dbHost,
            port: dbPort,
            user: dbUser,
            password: dbPassword,
          });
          await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
          await connection.end();
        } catch (error) {
          console.error('Error creating database:', error);
        }

        return {
          type: 'mysql' as const,
          host: dbHost,
          port: dbPort,
          username: dbUser,
          password: dbPassword,
          database: dbName,
          entities: [UserOrmEntity],
          migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
          synchronize: false,
          migrationsRun: false, // We run migrations manually via DatabaseMigrationService
          logging: configService.get<string>('APP_ENV') === 'development',
        };
      },
    }),
    TypeOrmModule.forFeature([UserOrmEntity]),
  ],
  // DatabaseMigrationService MUST be before DatabaseSeederService
  // so migrations run first, then seeder inserts data
  providers: [DatabaseMigrationService, DatabaseSeederService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {
  constructor(
    private readonly migrationService: DatabaseMigrationService,
    private readonly seederService: DatabaseSeederService,
  ) {}
}
