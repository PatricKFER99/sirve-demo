/* =========================================================
   SIRVE - Autenticación, 2FA y Matriz de Permisos
   ========================================================= */

const SIRVE_SESSION_KEY = 'sirve_session';

// Matriz de permisos basada en especificación SIRVE:
// V = Ver | R = Registrar/Editar | A = Aprobar | P = Solo propio
const MATRIZ_PERMISOS = {
  admin:       { socios: 'R', finanzas: '',    mesaPartes: 'V',   documentos: '',    proyectos: '',    config: 'R', distrito: 'V' },
  presidencia: { socios: 'V', finanzas: 'VA',  mesaPartes: 'VA',  documentos: 'RA',  proyectos: 'VA',  config: '',  distrito: '' },
  secretaria:  { socios: 'R', finanzas: '',    mesaPartes: 'R',   documentos: 'R',   proyectos: 'V',   config: '',  distrito: '' },
  tesoreria:   { socios: 'V', finanzas: 'R',   mesaPartes: 'V',   documentos: 'R',   proyectos: 'V',   config: '',  distrito: '' },
  fundacion:   { socios: 'V', finanzas: 'V',   mesaPartes: '',    documentos: 'R',   proyectos: 'R',   config: '',  distrito: '' },
  membresia:   { socios: 'R', finanzas: '',    mesaPartes: '',    documentos: 'V',   proyectos: 'V',   config: '',  distrito: '' },
  socio:       { socios: 'P', finanzas: 'P',   mesaPartes: 'P',   documentos: 'V',   proyectos: 'V',   config: '',  distrito: '' },
  distrito:    { socios: 'V', finanzas: 'V',   mesaPartes: '',    documentos: '',    proyectos: 'V',   config: '',  distrito: 'V' }
};

const SIRVE_AUTH = {
  validarCredenciales(correo, clave) {
    const db = SIRVE_DB.get();
    const user = db.usuarios.find(
      u => u.correo.toLowerCase() === correo.trim().toLowerCase() && u.clave === clave
    );
    return user || null;
  },

  guardarSesion(usuario, clubIdSeleccionado) {
    const sesion = {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      rolLabel: usuario.rolLabel,
      socioId: usuario.socioId || null,
      clubId: usuario.rol === 'distrito' ? 'ALL' : (clubIdSeleccionado || usuario.clubId),
      inicioSesion: new Date().toISOString()
    };
    localStorage.setItem(SIRVE_SESSION_KEY, JSON.stringify(sesion));
    SIRVE_DB.registrarBitacora(
      sesion.nombre,
      sesion.rolLabel,
      'Seguridad / Acceso',
      `Inicio de sesión exitoso${usuario.requiere2FA ? ' con doble verificación (2FA)' : ''}.`
    );
    return sesion;
  },

  obtenerSesion() {
    const raw = localStorage.getItem(SIRVE_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  requerirSesion() {
    const sesion = this.obtenerSesion();
    if (!sesion) {
      window.location.href = 'index.html';
      return null;
    }
    return sesion;
  },

  cerrarSesion() {
    const sesion = this.obtenerSesion();
    if (sesion) {
      SIRVE_DB.registrarBitacora(sesion.nombre, sesion.rolLabel, 'Seguridad / Acceso', 'Cierre de sesión voluntario.');
    }
    localStorage.removeItem(SIRVE_SESSION_KEY);
    window.location.href = 'index.html';
  },

  permisoModulo(modulo) {
    const sesion = this.obtenerSesion();
    if (!sesion) return '';
    return (MATRIZ_PERMISOS[sesion.rol] && MATRIZ_PERMISOS[sesion.rol][modulo]) || '';
  },

  puede(modulo, accion) {
    // accion: 'V', 'R', 'A', 'P'
    const p = this.permisoModulo(modulo);
    if (!p) return false;
    if (accion === 'V') return p.includes('V') || p.includes('R') || p.includes('A') || p.includes('P');
    return p.includes(accion);
  }
};