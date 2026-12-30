[← Inicio](../README.md) · **Paso 6 de 6: buscadores**

# Publicar en buscadores

Para webs públicas ya [desplegadas](../cloudflare/README.md) con su dominio definitivo.

## 6.1 Antes de avisar a nadie

Comprueba en el dominio real:

- [ ] `https://midominio.com/` carga con HTTPS y `http://` redirige.
- [ ] `/robots.txt` apunta al sitemap con **tu** dominio.
- [ ] `/sitemap-index.xml` (Astro) o `/sitemap.xml` (Vite) abre.
- [ ] Una ruta inventada muestra la 404 (Astro: con estado 404).
- [ ] Cada página tiene `title`, `description` y `canonical` ([SEO](seo.md)).
- [ ] No ha quedado ningún `noindex` donde no toca.

## 6.2 Google Search Console

1. Entra en [search.google.com/search-console](https://search.google.com/search-console) → **Añadir propiedad**.
2. Elige **Dominio** (cubre `http`, `https`, `www` y subdominios).
3. Verifica con el registro `TXT` que te da: Cloudflare → tu dominio → **DNS → Records → Add record** (Type `TXT`, Name `@`). No lo borres después.
4. **Sitemaps** → pega la URL completa `https://midominio.com/sitemap-index.xml` → **Enviar**.
5. **Inspección de URLs** → pega la portada → **Solicitar indexación**.

### ¿`sitemap-index.xml` o `sitemap-0.xml`?

`@astrojs/sitemap` genera dos:

```text
sitemap-index.xml        ← índice: solo lista otros sitemaps
└── sitemap-0.xml        ← las URLs de tus páginas
    sitemap-1.xml        ← aparece al pasar de 45.000 URLs
```

| Si envías | Qué pasa |
|---|---|
| `sitemap-index.xml` | Google descubre todos los hijos, también los futuros. **Es el que hay que enviar** |
| `sitemap-0.xml` | Funciona hoy, pero si aparece `sitemap-1.xml` no lo verá por aquí |

En Vite solo hay un `sitemap.xml`: envía ese.

Si justo después de enviarlo pone **«No se ha podido obtener»**, abre la URL en el navegador. Si carga, suele arreglarse solo en unos días: no lo reenvíes sin parar.

Enviar no garantiza indexar: puede tardar de días a semanas. Google **no** usa IndexNow.

## 6.3 Bing Webmaster Tools

Su índice también alimenta a DuckDuckGo y otros buscadores.

1. [bing.com/webmasters](https://www.bing.com/webmasters) → inicia sesión.
2. **Import from Google Search Console**: trae el sitio ya verificado y sus sitemaps.
3. Sin importar: **Add site** y verifica por `CNAME`, XML o metaetiqueta.
4. **Sitemaps → Submit sitemap** → `https://midominio.com/sitemap-index.xml`.

## 6.4 Brave Search

Brave tiene índice propio y no tiene consola ni sitemaps: abre [search.brave.com/submit-url](https://search.brave.com/submit-url), pega `https://midominio.com/` y envía. Repítelo con las páginas importantes.

## 6.5 IndexNow

Avisa al momento a Bing, Yandex, Seznam, Naver y otros de que hay URLs nuevas o cambiadas.

### Descargar la clave

1. Abre [bing.com/indexnow/getstarted](https://www.bing.com/indexnow/getstarted).
2. **Generate** → icono de descarga: obtienes `<clave>.txt`.
3. Muévelo a `public/` sin cambiar ni el nombre ni el contenido.

O créala tú en PowerShell, desde la raíz del proyecto:

```powershell
$clave = [guid]::NewGuid().ToString("N")
Set-Content ".\public\$clave.txt" $clave -NoNewline
```

4. `git push` o `pnpm run deploy`.
5. Comprueba que `https://midominio.com/<clave>.txt` muestra la clave.

La clave no es secreta: está publicada a propósito.

### Enviar desde PowerShell

Cambia las tres primeras líneas y pega el bloque entero. Lee el sitemap, envía todas las URLs y **reintenta hasta recibir 200 o 202**:

<!-- indexnow -->
```powershell
$dominio = "midominio.com"
$clave   = "TU_CLAVE"
$sitemap = "https://$dominio/sitemap-index.xml"   # En Vite: /sitemap.xml

function Get-Urls($url) {
  $xml = [xml]::new()
  $xml.Load($url)
  if ($xml.sitemapindex) { $xml.sitemapindex.sitemap.loc | ForEach-Object { Get-Urls $_ } }
  else { $xml.urlset.url.loc }
}
$urls = @(Get-Urls $sitemap)
$body = @{ host = $dominio; key = $clave; keyLocation = "https://$dominio/$clave.txt"; urlList = $urls } | ConvertTo-Json
Write-Host "Enviando $($urls.Count) URLs"

do {
  try { $codigo = [int](Invoke-WebRequest https://api.indexnow.org/indexnow -Method Post -ContentType "application/json; charset=utf-8" -Body $body -UseBasicParsing).StatusCode }
  catch { $codigo = [int]$_.Exception.Response.StatusCode }
  Write-Host "IndexNow: $codigo"
  if ($codigo -in 400, 422) { break }   # Reintentar no lo arregla
  if ($codigo -notin 200, 202) { Start-Sleep -Seconds 15 }
} until ($codigo -in 200, 202)
```

Se corta con `Ctrl+C`.

| Código | Significado | Qué hacer |
|---|---|---|
| 200 | Recibido | Nada |
| 202 | Recibido; la clave se está validando | Nada |
| 400 | Petición mal formada | Revisa el JSON |
| 403 | No encuentra la clave | Abre el `.txt` en el navegador; si acabas de desplegar, espera |
| 422 | URLs de otro dominio o clave inválida | Revisa `host` y las URLs (`www` o sin `www`) |
| 429 | Demasiadas peticiones | Espera |

Envíalo cuando cambie el contenido, no en bucle cada día. Alternativa automática: Cloudflare → **Caching → Configuration → Crawler Hints**, que usa IndexNow por ti.

## 6.6 Seguimiento

A la semana, en Search Console y Bing: **Indexación de páginas** (qué está fuera y por qué) y **Rendimiento** (búsquedas y clics).
