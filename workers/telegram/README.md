# Telegram publisher Worker

Бұл Worker сайттан жарияланған мақаланы Telegram арнасына қауіпсіз жібереді. Bot token ешқашан браузерге немесе Firestore-ға жазылмайды.

## Орнату

1. Cloudflare Workers-та осы каталогтан бөлек Worker ретінде deploy жасаңыз.
2. `npm install` және `npx wrangler deploy` орындаңыз.
3. Worker Settings → Variables and Secrets бөлімінде мына Secrets орнатыңыз:
   - `TELEGRAM_BOT_TOKEN` — BotFather берген бот токені.
   - `TELEGRAM_CHANNEL` — бот әкімші болған арна ID немесе @username.
4. `wrangler.toml` ішіндегі `ALLOWED_ORIGINS` мәніне нақты сайт доменін енгізіңіз.
5. Vite build environment-ке `VITE_TELEGRAM_API_URL` ретінде Worker URL-ін қосыңыз.

## Қауіпсіздік

- Endpoint Firebase ID token қолтаңбасын Google Secure Token JWKS арқылы тексереді.
- Email расталған және `superadmin` / `editor` рөлі бар қолданушылар ғана жариялай алады.
- Telegram токені тек Cloudflare Secret ішінде сақталады.
- Firestore-дағы Telegram баптауы тек арна мен автоматты жариялау қосқышын сақтайды.
