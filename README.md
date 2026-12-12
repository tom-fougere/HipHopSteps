# Steps — Répertoire de pas hip-hop

Steps aide à retrouver le nom ou le style d’un pas de hip-hop/new-style et à se remémorer le geste pour s’entraîner. Les fiches privilégient une explication courte en français et, quand elle est disponible, une illustration centrée sur le mouvement à retenir.

Le répertoire sert d’abord à l’entraînement personnel de son créateur. Il est aussi destiné à son groupe de danse amateur, comme aide-mémoire entre les séances. Le catalogue s’enrichit progressivement.

## Consulter et partager

Sous Windows, double-clique sur [Ouvrir-HipHopSteps.cmd](Ouvrir-HipHopSteps.cmd). Avec Python 3, le lanceur démarre le site et l’ouvre dans ton navigateur. Garde la fenêtre du lanceur ouverte pendant la consultation.

Tu peux aussi démarrer le site depuis le dossier du projet.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Avec cette commande, ouvre [le site local](http://127.0.0.1:8000/). Dans les deux cas, le navigateur charge automatiquement `HipHopStepsList.json` par HTTP. Si tu ouvres directement `index.html`, sélectionne le JSON à la demande du navigateur. La recherche accepte le nom d’un pas et ses alias. Les polices externes et les liens vidéo nécessitent une connexion.

Pour partager le site, choisis d’abord si le lien doit être public ou réservé au groupe, puis retiens un hébergement adapté à cette visibilité.

## Contribuer

- [Liste des pas et préférences](docs/liste-des-pas.md)
- [Liste des pas sélectionnés](HipHopStepsList.json)
- [Guide pour ajouter un pas](docs/ajouter-un-pas.md)
- [Consignes de travail pour l’agent](AGENTS.md)
