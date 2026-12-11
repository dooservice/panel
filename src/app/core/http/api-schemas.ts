import type { components } from './api-types';

export type Api<K extends keyof components['schemas']> = components['schemas'][K];

export type MissingFields<Local, Remote> = Exclude<keyof Local, keyof Remote>;

/**
 * Fails to compile when the API stops sending a field: `const conforms: Conforms<Local,
 * Api<'Name'>> = true`. Checks names only, so local types can narrow `string` to unions.
 */
export type Conforms<Local, Remote> =
  MissingFields<Local, Remote> extends never ? true : ['The API no longer sends these fields:', MissingFields<Local, Remote>];
