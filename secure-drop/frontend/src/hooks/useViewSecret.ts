import { useQuery } from '@tanstack/react-query'
import { secretService } from '../services/secretService'

export function useViewSecret(id: string | undefined) {
  return useQuery({
    queryKey: ['secret', id],
    queryFn: () => {
      if (!id) {
        throw new Error('Secret ID is required')
      }
      return secretService.viewSecret(id)
    },
    enabled: !!id,
    staleTime: 0, // Always fetch fresh for security
    gcTime: 0, // Don't keep in cache
  })
}
