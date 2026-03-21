export type ApiHealthResponse = {
  ok: boolean
  service: 'api'
  timestamp: string
  database: {
    ok: boolean
    message: string
  }
}
