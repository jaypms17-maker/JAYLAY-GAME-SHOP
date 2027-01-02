import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let publicClient: SupabaseClient | null = null

/**
 * Anonymous, session-less client for server code. All access is constrained by
 * RLS: it can only read active packages and call the create_topup_order RPC.
 */
export function createPublicClient() {
  if (publicClient) return publicClient
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    throw new Error('Supabase environment variables are not configured')
  }
  publicClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return publicClient
}
