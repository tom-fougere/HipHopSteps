# Illustrer un pas

1. Découpe le geste en **2, 3 ou 4 moments clés** dans l’ordre où on les danse. Chaque imagette doit montrer clairement un appui, une position ou un déplacement.
2. Décris **une pose par imagette** dans `illustration.json`, puis génère les SVG avec le script (voir [Générer les SVG](#générer-les-svg)). Le script garde la même échelle et le même cadrage pour toute la séquence.
3. Range les fichiers `01.svg`, `02.svg`, etc. et un fichier `illustration.json` dans `illustrations/<id-du-pas>/`.

## Conventions graphiques

- **Toujours le même personnage.** Tête ronde, buste en rectangle arrondi, membres en barres avec genoux et coudes marqués. En vue de profil, un petit nez indique le sens du regard. En vue de face, deux yeux rappellent qu’on voit le danseur de face.
- **La meilleure vue pour le pas, une seule par séquence.** Pieds seuls vus de dessus (Heel Toe, Walk Out), bassin vu de dessus (Four Corners), de face (Bart Simpson) ou de profil (Steve Martin). En vue de dessus, le danseur regarde vers le haut de l’écran. En vue de face, son côté droit est à gauche de l’écran, comme une personne face à toi. En vue de dos, la tête est pleine et son côté gauche est à gauche de l’écran.
- **Couleur seulement sur les membres qui bougent.** Rouge `#af3e1d` toujours pour le côté droit, bleu `#185771` toujours pour le côté gauche. Le reste du corps est en noir.
- **Rond d’appui quand l’appui compte.** Il se place sur la zone du pied en contact avec le sol (talon, pointe ou pied à plat), dans la couleur de son côté. Évite les cercles autour des pieds.
- **Pas de surcharge.** La position précédente apparaît en pâle, seulement pour les membres qui viennent de bouger (traits pâles pour le corps, pointillés pour les pieds et le bassin). Une ou deux flèches au plus par imagette, seulement quand elles aident à comprendre la direction.
- Limite chaque séquence à 2, 3 ou 4 imagettes. Pour un mouvement symétrique, montre un seul côté et indique comment l’inverser dans la consigne.

## Générer les SVG

Les SVG ne se dessinent plus à la main. Chaque entrée de `frames` porte une clé `pose`, et le script dessine le personnage commun.

```powershell
python scripts/dessiner-imagettes.py illustrations/<id-du-pas>
```

Dans `illustration.json`, `pose_vue` choisit la vue : `face`, `dos`, `profil` ou `dessus`. Si le corps et les pieds comptent autant, `complement` ajoute une seconde rangée d’imagettes des mêmes moments, avec ses propres `view`, `pose_vue` et `frames` (sans titres). Avec `"boucle": true`, la première imagette garde la trace de la dernière.

- **Face et profil.** Le buste occupe le rectangle de 57 à 83 en x et de 34 à 66 en y, et la tête est centrée en (70, 23). Le sol est à y = 108 : une cheville posée est à y = 104, pour que le pied touche la ligne. Chaque membre (`bras_d`, `bras_g`, `jambe_d`, `jambe_g`) liste deux points : coude puis main, ou genou puis cheville. `pied_d` et `pied_g` donnent l’angle du pied en degrés (0 vers la droite de l’écran, 180 vers la gauche). `inclinaison` tourne le buste, `decalage` (`[dx, dy]`) déplace ensemble buste, bassin et tête, et `"trace_buste": true` laisse leur ancienne place en pointillé, `sens` (`droite` ou `gauche`) oriente le profil. De dos, `caches` liste les bras qui passent devant le buste : ils apparaissent en pointillé sur le dos. `regard` (`droite` ou `gauche`) ajoute un nez qui montre le sens du regard. Si un moment se lit mieux sous un autre angle, `vue` change la vue d’une seule imagette (avec `"trace": false`), et `view` annonce les deux vues.
- **Dessus.** `pieds.g` et `pieds.d` donnent `x`, `y`, `rot` et l’`appui` éventuel (`talon`, `pointe` ou `plat`). `pas` liste des petits pas numérotés dans une même imagette (`cote`, `x`, `y`, `rot`). `bassin` donne le centre du bassin et sa rotation éventuelle (`rot`, en degrés, positif vers la droite du danseur). `depart` décrit une position de départ à montrer en pointillé à la place de l’imagette précédente.
- **Commun.** `bouge` liste les membres, pieds ou le bassin qui bougent. `appui` liste les pieds d’appui en face ou en profil (`d`, `g`). `fleches` liste des tracés SVG (`d`) avec leur `cote` (`d`, `g`, ou rien pour une flèche noire).

## Données à conserver avec les SVG

Lors de la conversion d’un SVG composite, relève tous les textes et repères avant de découper la séquence. Garde dans chaque SVG le dessin, les flèches de mouvement et les couleurs qui identifient les membres ou les appuis. Les titres, légendes et consignes vont dans `illustration.json`. Les cadres et séparateurs relèvent de la mise en page du site.

- `view` indique la vue de la séquence, par exemple « Vue de profil ».
- `frames` liste les imagettes dans l’ordre d’affichage. Chaque entrée indique le fichier SVG (`file`, relatif à ce dossier), une seule légende courte au-dessus du dessin (`title`) qui réunit l’action et le déplacement ou l’appui utile, et un texte alternatif (`alt`) qui décrit le geste. L’ordre des tuiles indique la séquence, sans numéro ni légende sous le dessin.
- `legend` conserve, si elle existe, la clé de lecture commune sous la séquence. Par exemple, chaque entrée peut associer un `label` (« Jambe droite ») à une `color` reprise du SVG. Vérifie que la couleur ne porte pas seule l’information.
- `note` conserve la consigne finale ou de répétition, si elle existe. Exemple tiré de la capture pour Reebok : « Recommence en levant le genou gauche. »

### Exemple pour le Running Man

```json
{
  "view": "Vue de profil",
  "frames": [
    {
      "file": "01.svg",
      "title": "Genou droit levé, appui gauche",
      "alt": "En appui sur la jambe gauche, soulève le genou droit."
    },
    {
      "file": "02.svg",
      "title": "Pose le droit, glisse à gauche",
      "alt": "Pose le pied droit devant pendant que le pied gauche glisse en arrière."
    },
    {
      "file": "03.svg",
      "title": "Genou gauche levé, appui droit",
      "alt": "Transfère ton poids sur la jambe droite et soulève le genou gauche."
    }
  ]
}
```

Une fois la séquence intégrée au site, vérifie que l’ordre des images, les titres, les repères, la légende et la consigne finale transmettent toujours le mouvement d’origine. Le catalogue référence le fichier de description dans `sequence`. Le site charge sa vue, ses imagettes, titres, repères, textes alternatifs, légende et consigne finale.

Demande aussi à l’agent spécialisé jouant le rôle d’un professeur de hip-hop expérimenté et pédagogue de vérifier chaque illustration et chaque légende par rapport aux sources et au geste distinctif. Corrige les imprécisions avant la relecture avec le propriétaire.
