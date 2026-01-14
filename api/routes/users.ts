import express from 'express';
import { supabase } from '../server';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

// Get current user profile
router.get('/profile', async (req: AuthRequest, res) => {
  const userId = req.user.id;

  try {
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError) throw userError;

    // Get user stats
    const { count: totalRecords, error: recordsError } = await supabase
        .from('data_records')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
        
    if (recordsError) throw recordsError;
    
    const { count: publicRecords, error: publicRecordsError } = await supabase
        .from('data_records')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_public', true);
        
    if (publicRecordsError) throw publicRecordsError;

    res.json({
        user: userData,
        stats: {
            totalRecords: totalRecords || 0,
            publicRecords: publicRecords || 0
        }
    });
  } catch (error: any) {
    res.status(404).json({ error: 'Profile not found' });
  }
});

// Update profile
router.put('/profile', async (req: AuthRequest, res) => {
  const userId = req.user.id;
  const { name, avatar_url } = req.body;

  try {
    const { data, error } = await supabase
      .from('users')
      .update({ name, avatar_url }) // Assuming avatar_url exists or can be added
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Update password
router.put('/password', async (req: AuthRequest, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  try {
    // Note: Supabase Admin API or Client SDK usually handles password updates.
    // Since we are server-side, we can use updateUserById if we have service key, 
    // but verifying current password is tricky without signing in.
    // A better approach with Supabase is to just use updateUser which doesn't require current password if we trust the session,
    // OR try to sign in with current password first to verify.
    
    // 1. Verify current password by attempting to sign in (optional but good security)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: req.user.email,
      password: currentPassword
    });

    if (signInError) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    // 2. Update password
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      userId,
      { password: newPassword }
    );

    if (updateError) throw updateError;

    res.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get user activity
router.get('/activity', async (req: AuthRequest, res) => {
  const userId = req.user.id;
  const { limit = 10 } = req.query;

  try {
    const { data, error } = await supabase
      .from('user_activity')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    if (error) throw error;

    res.json({ activities: data });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
