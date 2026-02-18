import { useActivityStorage } from '../hooks/useActivityStorage'
import { ActivityList } from '../components/ActivityList'

export function ActivityPage() {
  const { activity, removeActivity, clearActivity } = useActivityStorage()

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Activity</h1>
        <p className="text-gray-400">
          View and manage your recently created secrets. Secret text is never stored.
        </p>
      </div>

      <div className="bg-secure-card border border-gray-700 rounded-lg p-8">
        <ActivityList
          items={activity}
          onRemove={removeActivity}
          onClear={clearActivity}
        />
      </div>
    </div>
  )
}
