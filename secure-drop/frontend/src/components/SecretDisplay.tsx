import { useRef, useEffect, useMemo } from 'react'
import type { SecretResponse } from '../types'
import { AlertIcon } from './icons'

interface SecretDisplayProps {
  secret: SecretResponse
}

export function SecretDisplay({ secret }: SecretDisplayProps) {
  const secretBoxRef = useRef<HTMLDivElement>(null)

  // Focus on secret display after load
  useEffect(() => {
    if (secretBoxRef.current) {
      secretBoxRef.current.focus()
    }
  }, [])

  const expiresAt = useMemo(
    () => (secret.expiresAt ? new Date(secret.expiresAt) : null),
    [secret.expiresAt]
  )
  const isExpiringSoon = useMemo(() => {
    if (!expiresAt) return false
    const now = new Date()
    return now.getTime() + 60000 > expiresAt.getTime() // Less than 1 minute
  }, [expiresAt])

  return (
    <div className="space-y-6">
      <div
        ref={secretBoxRef}
        tabIndex={-1}
        className="bg-secure-card border border-secure-accent/50 rounded-lg p-8 focus:outline-none focus:ring-2 focus:ring-secure-accent"
      >
        <h2 className="text-lg font-semibold text-gray-300 mb-4">Secret Content</h2>
        <div className="bg-secure-darker rounded p-4 min-h-[200px] max-h-[600px] overflow-auto">
          <p className="text-white whitespace-pre-wrap break-words font-mono text-sm leading-relaxed">
            {secret.text}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3 p-4 bg-secure-accent/10 border border-secure-accent/30 rounded-lg">
          <AlertIcon size={20} className="text-secure-accent flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300">
            <p className="font-semibold mb-1">View Limited</p>
            <p>
              This secret can be viewed <strong>{secret.remainingViews}</strong> more{' '}
              {secret.remainingViews === 1 ? 'time' : 'times'} before it's permanently deleted.
            </p>
          </div>
        </div>

        {expiresAt && (
          <div
            className={`flex items-start gap-3 p-4 border rounded-lg ${
              isExpiringSoon
                ? 'bg-secure-warning/10 border-secure-warning/30'
                : 'bg-secure-accent/10 border-secure-accent/30'
            }`}
          >
            <AlertIcon
              size={20}
              className={`${isExpiringSoon ? 'text-secure-warning' : 'text-secure-accent'} flex-shrink-0 mt-0.5`}
            />
            <div
              className={`text-sm ${isExpiringSoon ? 'text-secure-warning' : 'text-gray-300'}`}
            >
              <p className="font-semibold mb-1">Time Limited</p>
              <p>
                Expires{' '}
                <time dateTime={expiresAt.toISOString()}>
                  {expiresAt.toLocaleString()}
                </time>
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <AlertIcon size={20} className="text-yellow-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300">
            <p className="font-semibold mb-1">Important</p>
            <p>
              This secret may be deleted on page refresh if all views have been used. Save it now if
              you need it.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
