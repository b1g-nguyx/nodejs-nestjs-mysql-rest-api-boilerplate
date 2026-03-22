import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { UserRole } from '../../../shared/enums/user-role.enum.js';
import { OAuthProvider } from '../../../shared/enums/oauth-provider.enum.js';

@Entity('users')
export class UserOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'first_name', length: 100 })
  firstName!: string;

  @Column({ name: 'last_name', length: 100 })
  lastName!: string;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ type: 'varchar', nullable: true, length: 255 })
  password!: string | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @Column({
    name: 'oauth_provider',
    type: 'enum',
    enum: OAuthProvider,
    nullable: true,
  })
  oauthProvider!: OAuthProvider | null;

  @Column({ name: 'oauth_id', type: 'varchar', nullable: true, length: 255 })
  oauthId!: string | null;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
