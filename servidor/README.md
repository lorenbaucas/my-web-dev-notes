[← Inicio](../README.md) · **Paso 5 de 6: desplegar la API en un VPS**

# Servidor (Docker + Traefik)

Para la [API de Prisma](../prisma/README.md), ya [subida a GitHub](../github/README.md). Las webs van a [Cloudflare](../cloudflare/README.md).

```text
Visitante → Cloudflare → Traefik :443 → API → PostgreSQL
```

Necesitas un VPS con Ubuntu y tu dominio en Cloudflare.

## 5.1 Conectar y preparar

En Windows: `ssh usuario@IP` en PowerShell, o [Bitvise](https://www.bitvise.com/ssh-client) para tener también SFTP.

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 git curl unzip ufw fail2ban
sudo systemctl enable --now docker
sudo usermod -aG docker $USER      # cierra la sesión y vuelve a entrar
docker run --rm hello-world
```

El grupo `docker` equivale a ser administrador: solo para usuarios de confianza. El servidor no necesita Node: va dentro de las imágenes.

## 5.2 SSH

Primero crea tu clave (`ssh-keygen -t ed25519`), copia la `.pub` a `~/.ssh/authorized_keys` y **comprueba que entras con ella en otra ventana**.

```bash
sudo nano /etc/ssh/sshd_config.d/00-hardening.conf
```

```text
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```

```bash
sudo sshd -t && sudo systemctl restart ssh
sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication'
```

El nombre `00-` importa: en SSH gana el primer valor, y muchas imágenes de nube traen un archivo que activa las contraseñas.

Fail2ban: copia [`jail.local`](archivos/jail.local) a `/etc/fail2ban/jail.local`, ejecuta `sudo systemctl restart fail2ban` y `sudo fail2ban-client status sshd`.

## 5.3 Cortafuegos

> **Docker se salta UFW.** Los puertos publicados con `ports:` quedan abiertos aunque UFW diga que no.

- Usa el **cortafuegos del proveedor** (Hetzner, OVH, AWS…): 22 para tu IP; 80 y 443 solo para los [rangos de Cloudflare](https://www.cloudflare.com/ips/).
- UFW sigue sirviendo para el resto: `sudo ufw allow OpenSSH && sudo ufw enable`.
- Alternativa sin abrir 80 ni 443: **Cloudflare Tunnel** (`cloudflared` como un contenedor más).

## 5.4 Archivos en el servidor

```bash
sudo mkdir -p /opt/web
sudo chown -R $USER: /opt/web
cd /opt/web
mkdir certs dynamic
```

| Copiar de `servidor/archivos/` | A `/opt/web/` | Cambiar |
|---|---|---|
| [`docker-compose.yml`](archivos/docker-compose.yml) | `docker-compose.yml` | El dominio |
| [`dynamic/tls.yml`](archivos/dynamic/tls.yml) | `dynamic/tls.yml` | Nada |

Puedes copiarlos con el SFTP de Bitvise o con `scp`.

Clona la API dentro. Si el repo es privado, crea antes una clave con `ssh-keygen -t ed25519` y añade la `.pub` en el repo → **Settings → Deploy keys**.

```bash
git clone git@github.com:TU_USUARIO/mi-api.git /opt/web/api
```

Crea `/opt/web/.env` (contraseña solo con letras y números):

```bash
DB_PASSWORD=una_clave_larga_y_aleatoria
ALLOWED_ORIGINS=https://app.midominio.com
```

## 5.5 DNS y certificado

1. DNS: registro `A` `api` → IP del servidor, **Proxied** (nube naranja).
2. **SSL/TLS → Overview → Full (strict)**. Nunca *Flexible*.
3. **SSL/TLS → Origin Server → Create Certificate**.
4. Pega el resultado en `certs/cert.pem` y `certs/key.pem`, y `chmod 600 certs/*.pem`.

## 5.6 Arrancar

```bash
cd /opt/web
docker compose up -d --build
docker compose logs -f api
```

La API aplica las migraciones al arrancar. Usuario inicial:

```bash
docker compose exec -e SEED_PASSWORD='una_clave_fuerte' api node src/seed.ts
```

## 5.7 Actualizar

```bash
cd /opt/web/api && git pull
cd .. && docker compose up -d --build api
```

Para que se haga solo en cada push:

1. Copia [`deploy.yml`](archivos/deploy.yml) en tu repo de la API como `.github/workflows/deploy.yml`.
2. Crea una clave solo para esto (`ssh-keygen -t ed25519 -f deploy_key`) y añade la `.pub` a `~/.ssh/authorized_keys` del servidor.
3. En el repo: **Settings → Secrets and variables → Actions** → `SSH_HOST`, `SSH_USERNAME`, `SSH_PRIVATE_KEY`.

## Mantenimiento

```bash
sudo apt update && sudo apt upgrade -y
docker compose pull && docker compose up -d
docker system df
```

Copia de la base de datos, para guardar fuera del servidor:

```bash
docker compose exec -T postgres pg_dump -U postgres mydb | gzip > copia-$(date +%F).sql.gz
```

## Opcional: servir aquí también una web de Vite

Solo si no quieres Cloudflare. Clona la web en `/opt/web/web`, copia dentro el [`Dockerfile` y `.dockerignore`](archivos/web) y añade a `docker-compose.yml`, dentro de `services`:

```yaml
web:
  build: ./web
  restart: unless-stopped
  networks: [web]
  labels:
    - traefik.enable=true
    - traefik.http.routers.web.rule=Host(`app.midominio.com`)
    - traefik.http.routers.web.entrypoints=websecure
    - traefik.http.routers.web.tls=true
    - traefik.http.services.web.loadbalancer.server.port=3000
```

`serve` no lee `_headers`: pon esas cabeceras en Cloudflare (**Rules → Transform Rules**).

## Errores típicos

| Problema | Revisar |
|---|---|
| 521 | Traefik parado o el cortafuegos bloquea a Cloudflare |
| 525 / 526 | Certificado ausente, caducado o sin ese dominio |
| 404 de Traefik | `Host(...)` no coincide o falta `traefik.enable=true` |
| 502 | El contenedor está caído o el puerto de la etiqueta no es el suyo |

## Lista final

- [ ] Entras con clave SSH; sin root ni contraseñas
- [ ] Cortafuegos del proveedor configurado
- [ ] Solo Traefik publica 80 y 443
- [ ] DNS proxied y SSL en *Full (strict)*
- [ ] Copias de seguridad probadas restaurando
