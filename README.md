# Domestik documentation site

The Astro Starlight site that renders the Domestik documentation. The content lives in [domestik-io/docs-content](https://github.com/domestik-io/docs-content).

The code is licensed under [Apache-2.0](LICENSE). The Domestik name and logo are not covered by this license.

## Développer en local

Prérequis : Docker Desktop seulement. Rien d'autre n'est à installer sur la machine (ni Node, ni pnpm).

```sh
git clone --recurse-submodules https://github.com/domestik-io/docs-site.git
cd docs-site
make install
make dev
```

Le site est alors disponible sur <http://localhost:4321> (page d'accueil : <http://localhost:4321/fr/>).

| Cible           | Effet                                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `make install`  | Installe les dépendances dans le volume Docker (`pnpm install --frozen-lockfile`).                                                              |
| `make dev`      | Démarre le serveur de développement en arrière-plan, avec rechargement à chaud.                                                                 |
| `make dev-logs` | Suit les logs du serveur.                                                                                                                       |
| `make dev-down` | Arrête le serveur (les volumes sont conservés).                                                                                                 |
| `make preview`  | Construit le site et le sert tel quel sur le port 4321 (la recherche ne marche qu'ici).                                                         |
| `make check`    | Lance build, lint, format, stylelint, typecheck, knip, tests et tests de bout en bout (axe, recherche, ancres) dans le conteneur (comme la CI). |

Si `docs-content` est vide, lancer `git submodule update --init`.

### Tester la recherche

La recherche (Pagefind) n'existe que dans un site construit : `make dev` ne l'a pas. `make preview` construit le site et le sert sur <http://localhost:4321>. Le serveur de développement doit être arrêté avant (`make dev-down`), car les deux utilisent le port 4321.

### Éditer le contenu en direct

Pour voir une page en cours d'écriture, monter un clone de travail de `docs-content` à la place du sous-module :

```sh
DOCS_CONTENT_DIR=../docs-content make dev
```

### Changer un menu

Les menus vivent dans `docs-content` (`fr/<domaine>/menu.ts`) et sont lus au démarrage de la configuration Astro : un changement de menu n'est pas rechargé à chaud. Relancer `make dev` après un changement de menu.
