export function formatFileSize(byt

export async function logActivity(
  type: Activity['type'],
  description: string
): Promise<void> {
  const activities = await spark.kv.get<Activity[]>('activities') || []
  
  
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (sec
  return new Dat


























