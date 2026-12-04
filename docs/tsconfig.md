# tsconfig.json

Este archivo configura el chequeo y la compilación TypeScript del código bajo `src/`. No exporta valores de ejecución; `tsc` interpreta sus opciones y emite JavaScript en `dist/`.

## Opciones principales

- `target: ES2022`: permite generar JavaScript para una versión moderna de Node.
- `module` y `moduleResolution: Node16`: seleccionan conjuntamente la semántica moderna de módulos de Node y evitan el modo `node10` obsoleto. Como `package.json` no declara `"type": "module"`, Node trata la salida como CommonJS.
- `rootDir: ./src` y `outDir: ./dist`: mantienen la estructura compilada separada del código TypeScript.
- `strict: true`: activa comprobaciones estrictas de tipos.
- `esModuleInterop: true`: facilita interoperabilidad de imports con paquetes CommonJS.
- `forceConsistentCasingInFileNames: true`: detecta diferencias de mayúsculas/minúsculas que podrían fallar en Linux.
- `skipLibCheck: true`: omite el chequeo de declaraciones de tipos de dependencias, sin desactivar el chequeo del código del proyecto.
- `resolveJsonModule: true`: permite importar JSON si el código lo requiere.
- `sourceMap: true`: genera mapas para depurar la salida compilada.
- `include` limita el programa a `src/**/*.ts`; `exclude` omite dependencias, salida y esquema Prisma.

El script que usa esta configuración es `build`, descrito en [`package.json`](./package.md).
