import { useMutation, useQueryClient } from '@tanstack/react-query'
import { secretService } from '../services/secretService'
import type { CreateSecretPayload } from '../types'
import { ApiError } from '../types'

export function useCreateSecret() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateSecretPayload) =>
      secretService.createSecret(payload),
    onSuccess: () => {
      // Invalidate any relevant queries if needed
      queryClient.invalidateQueries({ queryKey: ['secrets'] })
    },
    onError: (error: unknown) => {
      // Error handling is done at component level
      if (error instanceof ApiError) {
        // Typed error handling
      }
    },
  })
}
