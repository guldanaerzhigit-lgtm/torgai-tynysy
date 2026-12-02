# Торғай тынысы — электронды газет мұрағаты

## Стек
React + Vite, Firebase Authentication, Firestore және Cloudflare R2 Worker.

## Жергілікті іске қосу
1. `.env.example` файлын `.env` деп көшіріп, Firebase Web App мәндерін енгізіңіз.
2. `npm install`
3. `npm run dev`

## Firebase баптауы
- Firebase Console ішінде Authentication → Email/Password провайдерін қосыңыз.
- Firestore Database жасаңыз және `firestore.rules` ережелерін жариялаңыз.
- Әр қызметкерге Firebase Authentication аккаунтын жасаңыз және email мекенжайын растатыңыз.
- Сенімді компьютерде Firebase Admin SDK credentials баптаңыз. Service account JSON файлын GitHub-қа жүктемеңіз.
- Рөл тағайындау: `node scripts/set-admin.mjs email@example.com superadmin`, немесе `editor`, `archivist`, `viewer`.
- Рөлді алып тастау: `node scripts/set-admin.mjs email@example.com remove`.
- Рөл өзгергеннен кейін пайдаланушы аккаунттан шығып, қайта кіруі керек.

### Рөлдер
- `superadmin` — толық қолжетімділік, сайт баптаулары және барлық бөлімдер.
- `editor` — жаңалықтар мен мақалаларды жариялау/өшіру.
- `archivist` — газет PDF-терін және тарихи фотосуреттерді жүктеу/өшіру.
- `viewer` — тек оқу статистикасын көру.

Custom Claims тек Firebase Admin SDK арқылы серверден беріледі. Клиент браузерінен рөл беруге болмайды.

## Cloudflare R2 Worker
1. `torgai-tynysy-files` атты R2 bucket жасаңыз.
2. `worker/wrangler.toml` ішіндегі Firebase project ID мен ALLOWED_ORIGINS мәндерін ауыстырыңыз.
3. `cd worker && npm install`
4. `npx wrangler deploy`
5. Worker URL-ін root `.env` ішіндегі `VITE_UPLOAD_API_URL` мәніне енгізіңіз және Pages environment variables ішіне де қосыңыз.

Worker Firebase ID token-ді тексеріп, файл түрі бойынша рөлді сервер жағында шектейді. Файлдар R2-де `archive/`, `history/`, `articles/`, `site/` қалталарына бөлінеді. Бұрынғы `issues/` файлдарын архив қызметкері және бас әкімші өшіре алады.

## Cloudflare Pages
Build command: `npm run build`
Build output: `dist`

## Қауіпсіздік
- `.env`, service-account JSON және құпия кілттерді GitHub-қа жүктемеңіз.
- Firestore рұқсаттары `firestore.rules` арқылы тексеріледі.
- Custom Claims тек сенімді Admin SDK ортасынан беріледі.

## Редакциялық портал мүмкіндіктері
- Жаңалықтарды санаттар бойынша көрсету және редактордың жаңа мақала жариялауы.
- Мақаланың жеке оқылым көрінісі: `?article=<id>` сілтемесімен ашылады.
- Газет архивінде жыл және ай бойынша сүзгі, іздеу және PDF ішінен мәтін іздеу.
- Оқырман пікірлері алдымен `pending` күйінде сақталады; редактор мақұлдағаннан кейін ғана жарияланады.
- Мақала қаралымдары `articleViews` коллекциясында есептеледі.
- Telegram автоматты жариялауы бөлек Cloudflare Worker арқылы іске асады; бот токені браузерде сақталмайды.

### Telegram Worker орнату
1. `workers/telegram` каталогына өтіп, `npm install` орындаңыз.
2. Cloudflare аккаунтында `torgai-tynysy-telegram` Worker deploy жасаңыз: `npx wrangler deploy`.
3. Worker Settings → Variables and Secrets ішінде `TELEGRAM_BOT_TOKEN` және `TELEGRAM_CHANNEL` мәндерін Secret ретінде орнатыңыз.
4. `wrangler.toml` ішіндегі `ALLOWED_ORIGINS` мәніне сайттың нақты доменін жазыңыз.
5. Cloudflare Pages environment variables және жергілікті `.env` ішіне `VITE_TELEGRAM_API_URL` ретінде жаңа Worker URL-ін енгізіңіз.
6. Telegram ботын арнаға әкімші етіп қосыңыз. Содан кейін әкімші панеліндегі Telegram бөлімінде арнаны және автоматты жариялауды қосыңыз.

Ескерту: Telegram автоматты жариялауы Worker бөлек deploy жасалып, Secrets орнатылғаннан кейін ғана жұмыс істейді. Firestore-ға бот токенін енгізбеңіз.

## Оқырман қауымдастығы және редакциялық жұмыс
- `CommunityPortal`: оқырманнан жаңалық/ақпарат қабылдау, Торғай картасы, авторлар тізімі, мақала іздеу және таңдаулылар, онлайн сауалнама.
- `CommunityAdmin`: оқырман өтінімдерін мақұлдау/қабылдамау, редакциялық күнтізбеге мақала жоспарлау, жоспарланған материалды қолмен жариялау, сауалнама құру/жабу.
- Firestore коллекциялары: `readerSubmissions`, `polls`, `pollVotes`.
- Оқырман таңдаулылары браузердің localStorage ішінде сақталады.
- Жоспарланған материалдар автоматты жарияланбайды; редактор оларды белгіленген уақытта панельден жариялайды.
- Telegram интеграциясы уақытша өзгеріссіз қалдырылды.
