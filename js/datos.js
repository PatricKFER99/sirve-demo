/* =========================================================
   SIRVE - Capa de Datos Compartida (localStorage)
   Rotary Club de Lima · Preparada para Supabase / PostgreSQL
   ========================================================= */

const SIRVE_STORAGE_KEY = 'sirve_db_v2';

const DATOS_INICIALES = {
  version: '1.0',
  periodoActual: '2026-2027',
  tipoCambio: 3.75,
  cuotaInternacionalUSD: 85.50, // Anual (US$ 42.75 por semestre)

  clubes: [
    {
      id: 'CLUB-01',
      nombre: 'Rotary Club de Lima',
      distrito: '4455',
      region: 'Lima',
      sociosActivos: 25,
      calificacionFundacion: 'Vigente hasta 30/06/2027'
    },
    {
      id: 'CLUB-02',
      nombre: 'Club Arequipa Ciudad Blanca',
      distrito: '4455',
      region: 'Arequipa',
      sociosActivos: 32,
      calificacionFundacion: 'Vigente hasta 30/06/2027'
    },
    {
      id: 'CLUB-03',
      nombre: 'Club Huancayo Valle del Mantaro',
      distrito: '4465',
      region: 'Junín',
      sociosActivos: 19,
      calificacionFundacion: 'Pendiente renovación'
    }
  ],

  usuarios: [
    {
      id: 'USR-01',
      nombre: 'Carlos Mendoza Ríos',
      correo: 'admin@sirve.pe',
      clave: '123456',
      rol: 'admin',
      rolLabel: 'Administrador del Sistema',
      clubId: 'CLUB-01',
      requiere2FA: true
    },
    {
      id: 'USR-02',
      nombre: 'Dra. Patricia Salazar Vega',
      correo: 'presidencia@sirve.pe',
      clave: '123456',
      rol: 'presidencia',
      rolLabel: 'Presidencia',
      clubId: 'CLUB-01',
      requiere2FA: true
    },
    {
      id: 'USR-03',
      nombre: 'CPC Jorge Paredes Luna',
      correo: 'tesoreria@sirve.pe',
      clave: '123456',
      rol: 'tesoreria',
      rolLabel: 'Tesorería',
      clubId: 'CLUB-01',
      requiere2FA: true
    },
    {
      id: 'USR-04',
      nombre: 'Lic. Mariana Torres Chávez',
      correo: 'secretaria@sirve.pe',
      clave: '123456',
      rol: 'secretaria',
      rolLabel: 'Secretaría',
      clubId: 'CLUB-01',
      requiere2FA: false
    },
    {
      id: 'USR-05',
      nombre: 'Ing. Ricardo Campos Díaz',
      correo: 'fundacion@sirve.pe',
      clave: '123456',
      rol: 'fundacion',
      rolLabel: 'Comité de La Fundación',
      clubId: 'CLUB-01',
      requiere2FA: false
    },
    {
      id: 'USR-06',
      nombre: 'Sofía Huamán Quispe',
      correo: 'membresia@sirve.pe',
      clave: '123456',
      rol: 'membresia',
      rolLabel: 'Comité de Membresía',
      clubId: 'CLUB-01',
      requiere2FA: false
    },
    {
      id: 'USR-07',
      nombre: 'Luis Alberto Navarro',
      correo: 'socio@sirve.pe',
      clave: '123456',
      rol: 'socio',
      rolLabel: 'Socio Activo',
      clubId: 'CLUB-01',
      socioId: 'SOC-004',
      requiere2FA: false
    },
    {
      id: 'USR-08',
      nombre: 'Gobernación Distrito 4455',
      correo: 'distrito@sirve.pe',
      clave: '123456',
      rol: 'distrito',
      rolLabel: 'Gestión Distrital (Solo Lectura)',
      clubId: 'ALL',
      requiere2FA: false
    }
  ],

  socios: [
    {
      id: 'SOC-001',
      clubId: 'CLUB-01',
      nombres: 'Patricia Salazar Vega',
      dni: '40218891',
      correo: 'presidencia@sirve.pe',
      telefono: '998112233',
      categoria: 'Activo',
      clasificacion: 'Medicina General',
      cargoActual: 'Presidencia 2026-27',
      fechaIngreso: '2019-07-10',
      cumpleanos: '1980-12-04',
      asistenciaPct: 96,
      estado: 'Activo'
    },
    {
      id: 'SOC-002',
      clubId: 'CLUB-01',
      nombres: 'Jorge Paredes Luna',
      dni: '41550912',
      correo: 'tesoreria@sirve.pe',
      telefono: '994223344',
      categoria: 'Activo',
      clasificacion: 'Contabilidad y Finanzas',
      cargoActual: 'Tesorería 2026-27',
      fechaIngreso: '2021-03-15',
      cumpleanos: '1983-05-19',
      asistenciaPct: 92,
      estado: 'Activo'
    },
    {
      id: 'SOC-003',
      clubId: 'CLUB-01',
      nombres: 'Mariana Torres Chávez',
      dni: '45887120',
      correo: 'secretaria@sirve.pe',
      telefono: '987334455',
      categoria: 'Activo',
      clasificacion: 'Derecho Corporativo',
      cargoActual: 'Secretaría 2026-27',
      fechaIngreso: '2022-08-01',
      cumpleanos: '1989-11-30',
      asistenciaPct: 94,
      estado: 'Activo'
    },
    {
      id: 'SOC-004',
      clubId: 'CLUB-01',
      nombres: 'Luis Alberto Navarro',
      dni: '70441289',
      correo: 'socio@sirve.pe',
      telefono: '976554433',
      categoria: 'Socio Nuevo (<2 años)',
      clasificacion: 'Ingeniería de Sistemas',
      cargoActual: 'Socio',
      fechaIngreso: '2025-09-12',
      cumpleanos: '1995-02-14',
      asistenciaPct: 78,
      estado: 'Activo'
    },
    {
      id: 'SOC-005',
      clubId: 'CLUB-01',
      nombres: 'Elena Rojas Montoya',
      dni: '43901233',
      correo: 'elena.rojas@correo.pe',
      telefono: '965112299',
      categoria: 'Socio Nuevo (<2 años)',
      clasificacion: 'Arquitectura',
      cargoActual: 'Socio',
      fechaIngreso: '2026-01-20',
      cumpleanos: '1992-07-22',
      asistenciaPct: 62,
      estado: 'En seguimiento'
    }
  ],

  cuotas: [
    {
      id: 'CUO-2026-01',
      clubId: 'CLUB-01',
      socioId: 'SOC-001',
      socioNombre: 'Patricia Salazar Vega',
      periodo: 'Noviembre 2026 (Club + Prorrateo RI)',
      montoSoles: 180.00,
      vencimiento: '2026-11-30',
      estado: 'Pagado',
      comprobante: 'YAPE-894120.jpg',
      recibo: 'REC-2026-0041'
    },
    {
      id: 'CUO-2026-02',
      clubId: 'CLUB-01',
      socioId: 'SOC-004',
      socioNombre: 'Luis Alberto Navarro',
      periodo: 'Noviembre 2026 (Club + Prorrateo RI)',
      montoSoles: 180.00,
      vencimiento: '2026-11-30',
      estado: 'Pendiente',
      comprobante: '',
      recibo: ''
    },
    {
      id: 'CUO-2026-03',
      clubId: 'CLUB-01',
      socioId: 'SOC-005',
      socioNombre: 'Elena Rojas Montoya',
      periodo: 'Octubre 2026 (Club + Prorrateo RI)',
      montoSoles: 180.00,
      vencimiento: '2026-10-31',
      estado: 'Vencido',
      comprobante: '',
      recibo: ''
    }
  ],

  fondos: [
    { id: 'FND-01', clubId: 'CLUB-01', nombre: 'Operación del Club', saldo: 14850.00, presupuestoAnual: 32000.00 },
    { id: 'FND-02', clubId: 'CLUB-01', nombre: 'Proyectos y Donaciones', saldo: 28400.00, presupuestoAnual: 45000.00 },
    { id: 'FND-03', clubId: 'CLUB-01', nombre: 'Subvenciones de La Fundación', saldo: 62500.00, presupuestoAnual: 112500.00 }
  ],

  movimientosFinancieros: [
    {
      id: 'MOV-001',
      clubId: 'CLUB-01',
      fecha: '2026-11-18',
      tipo: 'Ingreso',
      fondoId: 'FND-01',
      fondoNombre: 'Operación del Club',
      concepto: 'Recaudación de cuotas mensuales (12 socios)',
      monto: 2160.00,
      comprobante: 'BCP-EXTRACTO-NOV.pdf',
      registradoPor: 'CPC Jorge Paredes Luna',
      registradoRol: 'tesoreria',
      requiereDobleFirma: false,
      firmas: ['CPC Jorge Paredes Luna'],
      estado: 'Aprobado',
      motivoAnulacion: ''
    },
    {
      id: 'MOV-002',
      clubId: 'CLUB-01',
      fecha: '2026-11-24',
      tipo: 'Egreso',
      fondoId: 'FND-03',
      fondoNombre: 'Subvenciones de La Fundación',
      concepto: 'Adquisición de 15 filtros bioarena - Proyecto Agua Salubre',
      monto: 9450.00,
      comprobante: 'F001-0004821.pdf',
      registradoPor: 'CPC Jorge Paredes Luna',
      registradoRol: 'tesoreria',
      requiereDobleFirma: true,
      firmas: [],
      estado: 'Pendiente aprobación',
      motivoAnulacion: ''
    },
    {
      id: 'MOV-003',
      clubId: 'CLUB-01',
      fecha: '2026-11-26',
      tipo: 'Egreso',
      fondoId: 'FND-01',
      fondoNombre: 'Operación del Club',
      concepto: 'Alquiler salón reunión semanal y coffee break',
      monto: 480.00,
      comprobante: 'B002-001923.jpg',
      registradoPor: 'CPC Jorge Paredes Luna',
      registradoRol: 'tesoreria',
      requiereDobleFirma: false,
      firmas: [],
      estado: 'Pendiente aprobación',
      motivoAnulacion: ''
    }
  ],

  tramites: [
    {
      id: 'MPV-2026-0001',
      clubId: 'CLUB-01',
      fecha: '2026-11-22 10:15',
      remitente: 'I.E. N.° 7054 Villa María',
      documentoId: '20541289311',
      correo: 'direccion@ie7054.edu.pe',
      tipo: 'Pedido de apoyo',
      asunto: 'Solicitud de donación de kits escolares y mejora de biblioteca',
      archivo: 'OFICIO-112-2026-IE7054.pdf',
      hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      areaAsignada: 'Comité de La Fundación',
      plazoLimite: '2026-12-02',
      estado: 'Derivado',
      historial: [
        { fecha: '2026-11-22 10:15', accion: 'Registro en Mesa de Partes Virtual', usuario: 'Portal Externo', nota: 'Cargo generado automáticamente.' },
        { fecha: '2026-11-23 09:00', accion: 'Derivado a Comité de La Fundación', usuario: 'Lic. Mariana Torres Chávez', nota: 'Evaluar viabilidad para subvención distrital.' }
      ]
    },
    {
      id: 'MPV-2026-0002',
      clubId: 'CLUB-01',
      fecha: '2026-11-27 16:40',
      remitente: 'Asociación Vecinal Los Jardines',
      documentoId: '44812903',
      correo: 'vecinos.jardines@gmail.com',
      tipo: 'Propuesta de convenio',
      asunto: 'Jornada médica gratuita de salud materno-infantil',
      archivo: 'PROPUESTA-CONVENIO-2026.pdf',
      hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      areaAsignada: 'Secretaría',
      plazoLimite: '2026-12-05',
      estado: 'Recibido',
      historial: [
        { fecha: '2026-11-27 16:40', accion: 'Registro en Mesa de Partes Virtual', usuario: 'Portal Externo', nota: 'Expediente completo en espera de revisión.' }
      ]
    }
  ],

  documentosSGD: [
    {
      id: 'DOC-2026-014',
      clubId: 'CLUB-01',
      tipo: 'Acta',
      titulo: 'Acta de Sesión Ordinaria N.° 14 - Aprobación Presupuesto Q4',
      fecha: '2026-11-15',
      retencionHasta: '2031-11-15',
      archivo: 'ACTA-014-2026.pdf',
      hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
      version: 'v1.0'
    },
    {
      id: 'DOC-2026-015',
      clubId: 'CLUB-01',
      tipo: 'Convenio',
      titulo: 'Memorando de Entendimiento Subvención Agua Salubre',
      fecha: '2026-10-05',
      retencionHasta: '2031-10-05',
      archivo: 'MOU-SUBVENCION-2026.pdf',
      hash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
      version: 'v2.0'
    }
  ],

  reuniones: [
    {
      id: 'REU-01',
      clubId: 'CLUB-01',
      titulo: 'Sesión Ordinaria Semanal N.° 16',
      fecha: '2026-12-03',
      hora: '19:30',
      modalidad: 'Híbrida (Salón Principal + Zoom)',
      codigoQR: 'SIRVE-ASIST-REU01-2026',
      asistentes: ['SOC-001', 'SOC-002', 'SOC-003'],
      acuerdos: 'Revisar rendición de filtros bioarena y campaña navideña.'
    },
    {
      id: 'REU-02',
      clubId: 'CLUB-01',
      titulo: 'Capacitación Anual de Subvenciones (2 socios mínimo)',
      fecha: '2026-12-10',
      hora: '18:00',
      modalidad: 'Virtual',
      codigoQR: 'SIRVE-ASIST-REU02-2026',
      asistentes: ['SOC-001', 'SOC-002'],
      acuerdos: 'Renovar calificación del club ante La Fundación.'
    }
  ],

  proyectos: [
    {
      id: 'PRY-01',
      clubId: 'CLUB-01',
      nombre: 'Agua Salubre para Comunidades Altoandinas',
      tipoSubvencion: 'Global',
      causa: 'Agua salubre y saneamiento',
      presupuestoUSD: 36000,
      ejecutadoUSD: 14200,
      sociosCapacitados: 2,
      cuentaExclusiva: true,
      avancePct: 45,
      estado: 'En ejecución',
      evidencias: 8
    },
    {
      id: 'PRY-02',
      clubId: 'CLUB-01',
      nombre: 'Bibliotecas Escolares Lima',
      tipoSubvencion: 'Distrital',
      causa: 'Alfabetización y educación básica',
      presupuestoUSD: 4500,
      ejecutadoUSD: 3900,
      sociosCapacitados: 2,
      cuentaExclusiva: true,
      avancePct: 85,
      estado: 'Por rendir informe',
      evidencias: 12
    }
  ],

  bitacora: [
    {
      fecha: '2026-11-28 18:10',
      usuario: 'CPC Jorge Paredes Luna',
      rol: 'Tesorería',
      modulo: 'Finanzas',
      detalle: 'Registró egreso MOV-002 por S/ 9,450.00 (requiere doble aprobación).'
    },
    {
      fecha: '2026-11-27 16:40',
      usuario: 'Portal Externo',
      rol: 'Persona externa',
      modulo: 'Mesa de Partes',
      detalle: 'Ingresó trámite MPV-2026-0002 con huella SHA-256 verificada.'
    }
  ]
};

const SIRVE_DB = {
  init() {
    if (!localStorage.getItem(SIRVE_STORAGE_KEY)) {
      localStorage.setItem(SIRVE_STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
    }
  },

  get() {
    this.init();
    return JSON.parse(localStorage.getItem(SIRVE_STORAGE_KEY));
  },

  save(data) {
    localStorage.setItem(SIRVE_STORAGE_KEY, JSON.stringify(data));
  },

  reset() {
    localStorage.setItem(SIRVE_STORAGE_KEY, JSON.stringify(DATOS_INICIALES));
    localStorage.removeItem('sirve_session');
  },

  registrarBitacora(usuario, rol, modulo, detalle) {
    const db = this.get();
    const ahora = new Date();
    const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    db.bitacora.unshift({ fecha, usuario, rol, modulo, detalle });
    this.save(db);
  },

  async generarHashSHA256(texto) {
    try {
      const data = new TextEncoder().encode(texto);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback en caso de abrir archivo local sin contexto seguro
      let hash = 0;
      for (let i = 0; i < texto.length; i++) {
        hash = ((hash << 5) - hash) + texto.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash).toString(16).padStart(64, 'a7f39c');
    }
  }
};

// Utilidad global de notificaciones Toast
function mostrarToast(mensaje, tipo = 'info', duracion = 4000) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  const icono = tipo === 'success' ? '✔' : tipo === 'error' ? '✖' : tipo === 'warning' ? '⚠' : 'ℹ';
  toast.innerHTML = `<span style="font-weight:800;">${icono}</span><div>${mensaje}</div>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, duracion);
}

SIRVE_DB.init();