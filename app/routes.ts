import { type RouteConfig } from '@react-router/dev/routes'
import { remixRoutesOptionAdapter } from '@react-router/remix-routes-option-adapter'

export default remixRoutesOptionAdapter((defineRoutes) => {
  return defineRoutes((route) => {
    route('/', './routes/_index.tsx')
    route('transactions', './routes/transactions.tsx')
  })
}) satisfies RouteConfig
