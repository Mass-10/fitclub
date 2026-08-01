# TODO — Correction "failed to fetch" à la connexion ✅

## Contexte
- Frontend : `Final_Project_Front-end`
- Backend : `fitclub-backend`
- Symptôme : `failed to fetch` au login
- Cause racine :
  1. `.env` frontend utilise `VITE_API_URL` au lieu de `VITE_API_BASE_URL` (lu par `src/lib/api.ts`)
  2. CORS backend trop restrictif (seul `https://fitclub-azure.vercel.app` autorisé)

## Étapes
- [x] 1. Corriger le CORS dans `fitclub-backend/src/app.js` (autoriser localhost + sous-domaines Vercel)
- [x] 2. Corriger `Final_Project_Front-end/.env` : `VITE_API_BASE_URL=https://fitclub-86rp.onrender.com/api`
- [x] 3. Mettre à jour `CLIENT_URL` dans `fitclub-backend/.env` (ajouter origines localhost)
- [x] 4. Nettoyer les fichiers temporaires de diagnostic
- [x] 5. Vérifier la configuration finale

## Résumé des changements

### `fitclub-backend/src/app.js` — CORS amélioré
- Ajout de `isLocalhostOrigin()` : accepte `localhost` et `127.0.0.1` sur n'importe quel port
- Ajout de `isVercelPreviewOrigin()` : accepte tout sous-domaine `*.vercel.app`
- La logique combine les origines listées dans `CLIENT_URL` + les règles automatiques

### `Final_Project_Front-end/.env` — Variable corrigée
- Avant : `VITE_API_URL=https://fitclub-86rp.onrender.com/api` (ignorée par le code)
- Après : `VITE_API_BASE_URL=https://fitclub-86rp.onrender.com/api` (utilisée par `src/lib/api.ts`)

### `fitclub-backend/.env` — CLIENT_URL élargie
- Ajout des origines : `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:5174`, `http://localhost:5175`
