import express from 'express';
import { supabase } from '../server';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/response';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get all payments (with filtering)
router.get('/', async (req: AuthRequest, res) => {
  const { status, client_id, startDate, endDate } = req.query;
  const userId = req.user.id;

  try {
    let query = supabase
      .from('payments')
      .select(`
        *,
        clients (
          id,
          name,
          email
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (client_id) {
      query = query.eq('client_id', client_id);
    }

    if (startDate) {
      query = query.gte('created_at', startDate);
    }

    if (endDate) {
      query = query.lte('created_at', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    return sendSuccess(res, data);
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});

// Get single payment
router.get('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        clients (
          id,
          name,
          email
        )
      `)
      .eq('id', id)
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    if (!data) return sendError(res, 'Payment not found', 404);

    return sendSuccess(res, data);
  } catch (error: any) {
    return sendError(res, error.message, 500, error);
  }
});

// Create payment
router.post('/', async (req: AuthRequest, res) => {
  const {
    client_id,
    amount,
    currency,
    status,
    payment_method,
    notes,
    pix_key,
    payment_link
  } = req.body;
  const userId = req.user.id;

  if (!client_id || !amount) {
    return sendError(res, 'Client and amount are required', 400);
  }

  try {
    // Verify client belongs to user
    const { data: client } = await supabase
      .from('clients')
      .select('user_id')
      .eq('id', client_id)
      .single();

    if (!client || client.user_id !== userId) {
      return res.status(400).json({ error: 'Invalid client' });
    }

    const { data, error } = await supabase
      .from('payments')
      .insert({
        user_id: userId,
        client_id,
        amount,
        currency: currency || 'BRL',
        status: status || 'pending',
        payment_method,
        notes,
        pix_key,
        payment_link
      })
      .select()
      .single();

    if (error) throw error;

    // Log activity
    await supabase.from('user_activity').insert({
      user_id: userId,
      action: 'CREATE_PAYMENT',
      resource_type: 'payments',
      resource_id: data.id,
      metadata: { amount, currency }
    });

    res.status(201).json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Update payment
router.put('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const updates = req.body;
  const userId = req.user.id;

  try {
    // Check ownership
    const { data: existing } = await supabase
      .from('payments')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || existing.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data, error } = await supabase
      .from('payments')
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

// Delete payment
router.delete('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Check ownership
    const { data: existing } = await supabase
      .from('payments')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || existing.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Payment deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
