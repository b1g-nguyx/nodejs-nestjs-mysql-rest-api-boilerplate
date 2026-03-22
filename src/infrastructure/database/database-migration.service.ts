import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseMigrationService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseMigrationService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    try {
      this.logger.log('Checking for pending migrations...');

      const pendingMigrations = await this.dataSource.showMigrations();

      if (pendingMigrations) {
        this.logger.log('Pending migrations found. Running migrations...');
        const executedMigrations = await this.dataSource.runMigrations({
          transaction: 'each',
        });

        if (executedMigrations.length > 0) {
          this.logger.log(`Successfully executed ${executedMigrations.length} migration(s):`);
          executedMigrations.forEach((migration) => {
            this.logger.log(`  ✔ ${migration.name}`);
          });
        }
      } else {
        this.logger.log('No pending migrations. Database is up to date.');
      }
    } catch (error) {
      this.logger.error('Migration failed! Application may have an inconsistent database schema.');
      this.logger.error(error);
      throw error;
    }
  }
}
