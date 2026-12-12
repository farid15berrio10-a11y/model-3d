# Fuentes, datos simulados y verificados

Este documento separa, siguiendo el enfoque de la skill
*Industrial Operations Intelligence (IOI)*, la información ficticia de la demo
de los datos comerciales y técnicos respaldados con fuentes públicas
enlazadas.

## Datos simulados (ficticios, etiquetados en la UI)

| Dato | Dónde aparece |
|---|---|
| Códigos de activo **ACT-014** (bomba) y **ACT-012** (motor) y sus especificaciones de placa | Etiquetas de activo en el modelo, la ficha y los reportes; son supuestos declarados de la demo, sin ficha de fabricante asociada a esos códigos |
| Falla del rodamiento de la bomba ACT-014 (desgaste de pista interior con pérdida de lubricación) | Resaltado rojo intermitente en el modelo, tarjeta de alerta y ficha de la pieza |
| Síntomas: vibración ≈ 7,6 mm/s y temperatura del alojamiento ≈ 80 °C | Indicadores de la tarjeta de alerta (prefijo/sufijo «sim.») |
| Historial de mantenimiento de la ficha | Sección «Historial de mantenimiento · SIMULADO» |
| Reportes semilla `F-2026-0001` y `F-2026-0002` | Listado de reportes, marcados «Simulado (demo)» |

La falla es un escenario de capacitación: **no es un diagnóstico de un equipo
real** y no prescribe intervenciones; cualquier trabajo real corresponde a
personal autorizado. Los reportes creados por el usuario se guardan solo en
el navegador (`localStorage`); la demo no se conecta a ningún ERP, sistema de
compras ni sistema corporativo.

## Información verificada (fuentes públicas)

Consulta realizada el **12 de diciembre de 2026**. Todos los enlaces se
comprobaron con respuesta HTTP 200 en esa fecha (las fuentes del rodamiento
se verificaron el 11 de diciembre de 2026).

| Dato | Valor / detalle | Fuente |
|---|---|---|
| Ficha técnica del rodamiento | SKF 6206-2RS1 · 30 × 62 × 16 mm · C = 20,3 kN · C0 = 11,2 kN · velocidad límite 8.000 rpm · juego CN · peso neto 0,20 kg | [skf.com](https://www.skf.com/group/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-6206-2RS1) |
| Catálogo de rodamientos SKF (PDF) | Catálogo general del fabricante | [skfmediahub](https://cdn.skfmediahub.skf.com/api/public/09468794f5d8f85a/pdf_preview_medium/09468794f5d8f85a_pdf_preview_medium.pdf) |
| Precio en Colombia del rodamiento 6206 | **$42.200 COP** publicados (marca no especificada en la publicación). ABC Rodamientos, Puente Aranda, Bogotá | [abcrodamientos.co](https://abcrodamientos.co/product-page/rodamiento-6206) |
| SKF 6206-2RS1/GJN en Colombia | Precio **no publicado** ($0 en la publicación): cotizar. Universal de Partes, Bogotá | [universaldepartes.co](https://www.universaldepartes.co/product-page/skf-311) |
| Cotización SKF en Colombia | Sin precio publicado; la empresa indica SKF como marca principal y despachos a nivel nacional. Industrial de Rodillos Ltda., Bogotá/Barranquilla | [industrialderodillos.com](https://www.industrialderodillos.com/) |
| Distribuidores autorizados SKF en Colombia | Listado oficial del fabricante | [skf.com/co](https://www.skf.com/co/organisation/skf-en-colombia/distribuidores-autorizados-skf-en-colombia) |
| Bomba centrífuga tipo Etanorm (referencia de diseño de la ACT-014) | Voluta radial, impulsor cerrado, datos de operación y bridas EN 1092 PN16 (DN80: Ø200, 8×Ø19; DN50: Ø165, 4×Ø19) | [KSB Etanorm (PDF)](https://techworks.ro/wp-content/uploads/2024/01/Etanorm-EU-ME-NA-2.pdf) · [ksb.com](https://www.ksb.com/es-es/lc/productos/bomba/bomba-instalada-en-seco/etanorm-etanorm-myflow-etanorm-pro/e04b) |
| Catálogo WEG W21 (referencia de diseño del ACT-012) | Frame 160M/L para 18,5 kW, eje Ø42 mm, rodamientos 6309/6209, IP55, IC411 TEFC | [weg.net (PDF)](https://static.weg.net/medias/downloadcenter/h68/h5f/WEG-WMO-W21-aluminium-multimounting-50096575-english-web.pdf) |
| Motor comparable WEG 25 HP 3600 rpm (no es el activo ACT-012) | **$8.553.582 COP** publicados · PG025363AQA · la página indica consultar disponibilidad. Transformotor, Bogotá | [transformotor.com.co](https://www.transformotor.com.co/product-page/motor-el%C3%A9ctrico-weg-25-hp-3600-rpm-trif%C3%A1sico) |
| Motor comparable WEG 25 HP 3600 rpm (no es el activo ACT-012) | **$8.910.700 COP** IVA incluido · PG025363AQA · la publicación muestra «In Stock». Exhibir Equipos, Bogotá | [exhibirequipos.com](https://exhibirequipos.com/producto/motor-trifasico-25hp-3600rpm-weg-w21-carcasa-aluminio) |
| Ficha técnica WEG W21 (referencia comparable) | PDF de la línea W21 (25 HP, 3600 rpm, IP55, IE3) | [exhibirequipos.com (PDF)](https://exhibirequipos.com/wp-content/uploads/2022/08/Ficha-tecnica-Motores-WEG-W21.pdf) |

## Limitaciones

- Los precios públicos están sujetos a cambio: confirmar precio, marca y
  stock con el proveedor antes de comprar. No se convierten monedas ni se
  mezclan bases de precio (las cifras en COP provienen de publicaciones en COP).
- Los precios de motores son **referencias comparables de mercado** (WEG
  25 HP/3600 rpm), no equivalencia técnica ni precio del activo simulado
  ACT-012. La ficha de las demás piezas no incluye precios porque no se
  cargaron referencias comerciales verificadas para ellas en esta demo.
- Las evidencias mayores de 1,5 MB se conservan solo como metadatos
  (nombre/tipo/tamaño) por el límite del almacenamiento del navegador.
