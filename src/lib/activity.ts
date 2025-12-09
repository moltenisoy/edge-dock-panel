import { Activity } from '../types'

  const k = 1024
  const i = Math.floor(Math.log
}
export function getRelativeTime(timesta
  const seconds = Math.floor((now - timestamp) / 1000
  if (seconds < 60) return 'just now'
 

}
export async function lo
  description: string
  
  const newActivity: Activity = {
    type,
    timestamp: Date.now()
  
}













    timestamp: Date.now()
  }
  
  await spark.kv.set('activities', [newActivity, ...activities])
}
