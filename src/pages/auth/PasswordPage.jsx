import { useState } from 'react'
import { useNavigate } from 'react-router'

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

export default function PasswordPage() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const currentPassword = data.get('current_password')
    const newPassword = data.get('new_password')
    const confirmation = data.get('confirmation')
    if (!currentPassword || !newPassword || newPassword !== confirmation) {
      setErrors({
        current: !currentPassword ? 'رمز فعلی را وارد کنید.' : '',
        next: !newPassword ? 'رمز جدید را وارد کنید.' : '',
        confirm: newPassword !== confirmation ? 'تکرار رمز جدید با رمز واردشده یکسان نیست.' : '',
      })
      return
    }
    setErrors({})
    setBusy(true)
    try {
      await changePassword({ current_password: currentPassword, new_password: newPassword })
      navigate('/login', { replace: true, state: { passwordChanged: true } })
    } catch (error) {
      if (error.fields?.current_password || error.fields?.new_password) {
        setErrors({
          current: error.fields.current_password ? 'رمز فعلی درست نیست.' : '',
          next: error.fields.new_password
            ? passwordErrors[error.fields.new_password[0]?.code] || 'یک رمز جدید معتبر انتخاب کنید.'
            : '',
        })
      } else {
        setErrors({ form: authErrorMessage(error) })
      }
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
