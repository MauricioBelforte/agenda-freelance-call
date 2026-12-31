// --- LÓGICA DE APLICACIÓN - CONTROLADOR GENERAL DE INTERFAZ DE USUARIO ---

// --- ELEMENTOS DEL DOM ---
const elRealtimeClock = document.getElementById('realtime-clock');
const elRealtimeDate = document.getElementById('realtime-date');
const elRealtimeClockUsa = document.getElementById('realtime-clock-usa');
const elRealtimeDateUsa = document.getElementById('realtime-date-usa');
const elDateInput = document.getElementById('current-date-input');

const elBtnPrevDay = document.getElementById('btn-prev-day');
const elBtnNextDay = document.getElementById('btn-next-day');
const elBtnToday = document.getElementById('btn-today');

const elLiveTypeSelector = document.getElementById('live-type-selector');
const elBtnLiveCall = document.getElementById('btn-live-call');
const elLiveTimerPanel = document.getElementById('live-timer-panel');
const elLiveTimerClock = document.getElementById('live-timer-clock');
const elLiveTimerStart = document.getElementById('live-timer-start-time');
const elLiveCallComment = document.getElementById('live-call-comment');
const elBtnRateSettings = document.getElementById('btn-rate-settings');
const elRateSettingsDialog = document.getElementById('rate-settings-dialog');
const elRateSettingsForm = document.getElementById('rate-settings-form');
const elRateAudioInput = document.getElementById('rate-audio');
const elRateVideoInput = document.getElementById('rate-video');
const elRateSettingsStatus = document.getElementById('rate-settings-status');

const elManualTabs = document.getElementById('manual-tabs');
const elFormManualCall = document.getElementById('form-manual-call');
const elFormManualShift = document.getElementById('form-manual-shift');

const elDailyActivitiesBody = document.getElementById('daily-activities-body');
const elSaveStatus = document.getElementById('save-status');

const elDayTotalValue = document.getElementById('day-total-value');
const elDayShiftIncome = document.getElementById('day-shift-income');
const elDayAudioIncome = document.getElementById('day-audio-income');
const elDayVideoIncome = document.getElementById('day-video-income');
const elDayCallsInShift = document.getElementById('day-calls-in-shift');

const elMonthlyPicker = document.getElementById('monthly-picker');
const elStatMonthlyTotal = document.getElementById('stat-monthly-total');
const elStatMonthlyDays = document.getElementById('stat-monthly-days');
const elStatMonthlyHours = document.getElementById('stat-monthly-hours');
const elStatMonthlyCalls = document.getElementById('stat-monthly-calls');
const elMonthlyDaysList = document.getElementById('monthly-days-list');

const elBtnExport = document.getElementById('btn-export');
const elImportFile = document.getElementById('import-file');
const elBtnResetDb = document.getElementById('btn-reset-db');

const elLoader = document.getElementById('loader');
const elLoaderText = document.getElementById('loader-text');
const elToast = document.getElementById('toast');
const elToastIcon = document.getElementById('toast-icon');
const elToastMsg = document.getElementById('toast-msg');

// --- ESTADO LOCAL ---
let fechaSeleccionada = '';
let llamadaActiva = null;
let timerUIIntervalId = null;

// --- FUNCIONES DEL RELOJ (independiente del resto) ---
function iniciarReloj() {
  const actualizarReloj = () => {
    const ahora = new Date();
    elRealtimeClock.textContent = formatearHoraArgentina(ahora);

    const opciones = {
      timeZone: 'America/Argentina/Buenos_Aires',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    elRealtimeDate.textContent = ahora.toLocaleDateString('es-ES', opciones);
  };
  
  actualizarReloj();
  setInterval(actualizarReloj, 1000);
}

// --- RELOJ USA (EST/EDT con Daylight Saving) ---
function obtenerOffsetUSA() {
  const ahora = new Date();
  // Obtener el offset en minutos para America/New_York
  const fechaNY = new Date(ahora.toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const diffMs = fechaNY.getTime() - ahora.getTime();
  const offsetMinutos = Math.round(diffMs / 60000);
  // UTC-4 = EDT (horario de verano), UTC-5 = EST (horario estándar)
  return offsetMinutos === -240 ? 'EDT' : 'EST';
}

function iniciarRelojUSA() {
  const actualizarRelojUSA = () => {
    const ahora = new Date();
    
    const opcionesHora = { 
      timeZone: 'America/New_York', 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit', 
      hour12: false 
    };
    const opcionesFecha = { 
      timeZone: 'America/New_York', 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    
    const horaUSA = ahora.toLocaleTimeString('es-ES', opcionesHora);
    const fechaUSA = ahora.toLocaleDateString('es-ES', opcionesFecha);
    const labelUSA = obtenerOffsetUSA();
    
    elRealtimeClockUsa.textContent = horaUSA;
    elRealtimeDateUsa.textContent = fechaUSA;
    // Actualizar label dinámicamente: EST o EDT
    const labelEl = document.querySelector('.usa-label');
    if (labelEl) {
      labelEl.textContent = `${labelUSA} (Estados Unidos)`;
    }
  };
  
  actualizarRelojUSA();
  setInterval(actualizarRelojUSA, 1000);
}

// --- GESTIÓN DE FECHAS (UTILIDADES) ---
function obtenerFechaHoyISO() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const valores = Object.fromEntries(partes.map(parte => [parte.type, parte.value]));
  return `${valores.year}-${valores.month}-${valores.day}`;
}

function formatearHoraArgentina(fecha) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).format(fecha);
}

function formatearHoraArgentinaYUSA(fechaISO, horaArgentina) {
  const [anio, mes, dia] = fechaISO.split('-').map(Number);
  const [hora, minuto, segundo = '00'] = horaArgentina.split(':').map(Number);
  const instante = new Date(Date.UTC(anio, mes - 1, dia, hora + 3, minuto, segundo));
  const opcionesHora = {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  };
  const horaUSA = new Intl.DateTimeFormat('en-GB', opcionesHora).format(instante);
  const zonaUSA = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    timeZoneName: 'short'
  }).formatToParts(instante).find(parte => parte.type === 'timeZoneName');
  if (!zonaUSA) throw new Error('No se pudo determinar la zona horaria de Estados Unidos.');
  const fechaUSAPartes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(instante);
  const valores = Object.fromEntries(fechaUSAPartes.map(parte => [parte.type, parte.value]));
  const fechaUSA = `${valores.year}-${valores.month}-${valores.day}`;
  const diasDiferencia = Math.round((Date.parse(`${fechaUSA}T00:00:00Z`) - Date.parse(`${fechaISO}T00:00:00Z`)) / 86400000);
  const sufijoFecha = diasDiferencia === 0 ? '' : diasDiferencia < 0 ? ' (día anterior)' : ' (día siguiente)';
  return { argentina: horaArgentina, estadosUnidos: `${horaUSA} ${zonaUSA.value}${sufijoFecha}` };
}
window.formatearHoraArgentinaYUSA = formatearHoraArgentinaYUSA;

async function cambiarDia(offset) {
  const fecha = new Date(elDateInput.value + 'T00:00:00');
  fecha.setDate(fecha.getDate() + offset);
  
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  
  fechaSeleccionada = `${anio}-${mes}-${dia}`;
  elDateInput.value = fechaSeleccionada;
  
  // Si cambia el año/mes del picker mensual, sincronizarlo
  const anioMes = `${anio}-${mes}`;
  if (elMonthlyPicker.value !== anioMes) {
    elMonthlyPicker.value = anioMes;
  }

  await actualizarVistaDiaDesdeServidor();
}

async function actualizarVistaDiaDesdeServidor() {
  elSaveStatus.textContent = `Consultando respaldo de ${fechaSeleccionada}...`;
  elSaveStatus.className = 'save-status pending';
  mostrarLoader('Cargando fichas del día...');
  let servidorOK = true;
  if (typeof window.cargarDiaDesdeServidor === 'function') {
    servidorOK = await window.cargarDiaDesdeServidor(fechaSeleccionada);
  }
  const pendientes = window.cargarBaseDatos().pendientesServidor || {};
  if (pendientes[fechaSeleccionada]) {
    elSaveStatus.textContent = `Guardado en este navegador; respaldo del servidor pendiente (${fechaSeleccionada}).`;
    elSaveStatus.className = 'save-status pending';
  } else if (!servidorOK) {
    elSaveStatus.textContent = `No se pudo actualizar ${fechaSeleccionada}; los datos locales se conservaron.`;
    elSaveStatus.className = 'save-status pending';
  } else {
    elSaveStatus.textContent = `Autoguardado activo para ${fechaSeleccionada}.`;
    elSaveStatus.className = 'save-status';
  }
  cargarDatosDiaActual();
  ocultarLoader();
}

// --- UTILERIAS DE UI (LOADER Y TOAST) ---
function mostrarLoader(text = 'Cargando...') {
  elLoaderText.textContent = text;
  elLoader.classList.add('active');
}

function ocultarLoader() {
  elLoader.classList.remove('active');
}

function mostrarToast(mensaje, tipo = 'success') {
  elToastMsg.textContent = mensaje;
  elToast.className = `toast show ${tipo}`;
  
  if (tipo === 'success') {
    elToastIcon.className = 'fa-solid fa-circle-check';
  } else {
    elToastIcon.className = 'fa-solid fa-circle-xmark';
  }
  
  setTimeout(() => {
    elToast.classList.remove('show');
  }, 3000);
}

async function guardarDiaConEstado(datosDia) {
  elSaveStatus.textContent = `Guardando ${fechaSeleccionada}...`;
  elSaveStatus.className = 'save-status pending';
  try {
    const resultado = await window.guardarDia(fechaSeleccionada, datosDia);
    if (resultado.servidor) {
      elSaveStatus.textContent = `Guardado automáticamente y respaldado (${fechaSeleccionada}).`;
      elSaveStatus.className = 'save-status saved';
    } else {
      elSaveStatus.textContent = `Guardado en este navegador; respaldo del servidor pendiente (${fechaSeleccionada}).`;
      elSaveStatus.className = 'save-status pending';
    }
    return resultado;
  } catch (error) {
    elSaveStatus.textContent = `Error al guardar ${fechaSeleccionada}: ${error.message}`;
    elSaveStatus.className = 'save-status error';
    mostrarToast('No se pudo guardar el cambio en el navegador.', 'error');
    return null;
  }
}

function mostrarConfirmacionGuardado(resultado, mensajeExito) {
  if (!resultado) return;
  if (resultado.servidor) {
    mostrarToast(mensajeExito, 'success');
  } else {
    mostrarToast('Se guardó en el navegador, pero el respaldo del servidor está pendiente.', 'error');
  }
}

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', async () => {
  // Iniciar relojes (SIEMPRE funcionan)
  iniciarReloj();
  iniciarRelojUSA();

  // Inicializar fecha
  fechaSeleccionada = obtenerFechaHoyISO();
  elDateInput.value = fechaSeleccionada;

  // Verificar que las dependencias están cargadas
  if (typeof window.calcularTotalesDia !== 'function') {
    console.error('Error: calculadora.js no se cargó correctamente');
    mostrarToast('Error al cargar la lógica de cálculo', 'error');
    return;
  }
  if (typeof window.cargarBaseDatos !== 'function') {
    console.error('Error: db.js no se cargó correctamente');
    mostrarToast('Error al cargar la base de datos', 'error');
    return;
  }

  // Sincronizar con el servidor ANTES de renderizar
  // Esto recupera los datos guardados en archivos JSON si localStorage está vacío
  if (typeof window.syncFromServer === 'function') {
    mostrarLoader('Sincronizando datos...');
    const servidorOK = await window.syncFromServer();
    ocultarLoader();
    if (servidorOK) {
      console.log('✅ Servidor de respaldo disponible. Datos sincronizados.');
    } else {
      console.warn('⚠️ Sincronización incompleta o servidor no disponible. Se conservan los datos locales.');
    }
    const pendientes = Object.keys(window.cargarBaseDatos().pendientesServidor || {});
    if (pendientes.length > 0) {
      elSaveStatus.textContent = `Hay ${pendientes.length} día(s) guardado(s) localmente con respaldo pendiente.`;
      elSaveStatus.className = 'save-status pending';
    } else if (!servidorOK) {
      elSaveStatus.textContent = 'Sincronización incompleta; los datos locales se conservaron.';
      elSaveStatus.className = 'save-status pending';
    }
  }

  // Verificar cuántos días hay guardados
  const db = window.cargarBaseDatos();
  const diasGuardados = Object.keys(db.dias).length;
  if (diasGuardados > 0) {
    console.log(`📊 Datos cargados: ${diasGuardados} día(s) guardado(s)`);
  }

  // Cargar selector mensual
  cargarSelectorMeses();

  // Cargar datos de la fecha seleccionada
  cargarDatosDiaActual();

  // Registrar Event Listeners
  registrarEventListeners();
});

// --- EVENT LISTENERS ---
function registrarEventListeners() {
  // Navegación diaria
  elBtnPrevDay.addEventListener('click', () => cambiarDia(-1));
  elBtnNextDay.addEventListener('click', () => cambiarDia(1));
  elBtnToday.addEventListener('click', async () => {
    fechaSeleccionada = obtenerFechaHoyISO();
    elDateInput.value = fechaSeleccionada;
    await actualizarVistaDiaDesdeServidor();
  });
  elDateInput.addEventListener('change', async (e) => {
    fechaSeleccionada = e.target.value;
    await actualizarVistaDiaDesdeServidor();
  });

  // Selector de tipo de llamada en tiempo real (Audio/Video)
  const modeButtons = elLiveTypeSelector.querySelectorAll('.mode-btn');
  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (llamadaActiva) return;
      modeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Botón iniciar/finalizar llamada en vivo
  elBtnLiveCall.addEventListener('click', alternarLlamadaEnVivo);

  // Selector de Pestañas (Registro Manual)
  const tabButtons = elManualTabs.querySelectorAll('.mode-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      if (tab === 'llamada') {
        elFormManualCall.style.display = 'flex';
        elFormManualShift.style.display = 'none';
      } else {
        elFormManualCall.style.display = 'none';
        elFormManualShift.style.display = 'flex';
      }
    });
  });

  // Envío de Formulario Llamada Manual
  elFormManualCall.addEventListener('submit', agregarLlamadaManual);

  // Envío de Formulario Turno por Hora
  elFormManualShift.addEventListener('submit', agregarTurnoManual);

  // Selector de Mes para la Calculadora Mensual
  elMonthlyPicker.addEventListener('change', cargarResumenMensual);

  // Copia de seguridad y reset
  elBtnExport.addEventListener('click', ejecutarExportarDatos);
  elImportFile.addEventListener('change', ejecutarImportarDatos);
  elBtnResetDb.addEventListener('click', ejecutarReiniciarBaseDatos);
  elBtnRateSettings.addEventListener('click', abrirConfiguracionTarifas);
  document.getElementById('btn-close-rate-settings').addEventListener('click', () => {
    elRateSettingsDialog.close();
  });
  document.getElementById('btn-cancel-rate-settings').addEventListener('click', () => {
    elRateSettingsDialog.close();
  });
  elRateSettingsForm.addEventListener('submit', guardarConfiguracionTarifas);
}

// --- LÓGICA DE REGISTRO EN TIEMPO REAL ---
function alternarLlamadaEnVivo() {
  if (!llamadaActiva) {
    // INICIAR LLAMADA
    const tipoActivo = elLiveTypeSelector.querySelector('.mode-btn.active').dataset.type;
    const ahora = new Date();
    
    const horaInicioStr = formatearHoraArgentina(ahora);
    
    llamadaActiva = {
      inicio: ahora,
      inicioStr: horaInicioStr,
      tipo: tipoActivo
    };

    // UI Feedback
    elBtnLiveCall.className = 'live-action-btn stop';
    elBtnLiveCall.innerHTML = '<i class="fa-solid fa-stop"></i> Terminar Llamada';
    elLiveTimerPanel.style.display = 'flex';
    elLiveTimerStart.textContent = horaInicioStr;
    
    elLiveTypeSelector.querySelectorAll('.mode-btn').forEach(btn => btn.disabled = true);
    
    let segs = 0;
    elLiveTimerClock.textContent = "00:00";
    timerUIIntervalId = setInterval(() => {
      segs++;
      const m = String(Math.floor(segs / 60)).padStart(2, '0');
      const s = String(segs % 60).padStart(2, '0');
      elLiveTimerClock.textContent = `${m}:${s}`;
    }, 1000);

    mostrarToast('Llamada en tiempo real iniciada', 'success');

  } else {
    // FINALIZAR LLAMADA
    const ahora = new Date();
    const horaFinStr = formatearHoraArgentina(ahora);
    
    clearInterval(timerUIIntervalId);
    
    const comentario = elLiveCallComment.value.trim() || 'Llamada registrada en tiempo real';
    
    const nuevaLlamada = {
      id: 'll_' + Date.now(),
      inicio: llamadaActiva.inicioStr,
      fin: horaFinStr,
      tipo: llamadaActiva.tipo,
      comentario: comentario
    };

    const diaActual = window.obtenerDia(fechaSeleccionada);
    diaActual.llamadas.push(nuevaLlamada);
    guardarDiaConEstado(diaActual).then(resultado => {
      mostrarConfirmacionGuardado(resultado, 'Llamada finalizada y guardada automáticamente.');
    });

    elBtnLiveCall.className = 'live-action-btn start';
    elBtnLiveCall.innerHTML = '<i class="fa-solid fa-play"></i> Iniciar Llamada';
    elLiveTimerPanel.style.display = 'none';
    elLiveCallComment.value = '';
    
    elLiveTypeSelector.querySelectorAll('.mode-btn').forEach(btn => btn.disabled = false);

    llamadaActiva = null;

    cargarDatosDiaActual();
    cargarResumenMensual();
  }
}

// --- FORMULARIOS MANUALES ---
async function agregarLlamadaManual(e) {
  e.preventDefault();
  
  const tipo = document.getElementById('m-call-type').value;
  let inicio = document.getElementById('m-call-start').value;
  let fin = document.getElementById('m-call-end').value;
  const comentario = document.getElementById('m-call-comment').value.trim() || 'Llamada registrada manualmente';

  if (inicio.split(':').length === 2) inicio += ':00';
  if (fin.split(':').length === 2) fin += ':00';

  if (window.horasLlamadaIguales(inicio, fin)) {
    mostrarToast('La hora de inicio y fin no pueden ser exactamente iguales.', 'error');
    return;
  }

  const nuevaLlamada = {
    id: 'll_' + Date.now(),
    inicio,
    fin,
    tipo,
    comentario
  };

  const diaActual = window.obtenerDia(fechaSeleccionada);
  diaActual.llamadas.push(nuevaLlamada);
  const resultado = await guardarDiaConEstado(diaActual);
  if (!resultado) return;

  elFormManualCall.reset();
  cargarDatosDiaActual();
  cargarResumenMensual();
  mostrarConfirmacionGuardado(resultado, 'Llamada manual agregada y guardada.');
}

async function agregarTurnoManual(e) {
  e.preventDefault();

  const inicio = document.getElementById('m-shift-start').value;
  const fin = document.getElementById('m-shift-end').value;

  const mInicio = window.tiempoAMinutos(inicio);
  const mFin = window.tiempoAMinutos(fin);

  if (mInicio === mFin) {
    mostrarToast('La hora de inicio y fin no pueden ser iguales', 'error');
    return;
  }

  const nuevoTurno = {
    id: 't_' + Date.now(),
    inicio,
    fin
  };

  const diaActual = window.obtenerDia(fechaSeleccionada);
  diaActual.turnos.push(nuevoTurno);
  const resultado = await guardarDiaConEstado(diaActual);
  if (!resultado) return;

  elFormManualShift.reset();
  cargarDatosDiaActual();
  cargarResumenMensual();
  mostrarConfirmacionGuardado(resultado, 'Turno por hora creado y guardado.');
}

// --- CARGAR Y RENDERIZAR DATOS DIARIOS ---
function cargarDatosDiaActual() {
  const dia = window.obtenerDia(fechaSeleccionada);
  const db = window.cargarBaseDatos();
  const tarifas = db.tarifas;

  actualizarEtiquetasTarifas(tarifas);
  const totales = window.calcularTotalesDia(dia, tarifas);

  elDayTotalValue.textContent = totales.totalDia.toFixed(2);
  elDayShiftIncome.textContent = `$${totales.gananciaTurnos.toFixed(2)} (${totales.horasTurnos.toFixed(1)}h)`;
  elDayAudioIncome.textContent = `$${(totales.totalMinutosFreelanceAudio * tarifas.audio).toFixed(2)} (${totales.totalMinutosFreelanceAudio} min)`;
  elDayVideoIncome.textContent = `$${(totales.totalMinutosFreelanceVideo * tarifas.video).toFixed(2)} (${totales.totalMinutosFreelanceVideo} min)`;
  
  const minLlamadasEnTurno = (totales.totalMinutosCobradosAudio + totales.totalMinutosCobradosVideo) - (totales.totalMinutosFreelanceAudio + totales.totalMinutosFreelanceVideo);
  elDayCallsInShift.textContent = `${minLlamadasEnTurno} min (Cubierto por tarifa fija)`;

  renderizarTablaActividades(totales.llamadasDetalle, dia.turnos);
}

function actualizarEtiquetasTarifas(tarifas) {
  document.querySelectorAll('[data-call-rate]').forEach(etiqueta => {
    etiqueta.textContent = Number(tarifas[etiqueta.dataset.callRate]).toFixed(2);
  });
}

function abrirConfiguracionTarifas() {
  const tarifas = window.obtenerTarifas();
  elRateAudioInput.value = tarifas.audio.toFixed(2);
  elRateVideoInput.value = tarifas.video.toFixed(2);
  elRateSettingsStatus.textContent = '';
  elRateSettingsDialog.showModal();
}

function guardarConfiguracionTarifas(evento) {
  evento.preventDefault();
  if (!elRateSettingsForm.reportValidity()) return;

  try {
    window.guardarTarifas({
      audio: Number(elRateAudioInput.value),
      video: Number(elRateVideoInput.value)
    });
  } catch (error) {
    elRateSettingsStatus.textContent = `No se pudieron guardar las tarifas: ${error.message}`;
    return;
  }

  elRateSettingsDialog.close();
  cargarDatosDiaActual();
  cargarResumenMensual();
  mostrarToast('Tarifas guardadas; los cálculos se actualizaron.', 'success');
}

function renderizarTablaActividades(llamadasDetalle, turnos) {
  elDailyActivitiesBody.innerHTML = '';

  const actividades = [];

  turnos.forEach(t => {
    const mInicio = window.tiempoAMinutos(t.inicio);
    const mFin = window.tiempoAMinutos(t.fin);
    let diff = mFin - mInicio;
    if (diff < 0) diff += 1440;
    const horas = diff / 60;
    const subtotal = horas * 7.5;

    actividades.push({
      tipoActividad: 'turno',
      id: t.id,
      nombre: 'Turno Guardia',
      inicio: t.inicio,
      fin: t.fin,
      duracionReal: `${horas.toFixed(1)} h`,
      duracionPagada: `${horas.toFixed(1)} h`,
      comentario: 'Turno por Hora ($7.50/h)',
      subtotal: subtotal
    });
  });

  const llamadasOrdenadas = llamadasDetalle.slice().sort((a, b) => a.inicio.localeCompare(b.inicio));
  llamadasOrdenadas.forEach((ll, index) => {
    const tag = ll.tipo === 'video' ? 'Video' : ll.tipo === 'assignment' ? 'Assignment' : 'Audio';
    const durReal = window.formatearDuracion(ll.segundosReales);
    const durPagada = `${ll.minutosCobrados} min`;
    
    let comentarioAdicional = ll.comentario || '';
    if (ll.minutosFreelance < ll.minutosCobrados) {
      const minDiferencia = ll.minutosCobrados - ll.minutosFreelance;
      comentarioAdicional = `${comentarioAdicional} (${minDiferencia}m cubiertos por turno)`.trim();
    }

    actividades.push({
      tipoActividad: 'llamada',
      id: ll.id,
      nombre: `Llamada ${tag}`,
      numero: index + 1,
      tipoLlamada: ll.tipo,
      inicio: ll.inicio,
      fin: ll.fin,
      duracionReal: durReal,
      duracionPagada: durPagada,
      comentario: comentarioAdicional,
      subtotal: ll.subtotal
    });
  });

  actividades.sort((a, b) => a.inicio.localeCompare(b.inicio));

  if (actividades.length === 0) {
    elDailyActivitiesBody.innerHTML = `
      <tr>
        <td colspan="9" style="text-align: center; color: hsl(var(--text-muted)); padding: 2rem;">
          No hay actividades registradas para este día.
        </td>
      </tr>
    `;
    return;
  }

  actividades.forEach(act => {
    const row = document.createElement('tr');
    row.className = 'activity-row';
    row.dataset.recordId = act.id;
    const numero = document.createElement('td');
    numero.dataset.label = 'N.º';
    numero.textContent = act.numero ? String(act.numero) : '—';
    row.appendChild(numero);

    const actividad = document.createElement('td');
    actividad.dataset.label = 'Actividad';
    const badge = document.createElement('span');
    const tipoBadge = act.tipoActividad === 'turno' ? 'turno' : act.tipoLlamada || 'audio';
    badge.className = `badge ${tipoBadge}`;
    const icon = document.createElement('i');
    icon.className = `fa-solid ${act.tipoActividad === 'turno' ? 'fa-briefcase' : tipoBadge === 'video' ? 'fa-video' : tipoBadge === 'assignment' ? 'fa-briefcase' : 'fa-phone'}`;
    badge.append(icon, document.createTextNode(` ${act.nombre}`));
    actividad.appendChild(badge);
    row.appendChild(actividad);

    row.appendChild(crearCeldaHora(act.inicio, act.tipoActividad === 'llamada', 'Inicio'));
    row.appendChild(crearCeldaHora(act.fin, act.tipoActividad === 'llamada', 'Fin'));
    row.appendChild(crearCelda(act.duracionReal, 'Duración real'));
    row.appendChild(crearCelda(act.duracionPagada, 'Duración pagada'));
    const comentario = crearCelda(act.comentario, 'Comentario');
    comentario.classList.add('activity-comment');
    comentario.title = act.comentario;
    row.appendChild(comentario);

    const subtotal = crearCelda(`$${act.subtotal.toFixed(2)}`, 'Subtotal');
    subtotal.style.fontWeight = '700';
    subtotal.style.color = 'hsl(var(--text-primary))';
    row.appendChild(subtotal);

    const acciones = document.createElement('td');
    acciones.dataset.label = 'Acciones';
    acciones.style.textAlign = 'center';
    const grupoAcciones = document.createElement('div');
    grupoAcciones.className = 'row-actions';
    if (act.tipoActividad === 'llamada') {
      grupoAcciones.appendChild(crearBotonAccion('fa-pen', 'Editar llamada', 'edit', () => editarLlamada(act.id)));
    }
    grupoAcciones.appendChild(crearBotonAccion('fa-trash-can', 'Eliminar registro', 'delete', () => {
      eliminarRegistro(act.id, act.tipoActividad);
    }));
    acciones.appendChild(grupoAcciones);
    row.appendChild(acciones);

    elDailyActivitiesBody.appendChild(row);
  });
}

function crearCelda(texto, etiqueta) {
  const celda = document.createElement('td');
  if (etiqueta) celda.dataset.label = etiqueta;
  celda.textContent = texto == null ? '' : String(texto);
  return celda;
}

function crearCeldaHora(hora, esLlamada, etiqueta) {
  const celda = document.createElement('td');
  celda.dataset.label = etiqueta;
  const contenedor = document.createElement('div');
  contenedor.className = 'call-time';
  const valorArgentina = document.createElement('span');
  valorArgentina.textContent = `${hora} ARG`;
  contenedor.appendChild(valorArgentina);

  if (esLlamada) {
    const equivalencia = formatearHoraArgentinaYUSA(fechaSeleccionada, hora);
    const valorUSA = document.createElement('small');
    valorUSA.className = 'call-time-secondary';
    valorUSA.textContent = `EE. UU.: ${equivalencia.estadosUnidos}`;
    contenedor.appendChild(valorUSA);
  }

  celda.appendChild(contenedor);
  return celda;
}

function crearBotonAccion(icono, titulo, clase, accion) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = `action-icon-btn ${clase}`;
  boton.title = titulo;
  boton.setAttribute('aria-label', titulo);
  const icon = document.createElement('i');
  icon.className = `fa-solid ${icono}`;
  boton.appendChild(icon);
  boton.addEventListener('click', accion);
  return boton;
}

function editarLlamada(id) {
  const dia = window.obtenerDia(fechaSeleccionada);
  const llamada = dia.llamadas.find(registro => registro.id === id);
  if (!llamada) {
    mostrarToast('No se encontró la llamada que se quiere editar.', 'error');
    return;
  }

  const totales = window.calcularTotalesDia(dia, window.cargarBaseDatos().tarifas);
  const numero = totales.llamadasDetalle
    .slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .findIndex(registro => registro.id === id) + 1;
  const fila = document.createElement('tr');
  fila.className = 'activity-row';
  fila.appendChild(crearCelda(String(numero), 'N.º'));

  const actividad = document.createElement('td');
  actividad.dataset.label = 'Actividad';
  actividad.textContent = `Editar llamada ${llamada.tipo || 'audio'}`;
  fila.appendChild(actividad);

  const inicio = crearCampoEdicion('time', 'inicio', normalizarHora(llamada.inicio), 'Hora de inicio en Argentina');
  inicio.step = '1';
  const fin = crearCampoEdicion('time', 'fin', normalizarHora(llamada.fin), 'Hora de fin en Argentina');
  fin.step = '1';
  fila.appendChild(crearCeldaConControl(inicio, 'Inicio'));
  fila.appendChild(crearCeldaConControl(fin, 'Fin'));
  fila.appendChild(crearCelda('Se recalcula al guardar', 'Duración real'));
  fila.appendChild(crearCelda('Se recalcula al guardar', 'Duración pagada'));

  const comentario = crearCampoEdicion('text', 'comentario', llamada.comentario || '', 'Comentario de la llamada');
  const celdaComentario = crearCeldaConControl(comentario, 'Comentario');
  celdaComentario.colSpan = 1;
  fila.appendChild(celdaComentario);
  fila.appendChild(crearCelda('—', 'Subtotal'));

  const celdaAcciones = document.createElement('td');
  celdaAcciones.dataset.label = 'Acciones';
  const grupoAcciones = document.createElement('div');
  grupoAcciones.className = 'row-actions';
  grupoAcciones.appendChild(crearBotonAccion('fa-check', 'Guardar edición', 'save', () => {
    guardarEdicionLlamada(id, inicio.value, fin.value, comentario.value);
  }));
  grupoAcciones.appendChild(crearBotonAccion('fa-xmark', 'Cancelar edición', 'cancel', cargarDatosDiaActual));
  celdaAcciones.appendChild(grupoAcciones);
  fila.appendChild(celdaAcciones);

  const filaActual = Array.from(elDailyActivitiesBody.querySelectorAll('tr'))
    .find(row => row.dataset.recordId === id);
  if (filaActual) filaActual.replaceWith(fila);
  inicio.focus();
}

function crearCampoEdicion(tipo, nombre, valor, etiqueta) {
  const campo = document.createElement('input');
  campo.type = tipo;
  campo.name = nombre;
  campo.value = valor;
  campo.className = tipo === 'time' ? 'row-edit-input' : 'row-edit-comment';
  campo.setAttribute('aria-label', etiqueta);
  return campo;
}

function crearCeldaConControl(control, etiqueta) {
  const celda = document.createElement('td');
  celda.dataset.label = etiqueta;
  celda.appendChild(control);
  return celda;
}

function normalizarHora(hora) {
  return hora && hora.length === 5 ? `${hora}:00` : hora || '';
}

async function guardarEdicionLlamada(id, inicio, fin, comentario) {
  inicio = normalizarHora(inicio);
  fin = normalizarHora(fin);
  if (!inicio || !fin || window.horasLlamadaIguales(inicio, fin)) {
    mostrarToast('La hora de inicio y fin no pueden ser exactamente iguales.', 'error');
    return;
  }

  const dia = window.obtenerDia(fechaSeleccionada);
  const indice = dia.llamadas.findIndex(registro => registro.id === id);
  if (indice < 0) {
    mostrarToast('No se encontró la llamada que se quiere editar.', 'error');
    return;
  }
  dia.llamadas[indice] = { ...dia.llamadas[indice], inicio, fin, comentario: comentario.trim() };

  const resultado = await guardarDiaConEstado(dia);
  if (!resultado) return;
  cargarDatosDiaActual();
  cargarResumenMensual();
  mostrarConfirmacionGuardado(resultado, 'Llamada editada y guardada.');
}

async function eliminarRegistro(id, tipo) {
  const confirmacion = confirm(`¿Estás seguro de que deseas eliminar este registro?`);
  if (!confirmacion) return;

  const diaActual = window.obtenerDia(fechaSeleccionada);
  if (tipo === 'turno') {
    diaActual.turnos = diaActual.turnos.filter(turno => turno.id !== id);
  } else {
    diaActual.llamadas = diaActual.llamadas.filter(llamada => llamada.id !== id);
  }

  const resultado = await guardarDiaConEstado(diaActual);
  if (!resultado) return;

  if (diaActual.turnos.length === 0 && diaActual.llamadas.length === 0) {
    window.eliminarDia(fechaSeleccionada);
  }
  cargarDatosDiaActual();
  cargarResumenMensual();
  mostrarConfirmacionGuardado(resultado, 'Registro eliminado y guardado.');
}

// --- CALCULADORA MENSUAL ---
function cargarSelectorMeses() {
  const mesesNombres = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  
  elMonthlyPicker.innerHTML = '';
  
  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  
  const fechaRecorrida = new Date(anioActual, mesActual - 6, 1);
  for (let i = 0; i < 13; i++) {
    const anio = fechaRecorrida.getFullYear();
    const mes = String(fechaRecorrida.getMonth() + 1).padStart(2, '0');
    const valor = `${anio}-${mes}`;
    
    const option = document.createElement('option');
    option.value = valor;
    option.textContent = `${mesesNombres[fechaRecorrida.getMonth()]} ${anio}`;
    
    if (anio === anioActual && fechaRecorrida.getMonth() === mesActual) {
      option.selected = true;
    }
    
    elMonthlyPicker.appendChild(option);
    fechaRecorrida.setMonth(fechaRecorrida.getMonth() + 1);
  }

  cargarResumenMensual();
}

function cargarResumenMensual() {
  const anioMes = elMonthlyPicker.value;
  const resumen = window.obtenerResumenMes(anioMes, window.calcularTotalesDia);

  elStatMonthlyTotal.textContent = `$${resumen.granTotal.toFixed(2)}`;
  elStatMonthlyDays.textContent = resumen.dias.length;
  elStatMonthlyHours.textContent = `${resumen.totalHoras.toFixed(1)}h`;
  elStatMonthlyCalls.textContent = resumen.totalLlamadas;

  elMonthlyDaysList.innerHTML = '';

  if (resumen.dias.length === 0) {
    elMonthlyDaysList.innerHTML = `
      <div style="text-align: center; color: hsl(var(--text-muted)); padding: 1.5rem; font-size: 0.85rem;">
        No hay registros para este mes.
      </div>
    `;
    return;
  }

  resumen.dias.forEach(d => {
    const item = document.createElement('div');
    item.className = 'monthly-list-item';
    
    const partes = d.fecha.split('-');
    const diaNum = partes[2];
    const fechaObj = new Date(d.fecha + 'T00:00:00');
    const nombreDia = fechaObj.toLocaleDateString('es-ES', { weekday: 'short' });

    item.innerHTML = `
      <div class="monthly-item-left">
        <span class="monthly-item-date">${diaNum} - ${nombreDia}</span>
        <span class="monthly-item-sub">${d.horasCount.toFixed(1)}h turnos | ${d.llamadasCount} llamadas</span>
      </div>
      <span class="monthly-item-right">$${d.total.toFixed(2)}</span>
    `;

    item.addEventListener('click', async () => {
      fechaSeleccionada = d.fecha;
      elDateInput.value = fechaSeleccionada;
      await actualizarVistaDiaDesdeServidor();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      mostrarToast(`Cargada hoja del día ${diaNum}/${partes[1]}`, 'success');
    });

    elMonthlyDaysList.appendChild(item);
  });
}

// --- HERRAMIENTAS DE COPIA Y BACKUP ---
function descargarCopiaJSON(jsonString) {
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'backup_agenda_freelance_' + obtenerFechaHoyISO() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function ejecutarExportarDatos() {
  mostrarLoader('Guardando copia de seguridad...');
  
  setTimeout(() => {
    const jsonString = window.exportarDatos();
    
    // Guardar en el servidor (data/exports/)
    try {
      fetch('http://localhost:8080/api/export-full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: jsonString
      }).then(async response => {
        if (!response.ok) {
          throw new Error('Respuesta de servidor no válida');
        }
        const result = await response.json();
        if (!result.success) {
          throw new Error(result.error || 'Error desconocido del servidor');
        }
        ocultarLoader();
        mostrarToast('Copia de seguridad guardada en data/exports/', 'success');
      }).catch(e => {
        console.log('[SERVIDOR] No disponible para exportar', e);
        descargarCopiaJSON(jsonString);
        ocultarLoader();
        mostrarToast('Copia de seguridad descargada localmente', 'success');
      });
    } catch (e) {
      console.log('[SERVIDOR] No disponible', e);
      descargarCopiaJSON(jsonString);
      ocultarLoader();
      mostrarToast('Copia de seguridad descargada localmente', 'success');
    }
  }, 500);
}

function ejecutarImportarDatos(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    mostrarLoader('Importando copia de seguridad...');
    
    setTimeout(() => {
      const exitoso = window.importarDatos(evt.target.result);
      ocultarLoader();
      if (exitoso) {
        fechaSeleccionada = obtenerFechaHoyISO();
        elDateInput.value = fechaSeleccionada;
        cargarSelectorMeses();
        cargarDatosDiaActual();
        mostrarToast('Copia de seguridad importada con éxito', 'success');
      } else {
        mostrarToast('Error: Formato de archivo JSON inválido', 'error');
      }
    }, 800);
  };
  
  reader.readAsText(file);
  e.target.value = '';
}

function ejecutarReiniciarBaseDatos() {
  const confirmacion1 = confirm('¡ATENCIÓN! Estás a punto de borrar todo el historial de llamadas y horas trabajadas.');
  if (!confirmacion1) return;
  
  const confirmacion2 = confirm('¿Realmente deseas borrar permanentemente todos tus datos del mes y año? Esta acción no se puede deshacer.');
  if (!confirmacion2) return;

  mostrarLoader('Borrando base de datos...');
  
  setTimeout(() => {
    localStorage.removeItem('agenda_freelance_db');
    fechaSeleccionada = obtenerFechaHoyISO();
    elDateInput.value = fechaSeleccionada;
    cargarSelectorMeses();
    cargarDatosDiaActual();
    ocultarLoader();
    mostrarToast('Base de datos reiniciada limpiamente', 'success');
  }, 600);
}
