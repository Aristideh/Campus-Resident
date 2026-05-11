import React from 'react';

const HouseCard = ({ house }) => {
  const imageUrl = house.images && house.images.length > 0
    ? house.images[0]
    : 'https://via.placeholder.com/400x300?text=No+Image';

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <img
        src={imageUrl}
        alt={house.title}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-xl font-bold mb-2">{house.title}</h3>
        <p className="text-gray-600 mb-1">{house.location}</p>
        <p className="font-semibold text-green-600">$${house.price}/month</p>
      </div>
    </div>
  );
};

export default HouseCard;