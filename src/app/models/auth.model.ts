import { User } from "./user.model";

export class LoginRequest {
  email!: string;
  password!: string;

  constructor(data?: Partial<LoginRequest>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  isValid(): boolean {
    return !!(this.email && this.password);
  }
}

export class RegisterRequest {
  name!: string;
  email!: string;
  password!: string;
  role_id?: number;
  adresse?: string;
  telephone?: string;

  constructor(data?: Partial<RegisterRequest>) {
    if (data) {
      Object.assign(this, data);
    }
  }

  isValid(): boolean {
    return !!(this.name && this.email && this.password);
  }
}

export class AuthResponse {
  user!: User;
  token!: string;

  constructor(data?: Partial<AuthResponse>) {
    if (data) {
      Object.assign(this, data);
      if (data.user) {
        this.user = new User(data.user);
      }
    }
  }
}
