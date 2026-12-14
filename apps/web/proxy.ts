import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/** Refreshes the Supabase auth session cookie on navigation (Next.js 16 "proxy"). */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    },
  );
  // getClaims() refreshes the session cookie when needed and verifies the login locally
  // (asymmetric JWT keys), so most page loads skip a round trip to Supabase Auth.
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Skip static assets, the Stripe webhook (needs the raw body untouched) and images.
  matcher: ['/((?!_next/static|_next/image|favicon|menu/|api/stripe/webhook|.*\\.(?:svg|png|jpg|webp)$).*)'],
};
