import { BaseEntity } from './base.entity.js';
import { Email } from '../value-objects/email.vo.js';
import { Password } from '../value-objects/password.vo.js';
import { UserRole } from '../../shared/enums/user-role.enum.js';
import { OAuthProvider } from '../../shared/enums/oauth-provider.enum.js';

export class User extends BaseEntity {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: Email;
  readonly password: Password | null;
  readonly role: UserRole;
  readonly oauthProvider: OAuthProvider | null;
  readonly oauthId: string | null;
  readonly isActive: boolean;

  private constructor(props: {
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
    password: Password | null;
    role: UserRole;
    oauthProvider: OAuthProvider | null;
    oauthId: string | null;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.email = props.email;
    this.password = props.password;
    this.role = props.role;
    this.oauthProvider = props.oauthProvider;
    this.oauthId = props.oauthId;
    this.isActive = props.isActive;
  }

  static create(props: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: UserRole;
  }): User {
    return new User({
      id: props.id,
      firstName: props.firstName,
      lastName: props.lastName,
      email: Email.create(props.email),
      password: Password.create(props.password),
      role: props.role ?? UserRole.USER,
      oauthProvider: null,
      oauthId: null,
      isActive: true,
    });
  }

  static createOAuthUser(props: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    oauthProvider: OAuthProvider;
    oauthId: string;
  }): User {
    return new User({
      id: props.id,
      firstName: props.firstName,
      lastName: props.lastName,
      email: Email.create(props.email),
      password: null,
      role: UserRole.USER,
      oauthProvider: props.oauthProvider,
      oauthId: props.oauthId,
      isActive: true,
    });
  }

  static reconstitute(props: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string | null;
    role: UserRole;
    oauthProvider: OAuthProvider | null;
    oauthId: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): User {
    return new User({
      id: props.id,
      firstName: props.firstName,
      lastName: props.lastName,
      email: Email.create(props.email),
      password: props.password ? Password.fromHashed(props.password) : null,
      role: props.role,
      oauthProvider: props.oauthProvider,
      oauthId: props.oauthId,
      isActive: props.isActive,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  updateProfile(props: { firstName?: string; lastName?: string }): User {
    return new User({
      id: this.id,
      firstName: props.firstName ?? this.firstName,
      lastName: props.lastName ?? this.lastName,
      email: this.email,
      password: this.password,
      role: this.role,
      oauthProvider: this.oauthProvider,
      oauthId: this.oauthId,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }

  deactivate(): User {
    return new User({
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      role: this.role,
      oauthProvider: this.oauthProvider,
      oauthId: this.oauthId,
      isActive: false,
      createdAt: this.createdAt,
      updatedAt: new Date(),
    });
  }
}
