# Fuentes, datos simulados y verificados

Este documento separa, siguiendo el enfoque de la skill
*Industrial Operations Intelligence (IOI)*, la información ficticia de la demo
de los datos comerciales y técnicos respaldados con fuentes públicas
enlazadas.

## Datos simulados (ficticios, etiquetados en la UI)

| Dato | Dónde aparece |
|---|---|
| Falla del rodamiento (desgaste de pista interior con pérdida de lubricación) | Resaltado rojo intermitente en el modelo, tarjeta de alerta y ficha de la pieza |
| Síntomas: vibración ≈ 7,6 mm/s y temperatura del alojamiento ≈ 80 °C | Indicadores de la tarjeta de alerta (prefijo/sufijo «sim.») |
| Historial de mantenimiento de la ficha | Sección «Historial de mantenimiento · SIMULADO» |
| Reportes semilla `F-2026-0001` y `F-2026-0002` | Listado de reportes, marcados «Simulado (demo)» |
| Equipo «Bomba BS-2950» y sus especificaciones generales de operación | Contexto de capacitación del modelo 3D |

La falla es un escenario de capacitación: **no es un diagnóstico de un equipo
real** y no prescribe intervenciones; cualquier trabajo real corresponde a
personal autorizado. Los reportes creados por el usuario se guardan solo en
el navegador (`localStorage`); la demo no se conecta a ningún ERP, sistema de
compras ni sistema corporativo.

## Información verificada (fuentes públicas)

Consulta realizada el **11 de diciembre de 2026**. Todos los enlaces se
comprobaron con respuesta HTTP 200 en esa fecha.

| Dato | Valor / detalle | Fuente |
|---|---|---|
| Ficha técnica del rodamiento | SKF 6206-2RS1 · 30 × 62 × 16 mm · C = 20,3 kN · C0 = 11,2 kN · velocidad límite 8.000 rpm · juego CN · peso neto 0,20 kg | [skf.com](https://www.skf.com/group/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-6206-2RS1) |
| Catálogo de rodamientos SKF (PDF) | Catálogo general del fabricante | [skfmediahub](https://cdn.skfmediahub.skf.com/api/public/09468794f5d8f85a/pdf_preview_medium/09468794f5d8f85a_pdf_preview_medium.pdf) |
| Precio en Colombia del rodamiento 6206 | **$42.200 COP** publicados (marca no especificada en la publicación). ABC Rodamientos, Puente Aranda, Bogotá | [abcrodamientos.co](https://abcrodamientos.co/product-page/rodamiento-6206) |
| SKF 6206-2RS1/GJN en Colombia | Precio **no publicado** ($0 en la publicación): cotizar. Universal de Partes, Bogotá | [universaldepartes.co](https://www.universaldepartes.co/product-page/skf-311) |
| Cotización SKF en Colombia | Sin precio publicado; la empresa indica SKF como marca principal y despachos a nivel nacional. Industrial de Rodillos Ltda., Bogotá/Barranquilla | [industrialderodillos.com](https://www.industrialderodillos.com/) |
| Distribuidores autorizados SKF en Colombia | Listado oficial del fabricante | [skf.com/co](https://www.skf.com/co/organisation/skf-en-colombia/distribuidores-autorizados-skf-en-colombia) |

## Limitaciones

- Los precios públicos están sujetos a cambio: confirmar precio, marca y
  stock con el proveedor antes de comprar. No se convierten monedas ni se
  mezclan bases de precio (las cifras en COP provienen de publicaciones en COP).
- La ficha de las demás piezas no incluye precios porque no se cargaron
  referencias comerciales verificadas para ellas en esta demo.
- Las evidencias mayores de 1,5 MB se conservan solo como metadatos
  (nombre/tipo/tamaño) por el límite del almacenamiento del navegador.
