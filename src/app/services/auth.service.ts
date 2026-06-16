import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import {
  LoginCredentials,
  RegisterData,
  User,
  UserRole,
} from "../models/user.model";

interface JwtPayload {
  sub: number;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly tokenKey = "eco_token";
  private readonly usersKey = "eco_users";

  constructor(private router: Router) {
    this.ensureSeedUsers();
  }

  register(data: RegisterData): { ok: boolean; message?: string } {
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();
    const password = data.password.trim();

    if (!name || !email || !password) {
      return { ok: false, message: "Completa todos los campos." };
    }

    const users = this.getUsers();
    if (users.some((user) => user.email === email)) {
      return {
        ok: false,
        message: "Ya existe un usuario registrado con ese email.",
      };
    }

    const id = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
    users.push({ id, name, email, password, role: "usuario" });
    this.saveUsers(users);
    return { ok: true };
  }

  login(credentials: LoginCredentials): boolean {
    localStorage.removeItem(this.tokenKey);

    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password.trim();
    const users = this.getUsers();

    const user = users.find(
      (item) => item.email === email && item.password === password,
    );

    if (!user) return false;

    const payload: JwtPayload = {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      exp: new Date().getTime() + 1000 * 60 * 60 * 4,
    };

    localStorage.setItem(this.tokenKey, this.createFakeJwt(payload));
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.router.navigate(["/login"]);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    const payload = this.getPayload();
    return !!payload && payload.exp > new Date().getTime();
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === "admin";
  }

  getCurrentUser(): Omit<User, "password"> | null {
    const payload = this.getPayload();
    if (!payload || payload.exp <= new Date().getTime()) return null;

    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
  }

  getUserEmail(): string {
    return this.getCurrentUser()?.email ?? "";
  }

  getUserName(): string {
    return this.getCurrentUser()?.name ?? "";
  }

  getUsers(): User[] {
    const data = localStorage.getItem(this.usersKey);
    if (!data) return [];
    try {
      return JSON.parse(data) as User[];
    } catch {
      // If stored data is corrupted, reset to empty array
      return [];
    }
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  private getPayload(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const [, payload] = token.split(".");
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  private createFakeJwt(payload: JwtPayload): string {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = btoa(JSON.stringify(payload));
    const signature = btoa("firma-simulada-ecotasks");
    return `${header}.${body}.${signature}`;
  }

  private ensureSeedUsers(): void {
    const users = this.getUsers();

    const admin: User = {
      id: 1,
      name: "Administrador",
      email: "admin@ecotasks.com",
      password: "1234",
      role: "admin",
    };

    const adminIndex = users.findIndex(
      (user) => user.email === "admin@ecotasks.com",
    );

    if (adminIndex >= 0) {
      users[adminIndex] = {
        ...users[adminIndex],
        password: "1234",
        role: "admin",
      };
    } else {
      users.push(admin);
    }

    this.saveUsers(users);
  }
}
