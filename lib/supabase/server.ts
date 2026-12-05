import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { isAuthSkipped } from '@/lib/dev-auth'

export async function createClient() {
  const cookieStore = await cookies()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  // RLS only allows authenticated sessions. With login skipped, use the
  // service role so local requests can still read and write assets.
  if (isAuthSkipped()) {
    if (!serviceRoleKey) {
      throw new Error(
        'SKIP_AUTH is set, but SUPABASE_SERVICE_ROLE_KEY is missing. Add it to .env.local (Supabase → Settings → API).'
      )
    }
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    isAuthSkipped() ? serviceRoleKey! : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}