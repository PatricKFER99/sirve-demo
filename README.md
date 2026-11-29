# SIRVE | Sistema Integrado de Registro, Voluntariado y Economía
### Prototipo Funcional Interactivo — Rotary Club de Lima (Distrito 4455)

> **Enlace de demostración en vivo:** `https://patrickfer99.github.io/sirve-demo/`  
> **Estado actual:** Demostración funcional interactiva (v1.0) lista para revisión y validación con el cliente.  
> **Enfoque inicial:** Rotary Club de Lima (con arquitectura multi-club preparada para escalar a los Distritos 4455 y 4465).

---

## [ 01 ] Resumen Ejecutivo: Qué es SIRVE y qué problema resuelve

**SIRVE** es una plataforma web creada para centralizar en un solo lugar la operación diaria de un club rotario: el padrón de socios, el cobro de cuotas, el control transparente de ingresos y egresos, la recepción de documentos externos, el archivo histórico y el seguimiento de proyectos de servicio.

Hoy en día, muchos clubes dependen de hojas de Excel dispersas, comprobantes enviados por WhatsApp y carpetas físicas que suelen perderse cuando cambia la junta directiva cada 1 de julio. SIRVE resuelve ese problema reuniendo toda la gestión en un entorno ordenado, con identidad institucional de **Rotary Club de Lima** (azul `#0050A2`, dorado `#F7A81B` y logotipo oficial integrado) y reglas estrictas de control interno.

> **Cómo explicárselo al cliente en una frase:**  
> "SIRVE reemplaza el desorden de archivos sueltos y mensajes de WhatsApp por una sola oficina digital: los socios pagan y consultan con claridad, la directiva aprueba gastos con doble control, las instituciones externas envían solicitudes con cargo oficial, y cuando cambia la directiva en julio, toda la historia se entrega con un clic sin perder un solo documento."

---

## [ 02 ] Qué se construyó y cómo se hizo paso a paso

Para que el cliente pueda tocar, probar y validar el sistema antes de invertir tiempo en servidores o bases de datos definitivas, el proyecto se desarrolló siguiendo un proceso ordenado en cinco etapas:

### Etapa 1 | Arquitectura y modelo de datos preparado para producción
* Se diseñó la estructura de información (`js/datos.js`) pensando desde el primer día en el crecimiento futuro: cada socio, cuota, movimiento bancario, documento y proyecto lleva un identificador de club (`clubId`).
* Esto permite operar hoy exclusivamente para **Rotary Club de Lima**, pero mañana sumar otros clubes del distrito sin tener que volver a programar el sistema.
* Para esta demostración, los datos se guardan en la memoria local del navegador (`localStorage`, bajo la clave `sirve_db_v2`). Esto significa que cualquier prueba que realice el cliente (crear un socio, registrar un trámite o firmar un gasto) queda guardada en tiempo real mientras navega, y se puede reiniciar al estado original en cualquier momento.

### Etapa 2 | Sistema de accesos, perfiles y doble verificación (2FA)
* Se construyó la capa de seguridad (`js/auth.js` e `index.html`) con **8 perfiles de usuario** diferenciados. Cada rol ve únicamente los módulos que le corresponden según sus funciones.
* Para los cargos críticos (**Administrador, Presidencia y Tesorería**), se implementó un segundo paso de verificación temporal de 6 dígitos (**2FA**). En la demo aparece un simulador en pantalla para facilitar las pruebas.

### Etapa 3 | Portal Público de Mesa de Partes Virtual (sin contraseña)
* Se desarrolló una pantalla independiente (`mesa-partes.html`) pensada para colegios, municipios, ONG o vecinos que necesitan enviar un oficio o solicitud al club sin tener una cuenta de usuario.
* Al adjuntar un archivo PDF (máximo 10 MB), el sistema calcula automáticamente su **huella digital SHA-256** (un código único que demuestra que el archivo no fue alterado), genera un número de expediente correlativo y emite un **Cargo de Recepción Oficial con código QR** listo para imprimir o guardar en PDF.
* También se habilitó una pestaña de seguimiento público para consultar el estado del trámite por código o DNI/RUC, e incluso enviar correcciones (subsanaciones) si Secretaría observa el expediente.

### Etapa 4 | Desarrollo de los 9 módulos internos del sistema
* En `sistema.html` y `js/app.js` se construyó el panel interno completo organizado en tres niveles de madurez:
  * **[ NIVEL 1 - OPERACIÓN BÁSICA ]** Padrón de Socios, Cuotas y Membresías (con cálculo automático de cuota internacional RI y lector QR/OCR de comprobantes), e Ingresos/Egresos con separación por fondos y doble firma.
  * **[ NIVEL 2 - GESTIÓN DOCUMENTAL ]** Bandeja interna de Mesa de Partes conectada en vivo con el portal público, Archivo Digital (SGD) con retención de 5 años, y Reuniones con control de asistencia por código QR.
  * **[ NIVEL 3 - GOBERNANZA Y ESCALA ]** Proyectos y Subvenciones de La Fundación (validación de requisitos), consolidado distrital en modo solo lectura, bitácora inalterable de auditoría y módulo de Entrega de Cargo Digital.

### Etapa 5 | Identidad institucional, diseño adaptable y publicación web
* Se unificó toda la hoja de estilos (`css/estilos.css`) con la paleta oficial de **Rotary Club de Lima** y el logotipo integrado en el acceso principal, la cabecera del portal público, el menú lateral interno, las pestañas del navegador y el cargo imprimible.
* Se ajustó el diseño para funcionar correctamente en computadoras, tablets y teléfonos celulares, además de incluir reglas de impresión limpia para reportes y cargos.
* Finalmente, el proyecto se publicó en **GitHub Pages** para que pueda abrirse desde cualquier dispositivo mediante un enlace directo, sin instalar programas.

---

## [ 03 ] Estructura de archivos del proyecto

```text
sirve-demo/
├── index.html          -> Pantalla de inicio de sesión, 2FA y accesos rápidos de prueba
├── mesa-partes.html    -> Portal público para externos (registro, cargo QR y seguimiento)
├── sistema.html        -> Panel interno de gestión (menú lateral dinámico según perfil)
├── css/
│   └── estilos.css     -> Diseño unificado, colores Rotary, modo móvil e impresión PDF
├── img/
│   └── logo-sirve.png  -> Logotipo institucional Rotary Club de Lima | SIRVE
└── js/
    ├── datos.js        -> Base de datos de prueba, bitácora y generador real de SHA-256
    ├── auth.js         -> Control de sesiones, validación 2FA y matriz de permisos por rol
    └── app.js          -> Lógica completa de los 9 módulos, doble firma, OCR y exportación CSV
```

---

## [ 04 ] Credenciales de acceso para la demostración

En la pantalla principal (`index.html`) hay botones de acceso rápido para no tener que escribir los correos manualmente. La contraseña para todos los perfiles de prueba es **`123456`**.

| Perfil | Correo institucional | Contraseña | Seguridad | Qué permite ver y hacer |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador** | `admin@sirve.pe` | `123456` | `[ 2FA ]` | Acceso total, bitácora completa y Entrega de Cargo Digital. |
| **Presidencia** | `presidencia@sirve.pe` | `123456` | `[ 2FA ]` | Tablero directivo, aprobación/firma de egresos, auditoría y gestión general. |
| **Tesorería** | `tesoreria@sirve.pe` | `123456` | `[ 2FA ]` | Registro de ingresos/egresos, validación de cuotas, cierre mensual y reportes Excel. |
| **Secretaría** | `secretaria@sirve.pe` | `123456` | Directo | Padrón de socios, recepción/derivación de Mesa de Partes, archivo SGD y reuniones. |
| **Comité Fundación** | `fundacion@sirve.pe` | `123456` | Directo | Gestión de proyectos, subvenciones globales/distritales y 2da firma en subvenciones. |
| **Comité Membresía** | `membresia@sirve.pe` | `123456` | Directo | Registro de socios y seguimiento de asistencia para retener socios nuevos (<2 años). |
| **Socio Activo** | `socio@sirve.pe` | `123456` | Directo | Portal simplificado: ver sus cuotas, subir voucher con OCR y marcar asistencia QR. |
| **Gestión Distrital** | `distrito@sirve.pe` | `123456` | Directo | Vista consolidada en modo solo lectura de clubes (Distritos 4455 y 4465). |

---

## [ 05 ] Guía de pruebas paso a paso (Guion para presentar al cliente)

Esta secuencia está diseñada para que puedas revisar todo el sistema en 10 minutos y repetir exactamente el mismo recorrido en vivo frente al cliente.

### [ PRUEBA 1 ] Trámite externo en Mesa de Partes y recepción en tiempo real
*Objetivo: Demostrar orden documental, transparencia legal y eliminación de trámites en papel.*

1. En la pantalla inicial (`index.html`), haz clic en el botón dorado **"Mesa de Partes Pública ->"**.
2. Presiona **"Llenar datos de prueba"** (o si deseas mostrar el cálculo real de integridad, sube cualquier archivo PDF pequeño desde tu computadora para ver cómo genera su código **SHA-256** al instante).
3. Haz clic en **"Registrar Trámite y Generar Cargo ->"**.
4. **Qué mostrarle al cliente:** El sistema emite inmediatamente el **Cargo Oficial** con número correlativo, logotipo del club, código QR y huella SHA-256. Prueba el botón **"Imprimir / Guardar Cargo PDF"** para ver cómo sale limpio para entregar al solicitante.
5. Haz clic en **"Ver en Seguimiento"** para comprobar cómo el ciudadano consulta su expediente sin contraseña.
6. Vuelve al **Acceso Interno (Login)**, ingresa con el perfil **Secretaría** (`secretaria@sirve.pe`), abre **"Mesa de Partes (Bandeja)"** y verifica que el trámite recién creado ya está arriba esperando revisión.
7. Haz clic en **"Gestionar"**, cámbialo a estado **"Observado"** o **"Derivado"** con una nota y guarda. Si vuelves al portal público y consultas ese código, verás el cambio reflejado al instante (si lo marcaste como *Observado*, incluso aparecerá la opción para que el externo suba su documento corregido).

---

### [ PRUEBA 2 ] Control financiero: bloqueo de auto-aprobación y Doble Firma
*Objetivo: Demostrar el punto más fuerte para la junta directiva: transparencia total y prevención de errores o malos manejos.*

1. En el Login, selecciona **Tesorería** (`tesoreria@sirve.pe`), inicia sesión y confirma el código temporal de 6 dígitos (**2FA**).
2. Entra al módulo **"Ingresos, Egresos y Parte"**. Verás los 3 fondos separados (*Operación del Club*, *Proyectos y Donaciones* y *Subvenciones de La Fundación*).
3. Busca el movimiento **`MOV-002`** (un egreso de S/ 9,450.00 de Subvenciones de La Fundación que fue registrado por Tesorería) y haz clic en **"Firmar"**.
4. **Qué mostrarle al cliente:** El sistema **bloquea la acción automáticamente** con una alerta roja indicando que quien registra un gasto no puede aprobarlo, y deja constancia del intento en la bitácora.
5. Cierra sesión (**Salir** abajo a la izquierda) e ingresa como **Presidencia** (`presidencia@sirve.pe`, pasando el 2FA).
6. Entra a **"Ingresos, Egresos y Parte"** y haz clic en **"Firmar"** sobre `MOV-002`. Verás que el estado cambia a **`1/2 Firmas (Falta 2do firmante)`** porque los fondos de Subvención exigen doble aprobación.
7. Cierra sesión, ingresa como **Comité Fundación** (`fundacion@sirve.pe`) o **Administrador** (`admin@sirve.pe`), entra nuevamente a finanzas y presiona **"Firmar"** en `MOV-002`.
8. **Resultado:** Al completarse la firma `2/2`, el gasto pasa a **Aprobado** y el saldo se descuenta automáticamente del fondo correspondiente.
9. *Prueba adicional en este módulo:* Prueba los botones **"Anular"** (exige un motivo obligatorio y nunca borra el registro), **"Cierre de Mes"** (bloquea nuevas ediciones) y **"Exportar Excel (CSV)"** (descarga una hoja real lista para abrir en Excel).

---

### [ PRUEBA 3 ] Portal del Socio y lector QR/OCR de comprobantes
*Objetivo: Mostrar que el sistema también es sencillo y útil para el socio común, no solo para la directiva.*

1. Ingresa con el perfil **Socio Activo** (`socio@sirve.pe`). Notarás que el menú se simplifica radicalmente: solo ve su información personal, sus cuotas, reuniones y proyectos.
2. En su cuota pendiente (`CUO-2026-02`), haz clic en **"Subir Voucher (OCR)"**.
3. Presiona **"Probar Voucher Yape"** o **"Probar QR Plin"** (o sube una imagen desde tu PC). El sistema simula la lectura automática del banco, monto y número de operación, y cambia la cuota a **"En validación"**.
4. Cierra sesión, entra como **Tesorería**, ve a **"Cuotas y Membresías"** y presiona **"Validar"** en esa cuota. El sistema emite automáticamente el número de recibo (`REC-2026-...`) y suma el dinero al fondo de Operación del Club.
5. En esa misma pantalla, señálale al cliente el recuadro superior celeste: calcula automáticamente cuánto debe pagar el club por la **Cuota Internacional de Rotary** según la cantidad de socios activos.

---

### [ PRUEBA 4 ] Archivo Documental (SGD), Reuniones QR y Proyectos
*Objetivo: Mostrar la cobertura completa de la vida del club.*

1. Con perfil **Secretaría** o **Administrador**, abre **"Gestión Documental (SGD)"** y registra un nuevo documento. Verás que genera automáticamente su código correlativo, fecha de retención legal por **5 años** y huella SHA-256.
2. Entra a **"Reuniones y Asistencia QR"**, haz clic en **"Proyectar QR"** (lo que se mostraría en la pantalla de la sesión presencial o Zoom) y prueba **"Marcar mi Asistencia"**.
3. Entra a **"Proyectos y La Fundación"** y prueba crear un nuevo proyecto de tipo **Subvención Global** colocando un presupuesto menor a US$ 30,000 (por ejemplo, `15000`). El sistema alertará automáticamente que no cumple el monto mínimo exigido por La Fundación Rotaria.

---

### [ PRUEBA 5 ] Bitácora, Entrega de Cargo Digital y Vista Distrital
*Objetivo: Explicar la continuidad institucional y la proyección a futuro.*

1. Con perfil **Administrador**, ingresa a **"Bitácora y Entrega de Cargo"**.
2. Baja a la tabla inferior para mostrarle al cliente que **todas las acciones realizadas durante la presentación quedaron registradas** con fecha, hora, usuario y detalle, sin posibilidad de borrado.
3. Haz clic en **"Ejecutar Entrega de Cargo (Simular)"** en la parte superior. El período rotario pasará de `2026-2027` a `2027-2028` manteniendo intacto todo el historial financiero y documental.
4. Por último, cierra sesión y entra con **Gestión Distrital** (`distrito@sirve.pe`) para mostrar cómo, en una etapa posterior, la Gobernación podría ver indicadores consolidados de varios clubes en modo solo lectura, respetando la privacidad de cada club.

---

### [ REINICIO DE PRUEBAS ] Cómo dejar el sistema limpio antes de una reunión
Si hiciste pruebas antes de reunirte con el cliente y quieres volver a los montos, cuotas y expedientes originales:
1. Ve a la pantalla de inicio de sesión (`index.html`).
2. En la esquina inferior derecha de la tarjeta blanca, haz clic en **"Restaurar datos iniciales"**.
3. En un segundo el sistema vuelve a su estado limpio de fábrica.

---

## [ 06 ] Puntos clave de respaldo legal y técnico para responder al cliente

Si el cliente hace preguntas sobre seguridad, privacidad o normativa peruana, estas son las respuestas ya contempladas en el diseño:

* **Protección de Datos Personales (Ley N.° 29733):** La Mesa de Partes incluye casilla de consentimiento informado obligatorio y los socios comunes no pueden ver información sensible ni financiera de otros miembros.
* **Integridad y Firma Digital (Ley N.° 27269):** Los documentos PDF externos e internos se sellan con algoritmo criptográfico SHA-256 para garantizar que el archivo archivado es idéntico al recibido.
* **Uso de celulares y tablets:** Toda la plataforma es adaptable (responsive); un directivo puede aprobar un gasto o revisar un expediente desde su teléfono sin problemas.
* **Escalabilidad real:** Aunque esta demo corre sin servidor para facilitar su evaluación inmediata, toda su lógica está lista para conectarse a una base de datos real en la nube.

---

## [ 07 ] Hoja de ruta: Qué sigue después de la aprobación del cliente

Una vez que el cliente revise esta demostración y confirme los ajustes de pantallas, campos o reportes que desee:

1. **[ FASE DE AJUSTES ]** Incorporar las observaciones recogidas en la reunión (textos, campos de formularios, tipos de cuota o reportes específicos del club).
2. **[ BASE DE DATOS Y SERVIDOR REAL ]** Conectar el sistema a **Supabase (PostgreSQL)** con almacenamiento seguro de archivos PDF/imágenes, autenticación real con envío de códigos 2FA al correo y políticas de seguridad a nivel de fila (RLS) por `club_id`.
3. **[ DESPLIEGUE DE NIVEL 1 ]** Puesta en marcha inicial con datos reales de **Rotary Club de Lima** (Socios, Cuotas y Finanzas) bajo dominio propio con certificado de seguridad SSL (HTTPS).
4. **[ CAPACITACIÓN Y EXPANSIÓN ]** Acompañamiento a la junta directiva en el uso diario y activación progresiva de los módulos de Nivel 2 y Nivel 3.