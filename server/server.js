import app from './app'
import config from './config'
import migrate from './db/schema'
import { close as closeDatabase } from './db'

const start = async () => {
  await migrate()
  const server = app.listen(config.port, () => console.log(`Send-IT API listening on port ${config.port}`))

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`)
    server.close(async () => {
      await closeDatabase()
      process.exit(0)
    })
    // Force exit if connections do not drain in time.
    setTimeout(() => process.exit(1), 10000).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection', reason)
})

start().catch((error) => {
  console.error('Failed to start the server:', error.message)
  process.exit(1)
})
