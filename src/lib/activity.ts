import { Activity } from '../types'

  
  const sizes = ['B', 'KB', 'MB
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  const seconds = Math.floor((now - timestamp) / 1000)
}

export function getRelativeTime(timestamp: number): string {
  const now = Date.now()
  const seconds = Math.floor((now - timestamp) / 1000)
  
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export async function logActivity(
  type: Activity['type'],
  description: string
): Promise<void> {
  const activities = await spark.kv.get<Activity[]>('activities') || []
  
  const newActivity: Activity = {
    id: `activity-${Date.now()}`,
    type,
    description,





