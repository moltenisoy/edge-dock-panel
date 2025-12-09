import { Activity } from '../types'

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const sizes = ['B', 'KB', 'MB', 'GB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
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
  const activities = await window.spark.kv.get<Activity[]>('activities') || []
  
  const newActivity: Activity = {
    id: `activity-${Date.now()}`,
    type,
    description,
    timestamp: Date.now()
  }
  
  await window.spark.kv.set('activities', [newActivity, ...activities].slice(0, 100))
}

