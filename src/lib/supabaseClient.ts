import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validate environment variables at build/runtime
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase configuration is missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.'
  )
}

// Validate URL format
try {
  new URL(supabaseUrl)
} catch {
  throw new Error('Invalid VITE_SUPABASE_URL format. Must be a valid URL.')
}

// Store the current Auth0 token
let currentAuth0Token: string | null = null

// Custom fetch function that adds Auth0 token to requests
const customFetch = (url: RequestInfo | URL, options?: RequestInit): Promise<Response> => {
  const headers = new Headers(options?.headers)
  
  // Always include apikey header
  headers.set('apikey', supabaseAnonKey)
  
  // Add Authorization header if Auth0 token is set
  if (currentAuth0Token) {
    headers.set('Authorization', `Bearer ${currentAuth0Token}`)
  }
  
  return fetch(url, {
    ...options,
    headers,
  })
}

// Note: The anon key is safe to expose in client-side code.
// It's protected by Row Level Security (RLS) policies in Supabase.
// Never expose the service_role key - that should only be used server-side.

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  auth: {
    persistSession: false, // We use Auth0, not Supabase auth
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    fetch: customFetch,
  },
})

/**
 * Set the Auth0 access token on the Supabase client.
 * This makes Supabase pass the token to RLS policies so they can identify the user.
 * 
 * IMPORTANT: 
 * - apikey header: Uses Supabase anon key (identifies your project) - set automatically
 * - Authorization header: Uses Auth0 access token (identifies the user) - set via this function
 * - Never use anon key in Authorization header - that makes Supabase see you as anonymous
 * 
 * The token is set as a session so Supabase includes it in all REST and Realtime requests.
 * 
 * @param auth0Token - The Auth0 access token from getAccessTokenSilently()
 */
/**
 * Set the Auth0 access token on the Supabase client.
 * This makes Supabase pass the token to RLS policies so they can identify the user.
 * 
 * IMPORTANT: 
 * - apikey header: Uses Supabase anon key (identifies your project) - set automatically
 * - Authorization header: Uses Auth0 access token (identifies the user) - set via this function
 * - Never use anon key in Authorization header - that makes Supabase see you as anonymous
 * 
 * The token is stored and added to all requests via the custom fetch function.
 * 
 * @param auth0Token - The Auth0 access token from getAccessTokenSilently()
 */
export function setSupabaseAuthToken(auth0Token: string): void {
  currentAuth0Token = auth0Token
  
  // Set for realtime connections
  if (supabase.realtime) {
    supabase.realtime.setAuth(auth0Token)
  }
}

/**
 * Clear the Auth0 token from Supabase client.
 * Call this when user logs out.
 */
export function clearSupabaseAuthToken(): void {
  currentAuth0Token = null
  
  // Clear realtime auth
  if (supabase.realtime) {
    supabase.realtime.setAuth(null)
  }
}

