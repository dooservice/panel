import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../config/app-config';
import { API_PATH } from './http.constants';

/**
 * Sends a request written against the API's routes (`/projects`) to this installation's API,
 * with the session cookie. Absolute addresses go out untouched.
 */
@Service({ autoProvided: false })
export class ApiRequestInterceptor implements HttpInterceptor {
  private readonly config = inject(AppConfig);

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!request.url.startsWith('/')) {
      return next.handle(request);
    }
    return next.handle(request.clone({
      url: `${this.config.apiUrl}${API_PATH}${request.url}`,
      withCredentials: true,
    }));
  }
}
