import compression from 'compression'
import cors from 'cors'
import dotenv from 'dotenv'
import dotenvExpand from 'dotenv-expand'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import winston from 'winston'

dotenvExpand.expand(dotenv.config())

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'acme-middleware' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), winston.format.simple())
    })
  ]
})

class AppServer {
  private app: express.Express
  private port: number

  constructor() {
    this.app = express()
    this.port = Number(process.env.PORT) || 3000
  }

  private setupMiddlewares(): void {
    this.app.use(compression())
    this.app.use(cors())
    this.app.use(
      helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:', 'https:'],
            connectSrc: ["'self'"]
          }
        }
      })
    )
    this.app.use(morgan('dev'))
  }

  private async setupApiRoutes(): Promise<void> {
    this.app.use('/api/v1/transactions', express.text({ type: ['application/xml', 'text/xml'] }))
    this.app.use('/api/v1/transactions', express.json())

    const { default: transactionsRouter } = await import('./api/transactions/presentation/routes/transactions.routes.js')
    this.app.use('/api/v1/transactions', transactionsRouter)

    const { default: legacyRouter } = await import('./api/legacy/legacy.routes.js')
    this.app.use('/api/v1/legacy', legacyRouter)

    logger.info('[Server] API routes mounted at /api/v1/transactions')
    logger.info('[Server] Legacy API simulator at /api/v1/legacy/transactions')
  }

  private async setupReactRouter(): Promise<void> {
    const isProduction = process.env.NODE_ENV === 'production'
    const VITE_DEV_SERVER = !isProduction

    if (VITE_DEV_SERVER) {
      const vite = await import('vite')
      const viteServer = await vite.createServer({
        server: { middlewareMode: true }
      })
      this.app.use(viteServer.middlewares)

      this.app.use('{*path}', async (req, res, next) => {
        try {
          const source = await viteServer.ssrLoadModule('virtual:react-router/server-build')
          const build = source as { default: unknown } | { assets: unknown }
          // @ts-expect-error - React Router build types
          return (await import('@react-router/express')).createRequestHandler({ build })(req, res, next)
        } catch (error) {
          if (typeof viteServer.ssrFixStacktrace === 'function') {
            viteServer.ssrFixStacktrace(error as Error)
          }
          next(error)
        }
      })
    } else {
      this.app.use('/assets', express.static('build/client/assets', { immutable: true, maxAge: '1y' }))
      this.app.use(express.static('build/client', { maxAge: '1h' }))

      const { createRequestHandler } = await import('@react-router/express')
      this.app.use(
        '{*path}',
        createRequestHandler({
          // @ts-expect-error - React Router build path
          build: () => import('./build/server/index.js')
        })
      )
    }
  }

  private setupErrorHandler(): void {
    this.app.use(
      (err: Error & { statusCode?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        const statusCode = err.statusCode || 500
        logger.error(`[ErrorHandler] ${statusCode} - ${err.message}`, { stack: err.stack })
        res.status(statusCode).json({
          success: false,
          error: err.message || 'Internal Server Error',
          timestamp: new Date().toISOString()
        })
      }
    )
  }

  async start(): Promise<void> {
    this.setupMiddlewares()
    await this.setupApiRoutes()
    await this.setupReactRouter()
    this.setupErrorHandler()

    this.app.listen(this.port, () => {
      logger.info(`[Server] Running on http://localhost:${this.port}`)
      logger.info(`[Server] API available at http://localhost:${this.port}/api/v1/transactions`)
    })
  }
}

const server = new AppServer()
server.start().catch((error) => {
  logger.error('[Server] Fatal error during startup:', error)
  process.exit(1)
})
