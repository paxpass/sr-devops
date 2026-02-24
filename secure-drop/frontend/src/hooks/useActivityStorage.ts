import { useState, useCallback } from 'react'
import type { ActivityItem } from '../types'

const ACTIVITY_STORAGE_KEY = 'secure-drop-activity'

function getInitialActivity(): ActivityItem[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as ActivityItem[]
    } catch {
      localStorage.removeItem(ACTIVITY_STORAGE_KEY)
    }
  }
  return []
}

export function useActivityStorage() {
  const [activity, setActivity] = useState<ActivityItem[]>(getInitialActivity)

  // Persist to localStorage whenever activity changes
  const updateActivity = useCallback((items: ActivityItem[]) => {
    setActivity(items)
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(items))
  }, [])

  const addActivity = useCallback(
    (item: ActivityItem) => {
      setActivity((prev) => {
        const updated = [item, ...prev]
        localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(updated))
        return updated
      })
    },
    []
  )

  const removeActivity = useCallback(
    (id: string) => {
      setActivity((prev) => {
        const updated = prev.filter((item) => item.id !== id)
        localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(updated))
        return updated
      })
    },
    []
  )

  const clearActivity = useCallback(() => {
    setActivity([])
    localStorage.removeItem(ACTIVITY_STORAGE_KEY)
  }, [])

  return {
    activity,
    addActivity,
    removeActivity,
    clearActivity,
    updateActivity,
  }
}
