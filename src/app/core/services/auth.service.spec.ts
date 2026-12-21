import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe iniciar sesión, guardar el token y exponer el usuario autenticado', () => {
    const mockResponse = {
      token: 'mock-token-1',
      user: { id: 1, name: 'Ana García', email: 'admin@ops.com', role: 'admin' as const },
    };

    let receivedToken: string | undefined;
    service.login({ email: 'admin@ops.com', password: 'admin123' }).subscribe((res) => {
      receivedToken = res.token;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}${environment.authLoginPath}`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'admin@ops.com', password: 'admin123' });
    req.flush(mockResponse);

    expect(receivedToken).toBe('mock-token-1');
    expect(service.getToken()).toBe('mock-token-1');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.user()?.email).toBe('admin@ops.com');

    const stored = localStorage.getItem('ops_dashboard_session');
    expect(stored).toContain('mock-token-1');
  });

  it('debe limpiar la sesión y redirigir a /login al cerrar sesión', async () => {
    // Seed session
    localStorage.setItem(
      'ops_dashboard_session',
      JSON.stringify({ token: 'abc', user: { id: 1, name: 'Ana', email: 'a@a.com', role: 'admin' } }),
    );
    // Recreate service so it reads the seeded session
    service = TestBed.inject(AuthService);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    service.logout(false);

    expect(service.getToken()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('ops_dashboard_session')).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/login'], undefined);
  });
});
