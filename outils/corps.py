"""Corps réaliste : lit les formes libres de MakeHuman et les met sur nos 17 os.

blender -b --factory-startup -P outils/corps.py -- <dossier mpfb2>
Écrit vendor/makehuman/corps.json. À relancer seulement pour changer le corps.
Repère : mètres, bassin à l'origine, z vers le haut, visage vers -y, gauche en +x.
"""
import base64, gzip, json, sys
from pathlib import Path
import numpy as np

W = Path(__file__).resolve().parents[1]
D = Path(sys.argv[sys.argv.index('--') + 1])
RIG = json.loads((W / 'generated/common/rig.json').read_text(encoding='utf-8'))
NOMS = RIG['names']; I = {n: i for i, n in enumerate(NOMS)}; REPOS = np.array(RIG['rest'])
# Os ajoutés par le lecteur, pour répartir la torsion : avant-bras côté poignet, bras côté coude, cuisse côté hanche.
TORSION = {'.G': 17, '.D': 18}; COUDE = {'.G': 19, '.D': 20}; HANCHE = {'.G': 21, '.D': 22}; NOS = 23
AIDES = {'Torsion': (TORSION, 'Avant-bras'), 'Coude': (COUDE, 'Bras'), 'Hanche': (HANCHE, 'Cuisse')}
H, SW, SZ, UA, FA, TH, SH = .085, .175, .447, .288, .25, .438, .424
COU = .575  # au-dessus, c'est le cou de la tête réaliste

def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def unite(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

# --- Lecture ---
V, F, groupes, g = [], [], {}, None
for l in open(D / '3dobjs/base.obj'):
    if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[:2] == 'g ': g = l.split()[1]
    elif l[:2] == 'f ':
        f = [int(t.split('/')[0]) - 1 for t in l.split()[1:]]
        groupes.setdefault(g, set()).update(f)
        if g == 'body': F.append(f)
V = np.array(V); NV = len(V)
def cible(chemin):
    d = np.zeros((NV, 3))
    with gzip.open(D / 'targets' / (chemin + '.target.gz'), 'rt') as f:
        for l in f:
            if l[0] != '#' and l.strip():
                i, *p = l.split(); d[int(i)] = [float(x) for x in p]
    return d
def existe(c): return (D / 'targets' / (c + '.target.gz')).exists()
# Mélange à parts égales des deux familles de formes : départ neutre, sans catégorie.
def macro(muscle='average', poids='average', part=.5, age='young'):
    d = np.zeros((NV, 3))
    for s, p in (('female', part), ('male', 1 - part)):
        if not p: continue
        d += p * cible(f'macrodetails/universal-{s}-{age}-{muscle}muscle-{poids}weight')
        for o in ('african', 'asian', 'caucasian'): d += p / 3 * cible(f'macrodetails/{o}-{s}-{age}')
        c = f'macrodetails/proportions/{s}-{age}-{muscle}muscle-{poids}weight-idealproportions'
        if existe(c): d += .35 * p * cible(c)
    return d
def deux(c):  # une forme et sa jumelle à droite
    return cible(c.replace('*', 'l', 1)) + cible(c.replace('*', 'r', 1))
def somme(*l):
    return sum(k * (deux(c) if '*' in c else cible(c)) for c, k in l)
SEIN = 'breast/female-young-averagemuscle-averageweight-%scup-averagefirmness'
MOYEN = macro()
# Neutre et sportif : un peu de muscle, poitrine discrète.
NEUTRE = MOYEN + .35 * (macro(muscle='max') - MOYEN) - .15 * (macro(poids='max') - MOYEN) + .45 * cible(SEIN % 'min') + cible('breast/nipple-size-decr') + cible('breast/nipple-point-decr') + .4 * cible('stomach/stomach-tone-incr')
MORPHES = {
 # Structure du squelette et des volumes : bassin plus large d'un côté, épaules plus larges de l'autre.
 'structure': (1.1 * (macro(part=1.) - MOYEN), 1.1 * (macro(part=0.) - MOYEN)),
 # Proportions plus jeunes : un seul sens, sans forme marquée.
 'ado': (None, .55 * (macro(age='child') - MOYEN)),
 'corpulence': (1.05 * (macro(poids='min') - MOYEN), 2.3 * (macro(poids='max') - MOYEN) + somme(('torso/measure-waist-circ-incr', 1.2), ('torso/measure-hips-circ-incr', .6), ('stomach/stomach-tone-decr', .6), ('stomach/stomach-pregnant-incr', .05), ('arms/*-upperarm-fat-incr', .8), ('arms/*-lowerarm-fat-incr', .5), ('legs/*-upperleg-fat-incr', .8), ('legs/*-lowerleg-fat-incr', .6), ('torso/torso-scale-depth-incr', .3))),
 'muscles': (.9 * (macro(muscle='min') - MOYEN), 1.1 * (macro(muscle='max') - MOYEN)),
 'epaules': tuple(somme((f'torso/measure-shoulder-dist-{s}', .8), (f'torso/torso-vshape-{s}', .5)) for s in ('decr', 'incr')),
 'poitrine': (.55 * cible(SEIN % 'min'), .62 * cible(SEIN % 'max')),
 'bras': tuple(somme((f'arms/*-upperarm-fat-{s}', .8), (f'arms/*-lowerarm-fat-{s}', .7), (f'arms/*-upperarm-muscle-{s}', .4)) for s in ('decr', 'incr')),
 'taille': tuple(somme((f'torso/measure-waist-circ-{s}', .8)) for s in ('decr', 'incr')),
 'ventre': (somme(('stomach/stomach-tone-incr', .8), ('stomach/stomach-pregnant-decr', .5)), somme(('stomach/stomach-tone-decr', .7), ('stomach/stomach-pregnant-incr', .15), ('torso/measure-waist-circ-incr', .6))),
 'hanches': tuple(somme((f'torso/measure-hips-circ-{s}', .8), (f'hip/hip-scale-horiz-{s}', .5)) for s in ('decr', 'incr')),
 'fessier': tuple(somme((f'buttocks/buttocks-volume-{s}', 1.)) for s in ('decr', 'incr')),
 'cuisses': tuple(somme((f'legs/measure-thigh-circ-{s}', .8), (f'legs/*-upperleg-fat-{s}', .5)) for s in ('decr', 'incr')),
 'mollets': tuple(somme((f'legs/measure-calf-circ-{s}', .8), (f'legs/*-lowerleg-muscle-{s}', .5)) for s in ('decr', 'incr')),
}

# --- Poids : groupes MakeHuman vers nos os ---
P = np.zeros((NV, NOS)); DOIGTS = {}  # poids de chaque long doigt, pour les rapprocher
TRONC = 0
for nom, l in json.load(open(D / 'rigs/standard/weights.default.json'))['weights'].items():
    if not l: continue
    k = '.G' if nom.endswith('.L') else '.D'
    t = nom.split('.')[0].rstrip('0123456789-')
    os = {'upperleg': 'Cuisse', 'lowerleg': 'Jambe', 'foot': 'Patin', 'toe': 'Patin', 'upperarm': 'Bras', 'lowerarm': 'Avant-bras',
          'wrist': 'Main', 'finger': 'Main', 'metacarpal': 'Main'}.get(t)
    i = I[os + k] if os else TRONC
    a = np.array(l); P[a[:, 0].astype(int), i] += a[:, 1]
    if t == 'finger' and nom[6] in '2345': np.add.at(DOIGTS.setdefault((k, nom[6]), np.zeros(NV)), a[:, 0].astype(int), a[:, 1])
# Lisser hanches et épaules : ces articulations tournent beaucoup plus en patinage.
VOIS = [set() for _ in range(NV)]
for f in F:
    for a, b in zip(f, f[1:] + f[:1]): VOIS[a].add(b); VOIS[b].add(a)
corps = np.array(sorted(groupes['body']))
A = np.repeat(np.arange(NV), [len(v) for v in VOIS]); B = np.array([w for v in VOIS for w in v]); DEG = np.maximum(1, np.bincount(A, minlength=NV))[:, None]
def adoucir(X, n):
    for _ in range(n):
        S = np.zeros_like(X); np.add.at(S, A, X[B]); X = .5 * X + .5 * S / DEG
    return X
P[corps] /= np.maximum(1e-9, P[corps].sum(1, keepdims=True))
# Petits reliefs dont les points sont très serrés : la surface est recalculée depuis la peau autour, en gardant son galbe.
def lisser_zone(noms, anneaux):
    z = np.zeros(NV, bool)
    for n in noms:
        d = np.linalg.norm(cible(n), axis=1); z |= d > .08 * d.max()
    z &= np.isin(np.arange(NV), corps)
    for _ in range(anneaux): z[B[z[A]]] = True
    # Plaque mince posée sur le bord, dans le plan local : elle ignore le serrage des points au centre.
    bord = z.copy()
    for _ in range(2): bord[B[bord[A]]] = True
    base = V + NEUTRE; sortie = []
    cotes = [base[:, 0] > 0, base[:, 0] <= 0] if np.abs(base[z, 0]).min() > .02 * np.ptp(base[corps, 2]) else [np.ones(NV, bool)]
    for cote in cotes:
        dedans, fixe = np.flatnonzero(z & cote), np.flatnonzero(bord & ~z & cote)
        c = base[fixe].mean(0); plan = np.linalg.svd(base[fixe] - c, full_matrices=False)[2][:2]
        u, w = (base[dedans] - c) @ plan.T, (base[fixe] - c) @ plan.T; e = np.abs(w).max(); u /= e; w /= e
        phi = lambda p, q: (lambda r2: r2 * np.log(r2 + 1e-12))(((p[:, None] - q[None]) ** 2).sum(2))
        n = len(fixe); Q = np.c_[np.ones(n), w]; K = np.block([[phi(w, w) + 1e-3 * np.eye(n), Q], [Q.T, np.zeros((3, 3))]])
        sortie.append((dedans, fixe, (np.c_[phi(u, w), np.ones(len(u)), u] @ np.linalg.pinv(K))[:, :n]))
    return sortie
ZONES = [*lisser_zone(['breast/nipple-size-incr', 'breast/nipple-point-incr'], 3), *lisser_zone(['stomach/stomach-navel-in', 'stomach/stomach-navel-out'], 2)]
print('zones lissées', [len(z[0]) for z in ZONES])
# Le corps est toujours habillé : ni mamelons, ni nombril, ni plis de l'aine.
def habiller(X):
    p = m2(X); a = j(p, 'l-upper-leg')[2]; c = j(p, 'l-shoulder')[2]; h = (p[:, 2] - a) / (c - a)
    m = np.exp(-((h - .70) / .13) ** 2) * (p[:, 1] < 0) + np.exp(-((h - .22) / .09) ** 2 - (p[:, 0] / .055) ** 2) * (p[:, 1] < 0) + np.exp(-((h + .06) / .13) ** 2 - (p[:, 0] / .05) ** 2)
    m = (np.clip(m, 0, 1) * (np.abs(p[:, 0]) < .16))[:, None]; m[~np.isin(np.arange(NV), corps)] = 0; Y = X.copy()
    for _ in range(40):
        S = np.zeros_like(Y); np.add.at(S, A, Y[B]); Y = np.where(m > 0, Y + m * .6 * (S / DEG - Y), Y)
    for dedans, fixe, M in ZONES: Y[dedans] = M @ Y[fixe]
    return Y
main = P[:, I['Main.G']] + P[:, I['Main.D']]
P = np.where(main[:, None] > .35, P, adoucir(P, 9)); P[P < .004] = 0; P[corps] /= P[corps].sum(1, keepdims=True)

# --- Repères MakeHuman ---
def m2(v): return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) * .1
JO = {}
g = None
for l in open(D / '3dobjs/base.obj'):
    if l[:2] == 'g ': g = l.split()[1]
    elif l[:2] == 'f ' and g and g.startswith('joint-'): JO.setdefault(g, set()).update(int(t.split('/')[0]) - 1 for t in l.split()[1:])
def j(X, n): return X[sorted(JO['joint-' + n])].mean(0)

# Rotation qui porte a sur b, sans torsion.
def vers(a, b):
    a, b = unite(np.array(a, float)), unite(np.array(b, float)); v = np.cross(a, b); c = a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def quat(R):
    t = np.trace(R)
    if t > 0: s = 2 * np.sqrt(1 + t); return np.array([(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4])
    i = int(np.argmax(np.diag(R))); a, b = (i + 1) % 3, (i + 2) % 3; s = 2 * np.sqrt(1 + R[i, i] - R[a, a] - R[b, b]); q = np.zeros(4)
    q[i] = s / 4; q[a] = (R[a, i] + R[i, a]) / s; q[b] = (R[b, i] + R[i, b]) / s; q[3] = (R[b, a] - R[a, b]) / s; return q
def qmul(a, b):
    ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def tourne(q, v): return v + 2 * np.cross(q[..., :3], np.cross(q[..., :3], v) + q[..., 3:] * v)

# Doigts presque parallèles, comme une main au repos : chacun tourne autour de sa base, dans le plan de la main.
def rapprocher(X, k, l, garder=.3):
    axe = unite(j(X, l + '-finger-3-4') - j(X, l + '-finger-3-1')); Z = X.copy()
    for n in '2345':
        b = j(X, f'{l}-finger-{n}-1'); d = unite(j(X, f'{l}-finger-{n}-4') - b); R = vers(d, axe * (1 - garder) + d * garder)
        Z += DOIGTS[k, n][:, None] * ((X - b) @ R.T + b - X)
    return Z
ECHELLE = None; POIGNET = {}; ANATOMIE = {}
PROPRES = {'structure', 'ado'}  # la taille du corps se règle à part : seules les proportions comptent
def ajuster(X, detail=False, propre=False):
    """Forme MakeHuman (dm, pose en A) vers notre squelette au repos. Rend aussi l'élargissement des épaules."""
    global ECHELLE  # et POIGNET : torsion de la main, mesurée une fois sur le corps neutre
    X = m2(X); s2 = {'.G': 'l', '.D': 'r'}
    hanche = (j(X, 'l-upper-leg') + j(X, 'r-upper-leg')) / 2; X = X - hanche
    if ECHELLE is None or propre:
        jambe = np.linalg.norm(j(X, 'l-knee') - j(X, 'l-upper-leg')) + np.linalg.norm(j(X, 'l-ankle') - j(X, 'l-knee'))
        e = (TH + SH) / jambe
        if ECHELLE is None: ECHELLE = e
    else: e = ECHELLE
    ep = (j(X, 'l-shoulder') - j(X, 'r-shoulder'))[0] / 2 * e
    haut = (j(X, 'l-shoulder') + j(X, 'r-shoulder'))[2] / 2
    # Tronc : largeur d'origine, hauteur ramenée à la nôtre, colonne droite.
    ys = (j(X, 'l-shoulder') + j(X, 'r-shoulder'))[1] / 2
    Y = np.zeros((NOS,) + X.shape); fz = SZ / haut
    t = np.clip(X[:, 2] / haut, 0, 1.3)
    Y[:] = np.stack([X[:, 0] * e, (X[:, 1] - ys * t) * e, X[:, 2] * np.where(X[:, 2] > 0, fz, e)], -1)
    poses = {}
    for k, l in s2.items():
        s = 1 if k == '.G' else -1
        for noms, os, L, dep in (((l + '-upper-leg', l + '-knee', l + '-ankle'), ('Cuisse', 'Jambe', 'Patin'), (TH, SH), np.array([s * H, 0, 0])),
                                 ((l + '-shoulder', l + '-elbow', l + '-hand'), ('Bras', 'Avant-bras', 'Main'), (UA, FA), np.array([s * SW, 0, SZ]))):
            Js = [j(X, n) for n in noms]; c = dep; R = np.eye(3); prec = np.array([0, 0, -1.])
            for i in range(3):
                if os[i] == 'Main': X = rapprocher(X, k, l)
                if i < 2: d = unite(Js[i + 1] - Js[i]); R = vers(prec, d) @ R; prec = d; ax = L[i] / np.linalg.norm(Js[i + 1] - Js[i])
                else: ax = e * .88
                q = X - Js[i]; tr = ax if os[i] == 'Main' else e; Y[I[os[i] + k]] = c + tr * q + np.outer(q @ prec, prec) * (ax - tr)
                poses[os[i] + k] = [quat(R), c]
                if i < 2: c = c + L[i] * prec
        # Main : doigts vers le bas, paume vers la cuisse. Le lecteur ajoute la torsion du poignet.
        doigts = unite(j(X, l + '-finger-3-1') - j(X, l + '-hand')); trav = j(X, l + '-finger-2-1') - j(X, l + '-finger-5-1'); trav = unite(trav - doigts * (trav @ doigts))
        repos = np.stack([np.array([s, 0, 0.]), np.cross([0, 0, -1.], [s, 0, 0.]), np.array([0, 0, -1.])], 1); vu = np.stack([trav, np.cross(doigts, trav), doigts], 1)
        poses['Main' + k][0] = quat(vu @ repos.T)
        qa = poses['Avant-bras' + k][0]; r = qmul(qa * np.array([-1, -1, -1, 1]), poses['Main' + k][0]); tw = np.array([0, 0, r[2], r[3]]); tw *= (1 if tw[3] >= 0 else -1) / np.linalg.norm(tw)
        if k not in POIGNET:
            POIGNET[k] = tw; rb = poses['Bras' + k][0]; fl = tourne(rb * np.array([-1, -1, -1, 1]), unite(Js[2] - Js[1]))
            if s > 0: ANATOMIE.update(poignet=round(float(2 * np.arctan2(tw[2], tw[3])), 5), bras=np.round(unite(Js[1] - Js[0]), 5).tolist(), coude=round(float(np.arctan2(fl[0], -fl[1])), 5))
        poses['Main' + k][0] = qmul(poses['Main' + k][0], POIGNET[k] * np.array([-1, -1, -1, 1]))
        for nom, (rang, os) in AIDES.items(): poses[nom + k] = poses[os + k]; Y[rang[k]] = Y[I[os + k]]
    p = np.einsum('vb,bvk->vk', PF, Y)
    # Retour au repos : l'inverse exact du mélange que fera le lecteur.
    Q = np.zeros((NOS, 4)); Q[:, 3] = 1; T0 = np.zeros((NOS, 3))
    for n, (q, c) in poses.items():
        a = AIDES.get(n[:-2]); i = a[0][n[-2:]] if a else I[n]; r = REPOS[I[a[1] + n[-2:]]] if a else REPOS[i]
        Q[i] = q if q[3] >= 0 else -q; T0[i] = c - tourne(q, r)
    U = .5 * qmul(np.concatenate([T0, np.zeros((NOS, 1))], 1), Q)
    ref = Q[np.argmax(PF, 1)]; sg = np.sign(np.einsum('vk,bk->vb', ref, Q)); sg[sg == 0] = 1
    qb = np.einsum('vb,bk->vk', PF * sg, Q); ub = np.einsum('vb,bk->vk', PF * sg, U); n = np.linalg.norm(qb, axis=1, keepdims=True); qb /= n; ub /= n
    con = qb * np.array([-1, -1, -1, 1]); tr = 2 * qmul(ub, con)[:, :3]
    r = tourne(con, p - tr)
    return r, ep, (e, fz, haut * e, j(X, 'neck') * e)

def finir_poids():
    """Colonne : même partage bassin et buste que les animations. Avant-bras : torsion progressive. Quatre os au plus."""
    X = m2(V + NEUTRE); X = X - (j(X, 'l-upper-leg') + j(X, 'r-upper-leg')) / 2
    haut = (j(X, 'l-shoulder') + j(X, 'r-shoulder'))[2] / 2; z = X[:, 2] * SZ / haut
    Q = np.zeros((NV, NOS)); Q[:, 2:] = P[:, 2:]; b = lisse(.045, .327, z); Q[:, 0] = P[:, 0] * (1 - b); Q[:, 1] = P[:, 0] * b
    for k, l in (('.G', 'l'), ('.D', 'r')):
        a, c = j(X, l + '-elbow'), j(X, l + '-hand'); d = c - a; f = lisse(.05, .95, ((X - a) @ d) / (d @ d)); w = Q[:, I['Avant-bras' + k]].copy()
        Q[:, I['Avant-bras' + k]] = w * (1 - f); Q[:, TORSION[k]] = w * f
        for os, rang, na, nc, de, vers2 in (('Bras', COUDE, '-shoulder', '-elbow', .15, .95), ('Cuisse', HANCHE, '-knee', '-upper-leg', .25, 1.)):
            a, c = j(X, l + na), j(X, l + nc); d = c - a; f = lisse(de, vers2, ((X - a) @ d) / (d @ d)); w = Q[:, I[os + k]].copy(); Q[:, I[os + k]] = w * (1 - f); Q[:, rang[k]] = w * f
    o = np.sort(Q, 1)[:, -4][:, None]; Q = np.where(Q >= np.maximum(o, 1e-9), Q, 0); s = Q.sum(1, keepdims=True); return Q / np.maximum(s, 1e-9)
PF = finir_poids()

N0, EP0, info = ajuster(habiller(V + NEUTRE), True); print('échelle, hauteur du tronc', info, 'épaules', EP0)
# --- Tri : sans tête, sans pieds ---
garde = np.zeros(NV, bool); garde[corps] = True
tete = PF[:, 0] + PF[:, 1] > .5; garde &= ~(tete & (N0[:, 2] > COU)); garde &= ~(N0[:, 2] < -.842)
Fg = [f for f in F if all(garde[f])]
# Une seule surface : les morceaux isolés (yeux, dents) partent.
parent = list(range(NV))
def racine(a):
    while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
    return a
for f in Fg:
    for b in f[1:]: parent[racine(b)] = racine(f[0])
c = {}
for f in Fg: c.setdefault(racine(f[0]), []).append(f)
Fg = max(c.values(), key=len); idx = np.array(sorted({v for f in Fg for v in f})); renum = -np.ones(NV, int); renum[idx] = np.arange(len(idx))
Fg = np.array([[renum[v] for v in (f if len(f) == 4 else f + f[-1:])] for f in Fg])
print('sommets', len(idx), 'faces', len(Fg), 'z', N0[idx, 2].min(), N0[idx, 2].max())
base = N0[idx]; w = PF[idx]
ordre = np.argsort(-w, 1)[:, :4]; poids = np.take_along_axis(w, ordre, 1); poids /= poids.sum(1, keepdims=True)
# Cheville : la jambe rejoint la bottine, dont la taille ne change pas.
fixe = lisse(-.80, -.70, base[:, 2])[:, None]
buste = np.where(np.arange(NOS) == 1, 1, 0)
morphes, epaules = [], []
bras = w[:, [I[n + k] for n in ('Bras', 'Avant-bras', 'Main') for k in ('.G', '.D')] + list(TORSION.values())].sum(1)
def delta(d, propre=False):
    r, ep, _ = ajuster(habiller(V + NEUTRE + d), propre=propre); return (r[idx] - base) * fixe, ep - EP0
# Formes poussées loin : les bosses ajoutées par l'exagération sont fondues, le volume reste.
MORPHES['corpulence'] = (MORPHES['corpulence'][0], 1.08 * adoucir(MORPHES['corpulence'][1], 22)); MORPHES['ventre'] = (MORPHES['ventre'][0], 1.1 * adoucir(MORPHES['ventre'][1], 22))
for nom, (moins, plus) in MORPHES.items():
    for signe, d in ((-1, moins), (1, plus)):
        if d is None: continue
        r, ep = delta(d, nom in PROPRES); m = np.abs(r).max(); morphes.append((nom, signe, r)); epaules.append(ep); print(nom, signe, 'max mm %.1f' % (1000 * m), 'épaules mm %.1f' % (1000 * ep))
# --- Écriture ---
# Épaisseurs vues par l'adaptation des poses (morphologie.js), par rapport à l'ancien corps.
ZT = [-.05, .02, .10, .19, .27, .35, .445, .475, .498]; ZJ = [-.02, .06, .19, .30, .43, .52, .57, .61, .68, .76, .83]; ZB = [-.02, .13, .29, .36, .49, .53]
part = np.stack([w[:, :2].sum(1), w[:, [2, 3, 8, 21]].sum(1), w[:, [4, 5, 17, 19]].sum(1)], 1)
def bande(X, k, axe, h, e=.022):
    m = (part[:, k] > (.5 if k else .35)) & (np.abs(axe - h) < e); return X[m]
def profil(X):
    t, J, b = [], [], []
    for z in ZT: q = bande(X, 0, base[:, 2], z); t.append([np.abs(q[:, 0]).max(), -q[:, 1].min(), q[:, 1].max()])
    for d in ZJ: q = bande(X, 1, -base[:, 2], d); J.append([q[:, 0].max() - H, H - q[:, 0].min(), -q[:, 1].min(), q[:, 1].max()])
    for d in ZB: q = bande(X, 2, SZ - base[:, 2], d); b.append([(np.ptp(q[:, 0]) + np.ptp(q[:, 1])) / 4])
    return t, J, b
ref = profil(base)
def ecart(r): return [[[round(float(x - y), 5) for x, y in zip(l, m)] for l, m in zip(a, c)] for a, c in zip(profil(base + r), ref)]
formes = {'z': [ZT, ZJ, ZB], 'neutre': [np.round(a, 5).tolist() for a in ref], 'carrure': round(float(EP0 - SW), 5), 'morphes': [ecart(r) for *_, r in morphes]}
pas = max(np.abs(r).max() for *_, r in morphes) / 32000
blob = b''.join([(base * 1e6).round().astype('<i4').tobytes(), ordre.astype('u1').tobytes(), (poids * 65535).round().astype('<u2').tobytes(), Fg.astype('<u2').tobytes()] + [(r / pas).round().astype('<i2').tobytes() for *_, r in morphes])
json.dump({'source': 'MakeHuman / MPFB2, CC0 1.0, copie fournie par Anny (NAVER)', 'n': len(idx), 'f': len(Fg), 'pas': pas, 'epaules': [round(float(e), 5) for e in epaules], 'morphes': [[n, s] for n, s, _ in morphes], 'formes': formes, 'anatomie': ANATOMIE,
           'data': base64.b64encode(gzip.compress(blob, 9, mtime=0)).decode()}, open(W / 'vendor/makehuman/corps.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('corps.json', (W / 'vendor/makehuman/corps.json').stat().st_size // 1024, 'Ko')
if '--essai' in sys.argv: np.savez(sys.argv[sys.argv.index('--essai') + 1], base=base, F=Fg, w=w, **{f'{n}{s}': r for n, s, r in morphes})
