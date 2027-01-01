# Consignes pour ce dépôt

Répondre en français. Application de révision (DFGSM2) : cours dans `c/`, QCM dans `q/`, banque dans `data/qcm.json`.

## Corrections des QCM (demande permanente)

Valable pour **toutes les matières**, actuelles et futures. Tout QCM créé ou modifié doit avoir, une fois corrigé :

1. **Une explication par item**, vrai ou faux : dire pourquoi, jamais seulement « Vrai », « Cours » ou un champ vide.
2. **Une preuve par le cours** : phrase exacte du cours, avec son titre et la page. Si le passage est seulement lié au sujet, l'étiqueter « À relier au cours ». Sans passage sûr, ne rien citer.
3. **Les définitions des termes importants** (3 au plus), sauf si l'énoncé les donne déjà.
4. **Un « Rappel de cours » après chaque QCM** : résumé global de la partie correspondante. Exemple : après un QCM sur un parasite, son cycle, puis clinique, diagnostic, traitement et piège.

État : fait en imagerie, biochimie, biologie cellulaire, SSH, virologie et parasitologie. Reste à faire pour les QCM existants de génétique et de neurosciences.

Règles associées :
- Rien de tout cela n'est visible avant la correction.
- Dossiers progressifs : ne pas nommer le pathogène ou la maladie au départ ; rappel replié, car il peut donner des indices pour la suite.
- Signaler ce qui est hors cours.
- Même contenu dans la page de QCM et dans la banque.

## Nommer l'agent (demande permanente)

Dès qu'une information précise cite une **protéine, un gène, une toxine, une enzyme ou un mécanisme**, dire **quel agent** l'utilise : virus, parasite, champignon ou bactérie. Exemples : « Tat (VIH) », « E1A et E1B (adénovirus) », « v-Bcl-2 et v-FLIP (HHV-8) », « le VCML éteint le gène du facteur de croissance », « corps de Negri (rage) ». Vaut partout : cours, fiches synthèse, rappels de cours, explications et citations des QCM, annales. Inutile de répéter l'agent quand le titre de l'encadré ou l'énoncé de la question le nomme déjà.

## Illustrations (demande permanente)

Quand une notion est visuelle (structure, cycle, comparaison), illustrer comme l'annexe du cours `parasitisme` (p. 29-30) :

1. **De vraies photos annotées**, côte à côte pour comparer : étiquettes violettes, trait et point jaune sur la structure, une phrase de légende. Le point tombe **sur** la structure nommée (vérifier en agrandissant), et le trait ne traverse pas une autre structure.
2. **Un schéma original** : un panneau de couleur par notion, étapes numérotées, puis un panneau « Le lien » avec des flèches.
3. **Un court « À retenir »** à côté des schémas.

Toujours : photos libres de droits avec auteur et licence, ou photos du cours ; source inconnue signalée ; hors cours surligné ; texte lisible sur téléphone ; vérifier dans les 4 thèmes que rien ne déborde sur le pied de page. Dans un QCM ou un dossier, image brute avant la correction et image annotée seulement après, si l'annotation donne la réponse.

## Où c'est dans le code

- Pages `q/*.html` : bloc entre `<!--plus-->` et `<!--/plus-->` (style, données JSON `#plus`, script). Clé d'un item : empreinte FNV-1a de son texte ; clé d'une question : empreinte des clés d'items triées. Modifier le texte d'un item impose donc de recalculer ses clés.
- `data/qcm.json` : `e` explication, `c` citation, `d` définitions, `r` identifiants de rappels.
- `data/rappels.json` : `{id: [titre, html]}`.
- À chaque publication : augmenter `v` dans `files.json`, avec la liste des fichiers changés (`chg`, `changed`) et `bytes`. Indispensable : `sw.js` compare `v` à l'ouverture et ne recharge aussitôt que les fichiers listés dans `chg`.

- Une fiche commune à deux matières : une seule entrée dans `data/courses.json`, avec `"s"` (matière principale) et `"s2"` (seconde matière). Exemple : `synth-mere-enfant` (virologie et parasitologie).

## Annales
- Un sujet d'examen = un cours `an-<matière>-<année>` dans `data/courses.json` : l'identifiant en `an-` le place dans le groupe « Annales » de la matière. La fiche donne le sujet, puis la grille, puis le corrigé ; préciser si le corrigé n'est pas officiel. PDF, page `q/` et banque comme pour les autres.

## Vidéos
- `v/<nom>.mp4` + `v/<nom>.json` (titre, durée, chapitres, sous-titres) ; un cours affiche l'onglet « Vidéo » si son entrée de `data/courses.json` contient `"v":["<nom>"]`.
- Rester sous 32 Mo par fichier. Sur Claude, le `.mp4` est un « asset » (l’artifact est limité à 256 Mo) et son adresse est dans `src` du `.json`. Les `.mp4` ne vont pas dans `files.json` : pas de téléchargement hors ligne, et `sw.js` les laisse passer sans cache.

## PDF téléchargeables
- `pdf/<id>.pdf` : un par cours (imagerie, biochimie, biologie cellulaire, parasitologie-mycologie, virologie, SSH) ; `data/pdfs.json` = `{id: [taille en Mo, adresse de la copie sur Claude]}` ; code dans `pdf.js`. Le bouton « ⤓ PDF » n'apparaît que pour les cours listés dans ce fichier ; « Tous les PDF » fabrique l'archive dans le navigateur.
- **Après toute modification de `c/<id>.html`, refaire son PDF** : `node tools/pdf.js $PWD pdf <id>`, l'envoyer sur l'artifact avec `upload_asset`, puis mettre à jour sa taille et son adresse `/_blob/…` dans `data/pdfs.json`.
- Les PDF ne vont pas dans `files.json`. Une page Claude ne peut pas télécharger seule : il faut la capacité `downloads`. Sur iPhone, le site passe par la feuille de partage.

## Annales et fiches synthèse d'annales

- Sujets : ids `an-<matière>-<année>` (page `q/`), espace `#annales`. Fiches synthèse d'annales : ids `fa-…` (`c/fa-*.html`), une par matière, trois pour BMCP (imagerie, biologie cellulaire, biochimie).
- Les fiches `fa-` suivent un ordre logique et ne contiennent **que du programme**. Les items hors programme sont signalés dans les annales corrigées, pas dans les fiches.
- Polices partagées dans `c/i/`. La version Claude est limitée à 256 Mio (hors PDF et vidéos, stockés à part) ; certaines images de cours y sont aussi sorties dans `c/i/` : ne pas y envoyer l'`index.html` du dépôt.

## Étoiles « déjà tombé » (demande permanente)

Dans les **cours**, marquer d'une **étoile dorée** les notions déjà tombées en annales, d'après les citations des sujets d'annales (chaque item d'annale cite le cours et la page) :

- **★** tombée **une** fois · **★★** **deux** fois · **★★★** **trois fois ou plus**.
- Le compte se fait par **année d'examen distincte**, pas par item : deux items de la même année sur la même notion valent une étoile.
- L'étoile se place **à la fin de la phrase du cours qui a été interrogée**, jamais à côté d'un titre de section ni en marge de la page.
- Elle **ne remplace jamais** les pastilles de **rang A et B** des items : les deux coexistent.
- Méthode : chaque item cite le cours et souvent la page. On cherche dans **cette page d'abord** (deux numérotations : celle imprimée en pied de page et l'ordre des pages), puis dans toute la fiche avec un seuil plus exigeant. Le rapprochement pèse les **mots rares** plus que les mots courants. Les items sans cours cité sont cherchés dans toute leur matière. Les entrées de **sommaire** et les fiches synthèse d'**annales** (`fa-*`) ne sont jamais étoilées.
- Les fiches synthèse, « par agent » et « par traitement » reçoivent les mêmes étoiles que les cours.
- **Notions redondantes** : quand une phrase étoilée est reprise dans une **autre** fiche (même notion, autre cours ou synthèse), l'étoile y est propagée, avec le même compte d'années. Les en-têtes et pieds de page répétés sont exclus, et la propagation ne se fait jamais à l'intérieur d'une même fiche.
- **Même dans une même fiche**, chaque phrase qui énonce une notion tombée porte l'étoile (cours, encadré, tableau, synthèse rédigée), même si la notion se répète.
- **Fiches issues de PDF** : la ligne garde `data-et` et `class="etN …"`, et reçoit `data-in` avec `<i class="ep epN"></i>` juste après le point de la phrase interrogée, au milieu de la ligne s'il le faut. Si la ligne est pleine, `data-w` et `style="--w:…px"` resserrent ses espaces : jamais d'étoile en marge.
- Mettre à jour quand une nouvelle annale entre dans l'application.

## Illustrer les réponses (demande permanente)

- Par défaut, s'appuyer sur de **vraies images médicales trouvées en ligne** (photos cliniques, microscopie, imagerie), **libres de droits** et citées : auteur, source, licence.
- Les **schémas dessinés** (SVG/HTML) sont appréciés mais coûteux : n'en produire **que sur demande explicite**.

## Taille des pages en lecture

En mode livre et page simple, la lecture s'ouvre **en grand d'office** : en-tête masqué (`html[data-plein]`, bouton ☰ pour le revoir, choix retenu), marges vides rognées, page simple grossie sur écran large, boutons − / % / + (`.bzo` dans `index.html`, `zoome` dans `c/view.js`). L'utilisateur lit surtout sur **iPad, application installée** : tester en 1366 × 1000 et 1024 × 1342.
- `data/marges.json` = `{id: [gauche, haut, droite, bas]}`, mesuré au pixel. **Après toute création ou modification de `c/<id>.html`, relancer `node tools/marges.js $PWD <id>`**, sinon du contenu peut être coupé.
- `sw.js` laisse passer les requêtes `no-store` ; au retour dans l'application, elle se recharge si `files.json` a changé de version (sauf pendant des QCM). Tout fichier de `SHELL` doit exister.

## Thèmes (mêmes couleurs que l'application du S2)

- **Clair** : page beige `#f0e8d7`, cadres `#f8f3e5`, encadrés `#e7dabb`, bandeaux noirs `#171310`, titres et filets or/brun. **Sombre** : marron mat `#2c231b`, texte crème, or mat. Bordeaux (`royal`) et vert inchangés. Ne pas remettre d'indigo, de violet ni de blanc pur.
- **Encadrés de clarification et de correction en turquoise dans les quatre thèmes** (`.rose`, `.clr`, et les encadrés équivalents des cours convertis depuis un PDF).
- Dans les figures, un élément qui doit rester rouge porte `rgs` (trait), `rgf` (fond vif), `rgp` (fond pâle) ou `rgt` (texte). Si une légende nomme une couleur, vérifier qu'elle correspond au dessin.
- Accueil : vignettes de matière avec anneau d'avancement. Vérifier toute nouvelle page dans les quatre thèmes.
- Les PDF gardent les anciennes couleurs (demande de l'utilisateur) tant qu'ils ne sont pas régénérés.
- Mise en page : après conversion d'un cours, chercher les grands vides sous un bloc à deux colonnes ; `<style id="serre">` (toxo, ed-candidoses) remonte ce qui est dessous.

## Schémas adaptés au thème (demande permanente)

Tout schéma, tableau ou figure **doit prendre les couleurs du thème actif** dès que c'est possible : l'écrire en HTML ou SVG avec des variables de couleur, **jamais en image PNG** à fond blanc. Vérifier dans les quatre thèmes. Modèle : style `id="fig"` des fiches `pre-*` du dépôt S2 (`tools/schemas.py`). Seules les vraies photos et les figures d'auteurs gardent leurs couleurs.

## Résumés par chapitre (`res-*`)

Une fiche résumé par chapitre de cours : texte dans `tools/resumes/<id>.txt`, puis `python3 tools/resume.py $PWD <id>` produit `c/res-<id>.html` et met à jour `data/courses.json` et `data/text.json`. Longueur visée : au plus 2 pages pour 10 pages de cours. Si un cours change, corriger aussi son résumé. Deux tableaux qui se suivent avec le même nombre de colonnes doivent être séparés par une ligne vide. Étoiles : même règle que les cours. **Accès** : uniquement par le bouton « Synthèse » du cours ; ne pas les lister à part dans la page de la matière (trop encombrant).

## Voix des prochaines vidéos

Choix de l'utilisateur (1er janvier 2027) : les **nouvelles** vidéos sont lues par la **voix d'homme `fr_FR-tom-medium`** (Piper, 44 100 Hz).
Les vidéos existantes gardent leur voix actuelle (`siwis`) : ne pas les refaire sans demande.

- Modèle : `https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx` (et le même nom suivi de `.json`).
- Adapter la fréquence d'échantillonnage du montage (44 100 Hz, et non 22 050 Hz comme `siwis`).
- Voix environ 15 % plus lente que `siwis` ; vérifier la prononciation des noms latins et des sigles.
