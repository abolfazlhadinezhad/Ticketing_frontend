import { createContext, useContext } from 'react'

export const SessionContext = createContext(null)

// وضعیت ورود در ریشهٔ برنامه نگهداری می‌شود و همهٔ صفحه‌ها آن را از همین‌جا می‌خوانند.
export function useSession() {
  return useContext(SessionContext)
}
