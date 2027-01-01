"""Dessine les imagettes d'un pas à partir des poses décrites dans illustration.json.

Usage : python scripts/dessiner-imagettes.py illustrations/<id-du-pas> [autres dossiers…]

Chaque entrée de `frames` peut porter une clé `pose`. Le script écrit le fichier
`file` de l'entrée (01.svg, 02.svg…) avec le personnage commun du répertoire.
Voir docs/illustrer-un-pas.md pour le format des poses.
"""
import json
import math
import re
import sys
from pathlib import Path

ENCRE = '#20211f'
COULEUR = {'d': '#af3e1d', 'g': '#185771'}   # droite rouge, gauche bleu
PAPIER = '#f7f3eb'
BUSTE = '#ece5d8'
TRACE = '#d9d3c7'
SOL = '#b9b2a5'
MEMBRE = 6.5
PIED = 'M-5 12 L-5 1 L-8 -9 Q-8 -16 0 -16 Q8 -16 8 -9 L5 1 L5 12 Z'
CENTRE = (70, 50)          # centre de rotation du buste
SOL_Y = 108

# Points d'attache du personnage selon la vue (avant inclinaison du buste).
# Vue de face : on voit le danseur face à soi, son côté droit à gauche de l'écran.
ATTACHES = {
    'face':   {'epaule_d': (59, 38), 'epaule_g': (81, 38), 'hanche_d': (63, 64), 'hanche_g': (77, 64)},
    # Vue de dos : le côté gauche du danseur est à gauche de l'écran.
    'dos':    {'epaule_g': (59, 38), 'epaule_d': (81, 38), 'hanche_g': (63, 64), 'hanche_d': (77, 64)},
    'profil': {'epaule_d': (70, 39), 'epaule_g': (70, 39), 'hanche_d': (70, 64), 'hanche_g': (70, 64)},
}


def tourner(p, angle, centre=CENTRE):
    a = math.radians(angle)
    x, y = p[0] - centre[0], p[1] - centre[1]
    return (round(centre[0] + x * math.cos(a) - y * math.sin(a), 1),
            round(centre[1] + x * math.sin(a) + y * math.cos(a), 1))


def placer(p, pose):
    """Position d'un point du buste après inclinaison puis décalage."""
    dx, dy = pose.get('decalage', (0, 0))
    x, y = tourner(p, pose.get('inclinaison', 0))
    return (round(x + dx, 1), round(y + dy, 1))


def transfo_buste(pose):
    dx, dy = pose.get('decalage', (0, 0))
    decalage = f'translate({dx:g} {dy:g}) ' if dx or dy else ''
    return f'transform="{decalage}rotate({pose.get("inclinaison", 0):g} 70 50)"'


def ligne(points, couleur, largeur=MEMBRE, extra=''):
    pts = ' '.join(f'{x:g},{y:g}' for x, y in points)
    return (f'<polyline points="{pts}" fill="none" stroke="{couleur}" stroke-width="{largeur}" '
            f'stroke-linecap="round" stroke-linejoin="round"{extra}/>')


def fleche(d, couleur, n):
    mid = f'f{n}'
    return (f'<marker id="{mid}" markerWidth="7" markerHeight="7" refX="4.5" refY="3.5" orient="auto" '
            f'markerUnits="userSpaceOnUse"><path d="M0 0L7 3.5 0 7Z" fill="{couleur}"/></marker>'
            f'<path d="{d}" fill="none" stroke="{couleur}" stroke-width="2.6" stroke-linecap="round" '
            f'marker-end="url(#{mid})"/>')


def couleur_fleche(f):
    return COULEUR.get(f.get('cote'), ENCRE)


def rond_appui(x, y, cote):
    return f'<circle cx="{x:g}" cy="{y:g}" r="4.2" fill="{COULEUR.get(cote, ENCRE)}" stroke="#fff" stroke-width="1.4"/>'


# ---------- personnage (face ou profil) ----------

def membres(pose, vue):
    """Retourne {nom: [points]} pour bras_d, bras_g, jambe_d, jambe_g."""
    att = ATTACHES[vue]
    res = {}
    for cote in 'dg':
        epaule = placer(att[f'epaule_{cote}'], pose)
        hanche = placer(att[f'hanche_{cote}'], pose)
        res[f'bras_{cote}'] = [epaule] + [tuple(p) for p in pose[f'bras_{cote}']]
        res[f'jambe_{cote}'] = [hanche] + [tuple(p) for p in pose[f'jambe_{cote}']]
    return res


def bout_de_pied(pose, cote):
    cheville = tuple(pose[f'jambe_{cote}'][-1])
    angle = pose.get(f'pied_{cote}', 0)
    a = math.radians(angle)
    return cheville, (round(cheville[0] + 9 * math.cos(a), 1), round(cheville[1] + 9 * math.sin(a), 1))


def personnage(pose, vue, precedente, n):
    bouge = set(pose.get('bouge', []))
    m = membres(pose, vue)
    o = []
    # trace pâle des membres qui ont bougé depuis l'imagette précédente
    if precedente and pose.get('trace', True):
        mp = membres(precedente, vue)
        for nom in m:
            if nom in bouge and mp[nom] != m[nom]:
                o.append(ligne(mp[nom], TRACE))
                if nom.startswith('jambe'):
                    o.append(ligne(bout_de_pied(precedente, nom[-1]), TRACE))
    # "trace_buste" : position précédente du buste en pointillé quand il se déplace
    if precedente and pose.get('trace_buste'):
        o.append(f'<rect x="57" y="34" width="26" height="32" rx="5" fill="none" stroke="{TRACE}" stroke-width="2.4" '
                 f'stroke-dasharray="3 2.5" {transfo_buste(precedente)}/>')
    sens = pose.get('sens', 'droite')
    proche = 'd' if sens == 'droite' else 'g'
    loin = 'g' if proche == 'd' else 'd'

    def dessiner_membre(nom):
        couleur = COULEUR[nom[-1]] if nom in bouge else ENCRE
        pts = m[nom]
        o.append(ligne(pts, couleur))
        if nom.startswith('jambe'):
            o.append(ligne(bout_de_pied(pose, nom[-1]), couleur))
        o.append(f'<circle cx="{pts[1][0]:g}" cy="{pts[1][1]:g}" r="2.6" fill="{PAPIER}" stroke="{couleur}" stroke-width="1.6"/>')

    # vues de face et de dos : jambes, buste, tête, bras ; profil : côté éloigné, buste, tête, côté proche
    # "caches" : de dos, bras qui passent devant le buste (pointillé sur le dos)
    symetrique = vue in ('face', 'dos')
    caches = pose.get('caches', [])
    avant = ['jambe_d', 'jambe_g'] + caches if symetrique else [f'jambe_{loin}', f'bras_{loin}']
    apres = [b for b in ('bras_d', 'bras_g') if b not in caches] if symetrique else [f'jambe_{proche}', f'bras_{proche}']
    for nom in avant:
        dessiner_membre(nom)
    o.append(f'<rect x="57" y="34" width="26" height="32" rx="5" fill="{BUSTE}" stroke="{ENCRE}" stroke-width="3.2" '
             f'{transfo_buste(pose)}/>')
    if caches:
        o.append(f'<clipPath id="b{n}"><rect x="59" y="36" width="22" height="28" {transfo_buste(pose)}/></clipPath>')
    for nom in caches:
        o.append(ligne(m[nom], COULEUR[nom[-1]] if nom in bouge else ENCRE, 2.4, f' stroke-dasharray="0.1 4.5" clip-path="url(#b{n})"'))
    tete = placer((70, 23), pose)
    tete = (tete[0] + pose.get('tete_dx', 0), tete[1])
    o.append(f'<circle cx="{tete[0]:g}" cy="{tete[1]:g}" r="9" fill="{ENCRE if vue == 'dos' else PAPIER}" stroke="{ENCRE}" stroke-width="2.8"/>')
    regard = pose.get('regard', vue if symetrique else sens)
    tx, ty = tete
    if regard == 'face':
        o.append(f'<circle cx="{tx-3.5:g}" cy="{ty-1:g}" r="1.4" fill="{ENCRE}"/><circle cx="{tx+3.5:g}" cy="{ty-1:g}" r="1.4" fill="{ENCRE}"/>')
    elif regard in ('droite', 'gauche'):
        s = 1 if regard == 'droite' else -1
        # de dos, la tête pleine demande un nez plus marqué
        nez = f'M{tx+7*s:g} {ty-4:g} l{9*s} 5.5 {-9*s} 3.5' if vue == 'dos' else f'M{tx+8*s:g} {ty-1:g} l{4*s} 2.5 {-4*s} 1.5'
        o.append(f'<path d="{nez}" fill="{ENCRE}" stroke="{ENCRE}" stroke-width="1.5" stroke-linejoin="round"/>')
    for nom in apres:
        dessiner_membre(nom)
    for cote in pose.get('appui', []):
        (x0, y0), (x1, y1) = bout_de_pied(pose, cote)
        o.append(rond_appui((x0 + x1) / 2, (y0 + y1) / 2, cote))
    for i, f in enumerate(pose.get('fleches', [])):
        o.append(fleche(f['d'], couleur_fleche(f), f'{n}{i}'))
    pts = [p for v in m.values() for p in v] + [(tete[0] - 10, tete[1] - 10), (tete[0] + 10, tete[1] + 10)] + [bout_de_pied(pose, c)[1] for c in 'dg']
    return ''.join(o), pts


# ---------- pieds vus de dessus (le danseur regarde vers le haut de l'écran) ----------

def pied(p, couleur, n_appui=None, cote=None, trace=False):
    x, y, rot = p['x'], p['y'], p.get('rot', 0)
    if trace:
        return (f'<g transform="translate({x:g} {y:g}) rotate({rot:g})"><path d="{PIED}" fill="none" stroke="{TRACE}" '
                f'stroke-width="2.4" stroke-dasharray="3 2.5"/></g>')
    o = (f'<g transform="translate({x:g} {y:g}) rotate({rot:g})"><path d="{PIED}" fill="{PAPIER}" stroke="{couleur}" '
         f'stroke-width="3.4" stroke-linejoin="round"/>')
    appui = p.get('appui')
    if appui:
        cy = {'pointe': -10, 'talon': 8, 'plat': -1}[appui]
        o += f'<circle cx="0" cy="{cy}" r="4.5" fill="{COULEUR[cote]}"/>'
    return o + '</g>'


def bassin_svg(b, couleur, trace=False):
    x, y, rot = b['x'], b['y'], b.get('rot', 0)
    style = (f'fill="none" stroke="{TRACE}" stroke-width="2.4" stroke-dasharray="3 2.5"' if trace
             else f'fill="{BUSTE}" stroke="{couleur}" stroke-width="3.2"')
    pivot = f' transform="rotate({rot:g} {x:g} {y:g})"' if rot else ''
    return f'<rect x="{x-15:g}" y="{y-7:g}" width="30" height="14" rx="4" {style}{pivot}/>'


def vue_dessus(pose, precedente, n):
    bouge = set(pose.get('bouge', []))
    o, pts = [], []
    if precedente and pose.get('trace', True):
        for c in 'gd':
            a, b = precedente.get('pieds', {}).get(c), pose.get('pieds', {}).get(c)
            if a and b and c in bouge and (a['x'], a['y'], a.get('rot', 0)) != (b['x'], b['y'], b.get('rot', 0)):
                o.append(pied(a, None, trace=True)); pts += [(a['x'] - 17, a['y'] - 17), (a['x'] + 17, a['y'] + 17)]
        if 'bassin' in pose and 'bassin' in precedente and 'bassin' in bouge and pose['bassin'] != precedente['bassin']:
            o.append(bassin_svg(precedente['bassin'], None, trace=True))
    for c in 'gd':
        p = pose.get('pieds', {}).get(c)
        if p:
            o.append(pied(p, COULEUR[c] if c in bouge else ENCRE, cote=c))
            pts += [(p['x'] - 17, p['y'] - 17), (p['x'] + 17, p['y'] + 17)]
    # "pas" : plusieurs petits pas numérotés dans une même imagette
    for i, p in enumerate(pose.get('pas', []), 1):
        couleur, a = COULEUR[p['cote']], math.radians(p.get('rot', 0))
        o.append(pied(p, couleur))
        o.append(f'<text x="{p["x"] + 7 * math.sin(a):.1f}" y="{p["y"] - 7 * math.cos(a) + 4:.1f}" text-anchor="middle" '
                 f'font-family="Arial, sans-serif" font-size="11.5" font-weight="700" fill="{couleur}">{i}</text>')
        pts += [(p['x'] - 17, p['y'] - 17), (p['x'] + 17, p['y'] + 17)]
    if 'bassin' in pose:
        b = pose['bassin']
        o.append(bassin_svg(b, ENCRE))
        pts += [(b['x'] - 16, b['y'] - 8), (b['x'] + 16, b['y'] + 8)]
    for i, f in enumerate(pose.get('fleches', [])):
        o.append(fleche(f['d'], couleur_fleche(f), f'{n}{i}'))
    return ''.join(o), pts


def points_fleches(pose):
    """Points des flèches pour le cadrage (commandes absolues M, L, H, V, Q, C, A)."""
    pts = []
    for f in pose.get('fleches', []):
        for cmd, args in re.findall(r'([MLHVQCA])([^MLHVQCA]*)', f['d']):
            v = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', args)]
            if cmd == 'A':
                v = v[5:7]
            if cmd in 'HV':
                continue
            pts += list(zip(v[::2], v[1::2]))
    return pts


def dessiner(dossier):
    dossier = Path(dossier)
    data = json.loads((dossier / 'illustration.json').read_text(encoding='utf-8'))
    dessiner_sequence(dossier, data)
    # "complement" : seconde rangée d'imagettes des mêmes moments, sous une autre vue
    if 'complement' in data:
        dessiner_sequence(dossier, data['complement'])


def dessiner_sequence(dossier, data):
    vue = data.get('pose_vue')
    if not vue:
        raise SystemExit(f'{dossier}: ajoute "pose_vue" (face, dos, profil ou dessus) dans illustration.json')
    groupes = {}   # le corps et les pieds vus de dessus ont chacun leur cadrage
    # "boucle": la première imagette garde la trace de la dernière (pas qui se répète)
    precedente = data['frames'][-1]['pose'] if data.get('boucle') else None
    for n, frame in enumerate(data['frames']):
        pose = frame['pose']
        # "vue" : une imagette peut changer de vue dans la séquence
        vue_pose = pose.get('vue', vue)
        # "depart" remplace la position précédente pour dessiner la trace
        precedente = pose.get('depart', precedente)
        if vue_pose == 'dessus':
            corps, pts = vue_dessus(pose, precedente, n)
        else:
            corps, pts = personnage(pose, vue_pose, precedente, n)
            pts += [(p[0], SOL_Y) for p in pts[:1]]
        groupes.setdefault(vue_pose == 'dessus', []).append((frame['file'], corps, pts + points_fleches(pose)))
        precedente = pose
    for dessus, rendus in groupes.items():
        ecrire(dossier, rendus, dessus)


def ecrire(dossier, rendus, dessus):
    """Écrit les SVG d'un groupe d'imagettes avec un cadrage commun."""
    tous = [p for _, _, pts in rendus for p in pts]
    marge = 7
    x0 = min(p[0] for p in tous) - marge; x1 = max(p[0] for p in tous) + marge
    y0 = min(p[1] for p in tous) - marge; y1 = max(p[1] for p in tous) + (marge if dessus else 3)
    if not dessus:
        y1 = max(y1, SOL_Y + 2)
    # même format partout : on élargit le cadre le plus court pour un rapport proche de 1
    w, h = x1 - x0, y1 - y0
    if w < h * 0.95:
        x0 -= (h * 0.95 - w) / 2; w = h * 0.95
    elif h < w * 0.8:
        y0 -= (w * 0.8 - h) / 2; h = w * 0.8
    vb = f'{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}'
    for fichier, corps, _ in rendus:
        sol = '' if dessus else f'<path d="M{x0 + 4:.0f} {SOL_Y}H{x0 + w - 4:.0f}" stroke="{SOL}" stroke-width="1.4"/>'
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">\n{sol}{corps}\n</svg>\n')
        (dossier / fichier).write_text(svg, encoding='utf-8')
    print(f'{dossier.name}: {len(rendus)} imagettes, cadre {vb}')


if __name__ == '__main__':
    for d in sys.argv[1:]:
        dessiner(d)
