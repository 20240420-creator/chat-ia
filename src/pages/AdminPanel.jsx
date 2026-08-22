import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';

export const AdminPanel = () => {
  const { requests, updateRequestStatus } = useAppContext();

  const handleStatusChange = (id, newStatus) => {
    updateRequestStatus(id, newStatus);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'PENDIENTE': return 'pending';
      case 'ASIGNADO': return 'assigned';
      case 'EN PROCESO': return 'in_progress';
      case 'FINALIZADO': return 'completed';
      default: return '';
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <h2>Panel Administrativo SERTENA</h2>
          <p style={{ color: 'var(--ring)' }}>Gestión de Solicitudes de IA</p>
        </div>
        <Link to="/" className="btn btn-outline" style={{ textDecoration: 'none' }}>
          Volver al Chat
        </Link>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="requests-table">
          <thead>
            <tr>
              <th>ID Solicitud</th>
              <th>Cliente</th>
              <th>Servicio</th>
              <th>Problema</th>
              <th>Fecha/Hora Pref.</th>
              <th>Fecha Creación</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td style={{ fontWeight: 500 }}>{req.id}</td>
                <td>{req.clientName}<br/><small style={{ color: 'var(--ring)' }}>{req.phone}</small></td>
                <td>{req.service}</td>
                <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {req.problem}
                </td>
                <td>{req.date} {req.time}</td>
                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${getStatusBadgeClass(req.status)}`}>
                    {req.status}
                  </span>
                </td>
                <td>
                  <select 
                    value={req.status} 
                    onChange={(e) => handleStatusChange(req.id, e.target.value)}
                    style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                  >
                    <option value="PENDIENTE">PENDIENTE</option>
                    <option value="ASIGNADO">ASIGNADO</option>
                    <option value="EN PROCESO">EN PROCESO</option>
                    <option value="FINALIZADO">FINALIZADO</option>
                    <option value="CANCELADO">CANCELADO</option>
                  </select>
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--ring)' }}>
                  No hay solicitudes registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
