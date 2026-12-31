/**
 * Convierte una cadena de tiempo "HH:MM:SS" o "HH:MM" a minutos transcurridos en el día.
 * @param {string} tiempoStr - Cadena en formato "HH:MM:SS" o "HH:MM".
 * @returns {number} Minuto del día (0 a 1439).
 */
function tiempoAMinutos(tiempoStr) {
  if (!tiempoStr) return 0;
  const partes = tiempoStr.split(':');
  const horas = parseInt(partes[0], 10) || 0;
  const minutos = parseInt(partes[1], 10) || 0;
  return horas * 60 + minutos;
}

/**
 * Convierte minutos del día a una cadena en formato "HH:MM".
 * @param {number} minutos - Minutos transcurridos en el día.
 * @returns {string} Tiempo formateado "HH:MM".
 */
function minutosATiempo(minutos) {
  const horas = Math.floor(minutos / 60) % 24;
  const mins = minutos % 60;
  return `${String(horas).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Calcula la duración cobrada en minutos para una llamada según la regla de minutos de reloj.
 * @param {string} inicio - Formato "HH:MM:SS" o "HH:MM".
 * @param {string} fin - Formato "HH:MM:SS" o "HH:MM".
 * @returns {number} Minutos cobrados (redondeados a favor en el inicio y hacia abajo al final).
 */
function calcularMinutosLlamada(inicio, fin) {
  if (!inicio || !fin) return 0;
  
  const mInicio = tiempoAMinutos(inicio);
  const mFin = tiempoAMinutos(fin);
  
  let diferencia = mFin - mInicio;
  if (diferencia < 0) {
    diferencia += 1440; // Cruce de medianoche
  }
  
  return diferencia;
}

/**
 * Determina cuántos y cuáles minutos de una llamada caen fuera de los turnos de guardia.
 * @param {string} inicioLlamada - Formato "HH:MM:SS"
 * @param {string} finLlamada - Formato "HH:MM:SS"
 * @param {Array<{inicio: string, fin: string}>} turnos - Turnos por hora del día
 * @returns {number} Minutos cobrados de forma freelance (fuera de turnos por hora).
 */
function calcularMinutosFreelance(inicioLlamada, finLlamada, turnos) {
  const mInicio = tiempoAMinutos(inicioLlamada);
  const mFin = tiempoAMinutos(finLlamada);
  
  let totalMinutosLlamada = mFin - mInicio;
  if (totalMinutosLlamada < 0) {
    totalMinutosLlamada += 1440;
  }
  
  if (totalMinutosLlamada <= 0) return 0;
  
  const minutosTurno = new Set();
  (turnos || []).forEach(turno => {
    const tInicio = tiempoAMinutos(turno.inicio);
    const tFin = tiempoAMinutos(turno.fin);
    
    let duracionTurno = tFin - tInicio;
    if (duracionTurno < 0) {
      duracionTurno += 1440;
    }
    
    for (let i = 0; i < duracionTurno; i++) {
      const minIndex = (tInicio + i) % 1440;
      minutosTurno.add(minIndex);
    }
  });
  
  let minutosFreelance = 0;
  for (let i = 0; i < totalMinutosLlamada; i++) {
    const minIndex = (mInicio + i) % 1440;
    if (!minutosTurno.has(minIndex)) {
      minutosFreelance++;
    }
  }
  
  return minutosFreelance;
}

/**
 * Calcula la duración real en segundos de una llamada.
 * @param {string} inicio - Formato "HH:MM:SS"
 * @param {string} fin - Formato "HH:MM:SS"
 * @returns {number} Segundos reales de duración
 */
function calcularSegundosReales(inicio, fin) {
  if (!inicio || !fin) return 0;
  
  const parsearASegundos = (timeStr) => {
    const partes = timeStr.split(':');
    const h = parseInt(partes[0], 10) || 0;
    const m = parseInt(partes[1], 10) || 0;
    const s = parseInt(partes[2], 10) || 0;
    return h * 3600 + m * 60 + s;
  };
  
  const sInicio = parsearASegundos(inicio);
  const sFin = parsearASegundos(fin);
  
  let diff = sFin - sInicio;
  if (diff < 0) {
    diff += 86400; // Cruce de medianoche
  }
  return diff;
}

function horasLlamadaIguales(inicio, fin) {
  return calcularSegundosReales(inicio, fin) === 0;
}

/**
 * Formatea segundos reales en formato legible "MMm SSs" o "HHh MMm SSs".
 * @param {number} segundos - Segundos totales
 * @returns {string} Formato legible
 */
function formatearDuracion(segundos) {
  if (segundos < 0) segundos = 0;
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  
  if (h > 0) {
    return `${h}h ${m}m ${s}s`;
  }
  return `${m}m ${s}s`;
}

/**
 * Calcula los totales consolidados de un día de trabajo.
 * @param {object} dia - Datos del día { turnos: [], llamadas: [] }
 * @param {object} tarifas - Tarifas vigentes { audio: 0.13, video: 0.17, hora: 7.5 }
 * @returns {object} Totales calculados
 */
function calcularTotalesDia(dia, tarifas = { audio: 0.13, video: 0.17, hora: 7.5 }) {
  const turnos = dia?.turnos || [];
  const llamadas = dia?.llamadas || [];
  
  let totalMinutosTurnos = 0;
  turnos.forEach(t => {
    const mInicio = tiempoAMinutos(t.inicio);
    const mFin = tiempoAMinutos(t.fin);
    let diff = mFin - mInicio;
    if (diff < 0) diff += 1440;
    totalMinutosTurnos += diff;
  });
  
  const horasTurnos = totalMinutosTurnos / 60;
  const gananciaTurnos = horasTurnos * tarifas.hora;
  
  let gananciaLlamadas = 0;
  let totalMinutosCobradosAudio = 0;
  let totalMinutosCobradosVideo = 0;
  let totalMinutosFreelanceAudio = 0;
  let totalMinutosFreelanceVideo = 0;
  
  const llamadasDetalle = llamadas.map(ll => {
    const minutosCobrados = calcularMinutosLlamada(ll.inicio, ll.fin);
    const minutosFreelance = calcularMinutosFreelance(ll.inicio, ll.fin, turnos);
    const segundosReales = calcularSegundosReales(ll.inicio, ll.fin);
    
    const tarifaPorMinuto = (ll.tipo === 'video' || ll.tipo === 'assignment') ? tarifas.video : tarifas.audio;
    const subtotal = minutosFreelance * tarifaPorMinuto;
    
    gananciaLlamadas += subtotal;
    
    if (ll.tipo === 'video' || ll.tipo === 'assignment') {
      totalMinutosCobradosVideo += minutosCobrados;
      totalMinutosFreelanceVideo += minutosFreelance;
    } else {
      totalMinutosCobradosAudio += minutosCobrados;
      totalMinutosFreelanceAudio += minutosFreelance;
    }
    
    return {
      ...ll,
      segundosReales,
      minutosCobrados,
      minutosFreelance,
      subtotal
    };
  });
  
  const totalDia = gananciaTurnos + gananciaLlamadas;
  
  return {
    horasTurnos,
    gananciaTurnos,
    gananciaLlamadas,
    totalMinutosCobradosAudio,
    totalMinutosCobradosVideo,
    totalMinutosFreelanceAudio,
    totalMinutosFreelanceVideo,
    totalDia,
    llamadasDetalle
  };
}

// Hacer las funciones disponibles globalmente para otros scripts no modularizados
window.tiempoAMinutos = tiempoAMinutos;
window.minutosATiempo = minutosATiempo;
window.calcularMinutosLlamada = calcularMinutosLlamada;
window.calcularMinutosFreelance = calcularMinutosFreelance;
window.calcularSegundosReales = calcularSegundosReales;
window.horasLlamadaIguales = horasLlamadaIguales;
window.formatearDuracion = formatearDuracion;
window.calcularTotalesDia = calcularTotalesDia;
