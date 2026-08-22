// aiService.js - Motor conversacional del Asistente SERTENA

const SLEEP_MS = 1000;
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Listado completo de servicios reales de SERTENA
export const SERTENA_SERVICES = [
  { id: 'electricidad',      label: 'Conexiones eléctricas ⚡',                          keywords: ['eléctric', 'electricidad', 'conexion', 'luz', 'corriente', 'cable'] },
  { id: 'portones',          label: 'Portones y motores eléctricos 🚪',                  keywords: ['porton', 'portón', 'motor eléctrico', 'puerta eléctrica'] },
  { id: 'audio',             label: 'Equipos de audio, video y luminaria 🔊',            keywords: ['audio', 'video', 'luminaria', 'luz led', 'sonido', 'pantalla'] },
  { id: 'aire',              label: 'Aire acondicionado ❄️',                             keywords: ['aire', 'acondicionado', 'clima', 'frío', 'enfría'] },
  { id: 'equipos_frios',     label: 'Equipos fríos (neveras, congeladores) 🧊',          keywords: ['nevera', 'refrigerador', 'congelador', 'máquina de hielo', 'línea blanca', 'heladera'] },
  { id: 'equipos_calientes', label: 'Equipos calientes (cocinas, fogones) 🔥',           keywords: ['cocina', 'fogón', 'freidora', 'plancha', 'asador', 'horno'] },
  { id: 'fontaneria',        label: 'Fontanería 🔧',                                     keywords: ['fontanería', 'fontaneria', 'plomería', 'agua', 'tubería', 'grifo', 'fuga'] },
  { id: 'cielo_falso',       label: 'Cielo falso, raso y tabla yeso 🏠',                 keywords: ['cielo falso', 'cielo raso', 'tabla yeso', 'drywall', 'techo'] },
  { id: 'pintura',           label: 'Pintura arquitectónica 🎨',                         keywords: ['pintura', 'pintar', 'pared', 'color'] },
  { id: 'obra_civil',        label: 'Obra civil y remodelación 🏗️',                      keywords: ['obra', 'remodelación', 'construcción', 'civil', 'remodelar'] },
  { id: 'carpinteria',       label: 'Carpintería 🪵',                                    keywords: ['carpintería', 'madera', 'carpinteria', 'mueble'] },
  { id: 'redes',             label: 'Redes informáticas 🖥️',                             keywords: ['red', 'redes', 'internet', 'cable de red', 'router', 'switch'] },
  { id: 'trampas_grasa',     label: 'Trampas de grasa 🧹',                               keywords: ['trampa de grasa', 'grasa', 'trampa', 'cocina industrial'] },
  { id: 'topografia',        label: 'Medición y levantamiento topográfico 📐',            keywords: ['topografía', 'medición', 'levantamiento', '3d', 'plano'] },
];

// Problemas por servicio
const PROBLEM_OPTIONS = {
  electricidad:      ['Huele a quemado 🔥', 'No enciende', 'Se va la energía', 'Hay chispas ⚠️', 'Hace ruido', 'Otro'],
  portones:          ['No abre', 'No cierra', 'Motor no responde', 'Hace ruido extraño', 'Control remoto no funciona', 'Otro'],
  audio:             ['No enciende', 'Sin sonido', 'Pantalla dañada', 'Luces no funcionan', 'Otro'],
  aire:              ['No enfría', 'Hace mucho ruido', 'Está goteando', 'No enciende', 'Mal olor', 'Otro'],
  equipos_frios:     ['No enfría', 'No congela', 'Hace ruido', 'Está goteando', 'No enciende', 'Otro'],
  equipos_calientes: ['No calienta', 'Hace ruido', 'No enciende', 'Huele a quemado 🔥', 'Otro'],
  fontaneria:        ['Fuga de agua', 'Grifo dañado', 'Presión baja', 'Tubería tapada', 'Otro'],
  cielo_falso:       ['Daño físico', 'Humedad / goteras', 'Se cayó una sección', 'Instalación nueva', 'Otro'],
  pintura:           ['Pintura deteriorada', 'Manchas', 'Necesito pintura nueva', 'Preparación de superficie', 'Otro'],
  obra_civil:        ['Grietas en paredes', 'Filtraciones', 'Remodelación', 'Construcción nueva', 'Otro'],
  carpinteria:       ['Puerta no abre/cierra', 'Daño en mueble', 'Instalación nueva', 'Reparación', 'Otro'],
  redes:             ['Sin internet', 'Cable dañado', 'Router no funciona', 'Instalación nueva', 'Otro'],
  trampas_grasa:     ['Limpieza', 'Reparación', 'Instalación nueva', 'Atasco', 'Otro'],
  topografia:        ['Levantamiento de planos', 'Medición de terreno', 'Modelo 3D', 'Otro'],
};

const detectService = (message) => {
  const lower = message.toLowerCase();
  return SERTENA_SERVICES.find(s => s.keywords.some(k => lower.includes(k)));
};

export const getInitialGreeting = async (user) => {
  await delay(SLEEP_MS);
  const title = user.gender === 'M' ? 'don' : 'doña';
  return {
    text: `¡Hola, ${title} ${user.name.split(' ')[0]}! 👋\nSoy el asistente virtual de SERTENA.\n¿En qué puedo ayudarle hoy?`,
    options: ['Reportar un problema', 'Consultar una solicitud', 'Información sobre un servicio', 'Hablar con soporte']
  };
};

export const processMessage = async (message, context) => {
  await delay(SLEEP_MS);
  const lower = message.toLowerCase();

  // Formulario ya mostrado
  if (context.state === 'FORM_DISPLAYED') {
    return { text: 'Por favor, complete el formulario para registrar su solicitud.', showForm: true };
  }

  // Reportar problema
  if (lower.includes('reportar') || lower.includes('problema')) {
    return {
      text: 'Claro. ¿Con qué servicio está relacionado su problema?',
      options: SERTENA_SERVICES.map(s => s.label),
      contextUpdate: { state: 'AWAITING_SERVICE' }
    };
  }

  // Ver información de servicios
  if (lower.includes('información') || lower.includes('informacion') || lower.includes('servicio')) {
    return {
      text: 'SERTENA ofrece los siguientes servicios técnicos profesionales:\n\n' +
            SERTENA_SERVICES.map(s => `• ${s.label}`).join('\n') +
            '\n\n¿Desea reportar un problema o tiene alguna otra consulta?',
      options: ['Reportar un problema', 'Hablar con soporte'],
      contextUpdate: { state: 'AWAITING_INITIAL' }
    };
  }

  // Consultar solicitud
  if (lower.includes('consultar') || lower.includes('solicitud')) {
    return {
      text: 'Para consultar el estado de sus solicitudes activas, puede dirigirse al Panel de Solicitudes. ¿Desea reportar un nuevo problema?',
      options: ['Reportar un problema', 'Hablar con soporte'],
      contextUpdate: { state: 'AWAITING_INITIAL' }
    };
  }

  // Hablar con soporte
  if (lower.includes('soporte') || lower.includes('técnico') || lower.includes('tecnico') || lower.includes('hablar')) {
    return {
      text: 'Entendido. Voy a registrar su caso para que un técnico de SERTENA pueda atenderle personalmente.\n¿Desea proceder con el registro?',
      options: ['Sí, registrar caso', 'Cancelar'],
      contextUpdate: { state: 'AWAITING_PROBLEM' }
    };
  }

  // Selección de servicio
  if (context.state === 'AWAITING_SERVICE') {
    // Intenta detectar por palabras clave o coincidencia de etiqueta
    const found = detectService(message) || SERTENA_SERVICES.find(s => message.includes(s.label));
    const serviceId = found?.id || 'electricidad';
    const problems = PROBLEM_OPTIONS[serviceId] || ['Describa el problema', 'Otro'];

    return {
      text: 'Entiendo. ¿Qué está sucediendo exactamente?\nSi lo prefiere, también puede describir el problema libremente.',
      options: problems,
      contextUpdate: { state: 'AWAITING_PROBLEM', service: found?.label || message, serviceId }
    };
  }

  // Selección / descripción del problema
  if (context.state === 'AWAITING_PROBLEM') {
    let warning = '';
    if (lower.includes('quemado') || lower.includes('chispas')) {
      warning = '⚠️ Por seguridad, evite manipular la instalación eléctrica. Si hay humo o riesgo inmediato, aléjese del área.\n\n';
    }
    return {
      text: `${warning}Voy a recopilar los datos necesarios para registrar su solicitud.`,
      showForm: true,
      contextUpdate: { state: 'FORM_DISPLAYED', problem: message }
    };
  }

  // Fallback
  return {
    text: 'Entendido. ¿En qué más puedo ayudarle?',
    options: ['Reportar un problema', 'Información sobre un servicio', 'Hablar con soporte'],
    contextUpdate: { state: 'AWAITING_INITIAL' }
  };
};
