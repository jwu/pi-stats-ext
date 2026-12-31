# Releasing @johnnywu/pi-stats-ext

Manually run [Release](../.github/workflows/publish.yml) on `main` in [jwu/pi-stats-ext](https://github.com/jwu/pi-stats-ext). The package keeps its npm name and uses `vX.Y.Z` tags starting at `v0.3.0`. Keep the original license, attribution, inherited tags and historical `fork-v*` releases intact. Fetch any upstream changes with `--no-tags`.

## First product release

The previous release was `fork-v0.1.1`. The inherited v0.2.0 tag is higher than the previous npm release. The explicitly prepared `v0.3.0` tag separates product releases from earlier history. Preview and publish require this tag in the ancestry of `main`.

## Checks

Use Node 24 and npm 11. Confirm npm trusts `jwu/pi-stats-ext` and `publish.yml` for `@johnnywu/pi-stats-ext`.

```sh
git status -sb
git remote get-url origin
git fetch origin main --tags
gh auth status
npm view @johnnywu/pi-stats-ext versions dist-tags --json
npm ci
npm run typecheck
npm test
npm run build
npm pack --dry-run
```

## Subsequent releases

Run the checks above. Only proceed from a clean branch that contains the first product tag. Conventional commits determine the bump. Use `fix:` or `perf:` for patches, `feat:` for minor releases and a breaking change footer for major releases.

```sh
git merge-base --is-ancestor v0.3.0 HEAD || exit 1
```

After approval, push `main` without tagging. Pushes do not publish. In GitHub Actions, run Release on `main` for each stage.

1. **Check**. The default `mode=check` runs the package checks and `npm pack --dry-run`.
2. **Preview**. Select `mode=preview` for a semantic-release dry run with npm OIDC. Review the previous tag, new version, commit range and notes. If earlier history appears, stop and check the fetched tags.
3. **Publish**. With approval, select `mode=publish` on the same SHA. Repeat the preview if `main` has advanced.

Verify the result.

```sh
npm view @johnnywu/pi-stats-ext version dist-tags
gh release list --repo jwu/pi-stats-ext --limit 3
git status -sb
```

Semantic-release updates the version, lockfile and changelog and publishes to npm and GitHub. If one step fails, check the remote tag, GitHub release and npm version before recovering only the missing step. Registry processing can delay visibility.
