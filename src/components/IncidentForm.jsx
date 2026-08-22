import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { SERTENA_SERVICES } from '../services/aiService';
import { CheckCircle, Clock, Calendar, Phone, MapPin, Wrench, FileText, User, AlertTriangle, Navigation } from 'lucide-react';

// ────────────────────────────────────────────
// Selector de hora estilo reloj con AM/PM
// ────────────────────────────────────────────
const TimePicker = ({ value, onChange }) => {
  const [hour, setHour] = useState(value?.hour || 8);
  const [minute, setMinute] = useState(value?.minute || 0);
  const [period, setPeriod] = useState(value?.period || 'AM');

  const update = (h, m, p) => {
    setHour(h); setMinute(m); setPeriod(p);
    onChange?.({ hour: h, minute: m, period: p, label: `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')} ${p}` });
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
      {/* Horas */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button type="button" className="time-arrow" onClick={() => update(hour === 12 ? 1 : hour + 1, minute, period)}>▲</button>
        <span className="time-display">{String(hour).padStart(2, '0')}</span>
        <button type="button" className="time-arrow" onClick={() => update(hour === 1 ? 12 : hour - 1, minute, period)}>▼</button>
      </div>
      <span className="time-sep">:</span>
      {/* Minutos */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button type="button" className="time-arrow" onClick={() => update(hour, minute === 55 ? 0 : minute + 5, period)}>▲</button>
        <span className="time-display">{String(minute).padStart(2, '0')}</span>
        <button type="button" className="time-arrow" onClick={() => update(hour, minute === 0 ? 55 : minute - 5, period)}>▼</button>
      </div>
      {/* AM / PM */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginLeft: '0.5rem' }}>
        <button
          type="button"
          className={`period-btn ${period === 'AM' ? 'active' : ''}`}
          onClick={() => update(hour, minute, 'AM')}
        >AM</button>
        <button
          type="button"
          className={`period-btn ${period === 'PM' ? 'active' : ''}`}
          onClick={() => update(hour, minute, 'PM')}
        >PM</button>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────
// Formulario principal de incidencia
// ────────────────────────────────────────────
export const IncidentForm = ({ onSubmit, onCancel, initialService, initialProblem }) => {
  const { currentUser } = useAppContext();

  const [formData, setFormData] = useState({
    name:    currentUser?.name    || '',
    phone:   currentUser?.phone   || '',
    address: currentUser?.address || '',
    service: initialService || '',
    problem: initialProblem || '',
    urgency: 'Normal',
    date:    '',
    timeLabel: '',
    gpsUrl:  '',
  });

  const [timeObj, setTimeObj] = useState({ hour: 8, minute: 0, period: 'AM', label: '08:00 AM' });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1); // 1 = form, 2 = summary

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.service)  errs.service  = 'Seleccione un servicio';
    if (!formData.problem)  errs.problem  = 'Describa el problema';
    if (!formData.address)  errs.address  = 'Ingrese la dirección';
    if (!formData.phone)    errs.phone    = 'Ingrese su teléfono';
    if (!formData.date)     errs.date     = 'Seleccione una fecha';
    return errs;
  };

  const handleNext = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setFormData(prev => ({ ...prev, time: timeObj.label }));
    setStep(2);
  };

  const handleSubmit = () => {
    onSubmit({ ...formData, time: timeObj.label });
  };

  // ── PASO 2: RESUMEN ──────────────────────────────
  if (step === 2) {
    const items = [
      { icon: <Wrench size={16} />,   label: 'Servicio',         value: formData.service },
      { icon: <FileText size={16} />, label: 'Problema',         value: formData.problem },
      { icon: <MapPin size={16} />,   label: 'Dirección',        value: formData.address, link: formData.gpsUrl },
      { icon: <AlertTriangle size={16}/>, label: 'Nivel Urgencia', value: formData.urgency },
      { icon: <Phone size={16} />,    label: 'Teléfono',         value: formData.phone   },
      { icon: <Calendar size={16} />, label: 'Fecha preferida',  value: formData.date    },
      { icon: <Clock size={16} />,    label: 'Hora preferida',   value: timeObj.label    },
    ];

    return (
      <div className="summary-card">
        <div className="summary-header">
          <CheckCircle size={20} color="#059669" />
          <h4>Resumen de su solicitud</h4>
        </div>
        <div className="summary-grid">
          {items.map((item, i) => (
            <div key={i} className="summary-row">
              <span className="summary-icon">{item.icon}</span>
              <div>
                <p className="summary-label">{item.label}</p>
                <p className="summary-value">{item.value}</p>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noreferrer" className="summary-map-link">
                    📍 Ver en Google Maps
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>✏️ Editar</button>
          <button type="button" className="btn btn-success" onClick={handleSubmit}>✅ Confirmar y Enviar</button>
        </div>
      </div>
    );
  }

  // ── PASO 1: FORMULARIO ──────────────────────────────
  return (
    <form className="incident-form" onSubmit={handleNext} noValidate>
      <div className="form-title">
        <Wrench size={20} />
        <h3>Completar Solicitud</h3>
      </div>

      {/* Nombre */}
      <div className="form-group">
        <label><User size={14} /> &nbsp;Nombre del cliente *</label>
        <input type="text" name="name" className={`form-input ${errors.name ? 'error' : ''}`} value={formData.name} onChange={handleChange} placeholder="Ej. Juan Pérez" />
        {errors.name && <span className="error-msg">{errors.name}</span>}
      </div>

      {/* Servicio */}
      <div className="form-group">
        <label><Wrench size={14} /> &nbsp;Servicio *</label>
        <select name="service" className={`form-input ${errors.service ? 'error' : ''}`} value={formData.service} onChange={handleChange}>
          <option value="">Seleccione un servicio...</option>
          {SERTENA_SERVICES.map(s => (
            <option key={s.id} value={s.label}>{s.label}</option>
          ))}
        </select>
        {errors.service && <span className="error-msg">{errors.service}</span>}
      </div>

      {/* Descripción */}
      <div className="form-group">
        <label><FileText size={14} /> &nbsp;Descripción del problema *</label>
        <textarea
          name="problem"
          className={`form-input ${errors.problem ? 'error' : ''}`}
          rows="3"
          placeholder="Describa brevemente qué está ocurriendo..."
          value={formData.problem}
          onChange={handleChange}
        />
        {errors.problem && <span className="error-msg">{errors.problem}</span>}
      </div>

      {/* Dirección */}
      <div className="form-group">
        <label><MapPin size={14} /> &nbsp;Dirección *</label>
        <div className="location-input-wrapper">
          <input type="text" name="address" className={`form-input ${errors.address ? 'error' : ''}`} value={formData.address} onChange={handleChange} placeholder="Dirección completa" />
          <button type="button" className="btn-location" onClick={() => {
            if ("geolocation" in navigator) {
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  const url = `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
                  setFormData(prev => ({ ...prev, gpsUrl: url }));
                },
                (error) => {
                  alert("No se pudo obtener la ubicación. Por favor permita el acceso al GPS.");
                }
              );
            } else {
              alert("Geolocalización no soportada en este navegador.");
            }
          }} title="Obtener mi ubicación actual">
            <Navigation size={18} />
          </button>
        </div>
        {formData.gpsUrl && (
          <div className="gps-badge">
            ✅ Ubicación GPS adjuntada
          </div>
        )}
        {errors.address && <span className="error-msg">{errors.address}</span>}
      </div>

      {/* Urgencia */}
      <div className="form-group">
        <label><AlertTriangle size={14} /> &nbsp;Nivel de Urgencia</label>
        <div className="urgency-selector">
          {['Baja', 'Normal', 'Alta 🚨'].map((level) => (
            <label key={level} className={`urgency-option ${formData.urgency === level ? 'selected' : ''}`}>
              <input 
                type="radio" 
                name="urgency" 
                value={level} 
                checked={formData.urgency === level} 
                onChange={handleChange} 
              />
              {level}
            </label>
          ))}
        </div>
      </div>

      {/* Teléfono */}
      <div className="form-group">
        <label><Phone size={14} /> &nbsp;Teléfono de contacto *</label>
        <input type="tel" name="phone" className={`form-input ${errors.phone ? 'error' : ''}`} value={formData.phone} onChange={handleChange} placeholder="Ej. 7118-7126" />
        {errors.phone && <span className="error-msg">{errors.phone}</span>}
      </div>

      {/* Fecha y Hora */}
      <div className="form-row">
        <div className="form-group">
          <label><Calendar size={14} /> &nbsp;Fecha preferida *</label>
          <div className="date-input-wrapper">
            <input type="date" name="date" className={`form-input styled-date ${errors.date ? 'error' : ''}`} value={formData.date} onChange={handleChange} />
          </div>
          {errors.date && <span className="error-msg">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label><Clock size={14} /> &nbsp;Hora preferida</label>
          <div className="time-picker-box">
            <TimePicker value={timeObj} onChange={setTimeObj} />
            <p className="time-selected-label">⏰ {timeObj.label}</p>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">Ver Resumen →</button>
      </div>
    </form>
  );
};
