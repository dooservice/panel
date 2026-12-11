import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {
  ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules, provideRouter, withComponentInputBinding, withPreloading, withViewTransitions,
} from '@angular/router';
import { provideTanStackQuery } from '@tanstack/angular-query';
import { routes } from './app.routes';
import { AppConfig } from './core/config/app-config';
import { ApiRequestInterceptor } from './core/http/api-request-interceptor';
import { QueryClientFactory } from './core/query/query-client-factory';
import { Translations } from './core/i18n/translations';
import { Theme } from './core/theme/theme';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withPreloading(PreloadAllModules),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: ApiRequestInterceptor, multi: true },
    provideTanStackQuery(() => inject(QueryClientFactory).create()),
    provideAppInitializer(() => inject(AppConfig).load()),
    provideAppInitializer(() => inject(Translations).load()),
    provideAppInitializer(() => inject(Theme).start()),
  ],
};
