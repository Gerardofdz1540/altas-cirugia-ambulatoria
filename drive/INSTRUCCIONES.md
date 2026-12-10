# Enviar las notas a tu carpeta de Google Drive (≈5 minutos, una sola vez)

El botón **☁ Enviar a Drive** manda el Word a un pequeño programa (Google Apps Script) que vive en **tu** cuenta de Google y lo guarda en tu carpeta. La página pública no guarda nada: la URL y la clave se quedan solo en tu navegador.

1. Entra a <https://script.google.com> con la cuenta dueña de la carpeta → **Nuevo proyecto**. Ponle nombre (p. ej. *Receptor altas*).
2. Borra el contenido de `Código.gs` y pega el de [`Code.gs`](Code.gs). Si usas otra carpeta, cambia `FOLDER_ID` por el ID que aparece en su URL (`.../folders/ESTE_ID`). Guarda (⌘S / Ctrl+S).
3. **Configuración del proyecto** (engrane) → **Propiedades del script** → **Agregar propiedad**: nombre `TOKEN`, valor = una clave larga y secreta. Guarda.
4. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   → **Implementar** → **Autorizar acceso** → elige tu cuenta → *Google no verificó esta app* → **Configuración avanzada → Ir a Receptor altas (no seguro)** → **Permitir**. (Es tu propio script; Google muestra la advertencia porque no está publicado.)
5. Copia la **URL de la aplicación web** (termina en `/exec`).
6. En la página, abre **Configurar envío a Google Drive** (abajo), pega la URL y la clave del paso 3. Se guardan en ese dispositivo.
7. Genera una nota y presiona **☁ Enviar a Drive**. Debe decir *✓ Guardado en Drive como EXPEDIENTE_PROCEDIMIENTO_FECHA.docx*.

## Seguridad
- Sin la clave, el receptor rechaza todo. Solo acepta `.docx` de hasta 3 MB con nombre seguro.
- El nombre del archivo **no** incluye el nombre del paciente (solo expediente, procedimiento y fecha). El contenido sí: trata la carpeta como expediente clínico (no la compartas públicamente).
- Si la clave se filtra: cambia `TOKEN` en Propiedades del script; no necesitas volver a implementar.
- Si cambias el código, usa **Implementar → Administrar implementaciones → Editar → Nueva versión** para conservar la misma URL.
