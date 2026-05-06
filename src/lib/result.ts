export type AppError = {
  code: string;
  message: string;
};

export type AppResult<T> =
  | { success: true; data: T }
  | { success: false; error: AppError };

export function ok<T>(data: T): AppResult<T> {
  return { success: true, data };
}

export function fail(code: string, message: string): AppResult<never> {
  return { success: false, error: { code, message } };
}
