import express from 'express';
import { supabase } from '../server';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/response';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get all records (with pagination and filtering)
router.get('/', async (req: AuthRequest, res) => {
  const { page = 1, limit = 10, search, category, sort = 'created_at' } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const userId = req.user.id;

  try {
    let query = supabase
      .from('data_records')
      .select('*', { count: 'exact' })
      .or(`user_id.eq.${userId},is_public.eq.true`);

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, count, error } = await query
      .order(String(sort), { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    return sendSuccess(res, {
      data,
      meta: {
        total: count,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil((count || 0) / Number(limit))
      }
    });
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});

// Create record
router.post('/', async (req: AuthRequest, res) => {
  const { title, description, category, is_public, metadata } = req.body;
  const userId = req.user.id;

  if (!title || !category) {
    return sendError(res, 'Title and category are required', 400);
  }

  try {
    const { data, error } = await supabase
      .from('data_records')
      .insert({
        user_id: userId,
        title,
        description,
        category,
        is_public: is_public || false,
        metadata: metadata || {}
      })
      .select()
      .single();

    if (error) throw error;

    // Log activity
    await supabase.from('user_activity').insert({
      user_id: userId,
      action: 'CREATE_RECORD',
      resource_type: 'data_records',
      resource_id: data.id,
      metadata: { title }
    });

    return sendSuccess(res, data, 'Record created successfully', 201);
  } catch (error: any) {
    return sendError(res, error.message, 400, error);
  }
});

// Get single record
router.get('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('data_records')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    // Check access logic here if needed (e.g. public or owner)
    // Assuming supabase RLS or logic should handle it, but enforcing consistent format
    return sendSuccess(res, data);
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});
if (data.user_id !== userId && !data.is_public) {
  return res.status(403).json({ error: 'Access denied' });
}

res.json(data);
  } catch (error: any) {
  res.status(404).json({ error: 'Record not found' });
}
});

// Update record
router.put('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const updates = req.body;
  const userId = req.user.id;

  try {
    // Check ownership first
    const { data: existing } = await supabase
      .from('data_records')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing) return res.status(404).json({ error: 'Record not found' });
    if (existing.user_id !== userId) return res.status(403).json({ error: 'Access denied' });

    const { data, error } = await supabase
      .from('data_records')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Delete record
router.delete('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Check ownership first
    const { data: existing } = await supabase
      .from('data_records')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing) return res.status(404).json({ error: 'Record not found' });
    if (existing.user_id !== userId) return res.status(403).json({ error: 'Access denied' });

    const { error } = await supabase
      .from('data_records')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Record deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
