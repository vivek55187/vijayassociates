import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { site } from '@/config/site'
import { contactLinks, isConfigured } from '@/lib/contact'
import { SERVICE_TYPES, submitEnquiry, type ServiceType } from '@/lib/api'
import { ArrowIcon } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

type Values = {
  name: string
  email: string
  phone: string
  service_type: ServiceType | ''
  message: string
  website: string // honeypot — real visitors never see or fill this
}
type Field = Exclude<keyof Values, 'website'>
type Errors = Partial<Record<Field, string>>

type Status =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; message: string; reference?: string }
  | { kind: 'notice'; message: string }
  | { kind: 'error'; message: string }
  | { kind: 'handoff-email' | 'handoff-whatsapp'; href: string }

const FIELD_ORDER: Field[] = ['name', 'email', 'phone', 'service_type', 'message']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u

/** Same rule as the PHP backend: a 10-digit Indian mobile number, with optional +91 / 0. */
export function normalizeIndianPhone(value: string): string | null {
  if (!/^\+?[\d\s\-()]+$/.test(value.trim())) return null
  let d = value.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null
}

/** Client-side checks give instant feedback; the PHP backend repeats every check. */
function validate(v: Values): Errors {
  const e: Errors = {}
  const name = v.name.trim()
  if (!name) e.name = 'Please enter your full name.'
  else if (name.length < 2 || name.length > 100) e.name = 'Your name should be between 2 and 100 characters.'
  else if (!NAME_RE.test(name)) e.name = 'Please use letters, spaces, dots, hyphens or apostrophes only.'

  const email = v.email.trim()
  if (!email) e.email = 'Please enter your email address.'
  else if (email.length > 150 || !EMAIL_RE.test(email)) e.email = 'Please enter a valid email address.'

  if (!v.phone.trim()) e.phone = 'Please enter your contact number.'
  else if (v.phone.length > 20 || !normalizeIndianPhone(v.phone)) e.phone = 'Please enter a valid 10-digit Indian mobile number.'

  if (!v.service_type) e.service_type = 'Please select the type of service.'

  const message = v.message.trim()
  if (!message) e.message = 'Please describe your requirement.'
  else if (message.length < 10) e.message = 'Please add a few more details (at least 10 characters).'
  else if (message.length > 2000) e.message = 'Please keep your message under 2,000 characters.'
  return e
}

function summary(v: Values, source: string) {
  return [
    `Name: ${v.name.trim()}`,
    `Email: ${v.email.trim()}`,
    `Phone: ${v.phone.trim()}`,
    `Service: ${v.service_type}`,
    '',
    v.message.trim(),
    '',
    `— Sent from the ${source} page`,
  ].join('\n')
}

const EMPTY: Omit<Values, 'service_type'> = { name: '', email: '', phone: '', message: '', website: '' }

/**
 * Enquiry form connected to the PHP backend (backend/api/submit-enquiry.php).
 *
 *  • React validates instantly, then sends the data with fetch() as JSON.
 *  • PHP validates again, saves it in MySQL and answers with JSON.
 *  • Success is shown only when PHP confirms the enquiry was saved; the
 *    form is cleared only then.
 *  • If no backend is configured (e.g. a static deployment), the form hands
 *    the enquiry to the visitor's email app or WhatsApp and says so honestly.
 */
export function EnquiryForm({
  source = 'Contact',
  defaultService = '',
  className,
}: {
  source?: string
  defaultService?: ServiceType | ''
  className?: string
}) {
  const uid = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Values>({ ...EMPTY, service_type: defaultService })
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const submitting = status.kind === 'submitting'
  const usesApi = isConfigured.api()

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (key !== 'website' && (touched[key as Field] || errors[key as Field])) {
      const fresh = validate(next)
      setErrors((current) => ({ ...current, [key]: fresh[key as Field] }))
    }
    if (status.kind !== 'idle' && status.kind !== 'submitting') setStatus({ kind: 'idle' })
  }
  const blur = (key: Field) => {
    setTouched((t) => ({ ...t, [key]: true }))
    setErrors((current) => ({ ...current, [key]: validate(values)[key] }))
  }
  const focusFirst = (errs: Errors) => {
    const first = FIELD_ORDER.find((f) => errs[f])
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting) return // prevents double submission

    const errs = validate(values)
    setErrors(errs)
    setTouched({ name: true, email: true, phone: true, service_type: true, message: true })
    if (Object.keys(errs).length) {
      focusFirst(errs)
      return
    }

    // ---------- Primary path: the PHP backend ----------
    if (usesApi) {
      setStatus({ kind: 'submitting' })
      const result = await submitEnquiry({ ...values, source })

      if (result.ok) {
        setStatus({ kind: 'success', message: result.message, reference: result.reference })
        setValues({ ...EMPTY, service_type: defaultService })
        setTouched({})
        setErrors({})
        return
      }
      if (result.status === 422 && result.errors) {
        const serverErrors = result.errors as Errors
        setErrors(serverErrors)
        focusFirst(serverErrors)
        setStatus({ kind: 'error', message: result.message })
        return
      }
      if (result.status === 409) {
        setStatus({ kind: 'notice', message: result.message })
        return
      }
      setStatus({ kind: 'error', message: result.message })
      return
    }

    // ---------- Fallback when no backend is configured ----------
    const text = summary(values, source)
    const subject = `Enquiry — ${values.service_type} — ${values.name.trim()}`
    const mail = contactLinks.mail(subject, text)
    if (mail) {
      window.location.href = mail
      setStatus({ kind: 'handoff-email', href: mail })
      return
    }
    const wa = contactLinks.whatsapp(`Hello Vijay Associates,\n\n${text}`)
    if (wa) {
      window.open(wa, '_blank', 'noopener,noreferrer')
      setStatus({ kind: 'handoff-whatsapp', href: wa })
      return
    }
    setStatus({ kind: 'error', message: 'Online enquiries are not available right now. Please call us instead.' })
  }

  const id = (k: string) => `${uid}-${k}`
  const errorFor = (k: Field) => (touched[k] ? errors[k] : undefined)
  const label = submitting ? 'Sending…' : usesApi ? 'Send enquiry' : 'Send via email'

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className={cn('relative', className)} aria-busy={submitting}>
      <fieldset disabled={submitting} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Enquiry details</legend>
        <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
          <div className="md:col-span-2">
            <TextField id={id('name')} name="name" label="Full name" required autoComplete="name" maxLength={100}
              value={values.name} error={errorFor('name')} onChange={(v) => set('name', v)} onBlur={() => blur('name')} />
          </div>
          <TextField id={id('email')} name="email" type="email" label="Email address" required autoComplete="email" maxLength={150}
            value={values.email} error={errorFor('email')} onChange={(v) => set('email', v)} onBlur={() => blur('email')} />
          <TextField id={id('phone')} name="phone" type="tel" label="Contact number" required autoComplete="tel" inputMode="tel" maxLength={20}
            value={values.phone} error={errorFor('phone')} onChange={(v) => set('phone', v)} onBlur={() => blur('phone')}
            hint="10-digit Indian mobile number" />

          <div className="relative md:col-span-2">
            <FieldShell id={id('service_type')} label="Type of service" required error={errorFor('service_type')} floated>
              <select
                id={id('service_type')}
                name="service_type"
                required
                value={values.service_type}
                onChange={(e) => set('service_type', e.target.value as ServiceType | '')}
                onBlur={() => blur('service_type')}
                aria-invalid={Boolean(errorFor('service_type'))}
                aria-describedby={errorFor('service_type') ? id('service_type-err') : undefined}
                className="field cursor-pointer pr-10"
              >
                <option value="" disabled>
                  Select a service
                </option>
                {SERVICE_TYPES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
              <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-1 bottom-5 h-3 w-3 text-muted" aria-hidden="true">
                <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </FieldShell>
          </div>

          <div className="md:col-span-2">
            <FieldShell id={id('message')} label="Description / message" required error={errorFor('message')}
              hint={`${values.message.length} / 2000`}>
              <textarea
                id={id('message')}
                name="message"
                required
                rows={4}
                placeholder=" "
                value={values.message}
                onChange={(e) => set('message', e.target.value)}
                onBlur={() => blur('message')}
                aria-invalid={Boolean(errorFor('message'))}
                aria-describedby={errorFor('message') ? id('message-err') : undefined}
                className="field peer"
                maxLength={2000}
              />
            </FieldShell>
          </div>
        </div>

        {/* Honeypot — hidden from people, tempting for spam bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor={id('website')}>Website</label>
          <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-5">
          <button type="submit" className="btn btn-primary min-w-[13rem] disabled:cursor-wait disabled:opacity-70" data-cursor="Send">
            <span className="relative inline-flex items-center gap-3">
              {submitting && <Spinner />}
              <span className="btn-roll">
                <span>{label}</span>
                <span aria-hidden="true">{label}</span>
              </span>
              {!submitting && <ArrowIcon direction="up-right" />}
            </span>
          </button>
          <p className="text-[0.78rem] leading-relaxed text-muted">
            Fields marked * are required. By sending, you agree to be contacted about this enquiry.
          </p>
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-8">
        <AnimatePresence mode="wait">
          {status.kind !== 'idle' && status.kind !== 'submitting' && (
            <motion.div
              key={status.kind + ('message' in status ? status.message : '')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <StatusCard status={status} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/** The professional success / error notification shown under the form. */
function StatusCard({ status }: { status: Exclude<Status, { kind: 'idle' } | { kind: 'submitting' }> }) {
  const isError = status.kind === 'error'
  const tone = isError ? 'border-[#d0705d]/60 bg-[#d0705d]/8' : 'border-accent/45 bg-accent/8'
  const title = {
    success: 'Enquiry received',
    notice: 'Already received',
    error: 'Not sent',
    'handoff-email': 'One more step',
    'handoff-whatsapp': 'One more step',
  }[status.kind]

  const tel = contactLinks.tel()
  const wa = contactLinks.whatsapp()

  return (
    <div role={isError ? 'alert' : 'status'} className={cn('flex gap-5 border-l-2 px-5 py-5 md:px-6', tone)}>
      <span
        className={cn(
          'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
          isError ? 'bg-[#d0705d] text-white' : 'bg-accent text-accent-ink',
        )}
        aria-hidden="true"
      >
        {isError ? (
          <svg viewBox="0 0 16 16" className="h-4 w-4"><path d="M8 3.5v5.5M8 11.5v1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 16 16" className="h-4 w-4"><path d="m3.5 8.3 3 3 6-6.3" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
        )}
      </span>
      <div className="min-w-0 text-[0.95rem] leading-relaxed">
        <p className="font-serif text-[1.45rem] leading-tight">{title}</p>
        {status.kind === 'success' && (
          <>
            <p className="mt-1.5 text-soft">{status.message}</p>
            {status.reference && (
              <p className="t-meta mt-3 text-accent-strong">Reference · {status.reference}</p>
            )}
          </>
        )}
        {status.kind === 'notice' && <p className="mt-1.5 text-soft">{status.message}</p>}
        {status.kind === 'error' && (
          <>
            <p className="mt-1.5 text-soft">{status.message}</p>
            {(tel || wa) && (
              <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[0.72rem] font-semibold tracking-[0.18em] uppercase">
                {tel && <a className="link-line text-accent-strong" href={tel}>Call {site.contact.phone}</a>}
                {wa && <a className="link-line text-accent-strong" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp us</a>}
              </p>
            )}
          </>
        )}
        {status.kind === 'handoff-email' && (
          <p className="mt-1.5 text-soft">
            Your email app should now be open with this enquiry ready. <strong className="font-semibold">Please press Send</strong> to deliver it.{' '}
            <a href={status.href} className="link-line text-accent">Didn&apos;t open? Try again</a>
          </p>
        )}
        {status.kind === 'handoff-whatsapp' && (
          <p className="mt-1.5 text-soft">
            WhatsApp has opened with your enquiry. <strong className="font-semibold">Please press Send</strong> in WhatsApp to deliver it.{' '}
            <a href={status.href} target="_blank" rel="noopener noreferrer" className="link-line text-accent">Open WhatsApp again</a>
          </p>
        )}
      </div>
    </div>
  )
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.35 }}
          className="pt-2 text-[0.78rem] text-[#d0705d]"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

function FieldShell({
  id,
  label,
  required,
  error,
  children,
  floated,
  hint,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  children: ReactNode
  floated?: boolean
  hint?: string
}) {
  return (
    <div className="relative pt-2">
      {children}
      <label
        htmlFor={id}
        className={cn(
          'pointer-events-none absolute left-0 origin-left text-muted transition-all duration-500 ease-[var(--ease-out-expo)]',
          floated
            ? 'top-1 text-[0.64rem] font-semibold tracking-[0.2em] uppercase'
            : 'top-1 text-[0.64rem] font-semibold tracking-[0.2em] uppercase peer-placeholder-shown:top-8 peer-placeholder-shown:text-[1.02rem] peer-placeholder-shown:font-normal peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-focus:top-1 peer-focus:text-[0.64rem] peer-focus:font-semibold peer-focus:tracking-[0.2em] peer-focus:text-accent-strong peer-focus:uppercase',
        )}
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && !error && <p className="pt-2 text-[0.72rem] text-muted">{hint}</p>}
      <ErrorText id={`${id}-err`} message={error} />
    </div>
  )
}

function TextField({
  id,
  name,
  label,
  type = 'text',
  required,
  value,
  error,
  onChange,
  onBlur,
  autoComplete,
  inputMode,
  hint,
  maxLength,
}: {
  id: string
  name: string
  label: string
  type?: string
  required?: boolean
  value: string
  error?: string
  onChange: (v: string) => void
  onBlur: () => void
  autoComplete?: string
  inputMode?: 'tel' | 'email' | 'text'
  hint?: string
  maxLength?: number
}) {
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        placeholder=" "
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        className="field peer"
      />
    </FieldShell>
  )
}
