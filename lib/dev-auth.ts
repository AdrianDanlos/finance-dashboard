import type { User } from '@supabase/supabase-js'

/** Local-only login bypass. Ignored in production even if the variable is set. */
export function isAuthSkipped(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.SKIP_AUTH === 'true'
}

export const DEV_USER = {
  id: 'local-dev',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'local-dev@localhost',
  app_metadata: {},
  user_metadata: {},
  created_at: new Date(0).toISOString(),
} as User
