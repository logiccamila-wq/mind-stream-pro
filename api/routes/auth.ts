import express from 'express';
import { supabase } from '../server';
import { sendSuccess, sendError } from '../utils/response';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return sendError(res, 'Email, password and name are required', 400);
  }

  try {
    // 1. Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }
      }
    });

    if (authError) throw authError;

    if (authData.user) {
      // 2. Create user record in our users table (if not handled by trigger)
      // Note: It's better to use a Supabase trigger for this, but we'll do it here just in case
      const { error: dbError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: authData.user.email,
          name: name,
          role: 'user', // default role
          password_hash: 'managed_by_supabase' // placeholder
        })
        .select()
        .single();

      if (dbError) {
        // If trigger already handled it, this might fail, which is fine if duplicate
        console.warn('User creation in DB failed (might be handled by trigger):', dbError.message);
      }
    }

    return sendSuccess(res, {
      user: authData.user,
      session: authData.session
    }, 'User registered successfully', 201);

  } catch (error: any) {
    return sendError(res, error.message || 'Registration failed', 400, error);
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 'Email and password are required', 400);
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return sendSuccess(res, {
      token: data.session.access_token,
      user: data.user,
    }, 'Login successful');

  } catch (error: any) {
    return sendError(res, error.message || 'Login failed', 401, error);
  }
});

// Logout (Client side should discard token, but we can invalidate session if needed)
router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    const { error } = await supabase.auth.signOut(token);
    if (error) return sendError(res, error.message, 400);
  }
  return sendSuccess(res, null, 'Logged out successfully');
});

export default router;
