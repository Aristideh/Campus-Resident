import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const WA_PHONE = process.env.VITE_WHATSAPP_NUMBER || '1234567890'; // replace with real number

const HouseDetails = () => {
  const { id } = useParams();
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => {
    const fetchHouse = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.VITE_API_URL || 'http://localhost:5000'}/api/houses/${id}`);
        if (!res.ok) throw new Error('Failed to load house');
        const data = await res.json();
        setHouse(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHouse();
  }, [id]);

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (error) return <div className="text-center py-10 text-red-500">Error: {error}</div>;
  if (!house) return null;

  const images = house.images && house.images.length ? house.images : ['https://via.placeholder.com/800x600?text=No+Image'];
  const nextImg = () => setCurrentImg((currentImg + 1) % images.length);
  const prevImg = () => setCurrentImg((currentImg - 1 + images.length) % images.length);
  const whatsappLink = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(`I am interested in ${house.title}`)}`;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">{house.title}</h1>
      <div className="relative w-full max-w-3xl mx-auto mb-6">
        <img src={images[currentImg]} alt={`${house.title} ${currentImg + 1}`} className="w-full h-64 object-cover rounded" />
        {images.length > 1 && (
          <>
            <button onClick={prevImg} className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-75 rounded-full p-2 mx-2">
              ‹
            </button>
            <button onClick={nextImg} className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-75 rounded-full p-2 mx-2">
              ›
            </button>
          </>
        )}
      </div>
      <p className="mb-4">{house.description}</p>
      <p className="text-xl font-semibold mb-2">${house.price} / month</p>
      <p className="mb-4">Location: {house.location}</p>
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-block bg-green-500 text-white px-4 py-2 rounded">
        Contact via WhatsApp
      </a>
    </div>
  );
};

export default HouseDetails;
