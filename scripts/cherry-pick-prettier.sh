#!/usr/bin/env bash
# Cherry-pick d'un commit écrit AVANT le formatage Prettier, sur une branche
# où les fichiers front sont déjà formatés (ou l'inverse).
#
# Un cherry-pick classique entre en conflit sur toutes les lignes reformatées.
# Ici, on reformate les deux côtés du commit (son parent et lui-même) avec
# Prettier, puis on applique la différence obtenue (git apply -3) : il ne
# reste que les vrais changements du commit.
#
# Usage : scripts/cherry-pick-prettier.sh <sha> [<sha>...]   (ou make cherry-pick-fmt SHA="...")
# Prérequis : image Docker asako-asako-frontend (make build), arbre de travail propre.
set -euo pipefail

IMAGE=${FRONT_IMAGE:-asako-asako-frontend}
ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"

[ $# -ge 1 ] || { echo "Usage : $0 <sha> [<sha>...]" >&2; exit 1; }
[ -f asako-front/.prettierrc.json ] || { echo "asako-front/.prettierrc.json absent sur cette branche." >&2; exit 1; }
git diff --quiet && git diff --cached --quiet || { echo "Arbre de travail non propre : commitez ou remisez d'abord." >&2; exit 1; }

TMP=$(mktemp -d)
WT="$TMP/wt"
cleanup() { git worktree remove --force "$WT" >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT

# Formate (avec la config Prettier de la branche courante), dans le worktree, les fichiers front listés (séparés par \0) qui existent
prettier_in_wt() {
    local list="$1" existing="$TMP/existing.lst"
    : > "$existing"
    while IFS= read -r -d '' f; do
        [ -f "$WT/asako-front/$f" ] && printf '%s\0' "$f" >> "$existing"
    done < "$list"
    [ -s "$existing" ] || return 0
    docker run --rm --user "$(id -u):$(id -g)" \
        -v "$WT/asako-front/src:/usr/src/app/src" \
        -v "$ROOT/asako-front/.prettierrc.json:/usr/src/app/.prettierrc.json:ro" \
        -v "$ROOT/asako-front/.prettierignore:/usr/src/app/.prettierignore:ro" \
        -v "$existing:/tmp/files.lst:ro" \
        -w /usr/src/app "$IMAGE" sh -c 'xargs -0 npx prettier --write --log-level warn < /tmp/files.lst'
}

for SHA in "$@"; do
    SHA=$(git rev-parse --verify "$SHA^{commit}")
    echo "==> $(git log -1 --format='%h %s' "$SHA")"
    [ "$(git rev-list --parents -n1 "$SHA" | wc -w)" -eq 2 ] || { echo "Commit de merge non géré : $SHA" >&2; exit 1; }

    # Fichiers front concernés par Prettier (chemins relatifs à asako-front/)
    FRONT="$TMP/front.lst"
    git diff-tree --no-commit-id -r -z --name-only "$SHA" -- asako-front/src \
        | tr '\0' '\n' | grep -E '\.(js|jsx|css|scss)$' | sed 's#^asako-front/##' | tr '\n' '\0' > "$FRONT" || true

    # Côté "avant" : parent du commit, formaté
    git worktree add -q --detach "$WT" "$SHA^"
    prettier_in_wt "$FRONT"
    git -C "$WT" add -A && git -C "$WT" commit -q --allow-empty --no-verify -m base
    # Côté "après" : fichiers du commit posés sur cette base, formatés
    git -C "$WT" checkout "$SHA" -- . 2>/dev/null || true
    git diff-tree --no-commit-id -r -z --name-only --diff-filter=D "$SHA" | xargs -0 -r git -C "$WT" rm -q --
    prettier_in_wt "$FRONT"
    git -C "$WT" add -A && git -C "$WT" commit -q --allow-empty --no-verify -m head
    git -C "$WT" diff --binary HEAD~1 HEAD > "$TMP/patch"
    git worktree remove --force "$WT"

    if [ ! -s "$TMP/patch" ]; then echo "    rien à appliquer (déjà présent ?)"; continue; fi
    if git apply -3 --index "$TMP/patch"; then
        git commit -q -C "$SHA" --no-verify
        git commit -q --amend --no-verify -m "$(git log -1 --format=%B HEAD)" -m "(cherry picked from commit $SHA, formaté avec Prettier)"
        echo "    appliqué : $(git log -1 --format=%h)"
    else
        echo "Conflits à résoudre (fichiers marqués <<<<<<<), puis : git add ... && git commit -C $SHA" >&2
        exit 1
    fi
done
