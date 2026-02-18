import { useParams } from 'react-router-dom'
import { useViewSecret } from '../hooks/useViewSecret'
import { LoadingState } from '../components/LoadingState'
import { ErrorState } from '../components/ErrorState'
import { SecretDisplay } from '../components/SecretDisplay'
import { ApiError } from '../types'

export function ViewPage() {
  const { id } = useParams<{ id: string }>()
  const { data: secret, isLoading, error } = useViewSecret(id)

  if (isLoading) {
    return <LoadingState message="Loading your secret..." />
  }

  if (error) {
    const apiError = error instanceof ApiError ? error : null
    const status = apiError?.status

    let title = 'Secret Not Found'
    let message = 'This secret does not exist or has already been deleted.'
    let details: string | undefined

    if (status === 404) {
      title = 'Secret Not Found'
      message = 'This secret does not exist or has already been deleted.'
    } else if (status === 410) {
      title = 'Secret Expired'
      message = 'This secret has expired and is no longer available.'
    } else if (status === 403) {
      title = 'Secret Burned'
      message = 'This secret has been viewed the maximum number of times and has been deleted.'
      details = 'Your secret is now permanently gone.'
    }

    return <ErrorState title={title} message={message} details={details} />
  }

  if (!secret) {
    return (
      <ErrorState
        title="Secret Not Found"
        message="Unable to load your secret. Please try again or create a new one."
      />
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8">Your Secret</h1>
      <SecretDisplay secret={secret} />
    </div>
  )
}
