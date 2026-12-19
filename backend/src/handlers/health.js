import { jsonResponse } from '../shared/http.js'

export async function handler() {
  return jsonResponse(200, {
    status: 'ok',
    service: 'secret-santa-api',
  })
}
