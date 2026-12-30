import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'

import { signIn, startSession } from '../../api/auth.api.js'

import Button from '../../components/ui/Button.jsx'
import TextField from '../../components/ui/TextField.jsx'
import StatusMessage from '../../components/ui/StatusMessage.jsx'
import { authErrorMessage } from '../../features/auth/messages.js'
import { normalizeIdentifier, publicLoginRoles } from '../../features/auth/roles.js'
import { useSession } from '../../features/auth/use-session.js'

function loginDestination(from) {
  if (typeof from !== 'string' || from.includes('\\')) return '/app'
  if (from.startsWith('/app/')) return from
  if (/^\/faq\/[^/?#]+$/.test(from)) return from
  return '/app'
}

function validateLogin(role, identifier, password) {
  const fieldErrors = {}
  if (!identifier) fieldErrors.identifier = 'این فیلد را وارد کنید.'
  else if (role === 'STUDENT' && !/^[0-9]{10}$/.test(identifier)) {
    fieldErrors.identifier = 'شماره دانشجویی باید دقیقاً ۱۰ رقم باشد.'
  }
  if (!password) fieldErrors.password = 'رمز عبور را وارد کنید.'
  return fieldErrors
}

export default function LoginPage() {
  const session = useSession()
  const { state } = useLocation()
  const [role, setRole] = useState(publicLoginRoles[0])
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  if (session.status === 'authenticated') {
    return (
      <Navigate
        to={loginDestination(state?.from)}
        replace
      />
    )
  }

  function chooseRole(option) {
    setRole(option)
    setIdentifier('')
    setPassword('')
    setShowPassword(false)
    setErrors({})
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const normalized = normalizeIdentifier(identifier)
    const fieldErrors = validateLogin(role.value, normalized, password)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return

    setBusy(true)
    try {
      await signIn({ login_type: role.value, [role.field]: normalized, password })
      setPassword('')
    } catch (error) {
      if (error.fields?.[role.field]) {
        setErrors({ identifier: 'قالب شناسه را بررسی کنید.' })
      } else {
        setErrors({ form: authErrorMessage(error) })
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid items-stretch overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-[1fr_0.85fr]">
      <section
        aria-labelledby="login-title"
        className="px-5 py-9 sm:px-12 sm:py-12"
      >
        <h1
          id="login-title"
          className="text-2xl leading-tight font-black sm:text-3xl"
        >
          ورود به سامانه
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">نوع حساب دانشگاهی خود را انتخاب کنید.</p>
        <div className="mt-7">
          {state?.passwordChanged && (
            <div className="mb-5">
              <StatusMessage>رمز عبور تغییر کرد. با رمز جدید وارد شوید.</StatusMessage>
            </div>
          )}
          {session.status === 'loading' && <StatusMessage>در حال بررسی نشست…</StatusMessage>}
          {session.status === 'unavailable' && (
            <div className="mb-5">
              <StatusMessage error>{authErrorMessage(session.error)}</StatusMessage>
              <button
                type="button"
                className="mt-2 min-h-11 cursor-pointer font-bold text-campus underline"
                onClick={() => startSession({ retry: true })}
              >
                بررسی دوبارهٔ نشست
              </button>
            </div>
          )}
          {['guest', 'unavailable'].includes(session.status) && (
            <form
              noValidate
              onSubmit={submit}
              className="space-y-5"
            >
              <fieldset disabled={busy}>
                <legend className="sr-only">نوع حساب</legend>
                <div className="grid grid-cols-2 gap-2">
                  {publicLoginRoles.map((option) => (
                    <label
                      className="block cursor-pointer"
                      key={option.value}
                    >
                      <input
                        className="peer sr-only"
                        type="radio"
                        name="login_type"
                        value={option.value}
                        checked={role.value === option.value}
                        onChange={() => chooseRole(option)}
                      />
                      <span className="grid min-h-11 place-items-center rounded-lg border border-line bg-paper px-2 text-sm text-muted peer-checked:border-campus peer-checked:bg-campus/10 peer-checked:font-bold peer-checked:text-campus peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-campus">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <TextField
                name={role.field}
                label={role.identifier}
                value={identifier}
                hint={role.hint}
                onChange={(event) => setIdentifier(event.target.value)}
                error={errors.identifier}
                autoComplete="username"
                inputMode={role.value === 'STUDENT' ? 'numeric' : 'text'}
                dir="ltr"
                spellCheck={false}
                required
                maxLength={64}
                disabled={busy}
              />
              <div>
                <TextField
                  name="password"
                  label="رمز عبور"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={errors.password}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  required
                  maxLength={128}
                  disabled={busy}
                  hint="رمز اولیه کد ملی با ارقام لاتین است."
                />
                <button
                  type="button"
                  className="mt-1 min-h-11 cursor-pointer rounded-sm text-sm font-bold text-campus"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-pressed={showPassword}
                >
                  نمایش رمز عبور
                </button>
              </div>
              {errors.form && <StatusMessage error>{errors.form}</StatusMessage>}
              <Button
                type="submit"
                className="w-full"
                busy={busy}
              >
                {busy ? 'در حال ورود…' : 'ورود به حساب'}
              </Button>
            </form>
          )}
        </div>
      </section>
      <aside className="campus-pattern relative isolate flex min-h-52 flex-col justify-end overflow-hidden px-7 py-9 text-surface sm:px-12 lg:px-11 lg:py-12">
        <div className="relative z-10 max-w-sm">
          <div
            className="mb-6 h-1 w-14 rounded-full bg-copper"
            aria-hidden="true"
          />
          <h2 className="text-2xl leading-tight font-bold sm:text-4xl">درگاه پشتیبانی دانشگاه</h2>
          <p className="mt-4 leading-8 text-surface/85">
            برای ورود به حساب خود در دانشگاه صنعتی نوشیروانی بابل، نوع حساب و اطلاعات ورودتان را
            وارد کنید.
          </p>
        </div>
      </aside>
    </div>
  )
}
