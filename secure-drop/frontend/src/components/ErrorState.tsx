import { AlertIcon } from './icons'
import { Link } from 'react-router-dom'

interface ErrorStateProps {
  title: string
  message: string
  details?: string
  showHomeLink?: boolean
}

export function ErrorState({
  title,
  message,
  details,
  showHomeLink = true,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-secure-danger mb-4">
        <AlertIcon size={48} />
      </div>
      <h2 className="text-2xl font-bold mb-2 text-white">{title}</h2>
      <p className="text-gray-400 mb-2 text-center">{message}</p>
      {details && <p className="text-sm text-gray-500 text-center mb-6">{details}</p>}
      {showHomeLink && (
        <Link
          to="/"
          className="inline-flex items-center px-6 py-2 bg-secure-accent hover:bg-secure-accent-hover text-white rounded-lg font-medium transition-colors"
        >
          Create a new secret
        </Link>
      )}
    </div>
  )
}
