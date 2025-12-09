import { useCallback } from 'react'
import { Activity } from '@/types'

export function useActivity() {
  const logActivity = useCallback(async (
    type: Activity['type'],
    description: string
  ): Promise<void> => {
    const activities = await window.spark.kv.get<Activity[]>('activities') || []
    
    const newActivity: Activity = {
      id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      description,
      timestamp: Date.now()
    }
    
    const updatedActivities = [newActivity, ...activities].slice(0, 50)
    
    await window.spark.kv.set('activities', updatedActivities)
  }, [])

  return { logActivity }
}
