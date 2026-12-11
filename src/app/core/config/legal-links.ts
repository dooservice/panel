export type LegalPage = 'terms' | 'privacy' | 'refunds' | 'complaints';

const WEBSITE_URL = 'https://dooservice.sh';

const SPANISH_PATHS: Record<LegalPage, string> = {
  terms: '/es/terminos',
  privacy: '/es/privacidad',
  refunds: '/es/reembolsos',
  complaints: '/es/libro-de-reclamaciones',
};

const ENGLISH_PATHS: Record<LegalPage, string> = {
  terms: '/terms',
  privacy: '/privacy',
  refunds: '/refunds',
  complaints: '/complaints-book',
};

/** The website's legal pages, in Spanish for Spanish speakers and in English for everyone else. */
export class LegalLinks {
  static urlFor(page: LegalPage, language: string): string {
    const paths = language.startsWith('es') ? SPANISH_PATHS : ENGLISH_PATHS;
    return `${WEBSITE_URL}${paths[page]}`;
  }
}
