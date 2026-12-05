import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let auth: { login: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    auth = { login: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('marks the form as touched when invalid', () => {
    const component = fixture.componentInstance as unknown as {
      submit: () => void;
      form: { invalid: boolean; markAllAsTouched: () => void; controls: Record<string, { touched: boolean }> };
    };
    component.submit();
    expect(component.form.controls['email'].touched).toBe(true);
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('navigates to libros after a successful login', () => {
    auth.login.mockReturnValue(of({ token: 't', tipo: 'Bearer', usuario: { id: 1 } }));
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: object) => void };
      submit: () => void;
    };

    component.form.setValue({ email: 'admin@foro.cl', password: 'Admin123!' });
    component.submit();

    expect(auth.login).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/libros');
  });

  it('shows an error when login fails', () => {
    auth.login.mockReturnValue(throwError(() => new Error('unauthorized')));
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: object) => void };
      submit: () => void;
      error: () => string | null;
      submitting: () => boolean;
    };

    component.form.setValue({ email: 'admin@foro.cl', password: 'bad' });
    component.submit();

    expect(component.submitting()).toBe(false);
    expect(component.error()).toContain('Credenciales inválidas');
  });
});
