const { createClient } = require('@supabase/supabase-js');

// Initialize a Supabase client using the project URL and Anon key
// We only use this client to verify the user's JWT
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

let supabase;
if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
  console.warn('[Auth] Missing Supabase URL or Anon Key. JWT verification will fail.');
}

/**
 * Express middleware to verify Supabase JWTs from the Authorization header.
 * Attaches the authenticated user to `req.user`.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or malformed Authorization header' });
    }

    const token = authHeader.split(' ')[1];

    if (!supabase) {
      return res.status(500).json({ error: 'Auth provider not configured on server' });
    }

    // Call Supabase to get the user based on the JWT token.
    // This is secure and works regardless of the signing system (HS256 vs asymmetric).
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      console.error('[Auth] Token verification failed:', error?.message);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Attach user to request
    req.user = data.user;
    
    next();
  } catch (error) {
    console.error('[Auth] Unexpected error during token verification:', error);
    res.status(500).json({ error: 'Internal Server Error during authentication' });
  }
}

/**
 * Express middleware to require Admin role.
 * Must be used AFTER requireAuth.
 */
async function requireAdmin(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // We must query the database to check if this user has the admin role in UserProfile
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const profile = await prisma.userProfile.findUnique({
      where: { id: req.user.id }
    });

    if (!profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    next();
  } catch (error) {
    console.error('[Auth] Admin check failed:', error);
    res.status(500).json({ error: 'Internal Server Error during admin check' });
  }
}

module.exports = {
  requireAuth,
  requireAdmin
};
