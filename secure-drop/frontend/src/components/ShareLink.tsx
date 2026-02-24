import { useRef, useState, useEffect } from 'react'
import { CopyIcon, CheckCircleIcon } from './icons'

interface ShareLinkProps {
  url: string
  expiresAt?: string
}

export function ShareLink({ url, expiresAt }: ShareLinkProps) {
  const [copied, setCopied] = useState(false)
  const linkInputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Focus on the link area after creation
  useEffect(() => {
    if (linkInputRef.current) {
      linkInputRef.current.focus()
      linkInputRef.current.select()
    }
  }, [url])

  const handleCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: select and copy via execCommand
      if (linkInputRef.current) {
        linkInputRef.current.select()
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  const expiresDate = expiresAt ? new Date(expiresAt) : null

  return (
    <div className="bg-secure-card border border-secure-accent/30 rounded-lg p-6 mb-6">
      <h2 className="text-xl font-bold mb-2 text-white flex items-center gap-2">
        Share your secret
      </h2>
      <p className="text-gray-400 mb-4 text-sm">
        Share this link with others. They can view your secret once.
      </p>

      <div className="mb-4">
        <label htmlFor="share-link" className="block text-sm font-medium text-gray-300 mb-2">
          Secret Link
        </label>
        <input
          ref={linkInputRef}
          id="share-link"
          type="text"
          readOnly
          value={url}
          className="w-full px-4 py-3 bg-secure-darker border border-gray-600 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-secure-accent focus:ring-1 focus:ring-secure-accent"
          aria-label="Secret share link"
        />
      </div>

      <button
        ref={buttonRef}
        onClick={handleCopyClick}
        className="flex items-center gap-2 px-4 py-2 bg-secure-accent hover:bg-secure-accent-hover text-white rounded-lg font-medium transition-colors disabled:opacity-50"
        aria-label="Copy link to clipboard"
      >
        {copied ? (
          <>
            <CheckCircleIcon size={18} />
            Copied!
          </>
        ) : (
          <>
            <CopyIcon size={18} />
            Copy Link
          </>
        )}
      </button>

      {expiresDate && (
        <div className="mt-4 p-3 bg-secure-accent/10 border border-secure-accent/30 rounded text-sm text-gray-300">
          <p>
            Expires on{' '}
            <time dateTime={expiresDate.toISOString()}>
              {expiresDate.toLocaleString()}
            </time>
          </p>
        </div>
      )}
    </div>
  )
}
