import type { NextFunction, Request, Response } from 'express'

/** Valida el query param `category` */
export const validateCategoryFilter = (req: Request, res: Response, next: NextFunction): void => {
  const { category } = req.query

  if (category && typeof category === 'string') {
    const isValid = /^[A-Za-z0-9\s&_-]+$/.test(category)
    if (!isValid) {
      res.status(400).json({
        success: false,
        error: 'Invalid category filter. Only alphanumeric characters, spaces, and & are allowed.',
        timestamp: new Date().toISOString()
      })
      return
    }
  }

  next()
}

/** Valida que el body contenga XML válido */
export const validateXmlBody = (req: Request, res: Response, next: NextFunction): void => {
  const body = req.body

  if (!body || (typeof body === 'string' && body.trim().length === 0)) {
    res.status(400).json({
      success: false,
      error: 'Request body is empty. Expected XML content.',
      timestamp: new Date().toISOString()
    })
    return
  }

  if (typeof body === 'string' && !body.includes('<transactions')) {
    res.status(400).json({
      success: false,
      error: 'Request body does not appear to contain valid transactions XML.',
      timestamp: new Date().toISOString()
    })
    return
  }

  next()
}
