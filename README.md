<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:4a2f1d,100:b9854f&height=230&section=header&text=SUMRAY&fontSize=82&fontColor=fff8ee&animation=fadeIn&fontAlignY=38&desc=Plusieurs%20documents.%20Un%20r%C3%A9sum%C3%A9.%20Ses%20sources.&descSize=20&descAlignY=60" alt="SUMRAY : plusieurs documents, un résumé, ses sources" width="100%">
</p>

<h3 align="center">Plateforme de résumé automatique multidocument et multilingue</h3>

<p align="center">
  <em>Lire moins, comprendre plus vite, et toujours savoir d’où vient l’information.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-4a2f1d?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-8a5a33?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/HTML%20·%20CSS%20·%20JS-b9854f?style=for-the-badge" alt="HTML, CSS, JavaScript">
</p>

<p align="center">
  <a href="#problème">Problème</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#étapes">Étapes</a> ·
  <a href="#technologies">Technologies</a> ·
  <a href="#modèles">Modèles</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#utilisation">Utilisation</a> ·
  <a href="#essais">Essais</a> ·
  <a href="#état">État</a> ·
  <a href="#limites">Limites</a> ·
  <a href="#perspectives">Perspectives</a> ·
  <a href="#équipe">Équipe</a>
</p>

---

```mermaid
flowchart LR
    A["📄 Document FR"] --> M
    B["📄 Document EN"] --> M
    C["📄 Document …"] --> M
    M(["⚙️ Moteur SUMRAY"]) --> R["✨ Résumé avec ses sources"]
    classDef doc fill:#f5ecdd,stroke:#b9854f,color:#4a2f1d
    classDef core fill:#8a5a33,stroke:#4a2f1d,color:#fff8ee
    classDef out fill:#4a2f1d,stroke:#b9854f,color:#fff8ee
    class A,B,C doc
    class M core
    class R out
```

### Le moteur en un coup d’œil

| Rôle | Brique | Type |
|:--|:--|:--|
| Repérer les mots importants | **TF-IDF** | Algorithme |
| Classer les phrases (graphe, PageRank) | **TextRank** | Algorithme |
| Éviter les redondances | **MMR** | Algorithme |
| Comprendre le sens des phrases | **MiniLM** multilingue | Transformer préentraîné |
| Résumer par reformulation | **mT5 XLSum** | Transformer, *à valider* |
| Traduire | **NLLB-200** | Transformer, *à valider* |

> [!NOTE]
> Projet de recherche NLP · HESTIM, 5IIIA, 2026-2027 · Encadrante : **Pr Najima Daoudi**


## 1. Problème

Lire plusieurs documents prend du temps, l'information s'y répète et la langue peut être un obstacle. SUMRAY vise un résumé court, sans redondance, dont chaque phrase extraite reste reliée à son document et à sa page.

**Utilisateurs visés :** étudiants, chercheurs, enseignants et professionnels.

**Questions de recherche**

1. Quelle différence de performance entre méthodes extractives et abstractives ?
2. Comment identifier l'essentiel dans plusieurs documents ?
3. Comment éviter répétitions et contradictions ?
4. Quels modèles conviennent au résumé multilingue ?
5. Comment évaluer qualité, cohérence et fidélité ?

## 2. Architecture

```mermaid
flowchart LR
    A[PDF / TXT] --> B[Nettoyage et phrases]
    B --> C[TextRank ou TF-IDF]
    C --> D[MiniLM + MMR]
    D --> E[Résumé extractif avec sources]
    E -.-> F[NLLB-200 : traduction]
    F -.-> G[mT5 : résumé abstractif]
```

Les flèches en pointillés désignent la partie à valider.

## 3. Les étapes

| Étape | Ce qui se passe | Module |
|---|---|---|
| Ingestion | Lecture avec PyMuPDF, nettoyage, détection de langue, découpage en phrases avec spaCy | `ingestion/` |
| Importance | Chaque phrase reçoit un score entre 0 et 1 (TextRank par défaut, TF-IDF en option) | `extractive/` |
| Représentation | MiniLM multilingue transforme chaque phrase en vecteur | `multidoc/embeddings.py` |
| Sélection | Le MMR équilibre importance et diversité | `multidoc/mmr.py` |
| Assemblage | Les phrases sont remises dans l'ordre des documents | `pipeline.py` |
| Évaluation | ROUGE-1 et ROUGE-L, accents conservés | `evaluation/` |

Le MMR choisit les phrases une à une selon :

```
valeur = λ × importance − (1 − λ) × ressemblance maximale avec les phrases choisies
```

λ vaut 0,6 par défaut. C'est un hyperparamètre, à régler sur un jeu de test.

## 4. Choix technologiques

| Technologie | Pourquoi ce choix |
|---|---|
| Python | Écosystème NLP complet |
| uv | Environnement reproductible avec un fichier de verrouillage |
| PyMuPDF | Extraction du texte page par page, utile pour citer la source |
| spaCy | Découpage en phrases en français et en anglais |
| scikit-learn, NetworkX | TF-IDF et TextRank, méthodes de référence sans entraînement |
| Sentence Transformers | Comparer le sens entre deux langues |
| MMR | Simple, explicable, réglable par un seul paramètre |
| Hugging Face Transformers | Accès aux modèles préentraînés |
| FastAPI | Validation des données et documentation automatique |
| HTML, CSS, JavaScript | Interface légère, sans étape de compilation |
| pytest | Tests automatiques |

### Structure

```
sumray/
├── src/sumray/
│   ├── schemas.py        # objet Sentence partagé (texte, document, page, position, langue, score)
│   ├── ingestion/  extractive/  multidoc/  evaluation/
│   ├── abstractive/  translation/  api/
│   └── pipeline.py
├── frontend/             # interface web
├── scripts/  tests/  docs/
└── pyproject.toml
```

### Interface web (`frontend/`)

Développée en HTML, CSS et JavaScript natif, sans framework ni étape de compilation.

| Fichier | Rôle |
|---|---|
| `index.html`, `accueil.css`, `accueil.js`, `style.css` | Accueil et styles |
| `app.html`, `app.css`, `app.js` | Application |

La liaison complète avec l'API reste à valider.

### API

`POST /summarize` reçoit une liste de phrases (`text`, `doc_id`, `page`, `position`, `lang`, `score`) et le nombre `k`, puis renvoie les phrases retenues avec leur source.

## 5. Modèles

| Modèle | Rôle | Licence |
|---|---|---|
| `paraphrase-multilingual-MiniLM-L12-v2` | Similarité de sens | Apache 2.0 |
| `csebuetnlp/mT5_multilingual_XLSum` | Résumé abstractif | CC BY-NC-SA 4.0 |
| `facebook/nllb-200-distilled-600M` | Traduction | CC BY-NC 4.0 |

Les modèles sont préentraînés : aucun fine-tuning n'a été réalisé.

## 6. Installation

Guide pour Linux (testé sous Ubuntu). Compter plusieurs Go d’espace disque pour les bibliothèques et les modèles.

| Outil | À quoi il sert | Vérifier |
|---|---|---|
| Git | Télécharger le code | `git --version` |
| uv | Installer Python et les dépendances | `uv --version` |

Si uv manque, suivre le [guide officiel](https://docs.astral.sh/uv/getting-started/installation/).

```bash
git clone https://github.com/Ramadiaw12/sumray.git   # copie le projet
cd sumray                                            # entre dans son dossier
uv sync                                              # crée .venv et installe les dépendances
```

Une connexion Internet est nécessaire à l’installation et au premier téléchargement des modèles.

## 7. Démarrer et utiliser le projet

Toutes les commandes se lancent depuis le dossier `sumray`.

### Étape 1 : vérifier l’installation

```bash
uv run pytest -v
```

`uv run` utilise l’environnement du projet. Chaque test réussi affiche `PASSED`.

### Étape 2 : démarrer le moteur (API)

```bash
uv run uvicorn sumray.api.main:app --reload
```

`uvicorn` lance le serveur et `--reload` le redémarre après une modification du code (réservé au développement). Il est prêt quand `Application startup complete` s’affiche. Laisser le terminal ouvert ; `Ctrl+C` l’arrête.

### Étape 3 : ouvrir l’interface (second terminal) - Frontend

```bash
xdg-open http://127.0.0.1:8000
```

Ouvrir http://127.0.0.1:5500. La liaison entre cette interface et l’API reste à valider.

### Étape 4 : demander un résumé

La méthode vérifiable aujourd’hui : ouvrir http://127.0.0.1:8000/docs, choisir `POST /summarize`, cliquer sur **Try it out**, coller ceci, puis **Execute**.

```json
{"k": 2, "sentences": [
  {"text": "Le résumé automatique fait gagner du temps.", "doc_id": "doc1", "page": 1, "position": 0, "lang": "fr"},
  {"text": "Automatic summarization saves time.", "doc_id": "doc2", "page": 1, "position": 0, "lang": "en"},
  {"text": "Un résumé doit être vérifié dans les sources.", "doc_id": "doc3", "page": 1, "position": 0, "lang": "fr"}
]}
```

| Champ | Signification |
|---|---|
| `k` | Nombre de phrases à conserver |
| `doc_id`, `page` | Origine de la phrase, restituée dans la réponse |
| `position` | Ordre dans le document |
| `lang` | `fr` ou `en` |

### Démonstration sans serveur

```bash
uv run python scripts/demo_multidoc.py
```

### En cas de problème

| Message | Solution |
|---|---|
| `No module named 'sumray'` | `uv sync --reinstall-package sumray` |
| `Address already in use` | Arrêter l’ancien serveur ou ajouter `--port 8001` |
| `404` sur http://127.0.0.1:8000 | Utiliser `/docs` |
| Avertissement `stop_words` | Sans gravité |

### À savoir avant utilisation

SUMRAY est un **prototype de recherche**. Toujours vérifier un résumé dans les documents d’origine et éviter d’y soumettre des données sensibles.

## 8. Premiers essais

Trois courts documents écrits pour le test, avec des doublons et une phrase hors sujet, 5 phrases retenues.

| Observation | λ = 0,6 | λ = 0,4 |
|---|---|---|
| Doublon français sur le temps de lecture | conservé | supprimé |
| Phrase hors sujet | écartée | retenue |

**Analyse :** augmenter la diversité réduit la répétition, mais peut faire entrer une phrase nouvelle et non pertinente. Ces essais sont illustratifs et ne constituent pas une évaluation.

## 9. État d'avancement

- [x] Ingestion, TF-IDF, TextRank
- [x] Embeddings et MMR
- [x] Calcul de ROUGE
- [ ] Validation du résumé abstractif et de la traduction
- [ ] Liaison de l'interface web (`frontend/`) avec l'API
- [ ] Évaluation sur un corpus avec résumés de référence
- [ ] Seuil d'importance et réglage de λ
- [ ] Détection des contradictions
- [ ] Étude du wolof

## 10. Limites

- Deux phrases de même sens peuvent encore être retenues.
- Les contradictions entre documents ne sont pas détectées.
- Seuls le français et l'anglais sont visés ; les PDF scannés (images) ne sont pas lus.
- ROUGE mesure le recouvrement de mots, pas la véracité.
- Un résumé abstractif peut inventer, et son entrée est tronquée à 512 tokens.
- Les modèles sont lourds, et mT5 comme NLLB excluent l'usage commercial.

## 11. Perspectives

| Horizon | Objectif |
|---|---|
| Court terme | Valider l'abstractif, relier l'interface, importer des documents |
| Moyen terme | Évaluer sur XLSum, comparer les méthodes, régler λ et un seuil d'importance |
| Long terme | Détecter les contradictions (NLI), étudier le wolof, lire les PDF scannés (OCR), envisager un fine-tuning |

## 12. Équipe

| Membre |
|---|
| Ramatoulaye Diawane (RD) |
| Awa Aimée Benzekry |

## 13. Références

- Ma C. et al., *Multi-document Summarization via Deep Learning Techniques: A Survey*, ACM Computing Surveys, 2022.
- Almohaimeed N., Azmi A.M., *Abstractive text summarization*, Computer Science Review, 2025.
- Saleh M.E. et al., *A systematic literature review of deep learning-based text summarization*, Expert Systems with Applications, 2024.
- Luo M. et al., *A comprehensive survey for automatic text summarization*, Neurocomputing, 2024.
- Mridha M.F. et al., *A Survey of Automatic Text Summarization*, IEEE Access, 2021.