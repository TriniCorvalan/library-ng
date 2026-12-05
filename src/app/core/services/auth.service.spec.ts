import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AUTH_API_URL, AUTH_TOKEN_KEY, AUTH_USER_KEY } from '../constants/api.constants';
import { LoginResponse, Usuario } from '../models/auth.model';
import { AuthService } from './auth.service';

const usuario: Usuario = {
  id: 1,
  nombre: 'Admin',
  email: 'admin@foro.cl',
  rol: { id: 1, nombre: 'ADMIN' },
  activo: true,
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('logs in and persists token and user', () => {
    const body: LoginResponse = { token: 'jwt-token', tipo: 'Bearer', usuario };
    let response: LoginResponse | undefined;

    service.login({ email: 'admin@foro.cl', password: 'Admin123!' }).subscribe((value) => {
      response = value;
    });

    const req = http.expectOne(`${AUTH_API_URL}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(body);

    expect(response).toEqual(body);
    expect(service.getToken()).toBe('jwt-token');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.currentUser()).toEqual(usuario);
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-token');
  });

  it('registers a user without persisting session', () => {
    let response: Usuario | undefined;

    service
      .register({ nombre: 'Nueva', email: 'nueva@foro.cl', password: 'Secret123!' })
      .subscribe((value) => {
        response = value;
      });

    const req = http.expectOne(`${AUTH_API_URL}/auth/register`);
    expect(req.request.method).toBe('POST');
    req.flush(usuario);

    expect(response).toEqual(usuario);
    expect(service.isAuthenticated()).toBe(false);
  });

  it('logs out and clears storage', () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-token');
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(usuario));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);

    expect(service.isAuthenticated()).toBe(true);
    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.getToken()).toBeNull();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });

  it('ignores invalid user JSON in storage', () => {
    localStorage.setItem(AUTH_USER_KEY, '{broken');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);

    expect(service.currentUser()).toBeNull();
  });
});
