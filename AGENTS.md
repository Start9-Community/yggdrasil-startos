# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- Stay on start-sdk 4.x until StartOS 0.4.3 is released: SDK 5 packages need it, and the
  maintainer's servers run 0.4.2.
- Never let anything reach `ygg0` without passing `docker/firewall.nft`: the container's every
  listener is otherwise open to the whole mesh. Keep the `firewall` oneshot a hard requirement
  of the `yggdrasil` daemon, and keep `IfName` pinned to `ygg0`, which the rules match.
- In Tor mode nothing may leave the container except through Tor: `runtimePeers` must leave out,
  never pass through, any peer it cannot route via SOCKS, and the `egress` chain `ygg-firewall tor`
  fills is the backstop. Keep both.
- `startos/utils.ts` ports Yggdrasil's address derivation (`src/address/address.go`). After a
  bump that touches addressing, compare it with `yggdrasil -useconffile <conf> -address -subnet`
  for a few generated keys.
- `i18n/dictionaries/default.ts` and `translations.ts` must cover every `i18n('…')` key; the
  `satisfies` check fails the build otherwise.
