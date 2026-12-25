# Releasing the fork

This fork publishes `@johnnywu/pi-stats-ext` from `jwu/pi-stats-ext`. The original MIT license and author attribution remain in place. Keep `origin` pointed at the fork and fetch upstream changes from `upstream`.

## Versioning

The imported upstream commit carries a baseline tag of `fork-v0.0.0` to exclude upstream history from the first release notes. This is a Git marker only. The first feature release is `fork-v0.1.0`. Upstream's `v*` tags are independent. Use conventional commits on `main`. A fix increments the patch, a feature increments the minor, and a breaking change increments the major. Documentation, test and maintenance commits alone do not trigger releases.

## Local release

Use Node 24 and npm 11. The inherited GitHub Actions publish job is restricted to the upstream repository. The fork releases locally with semantic-release. Confirm `npm whoami` has publish access to the scope and `gh auth status` has write access to the fork.

```sh
git switch main
git pull --ff-only origin main
npm ci
npm run typecheck
npm test
npm run build
npm run pack:check
git status --porcelain
git push origin main
GITHUB_TOKEN="$(gh auth token)" npm run release -- --no-ci --dry-run
```

Check that the tree is clean, the expected commits are on the fork, and the preview shows the intended package, version and release notes. To publish, run

```sh
GITHUB_TOKEN="$(gh auth token)" npm run release -- --no-ci
npm view @johnnywu/pi-stats-ext version dist-tags
gh release list --repo jwu/pi-stats-ext --limit 3
git log -2 --oneline
```

Semantic-release updates the version, lockfile and changelog, creates a release commit and tag, and publishes the npm package and GitHub release. Keep local provenance disabled. If a release partially succeeds, check both registries before retrying. Preserve published versions and tags.

## Sync upstream

Fetch with `git fetch upstream --no-tags`. Review changes to the parser, cache, package metadata and publishing workflow before merging. Keep the scoped package name, fork release configuration, independent cache path and workflow guard. Run the tests after resolving conflicts.
