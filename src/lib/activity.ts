import { Activity } from '../types'

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

export function getRelativeTime(timestamp: number): string {
  const now = Date.now()
  const seconds = Math.floor((now - timestamp) / 1000)
  
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  
  return new Date(timestamp).toLocaleDateString()
}

export async function logActivity(
  type: Activity['type'],
  description: string
): Promise<void> {
  const activities = await spark.kv.get<Activity[]>('activities') || []
  
  const newActivity: Activity = {
    id: Date.now().toString(),
    type,
    description,
    timestamp: Date.now()
  }
  
  await spark.kv.set('activities', [newActivity, ...activities])
}
