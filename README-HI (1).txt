SRK PAYROLL — INSTALLABLE WEB APP (PWA)

GitHub Pages par upload karne ke liye is folder ke andar ki sabhi files/folders ko repository ke ROOT me upload karein:
- index.html
- manifest.webmanifest
- sw.js
- icons/srk-192.png
- icons/srk-512.png

IMPORTANT:
1. GitHub Pages par HTTPS URL khulna chahiye.
2. Pehli baar internet ke saath website open karein aur load hone dein. Service worker app shell aur static libraries cache karega.
3. Android Chrome me INSTALL APP button dabayein. Agar button na dikhe to Chrome menu (⋮) > Install app / Add to Home screen.
4. Install hone ke baad SRK Payroll icon se app khulega. Website update karne par naya index.html aur sw.js upload karein; online kholne par cache update hoga.

OFFLINE LIMIT:
Yeh PWA app shell ko offline khol sakta hai aur browser me pehle se cached local data dikhane me madad karta hai. Supabase login, naye cloud records, aur poore payroll ke offline INSERT/UPDATE/DELETE ko automatic sync karne ka complete outbox is package me abhi implement nahi hai. Fresh login ke liye internet chahiye. Offline changes ko cloud-synced na samjhein. Payroll API/auth responses ko service worker me jaanbujhkar cache nahi kiya gaya hai.

SECURITY:
Supabase publishable key browser me hi rahe; service-role key kabhi HTML me na rakhein. RLS policies zaroori hain.


NAYI GITHUB REPOSITORY BANANE KE LIYE:
1. ZIP extract karein.
2. Extract hue folder ke ANDAR ki sabhi files aur icons folder ko repository ke root mein upload karein.
3. Main HTML file ka naam bilkul index.html (small i) hi rakhein.
4. GitHub repository Settings > Pages > Deploy from a branch > main > /(root) select karein.
5. Save karein aur Actions mein pages build and deployment par green tick aane dein.
6. Website pehli baar internet ke saath kholen.
Is ZIP mein sirf ek index.html hai. Index.html ya index .html ki duplicate copy nahi hai.
