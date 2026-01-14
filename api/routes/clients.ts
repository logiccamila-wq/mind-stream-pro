import express from 'express';
import { supabase } from '../server';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/response';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get all clients
router.get('/', async (req: AuthRequest, res) => {
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .order('name', { ascending: true });

    if (error) throw error;

    return sendSuccess(res, data);
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});

// Get single client
router.get('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId) // Security check
      .single();

    if (error) throw error;
    if (!data) return sendError(res, 'Client not found', 404);

    return sendSuccess(res, data);
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});

// Create client
router.post('/', async (req: AuthRequest, res) => {
  const { name, email, phone, country, timezone, status, notes } = req.body;
  const userId = req.user.id;

  if (!name || !email) {
    return sendError(res, 'Name and email are required', 400);
  }

  try {
    const { data, error } = await supabase
      .from('clients')
      .insert({
        user_id: userId,
        name,
        email,
        phone,
        country: country || 'Brasil',
        timezone: timezone || 'America/Sao_Paulo',
        status: status || 'lead',
        notes,
        is_international: country !== 'Brasil'
      })
      .select()
      .single();

    if (error) throw error;

    return sendSuccess(res, data, 'Client created successfully', 201);
  } catch (error: any) {
    return sendError(res, error.message, 400, error);
  }
});

// Update client
router.put('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const updates = req.body;
  const userId = req.user.id;

  try {
    // Check ownership
    const { data: existing } = await supabase
      .from('clients')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || existing.user_id !== userId) {
      return sendError(res, 'Access denied', 403);
    }

    // Update derived fields
    if (updates.country) {
      updates.is_international = updates.country !== 'Brasil';
    }

    const { data, error } = await supabase
      .from('clients')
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

// Delete client
router.delete('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Check ownership
    const { data: existing } = await supabase
      .from('clients')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || existing.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Client deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
