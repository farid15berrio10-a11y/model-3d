# Model 3D — Bomba industrial BS-2950 y gestión de fallas

Modelo 3D interactivo de una bomba centrífuga industrial convertido en un
**sistema de gestión y reporte de fallas industriales**: la falla simulada de
un rodamiento se resalta en rojo intermitente, al hacer clic en cualquier
componente la cámara se enfoca en él y se muestra su ficha (falla simulada,
ficha técnica, documentación, precio/proveedores en COP, disponibilidad e
historial). Incluye reporte de fallas con evidencias adjuntas y consulta de
estado persistida en el navegador.

![Three.js](https://img.shields.io/badge/Three.js-3D-38bdf8) ![Sin build](https://img.shields.io/badge/build-ninguno-22c55e) ![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)

**Demo en vivo:** https://farid15berrio10-a11y.github.io/model-3d/

## Ejecutar en local

Necesitas un servidor local (los módulos ES no cargan bien desde `file://`):

```bash
git clone https://github.com/farid15berrio10-a11y/model-3d.git
cd model-3d
python3 -m http.server 8000
# abre http://localhost:8000
```

La primera carga requiere conexión a internet (Three.js desde CDN jsDeliv).
No hay paso de compilación ni dependencias que instalar: HTML + CSS + JS puro.

## Estructura del repositorio

```text
model-3d/
├── index.html                  # Página principal (raíz lista para GitHub Pages)
├── README.md                   # Este archivo
├── LICENSE                     # Licencia MIT
├── .gitignore
├── docs/
│   └── FUENTES-Y-DATOS.md      # Datos simulados vs. verificados y fuentes
└── src/
    ├── main.js                 # Modelo 3D, falla simulada, reportes (localStorage)
    └── styles.css              # Tema minimalista oscuro, responsive
```

## Funcionalidades

- **Modelo 3D:** bomba centrífuga completa (voluta, rodete de bronce, sello,
  rodamiento, acople con protección, motor aleteado, ventilador, bancada),
  con orbitar/zoom, vista general, enfoque por pieza al hacer clic, vista
  explotada, rayos X (carcasa transparente) y etiquetas.
- **Falla simulada (rodamiento):** pulso rojo intermitente, etiqueta
  «Rodamiento · FALLA», vibración y temperatura del alojamiento elevadas
  (simulado) y alerta con acceso directo a la pieza.
- **Ficha por pieza:** nombre, estado, falla simulada, ficha técnica,
  documentación enlazada, precio y proveedores verificables en COP,
  disponibilidad e historial de mantenimiento.
- **Reportes:** crear (pieza precargada, tipo, prioridad, autor, descripción y
  evidencias adjuntas), folio automático `F-AAAA-NNNN`, consultar con
  búsqueda/filtros, detalle con historial de estados y evidencias, avanzar
  estado (Recibido → En revisión → En atención → Cerrado) y eliminar.
  Persistencia solo en el navegador (`localStorage`), sin servidor.

## Datos simulados y verificados

La condición, el historial y los reportes semilla son **simulados** y están
etiquetados así en la interfaz. La ficha y los precios del rodamiento
**SKF 6206-2RS1** provienen de fuentes públicas verificables (fabricante SKF
y proveedores en Colombia, con precio publicado de **$42.200 COP** en ABC
Rodamientos). Detalle completo de fuentes, fechas de consulta y limitaciones
en [`docs/FUENTES-Y-DATOS.md`](docs/FUENTES-Y-DATOS.md).

> Demo administrativa y de capacitación: no diagnostica equipos reales ni
> prescribe intervenciones; los reportes no se envían a ningún sistema
> corporativo.

## Tecnologías

- Three.js (r160, vía CDN con import map) + OrbitControls
- HTML5, CSS moderno y JavaScript ES modules
- GitHub Pages para publicación estática
