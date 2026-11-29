/* =========================================================
   SIRVE - Motor Principal de los 9 Módulos Internos
   Control por perfiles, doble firma, QR/OCR, SGD y Bitácora
   ========================================================= */

let SESION = null;
let MODULO_ACTUAL = 'dashboard';

document.addEventListener('DOMContentLoaded', () => {
  SESION = SIRVE_AUTH.requerirSesion();
  if (!SESION) return;

  inicializarCabecera();
  construirMenuLateral();

  // Si entra Distrito va directo al consolidado; los demás al tablero
  MODULO_ACTUAL = SESION.rol === 'distrito' ? 'distrito' : 'dashboard';
  navegar(MODULO_ACTUAL);
});

function toggleSidebar(abrir) {
  document.getElementById('sidebar').classList.toggle('open', abrir);
  document.getElementById('sidebarOverlay').classList.toggle('open', abrir);
}

function obtenerClubActual(db) {
  if (SESION.clubId === 'ALL') {
    return { id: 'ALL', nombre: 'Todos los Clubes (Distritos 4455 y 4465)', distrito: '4455/4465' };
  }
  return db.clubes.find(c => c.id === SESION.clubId) || db.clubes[0];
}

function filtrarPorClub(lista) {
  if (SESION.clubId === 'ALL') return lista;
  return lista.filter(item => item.clubId === SESION.clubId);
}

function inicializarCabecera() {
  const db = SIRVE_DB.get();
  const club = obtenerClubActual(db);
  document.getElementById('sidebarPeriodo').textContent = `Período ${db.periodoActual}`;
  document.getElementById('sidebarUserName').textContent = SESION.nombre;
  document.getElementById('sidebarUserRole').textContent = SESION.rolLabel;
  document.getElementById('badgeClubActivo').textContent = club.nombre;
  document.getElementById('badgeRolActivo').textContent = SESION.rolLabel;
}

function construirMenuLateral() {
  const db = SIRVE_DB.get();
  const tramitesPend = filtrarPorClub(db.tramites).filter(t => t.estado === 'Recibido' || t.estado === 'Derivado').length;
  const egresosPend = filtrarPorClub(db.movimientosFinancieros).filter(m => m.estado.includes('Pendiente') || m.estado.includes('1/2')).length;

  const grupos = [
    {
      titulo: 'General',
      items: [
        { id: 'dashboard', label: SESION.rol === 'socio' ? '👤 Mi Portal de Socio' : '📊 Tablero Principal', visible: SESION.rol !== 'distrito' }
      ]
    },
    {
      titulo: 'Nivel 1 · Básico',
      items: [
        { id: 'socios', label: '👥 Socios y Perfiles', visible: SIRVE_AUTH.puede('socios', 'V') && SESION.rol !== 'socio' && SESION.rol !== 'distrito' },
        { id: 'cuotas', label: '💳 Cuotas y Membresías', visible: SIRVE_AUTH.puede('finanzas', 'V') && SESION.rol !== 'distrito' },
        { id: 'finanzas', label: '💰 Ingresos, Egresos y Parte', badge: egresosPend, visible: SIRVE_AUTH.puede('finanzas', 'V') && SESION.rol !== 'socio' && SESION.rol !== 'distrito' }
      ]
    },
    {
      titulo: 'Nivel 2 · Intermedio',
      items: [
        { id: 'mesaPartes', label: '📥 Mesa de Partes (Bandeja)', badge: tramitesPend, visible: SIRVE_AUTH.puede('mesaPartes', 'V') },
        { id: 'documentos', label: '📁 Gestión Documental (SGD)', visible: SIRVE_AUTH.puede('documentos', 'V') },
        { id: 'reuniones', label: '📅 Reuniones y Asistencia QR', visible: SESION.rol !== 'distrito' }
      ]
    },
    {
      titulo: 'Nivel 3 · Avanzado',
      items: [
        { id: 'proyectos', label: '🌍 Proyectos y La Fundación', visible: SIRVE_AUTH.puede('proyectos', 'V') },
        { id: 'distrito', label: '🏛 Gestión Distrital', visible: SIRVE_AUTH.puede('distrito', 'V') },
        { id: 'control', label: '🛡 Bitácora y Entrega de Cargo', visible: ['admin', 'presidencia', 'tesoreria'].includes(SESION.rol) }
      ]
    }
  ];

  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = grupos.map(g => {
    const visibles = g.items.filter(i => i.visible);
    if (!visibles.length) return '';
    return `
      <div class="nav-section-label">${g.titulo}</div>
      ${visibles.map(item => `
        <button type="button" class="nav-item ${MODULO_ACTUAL === item.id ? 'active' : ''}" onclick="navegar('${item.id}')">
          <span>${item.label}</span>
          ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
        </button>
      `).join('')}
    `;
  }).join('');
}

function navegar(modulo) {
  MODULO_ACTUAL = modulo;
  toggleSidebar(false);
  construirMenuLateral();

  const titulos = {
    dashboard: [SESION.rol === 'socio' ? 'Mi Portal de Socio' : 'Tablero de Control', 'Resumen ejecutivo e indicadores clave del período'],
    socios: ['Módulo 1 · Padrón de Socios y Perfiles', 'Registro de membresía, clasificaciones y seguimiento a socios nuevos'],
    cuotas: ['Módulo 2 · Cuotas y Membresías', 'Control de cobranza, cuota internacional RI y lector QR/OCR de comprobantes'],
    finanzas: ['Módulo 3 · Ingresos, Egresos y Parte Diario', 'Separación por fondos, doble aprobación, cierre mensual y sin borrado'],
    mesaPartes: ['Módulo 4 · Mesa de Partes Virtual (Bandeja Interna)', 'Recepción, observación, derivación y atención de solicitudes ciudadanas'],
    documentos: ['Módulo 5 · Gestión Documental (SGD)', 'Actas, cartas, convenios con correlativo, hash SHA-256 y retención 5 años'],
    reuniones: ['Módulo 6 · Reuniones, Eventos y Asistencia QR', 'Convocatorias, control de asistencia con QR y acuerdos pendientes'],
    proyectos: ['Módulo 7 · Proyectos de Servicio y La Fundación', 'Presupuestos, requisitos de subvención distrital/global e informes'],
    distrito: ['Módulo 9 · Gestión Distrital (Solo Lectura)', 'Consolidado comparativo de clubes — Distritos 4455 y 4465'],
    control: ['Seguridad, Bitácora y Entrega de Cargo Digital', 'Auditoría inalterable, parámetros y traspaso de directiva en julio']
  };

  const [t, s] = titulos[modulo] || ['SIRVE', ''];
  document.getElementById('topbarTitle').textContent = t;
  document.getElementById('topbarSub').textContent = s;

  const renderMap = {
    dashboard: renderDashboard,
    socios: renderSocios,
    cuotas: renderCuotas,
    finanzas: renderFinanzas,
    mesaPartes: renderMesaPartes,
    documentos: renderDocumentos,
    reuniones: renderReuniones,
    proyectos: renderProyectos,
    distrito: renderDistrito,
    control: renderControl
  };

  (renderMap[modulo] || renderDashboard)();
}

/* ---------- Modal ---------- */
function abrirModal(titulo, html) {
  document.getElementById('modalTitle').textContent = titulo;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('appModal').classList.add('open');
}

function cerrarModal() {
  document.getElementById('appModal').classList.remove('open');
}

function cerrarModalSiFondo(e) {
  if (e.target.id === 'appModal') cerrarModal();
}

function formatoSoles(n) {
  return `S/ ${Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/* =========================================================
   MÓDULO 8: TABLERO PRINCIPAL / PORTAL DE SOCIO
   ========================================================= */
function renderDashboard() {
  const db = SIRVE_DB.get();
  const cont = document.getElementById('appContent');

  // Vista simplificada especial para el perfil SOCIO
  if (SESION.rol === 'socio') {
    const misCuotas = db.cuotas.filter(c => c.socioId === SESION.socioId);
    const pendientes = misCuotas.filter(c => c.estado !== 'Pagado');
    const reuniones = filtrarPorClub(db.reuniones);

    cont.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card ${pendientes.length ? 'warning' : 'success'}">
          <div class="kpi-label">Mis Cuotas Pendientes</div>
          <div class="kpi-value">${pendientes.length}</div>
          <div class="kpi-foot">${pendientes.length ? 'Sube tu comprobante desde aquí' : '¡Estás al día con tu club!'}</div>
        </div>
        <div class="kpi-card info">
          <div class="kpi-label">Próximas Reuniones</div>
          <div class="kpi-value">${reuniones.length}</div>
          <div class="kpi-foot">Marca tu asistencia con QR</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Proyectos del Club</div>
          <div class="kpi-value">${filtrarPorClub(db.proyectos).length}</div>
          <div class="kpi-foot">Voluntariado activo 2026-27</div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-label">Mi Asistencia</div>
          <div class="kpi-value">78%</div>
          <div class="kpi-foot">Socio Nuevo · En acompañamiento</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Mis Cuotas y Comprobantes</h3>
            <button class="btn btn-primary btn-sm" onclick="navegar('cuotas')">Ver detalle</button>
          </div>
          ${misCuotas.map(c => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border); gap:10px; flex-wrap:wrap;">
              <div>
                <strong style="font-size:0.9rem;">${c.periodo}</strong>
                <div style="font-size:0.78rem; color:var(--text-muted);">Vence: ${c.vencimiento} · ${formatoSoles(c.montoSoles)}</div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="badge ${c.estado === 'Pagado' ? 'badge-success' : 'badge-warning'}">${c.estado}</span>
                ${c.estado !== 'Pagado' ? `<button class="btn btn-accent btn-sm" onclick="abrirModalVoucherOCR('${c.id}')">📷 Subir Voucher (OCR)</button>` : ''}
              </div>
            </div>
          `).join('') || '<p style="color:var(--text-muted);">Sin cuotas registradas.</p>'}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Agenda Próxima del Club</h3>
            <button class="btn btn-outline btn-sm" onclick="navegar('reuniones')">Ir a Reuniones</button>
          </div>
          ${reuniones.map(r => `
            <div style="padding:12px 0; border-bottom:1px solid var(--border);">
              <strong style="font-size:0.9rem; color:var(--primary);">${r.titulo}</strong>
              <div style="font-size:0.8rem; color:var(--text-muted);">${r.fecha} · ${r.hora} · ${r.modalidad}</div>
              <button class="btn btn-outline btn-sm" style="margin-top:8px;" onclick="registrarAsistenciaQR('${r.id}')">
                📲 Registrar mi asistencia QR
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    return;
  }

  // Tablero directivo / operativo
  const socios = filtrarPorClub(db.socios);
  const cuotas = filtrarPorClub(db.cuotas);
  const fondos = filtrarPorClub(db.fondos);
  const tramites = filtrarPorClub(db.tramites);
  const movs = filtrarPorClub(db.movimientosFinancieros);

  const cajaTotal = fondos.reduce((acc, f) => acc + f.saldo, 0);
  const morosos = cuotas.filter(c => c.estado !== 'Pagado').length;
  const morosidadPct = cuotas.length ? Math.round((morosos / cuotas.length) * 100) : 0;
  const egresosPend = movs.filter(m => m.estado.includes('Pendiente') || m.estado.includes('1/2')).length;
  const tramitesAbiertos = tramites.filter(t => t.estado !== 'Archivado' && t.estado !== 'Respondido').length;

  cont.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Socios Activos</div>
        <div class="kpi-value">${socios.length}</div>
        <div class="kpi-foot">${socios.filter(s => s.categoria.includes('Nuevo')).length} nuevos en seguimiento (&lt;2 años)</div>
      </div>
      <div class="kpi-card success">
        <div class="kpi-label">Saldo Total (3 Fondos)</div>
        <div class="kpi-value">${formatoSoles(cajaTotal)}</div>
        <div class="kpi-foot">${egresosPend} egreso(s) esperando firma</div>
      </div>
      <div class="kpi-card ${morosidadPct > 30 ? 'danger' : 'warning'}">
        <div class="kpi-label">Morosidad de Cuotas</div>
        <div class="kpi-value">${morosidadPct}%</div>
        <div class="kpi-foot">${morosos} de ${cuotas.length} cargos pendientes/vencidos</div>
      </div>
      <div class="kpi-card info">
        <div class="kpi-label">Mesa de Partes Activa</div>
        <div class="kpi-value">${tramitesAbiertos}</div>
        <div class="kpi-foot">${tramites.length} expedientes totales con SHA-256</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Saldos Separados por Fondo</h3>
          <button class="btn btn-outline btn-sm" onclick="exportarReporteFinanzasCSV()">⬇ Exportar Excel (CSV)</button>
        </div>
        ${fondos.map(f => {
          const pct = Math.min(100, Math.round((f.saldo / f.presupuestoAnual) * 100));
          return `
            <div style="margin-bottom:14px;">
              <div style="display:flex; justify-content:space-between; font-size:0.86rem;">
                <strong>${f.nombre}</strong>
                <span><strong>${formatoSoles(f.saldo)}</strong> / ${formatoSoles(f.presupuestoAnual)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${f.id === 'FND-03' ? 'success' : ''}" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('') || '<p style="color:var(--text-muted);">Este club aún no tiene fondos cargados.</p>'}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Acciones Prioritarias para tu Perfil</h3>
          <span class="badge badge-primary">${SESION.rolLabel}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div style="padding:12px; border-radius:8px; background:#f8fafc; border:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <strong style="font-size:0.86rem;">Egresos pendientes de aprobación</strong>
              <div style="font-size:0.78rem; color:var(--text-muted);">Regla: quien registra no aprueba; subvenciones exigen 2 firmas.</div>
            </div>
            <button class="btn btn-primary btn-sm" onclick="navegar('finanzas')">Revisar (${egresosPend})</button>
          </div>
          <div style="padding:12px; border-radius:8px; background:#f8fafc; border:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <strong style="font-size:0.86rem;">Bandeja de Mesa de Partes Virtual</strong>
              <div style="font-size:0.78rem; color:var(--text-muted);">Solicitudes ingresadas desde el portal público externo.</div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="navegar('mesaPartes')">Abrir (${tramitesAbiertos})</button>
          </div>
          <div style="padding:12px; border-radius:8px; background:var(--warning-soft); border:1px solid #fde68a; display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <strong style="font-size:0.86rem; color:#92400e;">Cuota Internacional RI (Semestral)</strong>
              <div style="font-size:0.78rem; color:#78350f;">
                ${socios.length} socios × US$ ${db.cuotaInternacionalUSD.toFixed(2)}/año = <strong>US$ ${(socios.length * db.cuotaInternacionalUSD / 2).toFixed(2)}</strong> por semestre.
              </div>
            </div>
            <button class="btn btn-accent btn-sm" onclick="navegar('cuotas')">Calcular</button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Últimos Eventos en Bitácora de Auditoría</h3>
        <button class="btn btn-outline btn-sm" onclick="window.print()">🖨 Imprimir Resumen</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Perfil</th><th>Módulo</th><th>Detalle</th></tr></thead>
          <tbody>
            ${db.bitacora.slice(0, 5).map(b => `
              <tr>
                <td style="white-space:nowrap;">${b.fecha}</td>
                <td><strong>${b.usuario}</strong></td>
                <td><span class="badge badge-neutral">${b.rol}</span></td>
                <td>${b.modulo}</td>
                <td>${b.detalle}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* =========================================================
   MÓDULO 1: SOCIOS Y PERFILES
   ========================================================= */
function renderSocios() {
  const db = SIRVE_DB.get();
  const socios = filtrarPorClub(db.socios);
  const puedeEditar = SIRVE_AUTH.puede('socios', 'R');

  document.getElementById('appContent').innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Padrón de Socios (${socios.length})</h3>
          <span style="font-size:0.8rem; color:var(--text-muted);">Acompañamiento activo a socios con menos de 2 años para evitar bajas.</span>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="exportarSociosCSV()">⬇ Excel (CSV)</button>
          ${puedeEditar ? `<button class="btn btn-primary btn-sm" onclick="abrirModalNuevoSocio()">+ Registrar Socio</button>` : ''}
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Socio</th><th>DNI</th><th>Clasificación</th><th>Categoría</th><th>Cargo Actual</th><th>Asistencia</th><th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${socios.map(s => `
              <tr>
                <td>
                  <strong>${s.nombres}</strong>
                  <div style="font-size:0.75rem; color:var(--text-muted);">${s.correo} · ${s.telefono}</div>
                </td>
                <td>${s.dni}</td>
                <td>${s.clasificacion}</td>
                <td><span class="badge ${s.categoria.includes('Nuevo') ? 'badge-warning' : 'badge-primary'}">${s.categoria}</span></td>
                <td>${s.cargoActual}</td>
                <td>
                  <strong>${s.asistenciaPct}%</strong>
                  <div class="progress-track" style="width:80px;">
                    <div class="progress-fill ${s.asistenciaPct >= 80 ? 'success' : 'warning'}" style="width:${s.asistenciaPct}%"></div>
                  </div>
                </td>
                <td><span class="badge ${s.estado === 'Activo' ? 'badge-success' : 'badge-danger'}">${s.estado}</span></td>
              </tr>
            `).join('') || '<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">No hay socios registrados en este club.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function abrirModalNuevoSocio() {
  abrirModal('Registrar Nuevo Socio', `
    <form onsubmit="guardarNuevoSocio(event)">
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Nombres y Apellidos *</label><input id="nsNombre" class="form-control" required /></div>
        <div class="form-group"><label class="form-label">DNI *</label><input id="nsDni" class="form-control" maxlength="8" required /></div>
      </div>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Correo *</label><input id="nsCorreo" type="email" class="form-control" required /></div>
        <div class="form-group"><label class="form-label">Teléfono</label><input id="nsTel" class="form-control" /></div>
      </div>
      <div class="grid-2">
        <div class="form-group"><label class="form-label">Clasificación Profesional *</label><input id="nsClasif" class="form-control" placeholder="Ej. Ingeniería Civil" required /></div>
        <div class="form-group">
          <label class="form-label">Categoría</label>
          <select id="nsCat" class="form-select">
            <option>Socio Nuevo (&lt;2 años)</option>
            <option>Activo</option>
            <option>Honorario</option>
          </select>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:10px;">
        <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar en Padrón</button>
      </div>
    </form>
  `);
}

function guardarNuevoSocio(e) {
  e.preventDefault();
  const db = SIRVE_DB.get();
  const nuevo = {
    id: `SOC-00${db.socios.length + 1}`,
    clubId: SESION.clubId === 'ALL' ? 'CLUB-01' : SESION.clubId,
    nombres: document.getElementById('nsNombre').value.trim(),
    dni: document.getElementById('nsDni').value.trim(),
    correo: document.getElementById('nsCorreo').value.trim(),
    telefono: document.getElementById('nsTel').value.trim() || '999000111',
    categoria: document.getElementById('nsCat').value,
    clasificacion: document.getElementById('nsClasif').value.trim(),
    cargoActual: 'Socio',
    fechaIngreso: new Date().toISOString().split('T')[0],
    cumpleanos: '1990-01-01',
    asistenciaPct: 100,
    estado: 'Activo'
  };
  db.socios.push(nuevo);
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Socios', `Registró al socio ${nuevo.nombres} (${nuevo.id}).`);
  cerrarModal();
  mostrarToast(`Socio ${nuevo.nombres} registrado correctamente.`, 'success');
  renderSocios();
}

/* =========================================================
   MÓDULO 2: CUOTAS, MEMBRESÍAS Y LECTOR QR/OCR DE VOUCHERS
   ========================================================= */
function renderCuotas() {
  const db = SIRVE_DB.get();
  let cuotas = filtrarPorClub(db.cuotas);
  if (SESION.rol === 'socio') {
    cuotas = cuotas.filter(c => c.socioId === SESION.socioId);
  }
  const sociosCount = filtrarPorClub(db.socios).length;
  const totalAnualUSD = sociosCount * db.cuotaInternacionalUSD;
  const semestralUSD = totalAnualUSD / 2;
  const puedeRegistrar = SIRVE_AUTH.puede('finanzas', 'R');

  document.getElementById('appContent').innerHTML = `
    <div class="card" style="margin-bottom:20px; background:var(--primary-soft); border-color:#bfdbfe;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap;">
        <div>
          <strong style="color:var(--primary); font-size:0.95rem;">🌐 Cálculo Automático de Cuota Internacional (2026-27)</strong>
          <p style="font-size:0.84rem; color:#1e3a8a; margin-top:4px;">
            ${sociosCount} socios activos × US$ ${db.cuotaInternacionalUSD.toFixed(2)} = <strong>US$ ${totalAnualUSD.toFixed(2)} / año</strong>
            → <strong>US$ ${semestralUSD.toFixed(2)} por semestre</strong> (Aprox. ${formatoSoles(semestralUSD * db.tipoCambio)} a T.C. ${db.tipoCambio}).
          </p>
        </div>
        ${puedeRegistrar ? `<button class="btn btn-primary btn-sm" onclick="generarCuotasMes()">+ Generar Cargos del Mes</button>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Estado de Cuotas y Validación de Comprobantes</h3>
        <span class="badge badge-info">Incluye Lector QR / OCR de Vouchers</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Código</th><th>Socio</th><th>Período</th><th>Monto</th><th>Vencimiento</th><th>Comprobante</th><th>Estado</th><th>Acción</th></tr>
          </thead>
          <tbody>
            ${cuotas.map(c => `
              <tr>
                <td><strong>${c.id}</strong></td>
                <td>${c.socioNombre}</td>
                <td>${c.periodo}</td>
                <td><strong>${formatoSoles(c.montoSoles)}</strong></td>
                <td>${c.vencimiento}</td>
                <td>${c.comprobante ? `<span class="badge badge-primary">📎 ${c.comprobante}</span>` : '<span style="color:var(--text-muted);">Sin adjunto</span>'}</td>
                <td>
                  <span class="badge ${c.estado === 'Pagado' ? 'badge-success' : c.estado === 'En validación' ? 'badge-info' : c.estado === 'Vencido' ? 'badge-danger' : 'badge-warning'}">
                    ${c.estado}
                  </span>
                </td>
                <td>
                  ${c.estado !== 'Pagado' ? `
                    <button class="btn btn-outline btn-sm" onclick="abrirModalVoucherOCR('${c.id}')">📷 Leer Voucher</button>
                  ` : `<span class="badge badge-neutral">Recibo ${c.recibo}</span>`}
                  ${puedeRegistrar && c.estado !== 'Pagado' ? `
                    <button class="btn btn-success btn-sm" onclick="validarPagoCuota('${c.id}')">✔ Validar</button>
                  ` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function generarCuotasMes() {
  const db = SIRVE_DB.get();
  const socios = filtrarPorClub(db.socios);
  let creadas = 0;
  socios.forEach(s => {
    const existe = db.cuotas.some(c => c.socioId === s.id && c.periodo.includes('Diciembre 2026'));
    if (!existe) {
      db.cuotas.unshift({
        id: `CUO-2026-${String(db.cuotas.length + 1).padStart(2, '0')}`,
        clubId: s.clubId,
        socioId: s.id,
        socioNombre: s.nombres,
        periodo: 'Diciembre 2026 (Club + Prorrateo RI)',
        montoSoles: 180.00,
        vencimiento: '2026-12-30',
        estado: 'Pendiente',
        comprobante: '',
        recibo: ''
      });
      creadas++;
    }
  });
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Cuotas', `Generó ${creadas} cargos masivos para Diciembre 2026.`);
  mostrarToast(creadas ? `Se generaron ${creadas} cuotas para Diciembre 2026.` : 'Las cuotas de Diciembre 2026 ya fueron generadas.', creadas ? 'success' : 'info');
  renderCuotas();
}

function abrirModalVoucherOCR(cuotaId) {
  abrirModal('📷 Subir Comprobante · Lector QR / OCR', `
    <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:14px;">
      Sube la imagen de un voucher (Yape, Plin, transferencia BCP/Interbank) o factura con QR para extraer automáticamente los datos de pago.
    </p>
    <div class="dropzone" onclick="document.getElementById('ocrFileInput').click()" style="margin-bottom:12px;">
      <input type="file" id="ocrFileInput" accept="image/*,.pdf" onchange="simularLecturaOCR(this, '${cuotaId}')" />
      <div style="font-size:1.5rem;">🖼️</div>
      <strong style="color:var(--primary);">Haz clic para subir imagen de voucher o QR</strong>
      <div style="font-size:0.76rem; color:var(--text-muted);">JPG, PNG o PDF · Lectura simulada en demo (en producción: pyzbar / Tesseract)</div>
    </div>

    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
      <button type="button" class="chip-demo" onclick="ejecutarOCRDemo('${cuotaId}', 'YAPE-OP-948271.jpg', 'Yape / BCP', 'S/ 180.00', 'OP-948271')">✨ Probar Voucher Yape</button>
      <button type="button" class="chip-demo" onclick="ejecutarOCRDemo('${cuotaId}', 'PLIN-QR-331094.png', 'Plin / Interbank', 'S/ 180.00', 'QR-331094')">✨ Probar QR Plin</button>
    </div>

    <div id="ocrResultadoWrap" style="display:none;"></div>
  `);
}

function simularLecturaOCR(input, cuotaId) {
  const file = input.files[0];
  if (!file) return;
  const op = `OP-${Math.floor(100000 + Math.random() * 900000)}`;
  ejecutarOCRDemo(cuotaId, file.name, 'Comprobante Digital Detectado', 'S/ 180.00', op);
}

function ejecutarOCRDemo(cuotaId, archivo, entidad, monto, nroOperacion) {
  const wrap = document.getElementById('ocrResultadoWrap');
  wrap.style.display = 'block';
  wrap.innerHTML = `
    <div class="ocr-result-box">
      <div style="color:#34d399; font-weight:700; margin-bottom:6px;">✔ Lectura QR / OCR completada</div>
      <div><strong>Archivo:</strong> ${archivo}</div>
      <div><strong>Canal detectado:</strong> ${entidad}</div>
      <div><strong>Monto leído:</strong> ${monto}</div>
      <div><strong>N.° Operación:</strong> ${nroOperacion}</div>
      <div><strong>Fecha detectada:</strong> ${new Date().toISOString().split('T')[0]}</div>
    </div>
    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:14px;">
      <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="adjuntarComprobanteCuota('${cuotaId}', '${archivo}', '${nroOperacion}')">
        Adjuntar a Cuota ${cuotaId}
      </button>
    </div>
  `;
}

function adjuntarComprobanteCuota(cuotaId, archivo, op) {
  const db = SIRVE_DB.get();
  const c = db.cuotas.find(x => x.id === cuotaId);
  if (!c) return;
  c.comprobante = `${archivo} (${op})`;
  c.estado = 'En validación';
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Cuotas', `Adjuntó comprobante OCR ${archivo} (${op}) a cuota ${cuotaId}.`);
  cerrarModal();
  mostrarToast('Comprobante adjuntado. Tesorería ya puede validarlo.', 'success');
  MODULO_ACTUAL === 'dashboard' ? renderDashboard() : renderCuotas();
}

function validarPagoCuota(cuotaId) {
  const db = SIRVE_DB.get();
  const c = db.cuotas.find(x => x.id === cuotaId);
  if (!c) return;
  c.estado = 'Pagado';
  c.recibo = `REC-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
  if (!c.comprobante) c.comprobante = 'VALIDADO-ESTADO-CUENTA.pdf';

  // Sumar al fondo Operación del Club
  const fondoOp = db.fondos.find(f => f.clubId === c.clubId && f.id === 'FND-01');
  if (fondoOp) fondoOp.saldo += c.montoSoles;

  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Cuotas', `Validó pago de ${c.socioNombre} (${cuotaId}) y emitió ${c.recibo}.`);
  mostrarToast(`Pago validado. Recibo ${c.recibo} emitido y saldo actualizado.`, 'success');
  renderCuotas();
}

/* =========================================================
   MÓDULO 3: INGRESOS, EGRESOS, PARTE DIARIO Y DOBLE FIRMA
   ========================================================= */
function renderFinanzas() {
  const db = SIRVE_DB.get();
  const fondos = filtrarPorClub(db.fondos);
  const movs = filtrarPorClub(db.movimientosFinancieros);
  const puedeRegistrar = SIRVE_AUTH.puede('finanzas', 'R');
  const mesCerrado = Boolean(db.mesCerradoNov2026);

  // Parte diario (resumen de movimientos aprobados)
  const totalIngresos = movs.filter(m => m.tipo === 'Ingreso' && m.estado === 'Aprobado').reduce((a, b) => a + b.monto, 0);
  const totalEgresos = movs.filter(m => m.tipo === 'Egreso' && m.estado === 'Aprobado').reduce((a, b) => a + b.monto, 0);

  document.getElementById('appContent').innerHTML = `
    <div class="grid-3" style="margin-bottom:20px;">
      ${fondos.map(f => `
        <div class="card">
          <div style="font-size:0.76rem; font-weight:700; color:var(--text-muted); text-transform:uppercase;">${f.nombre}</div>
          <div style="font-size:1.5rem; font-weight:800; color:var(--primary); margin:6px 0;">${formatoSoles(f.saldo)}</div>
          <div style="font-size:0.76rem; color:var(--text-muted);">
            ${f.id === 'FND-03' ? '🔒 Cuenta exclusiva · Exige 2 firmantes' : 'Presupuesto anual: ' + formatoSoles(f.presupuestoAnual)}
          </div>
        </div>
      `).join('')}
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <div>
          <h3 class="card-title">Parte Diario y Control de Movimientos</h3>
          <span style="font-size:0.8rem; color:var(--text-muted);">
            Ingresos aprobados: <strong style="color:var(--success);">${formatoSoles(totalIngresos)}</strong> ·
            Egresos aprobados: <strong style="color:var(--danger);">${formatoSoles(totalEgresos)}</strong> ·
            Cierre mensual: <strong>${mesCerrado ? '🔒 CERRADO' : '🔓 ABIERTO'}</strong>
          </span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="exportarReporteFinanzasCSV()">⬇ Excel (CSV)</button>
          ${puedeRegistrar ? `
            <button class="btn btn-outline btn-sm" onclick="alternarCierreMensual()">${mesCerrado ? '🔓 Reabrir Mes (Demo)' : '🔒 Cierre de Mes'}</button>
            <button class="btn btn-primary btn-sm" ${mesCerrado ? 'disabled' : ''} onclick="abrirModalNuevoMovimiento()">+ Registrar Ingreso / Egreso</button>
          ` : ''}
        </div>
      </div>

      <div style="background:var(--info-soft); border:1px solid #bae6fd; padding:10px 14px; border-radius:8px; font-size:0.8rem; color:#0c4a6e; margin-bottom:14px;">
        <strong>Reglas de Control Activas:</strong> (1) Quien registra un egreso <strong>no puede aprobarlo</strong>.
        (2) Egresos de <em>Subvenciones de La Fundación</em> requieren <strong>2 firmantes distintos</strong> (ej. Presidencia + Secretaría/Admin).
        (3) Nada se borra: solo se anula con motivo registrado en bitácora.
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>ID / Fecha</th><th>Tipo y Fondo</th><th>Concepto y Sustento</th><th>Monto</th><th>Firmas</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            ${movs.map(m => {
              const badgeEstado = m.estado === 'Aprobado' ? 'badge-success' : m.estado === 'Anulado' ? 'badge-danger' : 'badge-warning';
              const esPendiente = m.estado.includes('Pendiente') || m.estado.includes('1/2');
              return `
                <tr style="${m.estado === 'Anulado' ? 'opacity:0.6;' : ''}">
                  <td><strong>${m.id}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${m.fecha}</div></td>
                  <td>
                    <span class="badge ${m.tipo === 'Ingreso' ? 'badge-success' : 'badge-danger'}">${m.tipo}</span>
                    <div style="font-size:0.76rem; margin-top:4px;">${m.fondoNombre}</div>
                  </td>
                  <td>
                    <strong style="font-size:0.86rem;">${m.concepto}</strong>
                    <div style="font-size:0.75rem; color:var(--text-muted);">📎 ${m.comprobante} · Reg: ${m.registradoPor}</div>
                    ${m.motivoAnulacion ? `<div style="font-size:0.75rem; color:var(--danger);">Motivo anulación: ${m.motivoAnulacion}</div>` : ''}
                  </td>
                  <td><strong>${formatoSoles(m.monto)}</strong></td>
                  <td style="font-size:0.78rem;">
                    ${m.requiereDobleFirma ? `<strong>${m.firmas.length}/2</strong> firmas` : `${m.firmas.length}/1 firma`}
                    <div style="font-size:0.72rem; color:var(--text-muted);">${m.firmas.join(', ') || 'Sin firmas'}</div>
                  </td>
                  <td><span class="badge ${badgeEstado}">${m.estado}</span></td>
                  <td style="white-space:nowrap;">
                    ${esPendiente ? `<button class="btn btn-success btn-sm" onclick="aprobarMovimiento('${m.id}')">✍ Firmar</button>` : ''}
                    ${m.estado !== 'Anulado' && !mesCerrado ? `<button class="btn btn-outline btn-sm" onclick="anularMovimiento('${m.id}')">Anular</button>` : ''}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function abrirModalNuevoMovimiento() {
  const db = SIRVE_DB.get();
  const fondos = filtrarPorClub(db.fondos);
  abrirModal('Registrar Ingreso o Egreso (con Sustento)', `
    <form onsubmit="guardarMovimiento(event)">
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Tipo *</label>
          <select id="mvTipo" class="form-select">
            <option value="Egreso">Egreso (requiere aprobación)</option>
            <option value="Ingreso">Ingreso</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Fondo *</label>
          <select id="mvFondo" class="form-select">
            ${fondos.map(f => `<option value="${f.id}">${f.nombre}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Concepto / Parte Diario *</label>
        <input id="mvConcepto" class="form-control" placeholder="Ej. Compra de materiales para campaña escolar" required />
      </div>
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Monto en Soles (S/) *</label>
          <input id="mvMonto" type="number" step="0.01" min="1" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Comprobante adjunto (obligatorio) *</label>
          <input id="mvComp" class="form-control" placeholder="Ej. F001-000512.pdf" required />
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:10px;">
        <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar Movimiento</button>
      </div>
    </form>
  `);
}

function guardarMovimiento(e) {
  e.preventDefault();
  const db = SIRVE_DB.get();
  const tipo = document.getElementById('mvTipo').value;
  const fondoId = document.getElementById('mvFondo').value;
  const fondo = db.fondos.find(f => f.id === fondoId);
  const monto = Number(document.getElementById('mvMonto').value);
  const requiereDoble = tipo === 'Egreso' && fondoId === 'FND-03';

  const nuevo = {
    id: `MOV-${String(db.movimientosFinancieros.length + 1).padStart(3, '0')}`,
    clubId: SESION.clubId === 'ALL' ? 'CLUB-01' : SESION.clubId,
    fecha: new Date().toISOString().split('T')[0],
    tipo,
    fondoId,
    fondoNombre: fondo ? fondo.nombre : fondoId,
    concepto: document.getElementById('mvConcepto').value.trim(),
    monto,
    comprobante: document.getElementById('mvComp').value.trim(),
    registradoPor: SESION.nombre,
    registradoRol: SESION.rol,
    requiereDobleFirma: requiereDoble,
    firmas: tipo === 'Ingreso' ? [SESION.nombre] : [],
    estado: tipo === 'Ingreso' ? 'Aprobado' : 'Pendiente aprobación',
    motivoAnulacion: ''
  };

  if (tipo === 'Ingreso' && fondo) {
    fondo.saldo += monto;
  }

  db.movimientosFinancieros.unshift(nuevo);
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Finanzas', `Registró ${tipo} ${nuevo.id} por ${formatoSoles(monto)} en ${nuevo.fondoNombre}.`);
  cerrarModal();
  mostrarToast(
    tipo === 'Egreso'
      ? `Egreso ${nuevo.id} registrado. Ahora debe ser aprobado por otro directivo.`
      : `Ingreso ${nuevo.id} aprobado y sumado al fondo.`,
    'success', 5000
  );
  renderFinanzas();
  construirMenuLateral();
}

function aprobarMovimiento(movId) {
  const db = SIRVE_DB.get();
  const m = db.movimientosFinancieros.find(x => x.id === movId);
  if (!m) return;

  // Regla 1: Separación de funciones (quien registra NO aprueba)
  if (m.registradoPor === SESION.nombre || m.registradoRol === SESION.rol) {
    SIRVE_DB.registrarBitacora(
      SESION.nombre, SESION.rolLabel, 'Control Interno (Bloqueo)',
      `Intento bloqueado de auto-aprobación en ${m.id}. Quien registra no puede aprobar.`
    );
    mostrarToast('⛔ BLOQUEADO: Quien registra un egreso NO puede aprobarlo. Ingresa con Presidencia o un 2do firmante.', 'error', 6000);
    return;
  }

  // Regla 2: Permiso de aprobación (Presidencia aprueba; en subvenciones de 2 firmas también puede firmar 2do directivo)
  const puedeFirmar = SIRVE_AUTH.puede('finanzas', 'A') || (m.requiereDobleFirma && ['admin', 'fundacion', 'secretaria'].includes(SESION.rol));
  if (!puedeFirmar) {
    mostrarToast('Tu perfil no tiene autorización de firma para aprobar egresos.', 'warning');
    return;
  }

  if (m.firmas.includes(SESION.nombre)) {
    mostrarToast('Ya registraste tu firma en este movimiento. Falta un segundo firmante distinto.', 'warning');
    return;
  }

  m.firmas.push(SESION.nombre);
  const firmasNecesarias = m.requiereDobleFirma ? 2 : 1;

  if (m.firmas.length >= firmasNecesarias) {
    m.estado = 'Aprobado';
    const fondo = db.fondos.find(f => f.id === m.fondoId && f.clubId === m.clubId);
    if (fondo) fondo.saldo -= m.monto;
    SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Finanzas', `Aprobación final (${m.firmas.length}/${firmasNecesarias}) de ${m.id}. Saldo descontado.`);
    mostrarToast(`✔ ${m.id} APROBADO completamente y descontado de ${m.fondoNombre}.`, 'success', 5000);
  } else {
    m.estado = `1/2 Firmas (Falta 2do firmante)`;
    SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Finanzas', `Registró 1ra firma en ${m.id}. Queda pendiente 2do firmante.`);
    mostrarToast(`✍ Firma 1/2 registrada en ${m.id}. Falta una segunda firma (ej. Comité Fundación o Admin).`, 'info', 6000);
  }

  SIRVE_DB.save(db);
  renderFinanzas();
  construirMenuLateral();
}

function anularMovimiento(movId) {
  const motivo = prompt(`Indica el motivo obligatorio para ANULAR ${movId} (el registro nunca se borra):`);
  if (!motivo || !motivo.trim()) return;

  const db = SIRVE_DB.get();
  const m = db.movimientosFinancieros.find(x => x.id === movId);
  if (!m) return;

  if (m.estado === 'Aprobado') {
    const fondo = db.fondos.find(f => f.id === m.fondoId && f.clubId === m.clubId);
    if (fondo) fondo.saldo += (m.tipo === 'Egreso' ? m.monto : -m.monto);
  }
  m.estado = 'Anulado';
  m.motivoAnulacion = motivo.trim();

  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Finanzas', `Anuló ${m.id}. Motivo: "${motivo.trim()}".`);
  mostrarToast(`${m.id} anulado con trazabilidad en bitácora.`, 'warning');
  renderFinanzas();
}

function alternarCierreMensual() {
  const db = SIRVE_DB.get();
  db.mesCerradoNov2026 = !db.mesCerradoNov2026;
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Finanzas', db.mesCerradoNov2026 ? 'Ejecutó cierre mensual (ediciones bloqueadas).' : 'Reabrió período mensual en demo.');
  mostrarToast(db.mesCerradoNov2026 ? '🔒 Cierre mensual aplicado. Cambios bloqueados.' : '🔓 Período reabierto para pruebas.', 'info');
  renderFinanzas();
}

/* =========================================================
   MÓDULO 4: MESA DE PARTES VIRTUAL (BANDEJA INTERNA)
   ========================================================= */
function renderMesaPartes() {
  const db = SIRVE_DB.get();
  const tramites = filtrarPorClub(db.tramites);
  const puedeGestionar = SIRVE_AUTH.puede('mesaPartes', 'R') || SIRVE_AUTH.puede('mesaPartes', 'A');

  document.getElementById('appContent').innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Expedientes Ingresados por Mesa de Partes (${tramites.length})</h3>
          <span style="font-size:0.8rem; color:var(--text-muted);">Sincronizado en tiempo real con el portal público (mesa-partes.html).</span>
        </div>
        <a href="mesa-partes.html" class="btn btn-accent btn-sm">+ Simular Nuevo Ingreso Externo</a>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Código / Fecha</th><th>Remitente y Asunto</th><th>Área Actual</th><th>Plazo</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            ${tramites.map(t => `
              <tr>
                <td>
                  <strong>${t.id}</strong>
                  <div style="font-size:0.74rem; color:var(--text-muted);">${t.fecha}</div>
                </td>
                <td>
                  <strong>${t.remitente}</strong> <span class="badge badge-neutral">${t.tipo}</span>
                  <div style="font-size:0.82rem; margin-top:2px;">${t.asunto}</div>
                  <div style="font-size:0.72rem; color:var(--text-muted);">📎 ${t.archivo} · SHA-256: ${t.hash.slice(0, 14)}...</div>
                </td>
                <td>${t.areaAsignada}</td>
                <td style="white-space:nowrap;">${t.plazoLimite}</td>
                <td>
                  <span class="badge ${t.estado === 'Respondido' ? 'badge-success' : t.estado === 'Observado' ? 'badge-warning' : t.estado === 'Archivado' ? 'badge-neutral' : 'badge-primary'}">
                    ${t.estado}
                  </span>
                </td>
                <td style="white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" onclick="verExpedienteModal('${t.id}')">👁 Ver</button>
                  ${puedeGestionar && t.estado !== 'Archivado' ? `<button class="btn btn-primary btn-sm" onclick="abrirGestionTramite('${t.id}')">Gestionar</button>` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function verExpedienteModal(codigo) {
  const db = SIRVE_DB.get();
  const t = db.tramites.find(x => x.id === codigo);
  if (!t) return;
  abrirModal(`Expediente ${t.id}`, `
    <div style="font-size:0.86rem; margin-bottom:14px;">
      <strong>Remitente:</strong> ${t.remitente} (${t.documentoId})<br/>
      <strong>Correo:</strong> ${t.correo}<br/>
      <strong>Asunto:</strong> ${t.asunto}<br/>
      <strong>Archivo:</strong> ${t.archivo}
      <div class="hash-box">SHA-256: ${t.hash}</div>
    </div>
    <h4 style="font-size:0.9rem; color:var(--primary); margin-bottom:10px;">Hoja de Ruta</h4>
    <div class="timeline">
      ${t.historial.map(h => `
        <div class="timeline-item">
          <strong style="font-size:0.84rem;">${h.accion}</strong>
          <div style="font-size:0.74rem; color:var(--text-muted);">${h.fecha} · ${h.usuario}</div>
          <p style="font-size:0.8rem;">${h.nota}</p>
        </div>
      `).join('')}
    </div>
  `);
}

function abrirGestionTramite(codigo) {
  abrirModal(`Gestionar Expediente ${codigo}`, `
    <form onsubmit="actualizarTramite(event, '${codigo}')">
      <div class="form-group">
        <label class="form-label">Nuevo Estado *</label>
        <select id="gtEstado" class="form-select">
          <option value="Derivado">Derivado a otra área</option>
          <option value="Observado">Observado (solicitar subsanación al remitente)</option>
          <option value="En atención">En atención</option>
          <option value="Respondido">Respondido (con documento oficial)</option>
          <option value="Archivado">Archivado en expediente (retención 5 años)</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Derivar / Asignar a</label>
        <select id="gtArea" class="form-select">
          <option>Presidencia</option>
          <option>Tesorería</option>
          <option>Secretaría</option>
          <option>Comité de La Fundación</option>
          <option>Comité de Membresía</option>
          <option>Archivo Central</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Proveído / Observación *</label>
        <textarea id="gtNota" class="form-control" rows="3" placeholder="Ej. Derivo para evaluación presupuestal o indicar documento faltante..." required></textarea>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar Movimiento</button>
      </div>
    </form>
  `);
}

function actualizarTramite(e, codigo) {
  e.preventDefault();
  const db = SIRVE_DB.get();
  const t = db.tramites.find(x => x.id === codigo);
  if (!t) return;

  const estado = document.getElementById('gtEstado').value;
  const area = document.getElementById('gtArea').value;
  const nota = document.getElementById('gtNota').value.trim();
  const ahora = new Date();
  const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

  t.estado = estado;
  t.areaAsignada = area;
  t.historial.push({ fecha, accion: `${estado} → ${area}`, usuario: SESION.nombre, nota });

  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Mesa de Partes', `Actualizó ${codigo} a "${estado}" (${area}).`);
  cerrarModal();
  mostrarToast(`Expediente ${codigo} actualizado a ${estado}. Visible en el portal público.`, 'success');
  renderMesaPartes();
  construirMenuLateral();
}

/* =========================================================
   MÓDULO 5: GESTIÓN DOCUMENTAL (SGD)
   ========================================================= */
function renderDocumentos() {
  const db = SIRVE_DB.get();
  const docs = filtrarPorClub(db.documentosSGD);
  const puedeRegistrar = SIRVE_AUTH.puede('documentos', 'R');

  document.getElementById('appContent').innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Archivo Digital Institucional (${docs.length})</h3>
          <span style="font-size:0.8rem; color:var(--text-muted);">Correlativo por año rotario, huella SHA-256 y retención mínima de 5 años.</span>
        </div>
        ${puedeRegistrar ? `<button class="btn btn-primary btn-sm" onclick="abrirModalNuevoDoc()">+ Archivar Documento</button>` : ''}
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Código</th><th>Tipo</th><th>Título del Documento</th><th>Versión</th><th>Retención (5 años)</th><th>Integridad</th></tr></thead>
          <tbody>
            ${docs.map(d => `
              <tr>
                <td><strong>${d.id}</strong></td>
                <td><span class="badge badge-primary">${d.tipo}</span></td>
                <td><strong>${d.titulo}</strong><div style="font-size:0.75rem; color:var(--text-muted);">📎 ${d.archivo} · ${d.fecha}</div></td>
                <td><span class="badge badge-neutral">${d.version}</span></td>
                <td>Hasta <strong>${d.retencionHasta}</strong></td>
                <td style="font-family:monospace; font-size:0.74rem; color:var(--success);">✔ ${d.hash.slice(0, 14)}...</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function abrirModalNuevoDoc() {
  abrirModal('Archivar Documento en SGD', `
    <form onsubmit="guardarDocSGD(event)">
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Tipo *</label>
          <select id="sdTipo" class="form-select">
            <option>Acta</option><option>Carta</option><option>Convenio</option><option>Informe</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Nombre del archivo PDF *</label>
          <input id="sdArchivo" class="form-control" placeholder="ACTA-015-2026.pdf" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Título descriptivo *</label>
        <input id="sdTitulo" class="form-control" required />
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Generar Hash y Archivar</button>
      </div>
    </form>
  `);
}

async function guardarDocSGD(e) {
  e.preventDefault();
  const db = SIRVE_DB.get();
  const archivo = document.getElementById('sdArchivo').value.trim();
  const titulo = document.getElementById('sdTitulo').value.trim();
  const hoy = new Date();
  const fecha = hoy.toISOString().split('T')[0];
  const ret = `${hoy.getFullYear() + 5}-${fecha.slice(5)}`;
  const hash = await SIRVE_DB.generarHashSHA256(archivo + titulo + Date.now());

  const nuevo = {
    id: `DOC-${hoy.getFullYear()}-${String(db.documentosSGD.length + 14).padStart(3, '0')}`,
    clubId: SESION.clubId === 'ALL' ? 'CLUB-01' : SESION.clubId,
    tipo: document.getElementById('sdTipo').value,
    titulo,
    fecha,
    retencionHasta: ret,
    archivo,
    hash,
    version: 'v1.0'
  };
  db.documentosSGD.unshift(nuevo);
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'SGD', `Archivó ${nuevo.id} (${nuevo.tipo}) con retención hasta ${ret}.`);
  cerrarModal();
  mostrarToast(`Documento ${nuevo.id} archivado con SHA-256.`, 'success');
  renderDocumentos();
}

/* =========================================================
   MÓDULO 6: REUNIONES, EVENTOS Y ASISTENCIA QR
   ========================================================= */
function renderReuniones() {
  const db = SIRVE_DB.get();
  const reuniones = filtrarPorClub(db.reuniones);

  document.getElementById('appContent').innerHTML = `
    <div class="grid-2">
      ${reuniones.map(r => `
        <div class="card">
          <div class="card-header">
            <span class="badge badge-primary">${r.fecha} · ${r.hora}</span>
            <span class="badge badge-success">${r.asistentes.length} asistentes</span>
          </div>
          <h3 class="card-title" style="margin-bottom:6px;">${r.titulo}</h3>
          <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">📍 ${r.modalidad}</p>
          <div style="background:#f8fafc; padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:14px;">
            <strong>Acuerdos:</strong> ${r.acuerdos}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="mostrarQRReunion('${r.id}')">📱 Proyectar QR</button>
            <button class="btn btn-primary btn-sm" onclick="registrarAsistenciaQR('${r.id}')">✔ Marcar mi Asistencia</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function mostrarQRReunion(reuId) {
  const db = SIRVE_DB.get();
  const r = db.reuniones.find(x => x.id === reuId);
  if (!r) return;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(r.codigoQR)}`;
  abrirModal(`Código QR de Asistencia · ${r.titulo}`, `
    <div style="text-align:center; padding:10px;">
      <img src="${qrUrl}" alt="QR Asistencia" width="180" height="180" style="border:1px solid var(--border); padding:8px; border-radius:12px;" />
      <div style="font-family:monospace; font-weight:700; color:var(--primary); margin-top:10px;">${r.codigoQR}</div>
      <p style="font-size:0.82rem; color:var(--text-muted); margin-top:6px;">Los socios escanean este código al llegar a la sesión.</p>
    </div>
  `);
}

function registrarAsistenciaQR(reuId) {
  const db = SIRVE_DB.get();
  const r = db.reuniones.find(x => x.id === reuId);
  if (!r) return;
  const idAsistente = SESION.socioId || SESION.id;
  if (r.asistentes.includes(idAsistente)) {
    mostrarToast('Tu asistencia a esta reunión ya estaba registrada.', 'info');
    return;
  }
  r.asistentes.push(idAsistente);
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Reuniones', `Registró asistencia vía QR en "${r.titulo}".`);
  mostrarToast(`✔ Asistencia registrada para "${r.titulo}".`, 'success');
  if (MODULO_ACTUAL === 'reuniones') renderReuniones();
}

/* =========================================================
   MÓDULO 7: PROYECTOS Y LA FUNDACIÓN ROTARIA
   ========================================================= */
function renderProyectos() {
  const db = SIRVE_DB.get();
  const proyectos = filtrarPorClub(db.proyectos);
  const puedeCrear = SIRVE_AUTH.puede('proyectos', 'R');

  document.getElementById('appContent').innerHTML = `
    <div class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <div>
          <h3 class="card-title">Cartera de Proyectos y Subvenciones (${proyectos.length})</h3>
          <span style="font-size:0.8rem; color:var(--text-muted);">Validación automática de requisitos de La Fundación (mín. US$ 30,000 en Subvención Global).</span>
        </div>
        ${puedeCrear ? `<button class="btn btn-primary btn-sm" onclick="abrirModalNuevoProyecto()">+ Nuevo Proyecto</button>` : ''}
      </div>

      <div class="grid-2">
        ${proyectos.map(p => {
          const alertaGlobal = p.tipoSubvencion === 'Global' && p.presupuestoUSD < 30000;
          return `
            <div class="card" style="border-left:4px solid ${alertaGlobal ? 'var(--danger)' : 'var(--primary)'};">
              <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;">
                <span class="badge ${p.tipoSubvencion === 'Global' ? 'badge-primary' : 'badge-info'}">Subvención ${p.tipoSubvencion}</span>
                <span class="badge badge-success">${p.estado}</span>
              </div>
              <h4 style="font-size:1rem; color:var(--primary); margin-bottom:4px;">${p.nombre}</h4>
              <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:10px;">Causa: <strong>${p.causa}</strong></div>
              ${alertaGlobal ? `<div class="badge badge-danger" style="margin-bottom:8px;">⚠ Presupuesto menor al mínimo global (US$ 30,000)</div>` : ''}
              <div style="font-size:0.84rem; display:flex; justify-content:space-between;">
                <span>Ejecutado: <strong>US$ ${p.ejecutadoUSD.toLocaleString()}</strong> / US$ ${p.presupuestoUSD.toLocaleString()}</span>
                <strong>${p.avancePct}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill success" style="width:${p.avancePct}%"></div></div>
              <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px; font-size:0.76rem; color:#334155;">
                <span>✔ ${p.sociosCapacitados} socios capacitados</span>
                <span>✔ ${p.cuentaExclusiva ? 'Cuenta exclusiva' : 'Sin cuenta exclusiva'}</span>
                <span>📷 ${p.evidencias} evidencias</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function abrirModalNuevoProyecto() {
  abrirModal('Registrar Proyecto / Subvención', `
    <form onsubmit="guardarProyecto(event)">
      <div class="form-group"><label class="form-label">Nombre del Proyecto *</label><input id="prNombre" class="form-control" required /></div>
      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Tipo de Subvención</label>
          <select id="prTipo" class="form-select"><option>Distrital</option><option>Global</option><option>Respuesta ante desastres</option></select>
        </div>
        <div class="form-group">
          <label class="form-label">Presupuesto (US$) *</label>
          <input id="prPres" type="number" min="500" class="form-control" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Causa de La Fundación</label>
        <select id="prCausa" class="form-select">
          <option>Agua salubre y saneamiento</option>
          <option>Alfabetización y educación básica</option>
          <option>Salud materno-infantil</option>
          <option>Lucha contra las enfermedades</option>
          <option>Protección del medio ambiente</option>
          <option>Economías locales</option>
        </select>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Guardar Proyecto</button>
      </div>
    </form>
  `);
}

function guardarProyecto(e) {
  e.preventDefault();
  const db = SIRVE_DB.get();
  const tipo = document.getElementById('prTipo').value;
  const pres = Number(document.getElementById('prPres').value);
  if (tipo === 'Global' && pres < 30000) {
    mostrarToast('⚠ Aviso: Una Subvención Global requiere presupuesto mínimo de US$ 30,000. Se guardará con alerta.', 'warning', 6000);
  }
  db.proyectos.unshift({
    id: `PRY-0${db.proyectos.length + 1}`,
    clubId: SESION.clubId === 'ALL' ? 'CLUB-01' : SESION.clubId,
    nombre: document.getElementById('prNombre').value.trim(),
    tipoSubvencion: tipo,
    causa: document.getElementById('prCausa').value,
    presupuestoUSD: pres,
    ejecutadoUSD: 0,
    sociosCapacitados: 2,
    cuentaExclusiva: true,
    avancePct: 10,
    estado: 'En diagnóstico',
    evidencias: 1
  });
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(SESION.nombre, SESION.rolLabel, 'Proyectos', `Creó proyecto "${db.proyectos[0].nombre}" (${tipo}, US$ ${pres}).`);
  cerrarModal();
  renderProyectos();
}

/* =========================================================
   MÓDULO 9: GESTIÓN DISTRITAL (CONSOLIDADO SOLO LECTURA)
   ========================================================= */
function renderDistrito() {
  const db = SIRVE_DB.get();
  document.getElementById('appContent').innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Clubes Conectados</div><div class="kpi-value">${db.clubes.length}</div><div class="kpi-foot">Distritos 4455 y 4465 (Perú)</div></div>
      <div class="kpi-card success"><div class="kpi-label">Socios Consolidados</div><div class="kpi-value">${db.clubes.reduce((a, c) => a + c.sociosActivos, 0)}</div><div class="kpi-foot">Membresía total registrada</div></div>
      <div class="kpi-card info"><div class="kpi-label">Clubes Calificados</div><div class="kpi-value">${db.clubes.filter(c => c.calificacionFundacion.includes('Vigente')).length} / ${db.clubes.length}</div><div class="kpi-foot">Requisitos La Fundación</div></div>
      <div class="kpi-card warning"><div class="kpi-label">Permiso Distrital</div><div class="kpi-value">Solo Lectura</div><div class="kpi-foot">Privacidad por club garantizada</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Consolidado Multi-Club por Distrito</h3>
        <span class="badge badge-neutral">Arquitectura club_id aislada</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID Club</th><th>Club</th><th>Distrito</th><th>Región</th><th>Socios</th><th>Calificación Fundación</th></tr></thead>
          <tbody>
            ${db.clubes.map(c => `
              <tr>
                <td><strong>${c.id}</strong></td>
                <td><strong>${c.nombre}</strong></td>
                <td><span class="badge badge-primary">Distrito ${c.distrito}</span></td>
                <td>${c.region}</td>
                <td><strong>${c.sociosActivos}</strong></td>
                <td><span class="badge ${c.calificacionFundacion.includes('Vigente') ? 'badge-success' : 'badge-warning'}">${c.calificacionFundacion}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* =========================================================
   CONTROL: BITÁCORA Y ENTREGA DE CARGO DIGITAL (1 DE JULIO)
   ========================================================= */
function renderControl() {
  const db = SIRVE_DB.get();
  document.getElementById('appContent').innerHTML = `
    <div class="card" style="margin-bottom:20px; border-left:4px solid var(--accent);">
      <div class="card-header">
        <div>
          <h3 class="card-title">🔄 Entrega de Cargo Digital (Cambio de Directiva · 1 de Julio)</h3>
          <span style="font-size:0.82rem; color:var(--text-muted);">Traspasa período rotario, saldos conciliados y pendientes sin perder información histórica.</span>
        </div>
        <button class="btn btn-accent btn-sm" onclick="simularEntregaCargo()">Ejecutar Entrega de Cargo (Simular)</button>
      </div>
      <div style="font-size:0.84rem; color:#334155;">
        Período actual activo: <strong>${db.periodoActual}</strong> · Tipo de cambio referencial: <strong>S/ ${db.tipoCambio}</strong> · Cuota internacional RI: <strong>US$ ${db.cuotaInternacionalUSD}</strong>.
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Bitácora Completa de Auditoría (${db.bitacora.length} eventos)</h3>
        <span class="badge badge-success">Registro inalterable</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Fecha y Hora</th><th>Usuario</th><th>Perfil</th><th>Módulo</th><th>Acción Registrada</th></tr></thead>
          <tbody>
            ${db.bitacora.map(b => `
              <tr>
                <td style="white-space:nowrap;">${b.fecha}</td>
                <td><strong>${b.usuario}</strong></td>
                <td><span class="badge badge-neutral">${b.rol}</span></td>
                <td>${b.modulo}</td>
                <td>${b.detalle}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function simularEntregaCargo() {
  const db = SIRVE_DB.get();
  const nuevoPeriodo = db.periodoActual === '2026-2027' ? '2027-2028' : '2026-2027';
  db.periodoActual = nuevoPeriodo;
  SIRVE_DB.save(db);
  SIRVE_DB.registrarBitacora(
    SESION.nombre, SESION.rolLabel, 'Entrega de Cargo',
    `Ejecutó traspaso digital de directiva, permisos y saldos al período ${nuevoPeriodo}.`
  );
  inicializarCabecera();
  mostrarToast(`✔ Entrega de cargo completada. Nuevo período activo: ${nuevoPeriodo}.`, 'success', 5000);
  renderControl();
}

/* =========================================================
   EXPORTACIÓN REAL A EXCEL (CSV)
   ========================================================= */
function descargarCSV(nombreArchivo, filas) {
  const contenido = '\uFEFF' + filas.map(f => f.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
  mostrarToast(`Archivo ${nombreArchivo} descargado.`, 'success');
}

function exportarReporteFinanzasCSV() {
  const db = SIRVE_DB.get();
  const movs = filtrarPorClub(db.movimientosFinancieros);
  const filas = [
    ['ID', 'Fecha', 'Tipo', 'Fondo', 'Concepto', 'Monto (S/)', 'Comprobante', 'Registrado Por', 'Firmas', 'Estado'],
    ...movs.map(m => [m.id, m.fecha, m.tipo, m.fondoNombre, m.concepto, m.monto, m.comprobante, m.registradoPor, m.firmas.join(' | '), m.estado])
  ];
  descargarCSV('SIRVE_Ingresos_Egresos.csv', filas);
}

function exportarSociosCSV() {
  const db = SIRVE_DB.get();
  const socios = filtrarPorClub(db.socios);
  const filas = [
    ['ID', 'Nombres', 'DNI', 'Correo', 'Teléfono', 'Clasificación', 'Categoría', 'Cargo', 'Asistencia %', 'Estado'],
    ...socios.map(s => [s.id, s.nombres, s.dni, s.correo, s.telefono, s.clasificacion, s.categoria, s.cargoActual, s.asistenciaPct, s.estado])
  ];
  descargarCSV('SIRVE_Padron_Socios.csv', filas);
}