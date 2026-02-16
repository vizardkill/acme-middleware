import type { PrismaClient as PrismaClientType } from '@prisma/client'
import dotenv from 'dotenv'
import dotenvExpand from 'dotenv-expand'
import { createRequire } from 'module'

dotenvExpand.expand(dotenv.config())

declare global {
  var __db: PrismaClientType | undefined
}

let _db: PrismaClientType | undefined

const initPrisma = (): PrismaClientType => {
  const require = createRequire(import.meta.url)

  const { PrismaClient } = require('@prisma/client')
  const { PrismaPg } = require('@prisma/adapter-pg')

  const dbUrl = process.env.DATABASE_URL || ''

  const url = new URL(dbUrl)
  const dbName = url.pathname.slice(1).split('?')[0]
  const cleanUrl = `postgresql://${url.username}:${url.password}@${url.hostname}:${url.port || 5432}/${dbName}`

  const adapter = new PrismaPg({ connectionString: cleanUrl })
  const client = new PrismaClient({ adapter }) as PrismaClientType

  return client
}

export function getDb(): PrismaClientType {
  if (_db) return _db
  if (global.__db) {
    _db = global.__db
    return _db
  }

  _db = initPrisma()

  if (process.env.NODE_ENV !== 'production') {
    global.__db = _db
  }

  return _db
}

export const db = new Proxy({} as PrismaClientType, {
  get(_target, prop) {
    return (getDb() as unknown as Record<string, unknown>)[prop as string]
  }
})
