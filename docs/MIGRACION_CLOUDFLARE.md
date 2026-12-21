# Migración a Cloudflare (rama migracion-cloudflare)

## Pendiente
1. Cuenta de Cloudflare con Workers Paid (el Worker pesa 5,4 MB comprimido; el plan gratis admite 3).
2. `npx wrangler login` y `npx wrangler r2 bucket create nebbuler-cache`.
3. Cargar secretos con `wrangler secret`. OpenNext incluye en el paquete lo que haya en `.env*` al compilar: apartar `.env.local` y compilar solo con las `NEXT_PUBLIC_*`.
4. Publicar en la dirección temporal *.workers.dev SIN activar los cron hasta apagar los de Vercel (se duplicarían correos y publicaciones).
5. Probar inicio de sesión (agregar la URL temporal a las redirecciones de Supabase), formularios y correo.
6. Agregar nebbuler.com en Cloudflare, copiar los registros de abajo, cambiar los nameservers en el registrador.
7. Cancelar Vercel Pro.

## Registros DNS actuales (copia del día de la migración)
| Nombre | Tipo | Valor |
|---|---|---|
| @ | MX | `10 mx.zoho.com.` |
| @ | MX | `20 mx2.zoho.com.` |
| @ | MX | `50 mx3.zoho.com.` |
| @ | TXT | `"v=spf1 include:zohomail.com ~all"` |
| @ | TXT | `"resend-domain-verification=a7c9587c74e126cd352e96d3276a31fc"` |
| @ | TXT | `"zoho-verification=zb93501520.zmverify.zoho.com"` |
| _dmarc | TXT | `"v=DMARC1; p=none;"` |
| zoho._domainkey | TXT | `"v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCgsm4H7Nr1sJXZxeJ+0v7+JeneknRJTYyOJ307O6L5UiwWBGvywi0wBTwKXfSUJthzZbT222dnVsplP863AhtY00TZ160AjKZfYmifesmQbUmEQt2ZBIbVnyrdpADWSnXuOyPY0KEp8KI5iBobjYjcH4s3LE1mXBWACQXGgqUxKwIDAQAB"` |
| resend._domainkey | TXT | `"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCzv7iRfy/sPCoqBqaXsW4sbgj9M5yqRh2PAROrV3xSXUW6FMGK5RUZnSJ9RtebkqjsNRpVUdKpUvPvXK2pDGpFtbrrxMguZFiVFIHp1l11xfLOkEhm+6MSr14qWdG/2WyzC6M1WL1NcB6+nEWkfOnUWjSk/5XfdyFNuSzf/cpAmQIDAQAB"` |
| send | CNAME | `send.forge.rmta.net.` |
| rsend | CNAME | `rsend.forge.rmta.net.` |
