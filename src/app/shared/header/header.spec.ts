import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { Header } from './header';

describe('Header', () => {
  async function setup(authenticated: boolean): Promise<{
    fixture: ComponentFixture<Header>;
    auth: {
      isAuthenticated: ReturnType<typeof vi.fn>;
      currentUser: ReturnType<typeof vi.fn>;
      logout: ReturnType<typeof vi.fn>;
    };
    router: Router;
  }> {
    const auth = {
      isAuthenticated: vi.fn().mockReturnValue(authenticated),
      currentUser: vi.fn().mockReturnValue(authenticated ? { nombre: 'Admin' } : null),
      logout: vi.fn(),
    };

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();

    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    return { fixture, auth, router: TestBed.inject(Router) };
  }

  it('shows login link when anonymous', async () => {
    const { fixture } = await setup(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Iniciar sesión');
  });

  it('shows user actions when authenticated', async () => {
    const { fixture } = await setup(true);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Admin');
    expect(compiled.textContent).toContain('Nuevo libro');
    expect(compiled.textContent).toContain('Cerrar sesión');
  });

  it('logs out and navigates to libros', async () => {
    const { fixture, auth, router } = await setup(true);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const component = fixture.componentInstance as unknown as { logout: () => void };
    component.logout();

    expect(auth.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/libros']);
  });
});
