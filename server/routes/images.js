const express = require('express');
const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');

// Multer config – keep files in memory for direct upload to Supabase Storage
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Supabase client – uses same env vars as the main server
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// POST /api/houses/:id/images – upload one or multiple images for a house
router.post('/:id/images', upload.array('images'), async (req, res) => {
  const houseId = req.params.id;
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No image files provided' });
  }

  try {
    // Upload each file to Supabase Storage bucket "house-images"
    const bucket = supabase.storage.from('house-images');
    const uploadedUrls = [];

    for (const file of req.files) {
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${houseId}/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const { data, error } = await bucket.upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });
      if (error) throw error;
      // Public URL – make sure the bucket is set to public access
      const { publicUrl } = bucket.getPublicUrl(data.path);
      uploadedUrls.push(publicUrl);
    }

    // Retrieve current images array from the house record
    const { data: house, error: fetchErr } = await supabase
      .from('houses')
      .select('images')
      .eq('id', houseId)
      .single();
    if (fetchErr) throw fetchErr;

    const currentImages = house.images || [];
    const newImages = [...currentImages, ...uploadedUrls];

    // Update the house record with the combined image list
    const { error: updateErr } = await supabase
      .from('houses')
      .update({ images: newImages })
      .eq('id', houseId);
    if (updateErr) throw updateErr;

    res.status(200).json({ images: newImages });
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to upload images' });
  }
});

module.exports = router;
