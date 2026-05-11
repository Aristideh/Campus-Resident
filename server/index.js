const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Routes
const imagesRouter = require('./routes/images');
app.use('/api/houses', imagesRouter);
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
// Pre‑hash the admin password from .env (hash once at startup)
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin', 10);

// Admin authentication middleware
function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    if (payload.role !== 'admin') throw new Error('Not admin');
    req.admin = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Admin login endpoint – returns a JWT token
app.post('/api/admin/login', async (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'Password required' });
  const match = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  if (!match) return res.status(401).json({ error: 'Invalid password' });
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
  res.json({ token });
});

// Visitor analytics middleware (simple count)
app.use(async (req, res, next) => {
  try {
    await supabase.from('stats').upsert({ id: 'visits', count: supabase.raw('coalesce(count,0) + 1') }, { onConflict: 'id' });
  } catch (e) {
    // ignore analytics errors
  }
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'Rental Housing API is running!' });
});

// Get all houses
app.get('/api/houses', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('houses')
      .select('*');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a specific house by ID
app.get('/api/houses/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('houses')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'House not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a new house – admin only
app.post('/api/houses', adminAuth, async (req, res) => {
  try {
    const { title, description, price, location, images } = req.body;

    const { data, error } = await supabase
      .from('houses')
      .insert([
        { title, description, price, location, images }
      ])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a house
app.put('/api/houses/:id', adminAuth, async (req, res) => {
  try {
    const { title, description, price, location, images } = req.body;

    const { data, error } = await supabase
      .from('houses')
      .update({ title, description, price, location, images })
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    if (!data.length) return res.status(404).json({ error: 'House not found' });
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a house
app.delete('/api/houses/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase
      .from('houses')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track house views (optional analytics)
app.post('/api/houses/:id/view', async (req, res) => {
  try {
    // In a real app, you might want to track unique visitors
    // For simplicity, we'll just increment a view count
    const { data, error } = await supabase
      .from('houses')
      .update({ views: supabase.rpc('increment', {}) }) // This is a placeholder
      .eq('id', req.params.id);

    // Since we don't have a views column set up yet, we'll just return success
    // You would need to add a views column to your houses table and possibly create a separate analytics table
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});