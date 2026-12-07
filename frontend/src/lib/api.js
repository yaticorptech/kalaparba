// Calls to the application server (backend/).
//
// The website and the server are deployed separately. VITE_API_URL is the
// server's address (for example https://kalaparba-api.up.railway.app), set
// where the website is built. Left empty, calls go to /api on the website's
// own address, which is how development works: Vite forwards /api to the
// server running on this computer.
const BASE = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')
/** The full address of a path on the application server: apiUrl('/config'). */
export const apiUrl = (path) => `${BASE}/api${path}`

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? `HTTP ${status}`)
    this.status = status
    this.code = body?.error ?? 'network'
    this.body = body ?? {}
  }
}

async function read(response) {
  let body = null
  try {
    body = await response.json()
  } catch {
    // Not JSON (for example a proxy error page); the status code still tells the story.
  }
  if (!response.ok) throw new ApiError(response.status, body)
  return body
}

export async function api(path, { method = 'GET', body, token, admin } = {}) {
  let response
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'x-application-token': token } : {}),
        ...(admin ? { Authorization: `Bearer ${admin}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, null)
  }
  return read(response)
}

/** Sends the application form, reporting how much of the upload has gone (0 to 1). */
export function submitApplication(formData, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', apiUrl('/applications'))
    request.responseType = 'json'
    request.upload.onprogress = (event) => event.lengthComputable && onProgress?.(event.loaded / event.total)
    request.onerror = () => reject(new ApiError(0, null))
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve(request.response)
      else reject(new ApiError(request.status, request.response))
    }
    request.send(formData)
  })
}
