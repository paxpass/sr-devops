import { LoadingSpinner } from './icons'

interface LoadingStateProps {
  message?: string
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <LoadingSpinner size={32} />
      <p className="mt-4 text-gray-400">{message}</p>
    </div>
  )
}
