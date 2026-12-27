'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, CircleCheck, LockKeyhole, Phone } from 'lucide-react'
import { fields, offices, options, validate, type Errors } from './consultation'
import styles from './request.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'unavailable' | 'error'
const staticPreview = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1'
const endpoint = (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/api/consultations'

function CallOptions() {
  return (
    <div className={styles.calls}>
      {offices.map((office) => (
        <a key={office.name} href={office.href}>
          <Phone size={15} aria-hidden="true" /> {office.name} {office.phone}
        </a>
      ))}
    </div>
  )
}

export default function ConsultationForm() {
  const form = useRef<HTMLFormElement>(null)
  const message = useRef<HTMLDivElement>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [byPhone, setByPhone] = useState(staticPreview)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const pending = status === 'sending'

  useEffect(() => {
    if (staticPreview) return
    let active = true
    fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) })
      .then((result) => result.json())
      .then((data) => {
        if (active) setByPhone(!data.available)
      })
      .catch(() => {
        if (active) setByPhone(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setReady(true)
    const requested = new URLSearchParams(window.location.search).get('topic')
    const value = requested?.toLowerCase().replaceAll('-', ' ').trim()
    if (!value || !form.current) return
    for (const input of form.current.querySelectorAll<HTMLInputElement>('input[name="topic"]')) {
      if (input.value.toLowerCase() === value) input.checked = true
    }
  }, [])

  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus()
    if (status === 'unavailable' || status === 'error') message.current?.focus()
  }, [status])

  function showErrors(next: Errors) {
    setErrors(next)
    setStatus('idle')
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus(),
    )
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const values = new FormData(event.currentTarget)
    const { data, errors } = validate({ ...Object.fromEntries(values), consent: values.has('consent') })
    if (Object.keys(errors).length) return showErrors(errors)
    setErrors({})
    if (staticPreview) {
      setStatus('unavailable')
      return
    }
    setStatus('sending')
    try {
      // Keep the form values in this tab when the practice has no connected destination.
      const availability = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) })
      if (!availability.ok || !(await availability.json()).available) {
        setStatus('unavailable')
        return
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      })
      const result = await response.json()
      if (response.status === 422 && result.errors) return showErrors(result.errors)
      setStatus(response.ok && result.sent === true ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  function choices(name: keyof typeof options, label: string) {
    return (
      <fieldset>
        <legend>{label}</legend>
        <div className={styles.choices}>
          {options[name].map((option) => (
            <label key={option}>
              <input
                type="radio"
                name={name}
                value={option}
                required
                aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? name + '-error' : undefined}
              />
              <span data-button="">
                <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                {option}
              </span>
            </label>
          ))}
        </div>
        {errors[name] && (
          <p className={styles.error} id={name + '-error'}>
            {errors[name]}
          </p>
        )}
      </fieldset>
    )
  }

  return (
    <div className={styles.request}>
      <noscript>
        <p>To request a consultation by phone, call the practice.</p>
        <CallOptions />
      </noscript>
      {byPhone && status === 'idle' && (
        <div className={styles.phoneNote} role="status">
          <p>Online requests are unavailable. Please call the practice to request a consultation.</p>
          <CallOptions />
        </div>
      )}
      <form
        ref={form}
        className={styles.form}
        action={endpoint}
        method="post"
        noValidate
        onSubmit={submit}
        hidden={status === 'sent'}
        aria-busy={pending}
        onChange={(event) => {
          if (!(event.target instanceof HTMLInputElement)) return
          const name = event.target.name as keyof Errors
          if (errors[name]) setErrors({ ...errors, [name]: undefined })
        }}
      >
        <fieldset className={styles.fields} disabled={!ready || pending}>
          {choices('location', 'Where would you like to be seen?')}
          {choices('topic', 'What brings you in?')}
          <fieldset className={styles.contact}>
            <legend>How can we reach you?</legend>
            {fields.map(({ name, label, type, autocomplete, max }) => (
              <label key={name}>
                {label}
                <input
                  type={type}
                  name={name}
                  autoComplete={autocomplete}
                  maxLength={max}
                  required
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? name + '-error' : undefined}
                />
                {errors[name] && (
                  <span className={styles.error} id={name + '-error'}>
                    {errors[name]}
                  </span>
                )}
              </label>
            ))}
          </fieldset>
          {choices('time', 'Best time to reach you')}
          <div className={styles.agreement}>
            <label>
              <input
                type="checkbox"
                required
                name="consent"
                aria-invalid={!!errors.consent}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
              />
              <span>I agree to be contacted by AsandraMD by phone, text or email about my request.</span>
            </label>
            {errors.consent && (
              <p className={styles.error} id="consent-error">
                {errors.consent}
              </p>
            )}
            <p className={styles.note}>
              <LockKeyhole size={15} aria-hidden="true" />
              Please don’t include medical details here. We’ll talk them through with you, privately.
            </p>
          </div>
        </fieldset>
        <button type="submit" className={styles.submit} disabled={!ready || pending}>
          {pending ? 'Sending' : 'Request a consultation'}
        </button>
        {(status === 'error' || status === 'unavailable') && (
          <div ref={message} tabIndex={-1} className={styles.message} role="alert">
            <p>
              {status === 'unavailable'
                ? 'Online requests are unavailable. Your details have not been sent. Please call the practice to request a consultation.'
                : 'We couldn’t confirm your request. Please call the practice to check with our team.'}
            </p>
            <CallOptions />
          </div>
        )}
      </form>
      <div
        className={styles.confirmation}
        ref={confirmation}
        tabIndex={-1}
        role="status"
        hidden={status !== 'sent'}
      >
        <CircleCheck size={42} strokeWidth={1.3} aria-hidden="true" />
        <h2>Thank you. Your request is with us.</h2>
        <p>Andy or Joe will be in touch personally as soon as they can, Monday to Friday, 8 a.m. to 5 p.m.</p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle')
            requestAnimationFrame(() =>
              form.current?.querySelector<HTMLInputElement>('input:checked')?.focus(),
            )
          }}
        >
          Change my request
        </button>
      </div>
    </div>
  )
}
