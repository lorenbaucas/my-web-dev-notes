[← Inicio](../README.md)

# pnpm, formato, variables y PowerShell

## pnpm

```bash
npm install -g pnpm@latest       # instalarlo (Node 26 ya no trae Corepack)
pnpm self-update                 # actualizarlo
pnpm install                     # instalar dependencias
pnpm add paquete                 # -D para desarrollo
pnpm remove paquete
pnpm dlx paquete                 # ejecutar sin instalar
pnpm outdated
pnpm update --latest             # sube también versiones mayores: revisa después
pnpm audit
```

- **`packageManager`** en `package.json` fija la versión en tu equipo y en CI.
- **`pnpm-lock.yaml`** se sube a Git siempre.
- **`allowBuilds`** (en `pnpm-workspace.yaml`): pnpm no ejecuta scripts de instalación sin permiso.
- pnpm evita por defecto versiones publicadas hace menos de un día. Si necesitas una: `minimumReleaseAgeExclude`.
- **Vulnerabilidad en una dependencia indirecta:** primero actualiza. Si el paquete padre no la pide aún, `overrides`, y quítalo cuando sobre.

## Prettier y ESLint

Prettier da formato; ESLint busca errores.

```bash
pnpm run format          # corrige
pnpm run format:check    # solo comprueba (CI)
pnpm run lint
```

En VS Code, **Format On Save** con Prettier como formateador por defecto.

## `.env`

| Dónde | Archivo | Público en el navegador |
|---|---|---|
| Astro | `.env` | Solo `PUBLIC_*` |
| Vite | `.env` | Solo `VITE_*` |
| Worker | `.dev.vars` | Nada |
| Node | `.env` | Nada |

Nunca subas secretos. Sube un `.env.example` con las claves vacías. Si uno se cuela en Git, **cámbialo**: borrar el commit no basta.

## PowerShell

```powershell
Get-ChildItem -Force                       # ver ocultos
Remove-Item -Recurse -Force node_modules
Copy-Item .env.example .env
curl.exe -I https://midominio.com          # curl de verdad, no el alias
ssh usuario@IP
```

Si PowerShell bloquea `pnpm` («la ejecución de scripts está deshabilitada»):

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Si instalaste con `npm` por error, borra `node_modules` y `package-lock.json` y haz `pnpm install`.
