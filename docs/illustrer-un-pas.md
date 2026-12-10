# Illustrer un pas

1. Découpe le geste en **2, 3 ou 4 moments clés** dans l’ordre où on les danse. Chaque imagette doit montrer clairement un appui, une position ou un déplacement.
2. Dessine **un SVG original par imagette, sur fond transparent**. Privilégie des traits simples et un cadrage lisible à petite taille. Choisis la vue qui révèle le geste et conserve la même échelle pour les images prises sous le même angle. Ajoute une flèche si elle rend le mouvement plus clair.
3. Range les fichiers `01.svg`, `02.svg`, etc. et un fichier `illustration.json` dans `illustrations/<id-du-pas>/`.

## Conventions graphiques

- Représente le corps par un rectangle et les membres par des barres simples. Choisis la vue qui montre le geste, y compris le bassin, le buste ou les bras lorsqu’ils sont importants.
- Dans une vue centrée sur les pieds, dessine-les comme des poires rectangulaires : le devant est plus large et arrondi, le talon plus étroit. Sur un personnage entier ou partiel, représente les jambes et les pieds par des barres simples.
- Pour montrer un appui sur le talon ou sur la pointe, place un rond directement sur cette zone du pied. Évite les cercles autour des pieds.
- Colore uniquement les membres qui bougent dans l’imagette : rouge `#af3e1d` pour le membre droit, bleu `#185771` pour le membre gauche. Dessine les membres immobiles en couleur neutre. Un rond d’appui indique séparément la zone de contact au sol, sans signifier que le membre bouge. Identifie les mouvements et les côtés dans la légende et les textes alternatifs.
- Limite chaque séquence à 3 ou 4 imagettes maximum. Deux suffisent si elles montrent clairement le geste.
- Ajoute une flèche uniquement lorsqu’elle aide vraiment à comprendre la direction.
- Pour un mouvement symétrique, montre de préférence la signature d’un seul côté et indique comment l’inverser dans la consigne.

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
