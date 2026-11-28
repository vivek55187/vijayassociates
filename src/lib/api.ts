import { site } from '@/config/site'

/**
 * ------------------------------------------------------------------
 *  Talking to the PHP backend with fetch()
 * ------------------------------------------------------------------
 *  React (running in the visitor's browser) sends HTTP requests to the
 *  PHP files in backend/api/. PHP answers with JSON:
 *     { "success": true | false, "message": "...", ... }
 * ------------------------------------------------------------------
 */

export const API_BASE_URL = site.api.baseUrl

export type ApiResult<T> =
  | ({ ok: true; status: number; message: string } & T)
  | { ok: false; status: number; message: string; errors?: Record<string, string> }

const NETWORK_ERROR = 'We could not reach our server. Please check your connection, or contact us by phone or WhatsApp.'

async function request<T>(path: string, init: RequestInit = {}, timeoutMs = 15000): Promise<ApiResult<T>> {
  if (!API_BASE_URL) {
    return { ok: false, status: 0, message: 'The enquiry service is not configured.' }
  }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...(init.headers ?? {}) },
      signal: controller.signal,
    })
    let body: Record<string, unknown> = {}
    try {
      body = await response.json()
    } catch {
      /* not JSON — handled below */
    }
    const message = typeof body.message === 'string' ? body.message : ''

    if (response.ok && body.success === true) {
      return { ok: true, status: response.status, message, ...(body as T) }
    }
    return {
      ok: false,
      status: response.status,
      message: message || 'Something went wrong on our side. Please try again.',
      errors: (body.errors as Record<string, string> | undefined) ?? undefined,
    }
  } catch {
    return { ok: false, status: 0, message: NETWORK_ERROR }
  } finally {
    window.clearTimeout(timer)
  }
}

/* ---------------- Enquiries ---------------- */

export const SERVICE_TYPES = [
  'Buy a Property',
  'Sell a Property',
  'Rent a Property',
  'Property Consultancy',
  'General Property Enquiry',
] as const
export type ServiceType = (typeof SERVICE_TYPES)[number]

export type EnquiryPayload = {
  name: string
  email: string
  phone: string
  service_type: ServiceType | ''
  message: string
  source: string
  website: string // honeypot
}

/** POST the contact form to backend/api/submit-enquiry.php */
export function submitEnquiry(payload: EnquiryPayload) {
  return request<{ reference: string; notification: 'sent' | 'failed' | 'disabled' }>('/api/submit-enquiry.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/* ---------------- Projects ---------------- */

export type Project = {
  id: number
  title: string
  location: string | null
  description: string | null
  image_url: string | null
  created_at: string
}

/** GET the saved projects from backend/api/get-projects.php */
export function fetchProjects() {
  return request<{ projects: Project[]; count: number }>('/api/get-projects.php', { method: 'GET' })
}
