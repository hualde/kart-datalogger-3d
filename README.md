# LASARTE · Kart Data Logger — Visor 3D

Visor 3D interactivo con vista explosionada del cronómetro / data logger para kart **LASARTE**.

**Web:** https://hualde.github.io/kart-datalogger-3d/

## Qué muestra

- **Versiones:** del `v0.0` al `v1.5.5`. La placa actual es la `v1.5.5`, con la carcasa `v1.5.6`.
- **Ensamblaje completo:**
  - carcasa frontal y tapa trasera (SLS 3201PA-F);
  - 4 botones cautivos ▲ / ▼ / OK / ON;
  - lámina frontal con el logo LASARTE;
  - pantalla LCD de 3,4", PCB de 4 capas con sus 178 componentes, batería, antena GNSS y conectores Binder IP67.
- **Herramientas:** despiece, rayos X, LEDs de cambio de marcha y vistas predefinidas.
- **Tablas:** comparativa de costes y precios reales de JLCPCB y JLC3DP.

## Origen

Los ficheros se generan en el repositorio de diseño [`hualde/kart-datalogger`](https://github.com/hualde/kart-datalogger), carpeta `docs/`, y se copian aquí tal cual. No hay que editarlos en este repo.

| Fichero | Contenido |
|---|---|
| `index.html`, `styles.css`, `app.js` | Visor (Three.js). `app.js?v=N` en `index.html` sirve para forzar la recarga de la caché. |
| `assets/v15/` | Mallas de la carcasa `v1.5.6` y texturas de la PCB `v1.5.5` |
| `assets/v0` … `assets/v14` | Versiones anteriores |
| `assets/*.png` | Logo LASARTE y damero lima (`#BEF20A`) de la lámina |
