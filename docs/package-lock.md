# package-lock.json

Este archivo generado por npm fija el árbol de dependencias resuelto, incluidas las versiones transitivas, para que las instalaciones sean consistentes entre máquinas. No exporta código ni debe editarse manualmente.

## Uso

- `npm install` actualiza o crea el lockfile cuando cambian las dependencias.
- `npm ci` instala exactamente el árbol registrado y es apropiado para despliegues reproducibles.
- La lista de dependencias directas y comandos está en [`package.json`](./package.md).

No se documentan paquetes internos de `node_modules`; el lockfile solo conserva las versiones que npm necesita para reproducir la instalación.
