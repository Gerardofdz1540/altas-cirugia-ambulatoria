/**
 * Receptor para "Enviar a Drive" del generador de altas.
 * Se despliega como Aplicación web en TU cuenta de Google y guarda cada .docx
 * en la carpeta FOLDER_ID. Solo acepta peticiones con la clave (TOKEN) que
 * configures en Propiedades del script.
 */
const FOLDER_ID = '1Yz465Oa3QycSrBHhGTC2b5uxZwUwnWEH'; // carpeta de destino
const MAX_BYTES = 3 * 1024 * 1024;                       // 3 MB máximo por archivo

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || body.token !== token) return json_({ ok: false, error: 'Clave incorrecta' });

    const name = String(body.name || '');
    if (!/^[A-Z0-9][A-Z0-9_.\-]{0,120}\.docx$/i.test(name)) return json_({ ok: false, error: 'Nombre de archivo inválido' });

    const bytes = Utilities.base64Decode(String(body.data || ''));
    if (bytes.length === 0 || bytes.length > MAX_BYTES) return json_({ ok: false, error: 'Tamaño de archivo inválido' });
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4B) return json_({ ok: false, error: 'El archivo no es un .docx' });

    const blob = Utilities.newBlob(bytes, MimeType.MICROSOFT_WORD, name);
    const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);
    return json_({ ok: true, name: file.getName() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ ok: true, servicio: 'altas-cirugia-ambulatoria' });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
