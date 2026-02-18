import type { ApiResponseWrapper } from '../types'
import { ApiError } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://secure-drop.localhost/api/v1'

/**
 * API client abstraction for communicating with the Secure Drop backend.
 * Handles request formatting, response unwrapping, and error mapping.
 */
export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  /**
   * Make an HTTP request and unwrap the Laravel API response envelope.
   * The backend returns { success, message, data } — we extract `data`.
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      let errorMessage: string | undefined
      let errorDetails: Record<string, string[]> | undefined

      try {
        const errorData = await response.json()
        errorMessage = errorData?.message
        errorDetails = errorData?.details
      } catch {
        // Response body is not JSON
      }

      throw new ApiError(response.status, errorMessage, errorDetails)
    }

    const json: ApiResponseWrapper<T> = await response.json()
    return json.data
  }

  get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'GET',
    })
  }

  post<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  put<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestInit
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'DELETE',
    })
  }
}

export const apiClient = new ApiClient()
