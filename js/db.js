// Capa de Persistencia y Acceso a Datos - Versión con Servidor de Respaldo
// Usa localStorage como caché primario + servidor HTTP para respaldo en archivos

const STORAGE_KEY = 'agenda_freelance_db';
const SERVER_URL = 'http://localhost:8080';

const ESTADO_INICIAL = {
  dias: {},
  pendientesServidor: {},
  tarifas: {
    audio: 0.13,
    video: 0.17,
    hora: 7.5
  }
};

// ============================================================
// FUNCIONES DE LOCALSTORAGE (caché local sincronizado)
// ============================================================

function cargarBaseDatos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ESTADO_INICIAL));
      return JSON.parse(JSON.stringify(ESTADO_INICIAL));
    }
    const db = JSON.parse(raw);
    if (!db.dias) db.dias = {};
    if (!db.pendientesServidor || typeof db.pendientesServidor !== 'object' || Array.isArray(db.pendientesServidor)) {
      db.pendientesServidor = {};
    }
    try {
      db.tarifas = normalizarTarifas(db.tarifas);
    } catch (error) {
      console.error('Las tarifas guardadas son inválidas; se usarán los valores iniciales.', error);
      db.tarifas = { ...ESTADO_INICIAL.tarifas };
    }
    return db;
  } catch (e) {
    console.error("Error al cargar localStorage, se inicializa limpia", e);
    return JSON.parse(JSON.stringify(ESTADO_INICIAL));
  }
}

function guardarBaseDatos(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    console.error("Error al guardar en localStorage", e);
    return false;
  }
}

function obtenerDia(fecha) {
  const db = cargarBaseDatos();
  if (!db.dias[fecha]) {
    return { turnos: [], llamadas: [] };
  }
  return db.dias[fecha];
}

function guardarDia(fecha, datosDia) {
  const db = cargarBaseDatos();
  db.dias[fecha] = {
    turnos: datosDia.turnos || [],
    llamadas: datosDia.llamadas || []
  };
  db.pendientesServidor[fecha] = true;
  if (!guardarBaseDatos(db)) {
    throw new Error('No se pudo guardar el día en el navegador.');
  }
  return guardarDiaServidor(fecha, db.dias[fecha]).then(servidor => ({
    local: true,
    servidor
  }));
}

function eliminarDia(fecha) {
  const db = cargarBaseDatos();
  let cambios = false;
  if (db.pendientesServidor[fecha] && db.dias[fecha]) {
    db.dias[fecha] = { turnos: [], llamadas: [] };
    cambios = true;
  } else if (db.dias[fecha]) {
    delete db.dias[fecha];
    cambios = true;
  }
  if (!db.dias[fecha] && db.pendientesServidor[fecha]) {
    delete db.pendientesServidor[fecha];
    cambios = true;
  }
  if (cambios && !guardarBaseDatos(db)) {
    console.error('No se pudo actualizar el día eliminado en localStorage.', fecha);
  }
}

function obtenerTarifas() {
  return cargarBaseDatos().tarifas;
}

function normalizarTarifas(tarifas) {
  if (tarifas != null && (typeof tarifas !== 'object' || Array.isArray(tarifas))) {
    throw new TypeError('Las tarifas deben ser un objeto.');
  }

  const resultado = { ...ESTADO_INICIAL.tarifas };
  Object.keys(resultado).forEach(tipo => {
    if (tarifas?.[tipo] === undefined) return;
    const valor = tarifas[tipo];
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
      throw new RangeError(`La tarifa de ${tipo} debe ser un número finito no negativo.`);
    }
    resultado[tipo] = valor;
  });
  return resultado;
}

function guardarTarifas(nuevasTarifas) {
  const db = cargarBaseDatos();
  if (!nuevasTarifas || typeof nuevasTarifas !== 'object') {
    throw new TypeError('Se deben indicar las tarifas de llamadas.');
  }
  const audio = Number(nuevasTarifas.audio);
  const video = Number(nuevasTarifas.video);
  if (!Number.isFinite(audio) || audio < 0 || !Number.isFinite(video) || video < 0) {
    throw new RangeError('Las tarifas deben ser números finitos no negativos.');
  }
  db.tarifas = {
    ...db.tarifas,
    audio,
    video
  };
  if (!guardarBaseDatos(db)) {
    throw new Error('No se pudieron guardar las tarifas en el navegador.');
  }
  return db.tarifas;
}

function obtenerResumenMes(anioMes, calcularTotalesDiaFn) {
  const db = cargarBaseDatos();
  const tarifas = db.tarifas;
  const diasResumen = [];
  
  let granTotal = 0;
  let totalLlamadas = 0;
  let totalHoras = 0;
  
  Object.keys(db.dias).forEach(fecha => {
    if (fecha.startsWith(anioMes)) {
      const diaDatos = db.dias[fecha];
      const totales = calcularTotalesDiaFn(diaDatos, tarifas);
      
      diasResumen.push({
        fecha,
        total: totales.totalDia,
        llamadasCount: diaDatos.llamadas.length,
        horasCount: totales.horasTurnos
      });
      
      granTotal += totales.totalDia;
      totalLlamadas += diaDatos.llamadas.length;
      totalHoras += totales.horasTurnos;
    }
  });
  
  diasResumen.sort((a, b) => a.fecha.localeCompare(b.fecha));
  
  return {
    dias: diasResumen,
    granTotal,
    totalLlamadas,
    totalHoras,
    tarifas
  };
}

function exportarDatos() {
  return JSON.stringify(cargarBaseDatos(), null, 2);
}

function importarDatos(jsonString) {
  try {
    const importado = JSON.parse(jsonString);
    if (typeof importado !== 'object' || importado === null) return false;
    if (!importado.dias || typeof importado.dias !== 'object') return false;
    
    const dbValida = {
      dias: importado.dias,
      pendientesServidor: Object.fromEntries(Object.keys(importado.dias).map(fecha => [fecha, true])),
      tarifas: normalizarTarifas(importado.tarifas)
    };
    
    if (!guardarBaseDatos(dbValida)) return false;
    // También sincronizar con el servidor
    Object.keys(dbValida.dias).forEach(fecha => {
      guardarDiaServidor(fecha, dbValida.dias[fecha]);
    });
    return true;
  } catch (e) {
    console.error("Error al importar datos JSON", e);
    return false;
  }
}

// ============================================================
// FUNCIONES DE SERVIDOR (respaldo en archivos JSON)
// ============================================================

/**
 * Guarda los datos de un día en el servidor (fire-and-forget).
 * No bloquea la ejecución. Si el servidor no está disponible, no hace nada.
 */
async function guardarDiaServidor(fecha, datosDia) {
  try {
    const response = await fetch(SERVER_URL + '/api/save-day', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fecha: fecha, dia: datosDia }),
      keepalive: true,
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
      throw new Error(`El servidor respondió HTTP ${response.status}.`);
    }
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'El servidor no confirmó el guardado.');
    }
    limpiarDiaPendiente(fecha, datosDia);
    return true;
  } catch (e) {
    console.error('[SERVIDOR] No se pudo respaldar el día', fecha, e);
    return false;
  }
}

function limpiarDiaPendiente(fecha, datosEnviados) {
  const db = cargarBaseDatos();
  if (!db.pendientesServidor[fecha] || JSON.stringify(db.dias[fecha]) !== JSON.stringify(datosEnviados)) {
    return;
  }

  delete db.pendientesServidor[fecha];
  const dia = db.dias[fecha];
  if (dia && dia.turnos.length === 0 && dia.llamadas.length === 0) {
    delete db.dias[fecha];
  }
  if (!guardarBaseDatos(db)) {
    console.error('[SERVIDOR] El día se respaldó, pero no se pudo limpiar el estado pendiente local.', fecha);
  }
}

async function sincronizarDiaPendiente(fecha) {
  const db = cargarBaseDatos();
  const dia = db.dias[fecha];
  if (!dia) {
    delete db.pendientesServidor[fecha];
    if (!guardarBaseDatos(db)) {
      console.error('[SERVIDOR] No se pudo limpiar una sincronización pendiente sin datos locales.', fecha);
      return false;
    }
    return true;
  }
  return guardarDiaServidor(fecha, dia);
}

/**
 * Sincroniza los datos del servidor a localStorage.
 * Carga todos los días guardados en el servidor que no estén en localStorage.
 * Debe llamarse al iniciar la aplicación (DOMContentLoaded).
 */
async function syncFromServer() {
  try {
    const response = await fetch(SERVER_URL + '/api/all-days', { 
      signal: AbortSignal.timeout(3000) 
    });
    if (!response.ok) return false;
    
    const data = await response.json();
    if (!Array.isArray(data.dias)) return false;
    let huboErrores = false;

    const dbInicial = cargarBaseDatos();
    for (const fecha of Object.keys(dbInicial.pendientesServidor)) {
      if (!(await sincronizarDiaPendiente(fecha))) {
        huboErrores = true;
      }
    }
    if (data.dias.length === 0) return !huboErrores;

    const db = cargarBaseDatos();
    let cambios = false;
    
    for (const fecha of data.dias) {
      if (db.pendientesServidor[fecha]) continue;
      // Si el día no está en localStorage, cargarlo del servidor
      if (!db.dias[fecha] || (!db.dias[fecha].turnos?.length && !db.dias[fecha].llamadas?.length)) {
        try {
          const dayResponse = await fetch(SERVER_URL + '/api/load-day/' + fecha, {
            signal: AbortSignal.timeout(3000)
          });
          if (dayResponse.ok) {
            const dayData = await dayResponse.json();
            if (dayData && (dayData.turnos?.length || dayData.llamadas?.length)) {
              db.dias[fecha] = dayData;
              cambios = true;
              console.log('[SERVIDOR] Día recuperado:', fecha);
            }
          } else {
            huboErrores = true;
            console.error(`[SERVIDOR] No se pudo recuperar ${fecha}: HTTP ${dayResponse.status}.`);
          }
        } catch (e) {
          huboErrores = true;
          console.error('[SERVIDOR] Error al cargar día', fecha, e);
        }
      }
    }
    
    if (cambios) {
      if (guardarBaseDatos(db)) {
        console.log('[SERVIDOR] Sincronización completada. Datos actualizados en localStorage.');
      } else {
        huboErrores = true;
      }
    }
    
    return !huboErrores;
  } catch (e) {
    console.log('[SERVIDOR] No disponible. Usando localStorage únicamente.', e);
    return false;
  }
}

/**
 * Recupera un día concreto desde el servidor al navegar por el calendario.
 * Así el historial no depende solamente de la caché local cargada al abrir la página.
 */
async function cargarDiaDesdeServidor(fecha) {
  const dbLocal = cargarBaseDatos();
  if (dbLocal.pendientesServidor[fecha]) {
    return sincronizarDiaPendiente(fecha);
  }

  try {
    const response = await fetch(SERVER_URL + '/api/load-day/' + encodeURIComponent(fecha), {
      signal: AbortSignal.timeout(3000)
    });
    if (!response.ok) {
      console.error(`[SERVIDOR] No se pudo cargar ${fecha}: HTTP ${response.status}.`);
      return false;
    }

    const dia = await response.json();
    if (!Array.isArray(dia.turnos) || !Array.isArray(dia.llamadas)) {
      console.error(`[SERVIDOR] La ficha ${fecha} tiene un formato inválido.`);
      return false;
    }

    // Solo se reemplaza la caché si el servidor tiene registros. Evita borrar
    // cambios locales recientes cuando una fecha todavía no existe en archivos.
    if (dia.turnos.length || dia.llamadas.length) {
      const db = cargarBaseDatos();
      db.dias[fecha] = dia;
      guardarBaseDatos(db);
    }
    return true;
  } catch (e) {
    console.log('[SERVIDOR] No disponible para cargar el día', fecha, e);
    return false;
  }
}

/**
 * Verifica si el servidor está disponible.
 */
async function verificarServidor() {
  try {
    const response = await fetch(SERVER_URL + '/api/status', { 
      signal: AbortSignal.timeout(2000) 
    });
    return response.ok;
  } catch (e) {
    return false;
  }
}

// ============================================================
// EXPOSICIÓN GLOBAL
// ============================================================
window.cargarBaseDatos = cargarBaseDatos;
window.guardarBaseDatos = guardarBaseDatos;
window.obtenerDia = obtenerDia;
window.guardarDia = guardarDia;
window.eliminarDia = eliminarDia;
window.obtenerTarifas = obtenerTarifas;
window.guardarTarifas = guardarTarifas;
window.obtenerResumenMes = obtenerResumenMes;
window.exportarDatos = exportarDatos;
window.importarDatos = importarDatos;
window.syncFromServer = syncFromServer;
window.cargarDiaDesdeServidor = cargarDiaDesdeServidor;
window.verificarServidor = verificarServidor;
window.guardarDiaServidor = guardarDiaServidor;
