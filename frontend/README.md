# Interface Scholar

Interface React en français pour le backend Jakarta EE `scholar-rest-soap`.

## Run locally

1. Start the backend on WildFly as described in `../backend/README.md`.
2. Install and start the frontend:

```bash
npm install
npm run dev
```

The app opens at `http://localhost:5173` and uses:

```text
http://localhost:8080/school-rest-jax-rs/api
```

To point to another backend, copy `.env.example` to `.env` and change
`VITE_API_URL`.

## Fonctionnalités

- Tableau de bord et indicateurs en temps réel
- Gestion complète des étudiants et des matières
- Notes saisies et affichées sur 20 avec conversion vers le backend
- Moyennes, classements et recherche
- Téléchargement d’un bulletin PDF individuel depuis la liste des étudiants
- Interface responsive
