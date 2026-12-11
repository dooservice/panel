import type { Failure } from './failure.model';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: Failure,
    message: string,
  ) {
    super(message);
  }

  static from(error: unknown): ApiError | null {
    return error instanceof ApiError ? error : null;
  }
}
