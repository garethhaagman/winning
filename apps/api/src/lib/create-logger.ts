import pino, { type LoggerOptions } from 'pino'

function createTransport(nodeEnv?: string) {
  if (nodeEnv === 'production') {
    return undefined
  }

  return pino.transport({
    target: 'pino-pretty',
    options: {
      colorize: true,
      ignore: 'pid,hostname',
      translateTime: 'HH:MM:ss.l',
      singleLine: true,
    },
  })
}

export function createLogger(
  nodeEnv: string | undefined,
  options?: LoggerOptions
) {
  return pino(
    {
      level: nodeEnv === 'production' ? 'info' : 'debug',
      ...(options ?? {}),
    },
    createTransport(nodeEnv)
  )
}
