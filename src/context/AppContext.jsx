import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Mock current user (as requested: "El cliente ya tendrá una cuenta")
  const [currentUser] = useState({
    id: 'USR-001',
    name: 'Juan Pérez',
    gender: 'M', // for greeting properly
    phone: '7118-7126',
    address: 'Residencial Los Sauces, Casa 14',
  });

  // Mock initial requests list for the admin
  const [requests, setRequests] = useState([
    {
      id: '#SRT-00118',
      clientId: 'USR-001',
      clientName: 'Juan Pérez',
      service: 'Aire acondicionado',
      problem: 'No enfría',
      address: 'Residencial Los Sauces, Casa 14',
      phone: '7118-7126',
      date: '15/08/2026',
      time: '10:00 AM',
      status: 'FINALIZADO',
      createdAt: new Date(2026, 7, 15).toISOString(),
    }
  ]);

  const addRequest = (newRequest) => {
    const request = {
      ...newRequest,
      id: `#SRT-00${Math.floor(Math.random() * 900 + 100)}`,
      status: 'PENDIENTE',
      createdAt: new Date().toISOString(),
    };
    setRequests([request, ...requests]);
    return request;
  };

  const updateRequestStatus = (id, status) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status } : req));
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      requests,
      addRequest,
      updateRequestStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
