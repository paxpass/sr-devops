import type { ActivityItem } from '../types'
import { TrashIcon, ExternalLinkIcon } from './icons'

interface ActivityListProps {
  items: ActivityItem[]
  onRemove: (id: string) => void
  onClear: () => void
}

export function ActivityList({ items, onRemove, onClear }: ActivityListProps) {
  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-400 mb-4">No secrets created yet</p>
        <p className="text-sm text-gray-500">
          Secrets you create will appear here for easy access
        </p>
      </div>
    )
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  const formatTTL = (ttl?: number) => {
    if (!ttl) return 'No expiration'
    const hours = Math.floor(ttl / 3600)
    const minutes = Math.floor((ttl % 3600) / 60)
    const seconds = ttl % 60

    const parts: string[] = []
    if (hours > 0) parts.push(`${hours}h`)
    if (minutes > 0) parts.push(`${minutes}m`)
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`)

    return parts.join(' ')
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Recent Secrets</h2>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-gray-400 hover:text-secure-danger transition-colors"
            aria-label="Clear all activity"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-secure-card border border-gray-700 rounded-lg p-4 flex items-start justify-between hover:border-secure-accent/30 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secure-accent hover:text-secure-accent-hover font-mono text-sm break-all flex items-center gap-2 mb-2 transition-colors"
                aria-label={`Open secret ${item.id}`}
              >
                {item.url}
                <ExternalLinkIcon size={14} className="flex-shrink-0" />
              </a>
              <div className="text-xs text-gray-400 space-y-1">
                <p>Created: {formatDate(item.createdAt)}</p>
                {item.ttlSeconds && <p>TTL: {formatTTL(item.ttlSeconds)}</p>}
                {item.maxViews && <p>Max views: {item.maxViews}</p>}
              </div>
            </div>
            <button
              onClick={() => onRemove(item.id)}
              className="ml-4 p-2 text-gray-400 hover:text-secure-danger transition-colors flex-shrink-0"
              aria-label={`Remove secret ${item.id} from activity`}
            >
              <TrashIcon size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
