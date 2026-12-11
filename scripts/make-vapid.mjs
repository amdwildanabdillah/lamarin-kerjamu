// Membuat kunci VAPID untuk Web Push. Salin hasilnya ke .env.local dan Vercel (jangan di-commit).
import * as webpush from "web-push";
const k = webpush.generateVAPIDKeys();
console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nVAPID_SUBJECT=mailto:emailmu@contoh.com\nCRON_SECRET=${crypto.randomUUID()}`);
