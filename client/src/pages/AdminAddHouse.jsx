import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminFetch } from '../utils/api';

const AdminAddHouse = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    images: [],
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await adminFetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/houses`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      if (!res.ok) throw new Error('Failed to add house');
      await res.json();
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Add New House</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Title"
          className="w-full p-2 border mb-2"
          value={form.title}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          className="w-full p-2 border mb-2"
          value={form.description}
          onChange={handleChange}
          required
        />
        <input
          name="price"
          placeholder="Price"
          type="number"
          className="w-full p-2 border mb-2"
          value={form.price}
          onChange={handleChange}
          required
        />
        <input
          name="location"
          placeholder="Location"
          className="w-full p-2 border mb-2"
          value={form.location}
          onChange={handleChange}
          required
        />
        {/* Image upload component could be added here later */}
        <button
          type="submit"
          disabled={saving}
          className="bg-green-600 text-white py-2 px-4 rounded"
        >
          {saving ? 'Saving…' : 'Add House'}
        </button>
      </form>
    </div>
  );
};

export default AdminAddHouse;
