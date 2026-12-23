'use strict';
const $ = id => document.getElementById(id);
const up = s => String(s ?? '').toUpperCase().trim();

/* ---------- Secciones editables ---------- */
const SECCIONES = [
  { titulo: 'Nota de alta', filas: [
    ['FECHA_ING', 'Fecha de ingreso'], ['FECHA_EGR', 'Fecha de egreso'], ['HORA_EGR', 'Hora de elaboración'], ['DIAS', 'Días de hospitalización'],
  ], vit: [['FC_E', 'FC'], ['FR_E', 'FR'], ['TA_E', 'TA'], ['TEMP_E', 'Temp'], ['SAT_E', 'SatO2 %']], vitTitulo: 'Signos vitales al egreso',
    textos: [
    ['DX_ING', 'Diagnóstico de ingreso', 1], ['DX_EGR', 'Diagnóstico de egreso', 2],
    ['ANTECEDENTES', 'Antecedentes de importancia', 2], ['EVOLUCION', 'Evolución, manejo y estado actual', 5],
    ['PENDIENTES', 'Problemas clínicos pendientes', 3], ['PLAN', 'Plan de manejo y tratamiento (posología)', 10],
    ['ALARMA', 'Recomendaciones para vigilancia ambulatoria (datos de alarma)', 8],
    ['FACTORES', 'Atención de factores de riesgo', 1], ['PRONOSTICO', 'Pronóstico', 1]
  ]},
  { titulo: 'Nota prequirúrgica', filas: [
    ['FECHA_QX', 'Fecha'], ['HORA_PRE', 'Hora'], ['HERIDA', 'Tipo de herida'], ['TIEMPO', 'Tiempo quirúrgico (min)']
  ], vit: [['TA_PRE', 'TA'], ['FC_PRE', 'FC'], ['FR_PRE', 'FR'], ['TEMP_PRE', 'Temp']], vitTitulo: 'Signos vitales',
    textos: [
    ['DX_PRE', 'Diagnóstico prequirúrgico', 1], ['QX', 'Plan quirúrgico / cirugía planeada', 1],
    ['CUIDADOS', 'Cuidados prequirúrgicos', 3], ['RIESGOS_PRE', 'Riesgos', 3], ['JUSTIF', 'Justificación', 3]
  ]},
  { titulo: 'Nota postquirúrgica', filas: [
    ['HORA_POST', 'Hora'], ['SANGRADO', 'Sangrado (cc)'], ['DRENAJE', 'Drenaje'], ['PATOLOGIA', 'Patología'], ['INCIDENTES', 'Accidentes o incidentes'],
    ['CIRUJANO', 'Cirujano'], ['AYUDANTES', 'Ayudantes'], ['ANEST', 'Anestesiólogo'], ['INSTR', 'Instrumentista'], ['CIRC', 'Circulante']
  ], vit: [['TA_POST', 'TA'], ['FC_POST', 'FC'], ['FR_POST', 'FR'], ['TEMP_POST', 'Temp']], vitTitulo: 'Signos vitales',
    textos: [
    ['DX_POST', 'Diagnóstico posquirúrgico', 2], ['QX_REAL', 'Cirugía realizada', 1],
    ['HALLAZGOS', 'Hallazgos', 3], ['TECNICA', 'Técnica quirúrgica', 12],
    ['RIESGOS_POST', 'Riesgos', 3], ['PLAN_POST', 'Plan postoperatorio', 2]
  ]}
];

/* ---------- Utilidades ---------- */
const fmtFecha = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
function sumaMin(hhmm, min) {
  let [h, m] = hhmm.split(':').map(Number);
  let t = h * 60 + m + min; t = Math.round(t / 5) * 5; t = Math.min(t, 23 * 60 + 55);
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
const escXml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- Inicialización ---------- */
(function init() {
  const sel = $('proc');
  const grupos = {};
  for (const [k, p] of Object.entries(PROCEDIMIENTOS)) (grupos[p.grupo] ||= []).push([k, p]);
  for (const [g, items] of Object.entries(grupos)) {
    const og = document.createElement('optgroup'); og.label = g;
    for (const [k, p] of items) { const o = document.createElement('option'); o.value = k; o.textContent = p.nombre; og.appendChild(o); }
    sel.appendChild(og);
  }
  $('fecha').value = new Date().toLocaleDateString('en-CA');
  document.querySelectorAll('[data-persist]').forEach(el => {
    let v = localStorage.getItem('eq_' + el.id);
    if (el.id === 'hospital' && v === 'HOSPITAL GENERAL LEÓN') v = 'HOSPITAL GENERAL DE LEÓN';
    if (v) el.value = v;
    el.addEventListener('change', () => localStorage.setItem('eq_' + el.id, el.value));
  });
  document.querySelectorAll('[data-persist-raw]').forEach(el => {
    const v = localStorage.getItem('cfg_' + el.id); if (v) el.value = v;
    el.addEventListener('change', () => localStorage.setItem('cfg_' + el.id, el.value.trim()));
  });
  sel.addEventListener('change', ajustarProc); ajustarProc();
  const hdr = () => { $('hdrHosp').textContent = $('hospital').value.trim() || 'Hospital'; };
  $('hospital').addEventListener('input', hdr); hdr();
})();

function ajustarProc() {
  const p = PROCEDIMIENTOS[$('proc').value];
  $('ladoBox').hidden = !p.usaLado;
  $('lado').querySelector('[value=BILATERAL]').hidden = !p.ladoBilateral;
  if (!p.ladoBilateral && $('lado').value === 'BILATERAL') $('lado').value = 'IZQUIERDA';
  $('sitioBox').hidden = !p.usaSitio;
  if (p.usaSitio) $('sitio').placeholder = p.sitioDefault;
  pintarOpciones(p);
}

/* ---------- Campos rápidos del procedimiento ---------- */
function pintarOpciones(p) {
  const cont = $('opciones'); cont.innerHTML = '';
  const ops = p.opciones || [];
  $('opcionesBox').hidden = !ops.length;
  for (const op of ops) {
    const lab = document.createElement('label');
    let el;
    if (op.type === 'select') {
      el = document.createElement('select');
      for (const [v, t] of op.opts) { const o = document.createElement('option'); o.value = v; o.textContent = t; el.appendChild(o); }
      el.value = op.def;
      lab.textContent = op.label;
    } else if (op.type === 'check') {
      el = document.createElement('input'); el.type = 'checkbox'; el.checked = !!op.def;
      lab.className = 'check';
      lab.appendChild(el); lab.appendChild(document.createTextNode(op.label));
    } else {
      el = document.createElement('input');
      el.type = op.type === 'number' ? 'number' : 'text';
      if (op.type === 'number') { el.min = 0; el.step = 'any'; }
      el.value = op.def ?? '';
      lab.textContent = op.label;
    }
    el.dataset.op = op.id; el.dataset.tipo = op.type;
    if (op.type !== 'check') lab.appendChild(el);
    cont.appendChild(lab);
  }
}
function leerOpciones() {
  const o = {};
  document.querySelectorAll('#opciones [data-op]').forEach(el => {
    o[el.dataset.op] = el.dataset.tipo === 'check' ? el.checked : el.dataset.tipo === 'text' ? up(el.value) : el.value;
  });
  return o;
}

/* ---------- Generar ---------- */
let datos = {};
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const sexo = $('sexo').value;
  const p = PROCEDIMIENTOS[$('proc').value];
  const adscrito = up($('adscrito').value) || 'DR. ________';
  const residentes = up($('residentes').value) || 'DR. ________';
  const nombreAds = adscrito.replace(/\s+(MB\s*CG|MBCG|MB)\b.*$/, '');
  const c = {
    sexo, pac: sexo, edad: up($('edad').value),
    lado: $('lado').value,
    sitio: up($('sitio').value) || p.sitioDefault,
    adscritoCita: (/^DRA\b/.test(adscrito) ? 'LA ' : 'EL ') + nombreAds,
    abx: { auto: null, si: true, no: false }[$('abx').value],
    o: leerOpciones()
  };
  const r = p.gen(c);
  const fecha = fmtFecha($('fecha').value);
  const horaPre = $('horaPre').value;
  const horaPost = sumaMin(horaPre, 30 + Number(r.tiempo) + 15);
  datos = {
    FECHA_ING: fecha, FECHA_EGR: fecha, FECHA_QX: fecha, DIAS: '0',
    HORA_PRE: horaPre, HORA_POST: horaPost, HORA_EGR: sumaMin(horaPost, 180),
    DX_ING: r.dxIng, DX_EGR: r.dxEgr, DX_PRE: r.dxIng, DX_POST: r.dxEgr, QX: r.qx, QX_REAL: r.qxReal || r.qx,
    HERIDA: r.herida, TIEMPO: String(r.tiempo), CUIDADOS: r.cuidados, RIESGOS_PRE: r.riesgosPre, JUSTIF: r.justif,
    HALLAZGOS: r.hallazgos, TECNICA: r.tecnica, SANGRADO: String(r.sangrado), PATOLOGIA: r.patologia, DRENAJE: r.drenaje,
    INCIDENTES: r.incidentes || 'NINGUNO', RIESGOS_POST: r.riesgosPost, PLAN_POST: r.planPost,
    CIRUJANO: adscrito, AYUDANTES: residentes, ANEST: up($('anest').value) || 'DR. ________',
    INSTR: up($('instr').value) || 'ENF. EN TURNO', CIRC: up($('circ').value) || 'ENF. EN TURNO',
    ANTECEDENTES: r.antecedentes, EVOLUCION: r.evolucion, PENDIENTES: r.pendientes, PLAN: r.plan, ALARMA: r.alarma,
    FACTORES: COMUN.factores, PRONOSTICO: COMUN.pronostico,
    FC_E: '72', FR_E: '16', TA_E: '120/80', TEMP_E: '36.5', SAT_E: '96',
    TA_PRE: '120/75', FC_PRE: '78', FR_PRE: '18', TEMP_PRE: '36.4',
    TA_POST: '115/70', FC_POST: '76', FR_POST: '17', TEMP_POST: '36.3'
  };
  pintarEditor();
  $('editor').hidden = false;
  $('editor').scrollIntoView({ behavior: 'smooth' });
});

function pintarEditor() {
  const cont = $('campos'); cont.innerHTML = '';
  for (const s of SECCIONES) {
    const fs = document.createElement('fieldset');
    fs.innerHTML = `<legend>${s.titulo}</legend>`;
    const fila = document.createElement('div'); fila.className = 'fila';
    for (const [k, l] of s.filas) fila.appendChild(campo(k, l, 0));
    fs.appendChild(fila);
    const vt = document.createElement('div'); vt.className = 'fila';
    for (const [k, l] of s.vit) vt.appendChild(campo(k, `${s.vitTitulo}: ${l}`, 0));
    fs.appendChild(vt);
    for (const [k, l, rows] of s.textos) { const d = campo(k, l, rows); d.classList.add('campo'); fs.appendChild(d); }
    cont.appendChild(fs);
  }
}
function campo(k, label, rows) {
  const lab = document.createElement('label'); lab.textContent = label;
  const el = rows ? document.createElement('textarea') : document.createElement('input');
  if (rows) el.rows = rows;
  el.value = datos[k] ?? ''; el.dataset.k = k;
  el.addEventListener('input', () => { datos[k] = el.value; });
  lab.appendChild(el); return lab;
}

/* ---------- Valores finales ---------- */
function valores() {
  const v = {};
  for (const [k, x] of Object.entries(datos)) v[k] = up(x);
  v.NOMBRE = up($('nombre').value); v.EXP = up($('exp').value); v.EDAD = up($('edad').value);
  v.SEXO = $('sexo').value; v.CURP = up($('curp').value) ? ' ' + up($('curp').value) + ' ' : ' ';
  v.HOSPITAL = up($('hospital').value) || 'HOSPITAL GENERAL';
  const ads = v.CIRUJANO, res = v.AYUDANTES;
  v.FIRMA_ALTA = ads + ' '.repeat(Math.max(8, 94 - ads.length)) + res;
  v.FIRMA_PRE = ads + ' '.repeat(Math.max(8, 68 - ads.length)) + res;
  v.FIRMA_POST = ads + '\t'.repeat(res.length > 24 ? 6 : 8) + res;
  return v;
}

/* ---------- Word ---------- */
let plantilla = null;
async function cargarPlantilla() {
  if (!plantilla) {
    const r = await fetch('plantilla.docx', { cache: 'force-cache' });
    if (!r.ok) throw new Error('No se pudo cargar la plantilla');
    plantilla = await r.arrayBuffer();
  }
  return plantilla;
}
async function generarDocx() {
  const v = valores();
  const zip = await JSZip.loadAsync(await cargarPlantilla());
  let xml = await zip.file('word/document.xml').async('string');
  xml = xml.replace(/<w:t>/g, '<w:t xml:space="preserve">');
  const BR = '</w:t><w:br/><w:t xml:space="preserve">', TAB = '</w:t><w:tab/><w:t xml:space="preserve">';
  xml = xml.replace(/«([A-Z_0-9]+)»/g, (m, k) => {
    if (!(k in v)) return m;
    return escXml(v[k]).replace(/\r?\n/g, BR).replace(/\t/g, TAB);
  });
  zip.file('word/document.xml', xml);
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' });
}

function nombreArchivo() {
  const exp = up($('exp').value).replace(/[^A-Z0-9-]/g, '') || 'SIN-EXP';
  const proc = $('proc').value.toUpperCase();
  const fecha = $('fecha').value || new Date().toLocaleDateString('en-CA');
  return `${exp}_${proc}_${fecha}.docx`;
}

$('drive').addEventListener('click', async () => {
  const url = $('driveUrl').value.trim(), token = $('driveToken').value.trim();
  if (!url || !token) { $('cfgDrive').open = true; $('cfgDrive').scrollIntoView({ behavior: 'smooth' }); alerta('Primero configura la URL y la clave de tu carpeta de Drive (abajo).'); return; }
  if (!/^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[\w-]+\/exec$/.test(url)) { alerta('La URL debe ser la de tu aplicación web de Apps Script (termina en /exec).'); return; }
  if (!$('nombre').value || !$('exp').value) { alerta('Falta nombre o expediente del paciente.'); return; }
  const btn = $('drive'); btn.disabled = true; alerta('Enviando a Drive…');
  try {
    const blob = await generarDocx();
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    const data = btoa(bin);
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, name: nombreArchivo(), data }) });
    const j = await r.json();
    alerta(j.ok ? `✓ Guardado en Drive como ${j.name}` : 'Drive rechazó el archivo: ' + j.error);
  } catch (err) { alerta('No se pudo enviar a Drive: ' + err.message); }
  finally { btn.disabled = false; }
});

$('descargar').addEventListener('click', async () => {
  if (!$('nombre').value || !$('exp').value) { alerta('Falta nombre o expediente del paciente.'); return; }
  try {
    const blob = await generarDocx();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombreArchivo();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    alerta('Documento generado. Ábrelo en Word para revisar e imprimir.');
  } catch (err) { alerta('Error: ' + err.message); }
});

$('copiar').addEventListener('click', async () => {
  const v = valores();
  const t = `NOTA DE ALTA
NOMBRE: ${v.NOMBRE}  EDAD: ${v.EDAD} AÑOS  SEXO: ${v.SEXO}  EXPEDIENTE: ${v.EXP}
FECHA DE INGRESO: ${v.FECHA_ING}  FECHA DE EGRESO: ${v.FECHA_EGR}  DÍAS DE HOSPITALIZACIÓN: ${v.DIAS}
DIAGNÓSTICO DE INGRESO: ${v.DX_ING}
DIAGNÓSTICO DE EGRESO: ${v.DX_EGR}
ANTECEDENTES DE IMPORTANCIA: ${v.ANTECEDENTES}
EVOLUCIÓN, MANEJO Y ESTADO ACTUAL: ${v.EVOLUCION}
PROBLEMAS CLÍNICOS PENDIENTES:
${v.PENDIENTES}
PLAN DE MANEJO Y TRATAMIENTO:
${v.PLAN}
RECOMENDACIONES PARA VIGILANCIA AMBULATORIA:
${v.ALARMA}
PRONÓSTICO: ${v.PRONOSTICO}
SIGNOS VITALES AL EGRESO: FC ${v.FC_E}  FR ${v.FR_E}  TA ${v.TA_E}  TEMP ${v.TEMP_E}  SATO2 ${v.SAT_E}%

NOTA PREQUIRÚRGICA ${v.FECHA_QX} / ${v.HORA_PRE} HRS
DIAGNÓSTICO PREQUIRÚRGICO: ${v.DX_PRE}
PLAN QUIRÚRGICO: ${v.QX}
TIPO DE CIRUGÍA: ${v.HERIDA}  PROGRAMADA  TIEMPO QUIRÚRGICO: ${v.TIEMPO} MINUTOS
CUIDADOS PREQUIRÚRGICOS: ${v.CUIDADOS}
RIESGOS: ${v.RIESGOS_PRE}
JUSTIFICACIÓN: ${v.JUSTIF}
SIGNOS VITALES: TA ${v.TA_PRE}  FC ${v.FC_PRE}  FR ${v.FR_PRE}  TEMP ${v.TEMP_PRE}

NOTA POSTQUIRÚRGICA ${v.FECHA_QX} / ${v.HORA_POST} HRS
DX PREQUIRÚRGICO: ${v.DX_PRE}
DX POSQUIRÚRGICO: ${v.DX_POST}
QX PLANEADA: ${v.QX}
QX REALIZADA: ${v.QX_REAL}
SIGNOS VITALES: TA ${v.TA_POST}  FC ${v.FC_POST}  FR ${v.FR_POST}  TEMP ${v.TEMP_POST}
HALLAZGOS: ${v.HALLAZGOS}
TÉCNICA: ${v.TECNICA}
CIRUJANO: ${v.CIRUJANO} / AYUDANTES: ${v.AYUDANTES}
ANESTESIÓLOGO: ${v.ANEST} / INSTRUMENTISTA: ${v.INSTR} / CIRCULANTE: ${v.CIRC} / SANGRADO: ${v.SANGRADO} CC
CUENTA TEXTIL COMPLETA POR ENFERMERÍA / PATOLOGÍA: ${v.PATOLOGIA} / ACCIDENTES O INCIDENTES: ${v.INCIDENTES}
DRENAJE: ${v.DRENAJE} / AUXILIARES DIAGNÓSTICOS: NINGUNA
RIESGOS: ${v.RIESGOS_POST}
ESTADO POSTQUIRÚRGICO INMEDIATO: ESTABLE
PRONÓSTICO RESERVADO A EVOLUCIÓN, BUENO PARA LA VIDA Y FUNCIÓN
PLAN POSTOPERATORIO: ${v.PLAN_POST}`;
  try { await navigator.clipboard.writeText(t); alerta('Texto copiado al portapapeles.'); }
  catch { alerta('No se pudo copiar automáticamente en este navegador.'); }
});

$('nuevo').addEventListener('click', () => {
  ['nombre', 'exp', 'edad', 'curp', 'sitio'].forEach(id => $(id).value = '');
  datos = {}; $('campos').innerHTML = ''; $('editor').hidden = true;
  window.scrollTo({ top: 0, behavior: 'smooth' }); $('nombre').focus();
});

function alerta(t) { $('estado').textContent = t; }
