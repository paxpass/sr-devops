import { apiClient } from '../lib/api'
import type {
  CreateSecretPayload,
  CreateSecretResponse,
  SecretResponse,
} from '../types'

export const secretService = {
  /**
   * Create a new secret
   */
  async createSecret(payload: CreateSecretPayload): Promise<CreateSecretResponse> {
    return apiClient.post<CreateSecretResponse>('/secrets', payload)
  },

  /**
   * View a secret by ID
   */
  async viewSecret(id: string): Promise<SecretResponse> {
    return apiClient.get<SecretResponse>(`/secrets/${id}`)
  },
}
