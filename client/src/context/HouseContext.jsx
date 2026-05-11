import React, { createContext, useContext, useState, useEffect } from 'react';

const HouseContext = createContext();

export const useHouse = () => {
  return useContext(HouseContext);
};

export const HouseProvider = ({ children }) => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all houses
  const fetchHouses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/houses`);
      if (!response.ok) {
        throw new Error(`Failed to fetch houses: ${response.status}`);
      }
      const data = await response.json();
      setHouses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new house
  const addHouse = async (houseData) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/houses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(houseData),
      });
      if (!response.ok) {
        throw new Error(`Failed to add house: ${response.status}`);
      }
      const newHouse = await response.json();
      setHouses(prev => [...prev, newHouse]);
      return newHouse;
    } catch (err) {
      throw err;
    }
  };

  // Update a house
  const updateHouse = async (id, houseData) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/houses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(houseData),
      });
      if (!response.ok) {
        throw new Error(`Failed to update house: ${response.status}`);
      }
      const updatedHouse = await response.json();
      setHouses(prev => prev.map(house => house.id === id ? updatedHouse : house));
      return updatedHouse;
    } catch (err) {
      throw err;
    }
  };

  // Delete a house
  const deleteHouse = async (id) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/houses/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`Failed to delete house: ${response.status}`);
      }
      setHouses(prev => prev.filter(house => house.id !== id));
    } catch (err) {
      throw err;
    }
  };

  // Fetch houses on initial load
  useEffect(() => {
    fetchHouses();
  }, []);

  return (
    <HouseContext.Provider value={{
      houses,
      loading,
      error,
      fetchHouses,
      addHouse,
      updateHouse,
      deleteHouse,
    }}>
      {children}
    </HouseContext.Provider>
  );
};