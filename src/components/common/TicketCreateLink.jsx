import { NavLink } from 'react-router'

import { useSession } from '../../features/auth/use-session.js'

export default function TicketCreateLink({ showBeforeSignIn = false }) {
  const { status, user } = useSession()
  const canStart =
    status === 'authenticated' ? user?.capabilities.can_create_ticket : showBeforeSignIn
  if (!canStart) return null

  return (
    <NavLink
      to="/app/tickets/new"
      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-campus px-3 text-sm font-bold text-surface transition-colors hover:bg-campus-deep motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="text-lg leading-none"
      >
        +
      </span>
      ثبت تیکت
    </NavLink>
  )
}
