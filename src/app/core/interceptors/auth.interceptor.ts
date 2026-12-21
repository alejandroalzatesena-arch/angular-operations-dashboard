import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotificationService);

  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const token = auth.getToken();

  const authReq =
    isApiRequest && token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        // Don't double-handle the login call itself
        const isLogin = req.url.includes(environment.authLoginPath);
        if (!isLogin) {
          notify.warning('Tu sesión expiró. Por favor inicia sesión nuevamente.');
          auth.handleSessionExpired();
        }
      }
      return throwError(() => error);
    }),
  );
};
