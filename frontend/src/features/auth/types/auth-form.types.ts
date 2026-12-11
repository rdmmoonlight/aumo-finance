export type AuthMode = 'login' | 'register';

export interface AuthErrorPayload {
  status?: number | string;
  data?: {
    message?: string;
    title?: string;
    lockoutEnd?: string;
  };
}
