export type UpdateNotice = {
  type: 'info' | 'success' | 'error';
  text: string;
} | null;
