# LIZT project workflow

A short, practical guide to working on LIZT safely.

## Start LIZT

1. Open the `lizt` folder in VS Code.
2. Open the terminal (**Terminal → New Terminal**).
3. Run `npm run dev`.
4. Visit http://localhost:3000.

Stop it with **Control + C** in that terminal.

## Save changes

- **Auto Save** is on for this project: VS Code saves 1 second after you stop typing (set in `.vscode/settings.json`). **Command + S** still works anytime.
- A dot on a tab means that file has unsaved changes.
- If Claude is editing a file, close that file's tab first, so VS Code never holds an old copy.

## If VS Code says "The content of the file is newer"

The file on disk changed after you opened it (often because Claude edited it).

1. Click **Compare** to see the difference. The disk version is the newer one.
2. If you didn't type anything new in that tab, press **Command + Shift + P**, run **File: Revert File**, and choose **Don't Save** if asked. This loads the disk version.
3. If you did type something you want to keep, copy it somewhere first, then revert and paste it back.
4. **Never choose Overwrite** unless you're sure your tab is the version you want; it replaces the newer file.

## Run checks

Run `npm run check` before every commit. It runs, in order:

| Step | Command | Looks for |
|---|---|---|
| Types | `npm run typecheck` | TypeScript errors |
| Lint | `npm run lint` | Code problems |
| Build | `npm run build` | Anything that would break on Vercel |

If one step fails, the rest don't run. Fix the first error and run it again.

Then open the site and click through Discover, Calendar, Plan, Saved, Profile and an event page, on a desktop width and a phone width (in Chrome: **View → Developer → Developer Tools**, then the phone icon).

## Branches, commits and GitHub

`main` is what's on GitHub and what Vercel deploys. Build features on a branch.

```bash
git status                      # what changed; check this often
git switch main                 # start from main
git pull                        # get the latest from GitHub
git switch -c my-feature        # new branch for the feature

# ...work, save, run npm run check...

git add -A                      # stage your changes
git commit -m "Describe the change"

git switch main                 # when the feature is ready
git merge my-feature
git push                        # publish; Vercel deploys main
```

- Commit small, working steps. Each commit is a checkpoint you can return to.
- Don't push until `npm run check` passes and the site works locally.
- Start and end each session with `git status`, and make sure `main` matches GitHub.
- Never commit `.env.local`. It's already ignored by Git.

## Back up before big changes

Git is your main backup once work is committed. For extra safety before risky work, make a dated copy outside the project:

```bash
mkdir ~/LIZT-backups/lizt-YYYY-MM-DD     # fails safely if it already exists
rsync -a --ignore-existing --exclude node_modules/ --exclude .next/ \
  ~/lizt/ ~/LIZT-backups/lizt-YYYY-MM-DD/project/
```

Use a new date (or add `-2`) each time; never copy over an existing backup. The backup includes `.env.local`, so keep it private and never upload it.

Existing verified backup: `~/LIZT-backups/lizt-2026-12-01/`.

## Recover a previous version

| Situation | How |
|---|---|
| Undo recent edits in one file | VS Code **Timeline** (bottom of the Explorer): pick a saved version and restore it |
| A file as it was in a commit | `git log -- path/to/file`, then `git show <commit>:path/to/file` to view it |
| Uncommitted changes you're unsure about | Copy them out first; ask before running any command that discards work |
| Anything else | The dated folders in `~/LIZT-backups/` |

Avoid `git reset --hard`, `git clean` and `git checkout -- <file>` unless you're certain; they discard work.

## Check the Supabase connection

The old `/test-db` page was removed because it was public. To check that listings load, open Discover or Calendar. To inspect data, use the Supabase dashboard's **Table Editor** or **SQL Editor**.
