import { useSyncExternalStore } from 'react'
import { getSession, subscribeSession } from '../../services/auth-session.js'

export function useSession() {
  return useSyncExternalStore(subscribeSession, getSession)
}
