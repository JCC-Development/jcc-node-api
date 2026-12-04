export interface ApiResponse<T> {
  ok: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  ok: false;
  message: string;
  errors: unknown[];
}
