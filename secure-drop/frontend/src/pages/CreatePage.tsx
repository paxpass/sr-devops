import { useRef, useState } from 'react'
import { CreateSecretForm } from '../components/CreateSecretForm'
import { ShareLink } from '../components/ShareLink'
import { useCreateSecret } from '../hooks/useCreateSecret'
import { useActivityStorage } from '../hooks/useActivityStorage'
import { LockIcon } from '../components/icons'

const UI_BASE_URL = import.meta.env.VITE_UI_URL || window.location.origin

export function CreatePage() {
  const [createdSecret, setCreatedSecret] = useState<{
    url: string
    expiresAt?: string | null
  } | null>(null)
  const createMutation = useCreateSecret()
  const { addActivity } = useActivityStorage()
  const shareLinkRef = useRef<HTMLDivElement>(null)

  const handleCreateSecret = async (data: {
    text: string
    ttlSeconds?: number
    maxViews?: number
  }) => {
    const response = await createMutation.mutateAsync(data)

    // Construct the shareable URL from the returned ID
    const shareUrl = `${UI_BASE_URL}/secret/${response.id}`

    // Store in activity (never store the secret text itself)
    addActivity({
      id: response.id,
      url: shareUrl,
      createdAt: Date.now(),
      ttlSeconds: data.ttlSeconds,
      maxViews: data.maxViews,
    })

    setCreatedSecret({
      url: shareUrl,
      expiresAt: response.expiresAt,
    })

    // Focus moves to share link area
    setTimeout(() => {
      shareLinkRef.current?.focus()
      shareLinkRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const handleCreateAnother = () => {
    setCreatedSecret(null)
    createMutation.reset()
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-12 text-center">
        <div className="flex justify-center mb-4">
          <div className="text-secure-accent">
            <LockIcon size={48} />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Create a Secret</h1>
        <p className="text-gray-400 text-lg">
          Share sensitive information securely. Your secret is encrypted and will
          be deleted after being viewed.
        </p>
      </div>

      {createdSecret ? (
        <div ref={shareLinkRef} tabIndex={-1} className="focus:outline-none">
          <ShareLink url={createdSecret.url} expiresAt={createdSecret.expiresAt ?? undefined} />
          <button
            onClick={handleCreateAnother}
            className="w-full px-6 py-3 bg-secure-card hover:bg-secure-card/80 text-white font-medium rounded-lg border border-gray-600 hover:border-secure-accent transition-colors"
          >
            Create Another Secret
          </button>
        </div>
      ) : (
        <div className="bg-secure-card border border-gray-700 rounded-lg p-8">
          <CreateSecretForm
            onSubmit={handleCreateSecret}
            isLoading={createMutation.isPending}
          />
        </div>
      )}
    </div>
  )
}
