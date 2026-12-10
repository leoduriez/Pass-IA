# PASS-IA — déploiement sur Vercel

Structure :
- `public/` : le site (index.html, PWA : manifest, service worker, icônes)
- `api/analyse.js` : fonction serveur qui appelle Mistral AI (route `/api/analyse`)
- `vercel.json` : en-têtes pour le service worker et le manifest

## Option 1 — Sans ligne de commande (GitHub)
1. Créez un dépôt GitHub et envoyez-y le contenu de ce dossier.
2. Sur vercel.com : **Add New… > Project**, importez le dépôt.
3. Framework Preset : **Other**. Laissez Build Command et Output Directory vides (Vercel sert `public/`).
4. **Environment Variables** : ajoutez `MISTRAL_API_KEY` = votre clé (console.mistral.ai > API Keys).
5. **Deploy**. Chaque `git push` redéploie automatiquement.

## Option 2 — En ligne de commande
```
npm i -g vercel
cd PASS-IA-Vercel
vercel                      # premier déploiement (aperçu)
vercel env add MISTRAL_API_KEY production
vercel --prod               # mise en production
```

## Vérifier
- Ouvrez l'URL fournie : le site s'affiche, et le bouton « Installer » propose l'installation PWA (HTTPS fourni par Vercel).
- Profil IA > importer un CV > lancer l'analyse : la requête part vers `/api/analyse` puis Mistral.
- En cas d'erreur, consultez Vercel > Project > Logs. « 500 MISTRAL_API_KEY » = variable absente ; pensez à redéployer après l'avoir ajoutée.

## Sécurité
La clé Mistral reste sur le serveur Vercel : elle n'apparaît jamais dans le code du navigateur. Ne la mettez pas dans `index.html` ni dans le dépôt.

