import { useState } from 'react'

import { changePassword } from '../../api/auth.api.js'

import Button from '../../components/ui/Button.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import TextField from '../../components/ui/TextField.jsx'
import { authErrorMessage } from '../../features/auth/messages.js'

const passwordErrors = {
  password_too_short: 'رمز جدید باید حداقل ۸ کاراکتر باشد.',
  password_too_common: 'رمز جدید بیش از حد رایج است.',
  password_entirely_numeric: 'رمز جدید نمی‌تواند فقط از ارقام تشکیل شود.',
  password_unchanged: 'رمز جدید باید با رمز فعلی متفاوت باشد.',
}

function validatePassword(current, next, confirmation) {
  const errors = {}
  if (!current) errors.current = 'رمز فعلی را وارد کنید.'
  if (!next) errors.next = 'رمز جدید را وارد کنید.'
  if (next !== confirmation) errors.confirm = 'تکرار رمز جدید با رمز واردشده یکسان نیست.'
  return errors
}

function passwordRequestErrors(error) {
  const fields = error.fields || {}
  if (!fields.current_password && !fields.new_password) return { form: authErrorMessage(error) }

  const errors = {}
  if (fields.current_password) errors.current = 'رمز فعلی درست نیست.'
  if (fields.new_password) {
    const code = fields.new_password[0]?.code
    errors.next = passwordErrors[code] || 'یک رمز جدید معتبر انتخاب کنید.'
  }
  return errors
}

export default function PasswordPage() {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const currentPassword = data.get('current_password')
    const newPassword = data.get('new_password')
    const confirmation = data.get('confirmation')
    const validation = validatePassword(currentPassword, newPassword, confirmation)
    setErrors(validation)
    if (Object.keys(validation).length) return

    setBusy(true)
    try {
      await changePassword({ current_password: currentPassword, new_password: newPassword })
    } catch (error) {
      setErrors(passwordRequestErrors(error))
      setBusy(false)
    }
  }

  return (
    <section className="rounded-3xl border border-line bg-surface p-6 sm:p-9">
      <h1 className="text-3xl font-bold">تغییر رمز عبور</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        پس از ذخیره، با رمز جدید دوباره وارد شوید.
      </p>
      <form
        className="mt-6 max-w-lg space-y-5"
        noValidate
        onSubmit={submit}
      >
        <TextField
          name="current_password"
          label="رمز فعلی"
          error={errors.current}
          type="password"
          dir="ltr"
          autoComplete="current-password"
          maxLength={128}
          required
          disabled={busy}
        />
        <TextField
          name="new_password"
          label="رمز جدید"
          error={errors.next}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          maxLength={128}
          required
          disabled={busy}
        />
        <TextField
          name="confirmation"
          label="تکرار رمز جدید"
          error={errors.confirm}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          maxLength={128}
          required
          disabled={busy}
        />
        {errors.form && <StatusMessage error>{errors.form}</StatusMessage>}
        <Button
          busy={busy}
          type="submit"
        >
          {busy ? 'در حال ذخیره…' : 'ذخیرهٔ رمز جدید'}
        </Button>
      </form>
    </section>
  )
}
