# N.A. Structures : pages statiques

Toutes les pages du site (accueils, dont `accueil-anatomy.html`, et pages intérieures), servies par Nginx dans Docker.

Un push sur `main` vérifie les liens et teste l'image (`.github/workflows/check.yml`). Ce dépôt ne déploie rien.

## En local

```
docker compose up -d --build
```

puis ouvrir http://127.0.0.1:8098
