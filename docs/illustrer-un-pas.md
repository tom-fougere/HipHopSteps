# Illustrer un pas

1. Découpe le geste en **2, 3 ou 4 moments clés** dans l’ordre où on les danse. Chaque imagette doit montrer clairement un appui, une position ou un déplacement.
2. Dessine **un SVG original par imagette, sur fond transparent**. Privilégie des traits simples et un cadrage lisible à petite taille. Choisis la vue qui révèle le geste et conserve la même échelle pour les images prises sous le même angle. Ajoute une flèche si elle rend le mouvement plus clair.
3. Range les fichiers `01.svg`, `02.svg`, etc. et un fichier `illustration.json` dans `illustrations/<id-du-pas>/`.

## Données à conserver avec les SVG

Lors de la conversion d’un SVG composite, relève tous les textes et repères avant de découper la séquence. Garde dans chaque SVG le dessin, les flèches de mouvement et les couleurs qui identifient les membres ou les appuis. Les titres, légendes et consignes vont dans `illustration.json`. Les cadres et séparateurs relèvent de la mise en page du site.

- `view` indique la vue de la séquence, par exemple « Vue de profil ».
- `frames` liste les imagettes dans l’ordre d’affichage. Chaque entrée indique le fichier SVG (`file`, relatif à ce dossier) et un texte alternatif (`alt`) qui décrit le geste. Reprends le titre au-dessus du dessin dans `title` et le repère court sous le dessin dans `caption` lorsqu’ils existent. L’ordre de la liste suffit pour numéroter les étapes.
- `legend` conserve, si elle existe, la clé de lecture commune sous la séquence. Par exemple, chaque entrée peut associer un `label` (« Jambe droite ») à une `color` reprise du SVG. Vérifie que la couleur ne porte pas seule l’information.
- `note` conserve la consigne finale ou de répétition, si elle existe. Exemple tiré de la capture pour Reebok : « Recommence en levant le genou gauche. »

### Exemple pour le Running Man

```json
{
  "view": "Vue de profil",
  "frames": [
    {
      "file": "01.svg",
      "title": "Genou droit",
      "caption": "Appui à gauche",
      "alt": "En appui sur la jambe gauche, soulève le genou droit."
    },
    {
      "file": "02.svg",
      "title": "Pose et glisse",
      "caption": "Le gauche recule",
      "alt": "Pose le pied droit devant pendant que le pied gauche glisse en arrière."
    },
    {
      "file": "03.svg",
      "title": "Genou gauche",
      "caption": "Appui à droite",
      "alt": "Transfère ton poids sur la jambe droite et soulève le genou gauche."
    }
  ]
}
```

Une fois la séquence intégrée au site, vérifie que l’ordre des images, les titres, les repères, la légende et la consigne finale transmettent toujours le mouvement d’origine. Le catalogue référence le fichier de description dans `sequence`. Le site charge actuellement sa vue et ses imagettes, titres, repères et textes alternatifs. La légende et la consigne finale restent à intégrer lorsqu’une séquence en aura besoin.
