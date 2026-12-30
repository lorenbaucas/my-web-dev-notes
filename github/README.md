[← Inicio](../README.md) · **Paso 4 de 6: subir a GitHub**

# GitHub

Igual para Astro, Vite y la API. Necesitas una cuenta en [github.com](https://github.com).

## 4.1 Copiar los archivos

Copia **todo el contenido** de [`github/archivos/`](archivos) en la raíz de tu proyecto:

| Archivo | Para qué |
|---|---|
| `.gitignore` (reemplaza) | No subir dependencias, builds ni secretos |
| `.gitattributes` | Saltos de línea iguales en Windows y Linux. En la API ya existe: añade la línea |
| `.github/workflows/ci.yml` | Comprueba formato, lint y build en cada push |
| `.github/workflows/audit.yml` | Busca vulnerabilidades, en cada push y cada lunes |
| `.github/dependabot.yml` | Propone actualizaciones cada semana |

## 4.2 Comprobar antes de subir

```bash
pnpm run format
pnpm run lint
pnpm run build
```

## 4.3 Primer commit

```bash
git add .
git commit -m "primer commit"
git branch -M main
```

## 4.4 Crear el repositorio

1. En GitHub: **+ → New repository**.
2. Ponle nombre, marca **Private** y **no** añadas README ni `.gitignore`.
3. Copia la URL y ejecuta:

```bash
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

## 4.5 Revisar

En la pestaña **Actions** del repo, los flujos deben salir en verde. `pnpm-lock.yaml` tiene que estar subido.

## Día a día

```bash
git add .
git commit -m "qué he cambiado"
git push
```

Ramas, deshacer cambios y demás: [comandos de Git](comandos.md).

## Siguiente paso

| Tienes | Ve a |
|---|---|
| Web de Astro o Vite | [Paso 5: Cloudflare](../cloudflare/README.md) |
| API de Prisma | [Paso 5: Servidor](../servidor/README.md) |
