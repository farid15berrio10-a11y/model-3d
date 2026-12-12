# Model 3D — Bomba ACT-014 + Motor ACT-012 y gestión de fallas

Dos modelos 3D funcionales e interactivos, **separados por pestañas**:
**ACT-014 · Bomba** (centrífuga end-suction con voluta, rodete, sello y
rodamiento) y **ACT-012 · Motor** (trifásico TEFC aleteado con ventilador y
caja de terminales), dentro de un **sistema de gestión y reporte de fallas
industriales**: la falla simulada del rodamiento de la ACT-014 se resalta en
rojo intermitente, al hacer clic en cualquier componente la cámara se enfoca
en él y se muestra su ficha (activo, falla simulada, ficha técnica,
documentación, precio/proveedores en COP, disponibilidad e historial).
Incluye marcha/parada y velocidad simuladas, reporte de fallas con
evidencias adjuntas y consulta de estado persistida en el navegador. Los
códigos ACT-012/ACT-014 son etiquetas de la demo (datos simulados declarados).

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

- **Dos modelos 3D por pestañas:** ACT-014 (voluta, rodete de bronce, sello,
  rodamiento y eje con medio acople, sobre su propia bancada) y ACT-012
  (carcasa aleteada, ventilador con rejilla, caja de terminales y eje con
  chaveta y medio acople, sobre su propia bancada), con orbitar/zoom,
  enfoque por pieza al hacer clic, vista explotada por modelo, rayos X
  (carcasa transparente) y etiquetas según la pestaña activa.
- **Operación simulada:** encendido/apagado y velocidad 0–3600 rpm desde la
  barra inferior; el rotor gira con inercia y el flujo responde a la velocidad.
- **Falla simulada (rodamiento ACT-014):** pulso rojo intermitente, etiqueta
  «Rodamiento · FALLA», vibración y temperatura del alojamiento elevadas
  (simulado) y alerta con acceso directo a la pieza.
- **Ficha por pieza:** activo (ACT-014/ACT-012/conjunto), nombre, estado,
  falla simulada, ficha técnica, documentación enlazada, precio y proveedores
  verificables en COP, disponibilidad e historial de mantenimiento.
- **Reportes:** crear (pieza precargada, tipo, prioridad, autor, descripción y
  evidencias adjuntas), folio automático `F-AAAA-NNNN`, consultar con
  búsqueda/filtros, detalle con historial de estados y evidencias, avanzar
  estado (Recibido → En revisión → En atención → Cerrado) y eliminar.
  Persistencia solo en el navegador (`localStorage`), sin servidor.

## Datos simulados y verificados

Los códigos ACT-014/ACT-012, la condición, el historial y los reportes semilla
son **simulados** y están etiquetados así en la interfaz. La ficha y los
precios del rodamiento **SKF 6206-2RS1** ($42.200 COP en ABC Rodamientos) y
los motores comparables **WEG 25 HP/3600 rpm** para el ACT-012
($8.553.582 COP en Transformotor; $8.910.700 COP en Exhibir Equipos) provienen
de fuentes públicas verificables; son referencias de mercado, no equivalencia
con los activos simulados. Las referencias de diseño (KSB Etanorm para la
bomba y catálogo WEG W21 para el motor) también están enlazadas en las fichas
y en [`docs/FUENTES-Y-DATOS.md`](docs/FUENTES-Y-DATOS.md).

> Demo administrativa y de capacitación: no diagnostica equipos reales ni
> prescribe intervenciones; los reportes no se envían a ningún sistema
> corporativo.

## Tecnologías

- Three.js (r160, vía CDN con import map) + OrbitControls
- HTML5, CSS moderno y JavaScript ES modules
- GitHub Pages para publicación estática
