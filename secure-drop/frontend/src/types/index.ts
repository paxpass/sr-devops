export interface Secret {
  id: string;
  text: string;
  remainingViews: number;
  maxViews: number;
  expiresAt?: string | null;
}

export interface CreateSecretPayload {
  text: string;
  ttlSeconds?: number;
  maxViews?: number;
}

export interface CreateSecretResponse {
  id: string;
  expiresAt?: string | null;
  remainingViews: number;
  maxViews: number;
}

export interface SecretResponse {
  id: string;
  text: string;
  remainingViews: number;
  maxViews: number;
  expiresAt?: string | null;
}

/** Wrapper shape returned by the Laravel API */
export interface ApiResponseWrapper<T> {
  success: boolean;
  message: string | null;
  data: T;
  code?: number;
  details?: Record<string, string[]>;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: number;
  details?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public serverMessage?: string,
    public details?: Record<string, string[]>
  ) {
    super(serverMessage || `API Error: ${status}`)
    this.name = 'ApiError'
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

export interface ActivityItem {
  id: string;
  url: string;
  createdAt: number;
  ttlSeconds?: number;
  maxViews?: number;
}
