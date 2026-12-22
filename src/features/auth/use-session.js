import { useSyncExternalStore } from 'react'

import { getSession, subscribeSession } from '../../api/auth.api.js'

export function useSession() {
  return useSyncExternalStore(subscribeSession, getSession)
}
