import { useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import { fieldClass } from '../../components/ui/styles.js'
import { initialRoute, routePayload, updateRoute, useRouteOptions } from './route-options.js'
import RouteFields from './RouteFields.jsx'

export default function TransferForm({ busy, send }) {
  const [route, setRoute] = useState(initialRoute)
  const [reason, setReason] = useState('')
  const options = useRouteOptions(route)
  function submit(event) {
    event.preventDefault()
    send({ ...routePayload(route), reason: reason.trim() })
  }

  return (
    <form
      className="space-y-4 rounded-xl border border-line p-4"
      onSubmit={submit}
    >
      <h3 className="font-bold">انتقال تیکت</h3>
      <RouteFields
        route={route}
        options={options}
        onChange={(key, value) => setRoute(updateRoute(route, key, value))}
      />
      <label className="block space-y-2 text-sm font-bold">
        <span>دلیل انتقال</span>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          rows={3}
          maxLength={500}
          className={fieldClass}
        />
      </label>
      <Button
        type="submit"
        disabled={!route.section_id || !reason.trim()}
        busy={busy}
      >
        انتقال به مقصد
      </Button>
    </form>
  )
}
