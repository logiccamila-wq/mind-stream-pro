import express from 'express';
import { supabase } from '../server';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

// Get all users
router.get('/users', async (req: AuthRequest, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ users: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// System stats
router.get('/stats', async (req: AuthRequest, res) => {
  try {
    // Total users
    const { count: totalUsers, error: usersError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (usersError) throw usersError;

    // Active users (assuming is_active = true)
    const { count: activeUsers, error: activeUsersError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    if (activeUsersError) throw activeUsersError;

    // Admin users
    const { count: adminUsers, error: adminUsersError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'admin');

    if (adminUsersError) throw adminUsersError;

    // Total records
    const { count: totalRecords, error: dataError } = await supabase
      .from('data_records')
      .select('*', { count: 'exact', head: true });

    if (dataError) throw dataError;

    res.json({
      stats: {
        totalUsers: totalUsers || 0,
        activeUsers: activeUsers || 0,
        adminUsers: adminUsers || 0,
        totalRecords: totalRecords || 0
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Activity logs
router.get('/activity-logs', async (req: AuthRequest, res) => {
  try {
    const { data, error } = await supabase
      .from('user_activity')
      .select(`
        *,
        users (
          email
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    // Transform data to flatten user email
    const logs = data.map((log: any) => ({
      ...log,
      user_email: log.users?.email || 'Unknown'
    }));

    res.json({ logs });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update user (Admin only)
router.put('/users/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { name, role, is_active } = req.body;

  try {
    const { data, error } = await supabase
      .from('users')
      .update({ name, role, is_active })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user (Admin only)
router.delete('/users/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
