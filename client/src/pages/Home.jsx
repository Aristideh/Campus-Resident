import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { useHouse } from '../context/HouseContext';
import HouseCard from '../components/HouseCard';

const Home = () => {
  const { houses, loading, error } = useHouse();

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (error) return <div className="text-center py-10 text-red-500">Error: {error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Available Rental Houses</h1>
      {houses.length === 0 ? (
        <p className="text-center text-gray-500">No houses available at the moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {houses.map(house => (
            <Link key={house.id} to={`/house/${house.id}`} className="block hover:shadow-lg transition-shadow duration-300">
              <HouseCard house={house} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;