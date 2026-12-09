# Updating the upstream version

Upstream is the Yggdrasil source at a release tag, built by `Dockerfile`. The tag and its
commit are pinned in `startos/utils.ts` and passed to the build as `YGGDRASIL_VERSION` and
`YGGDRASIL_COMMIT`; the build fails if the tag no longer points at that commit.

## Determining the upstream version

```bash
gh release view -R yggdrasil-network/yggdrasil-go --json tagName -q .tagName
```

Skip `-RC` tags. Read the release's changelog (`CHANGELOG.md` upstream) for config keys that
were added, renamed or removed: `startos/init/seedConfig.ts` writes a fixed set of keys.

## Applying the bump

1. Set `yggdrasilVersion` in `startos/utils.ts` to the tag without its `v`.
2. Set `yggdrasilCommit` to the commit the tag points at:
   `gh api repos/yggdrasil-network/yggdrasil-go/git/ref/tags/v<version> --jq .object.sha`
   (if `.object.type` is `tag`, follow it: `gh api repos/yggdrasil-network/yggdrasil-go/git/tags/<sha> --jq .object.sha`).
3. If upstream's `go.mod` raises its Go version above the `golang` image in `Dockerfile`, raise
   that image tag too.
