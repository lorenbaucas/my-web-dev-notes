[← GitHub](README.md)

# Comandos de Git

## Día a día

```bash
git status
git pull
git add .
git commit -m "qué he cambiado"
git push
```

Otros: `git clone URL`, `git log --oneline --graph`, `git diff`.

## Ramas

```bash
git branch                  # ver
git switch -c feature/x     # crear y cambiar
git switch main             # cambiar
git merge feature/x         # traer feature/x a la actual
git branch -d feature/x     # borrar (-D si se hizo squash en GitHub)
git push origin --delete feature/x
```

## Flujo de una funcionalidad

```bash
git switch main && git pull
git switch -c feature/login
# trabajar y hacer commits
```

Antes del Pull Request, ponte al día:

| Tu rama | Comandos |
|---|---|
| Solo la usas tú | `git fetch && git rebase origin/main`, luego `git push --force-with-lease` |
| La comparte alguien | `git fetch && git merge origin/main`, luego `git push` |

Con conflictos, edita las marcas `<<<<<<<`, `=======`, `>>>>>>>` y después:

- En un rebase: `git add archivo` y `git rebase --continue` (o `--abort`).
- En un merge: `git add archivo` y `git commit` (o `git merge --abort`).

Abre el PR en GitHub, fusiona y vuelve: `git switch main && git pull`. En proyectos personales sin PR: `git merge feature/login && git push` desde `main`.

## `merge` o `rebase`

| | `merge` | `rebase` |
|---|---|---|
| Historial | Conserva las ramas y crea un commit de unión | Lineal; reescribe los commits |
| Rama compartida | Seguro | No |
| Uso típico | Integrar en `main` | Actualizar tu rama |

## Deshacer

| Comando | Efecto |
|---|---|
| `git restore archivo` | Descarta cambios sin commit (**se pierden**) |
| `git restore --staged archivo` | Quita del stage |
| `git reset --soft HEAD~1` | Deshace el commit; cambios en stage |
| `git reset HEAD~1` | Deshace el commit; cambios sin stage |
| `git reset --hard HEAD~1` | Deshace y **borra** los cambios |
| `git revert HASH` | Commit nuevo que anula otro |

Si ya está subido y lo usa alguien: `revert`. Si es local: `reset`.

## Otros

| Comando | Para |
|---|---|
| `git stash` / `git stash pop` | Guardar cambios a medias y recuperarlos |
| `git cherry-pick HASH` | Traer un solo commit |
| `git push --force-with-lease` | Forzar sin pisar lo de otros |

Nunca fuerces `main`. Evita `git push --force`.
