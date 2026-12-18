# Generador de altas y notas quirúrgicas · Cirugía ambulatoria

Página web que genera, en formato Word (.docx) y con el formato institucional, la **nota de alta**, la **nota prequirúrgica** y la **nota postquirúrgica** de procedimientos de cirugía general ambulatoria, a partir de los datos generales del paciente y el procedimiento.

**Usar:** https://gerardofdz1540.github.io/altas-cirugia-ambulatoria/

## Cómo funciona
1. Capturas nombre, expediente, edad, sexo (CURP opcional) y el procedimiento.
2. Llenas los campos rápidos del transoperatorio (p. ej. en la colecistectomía: tipo de vesícula, Parkland, adherencias, subtotal, perforación, drenaje). La página propone todos los textos (diagnósticos, técnica, hallazgos, riesgos, plan de manejo con posología, datos de alarma, pendientes).
3. Revisas y editas cualquier campo.
4. Descargas el Word listo para imprimir y firmar, o copias el texto.

## Enviar a Google Drive (opcional)
Cada quien puede conectar su propia carpeta con un receptor de Google Apps Script: ver [drive/INSTRUCCIONES.md](drive/INSTRUCCIONES.md).

## Privacidad
Todo ocurre en el navegador. No hay servidor, base de datos, cookies ni analítica. Los datos del paciente no salen del dispositivo y no se guardan. Solo los nombres del equipo quirúrgico se recuerdan en el propio navegador (localStorage) para no reescribirlos.

## Procedimientos incluidos
Plastia inguinal Lichtenstein y hernioplastia TAPP (izquierda/derecha/bilateral) · Colecistectomía laparoscópica · Plastia umbilical (malla preperitoneal, onlay o cierre primario) · Hernia epigástrica · Resección de lipoma · Resección de lipomas bilaterales (hombros u otra región) · Quiste epidermoide · Biopsia excisional de ganglio · Drenaje de absceso · Onicocriptosis · Hemorroidectomía Milligan-Morgan · Esfinterotomía lateral interna · Fistulotomía · Quiste pilonidal · Texto libre.

Para agregar o cambiar un procedimiento, edita `procedimientos.js`.

## Aviso
Herramienta de apoyo a la documentación. Los textos son plantillas del procedimiento estándar: el médico responsable debe verificar signos vitales, hallazgos, técnica y tratamiento antes de firmar.
