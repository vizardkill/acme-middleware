import type { NextFunction, Request, Response } from 'express'
import { logger } from '../server'

export interface AppError extends Error {
  statusCode?: number
  isOperational?: boolean
}

export const errorHandlerMiddleware = (err: AppError, _req: Request, res: Response, _next: NextFunction): void => {
  const statusCode = err.statusCode || 500
  const message = err.message || 'Internal Server Error'

  logger.error(`[ErrorHandler] ${statusCode} - ${message}`, {
    stack: err.stack,
    isOperational: err.isOperational ?? false
  })

  res.status(statusCode).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  })
}
