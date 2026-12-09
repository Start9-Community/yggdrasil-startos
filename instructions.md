# Yggdrasil

## Documentation

- [Yggdrasil FAQ](https://yggdrasil-network.github.io/faq.html) ([source](https://github.com/yggdrasil-network/yggdrasil-network.github.io/blob/master/faq.md)) — what the network is and how addressing works
- [Installing Yggdrasil](https://yggdrasil-network.github.io/installation.html) ([source](https://github.com/yggdrasil-network/yggdrasil-network.github.io/blob/master/installation.md)) — putting Yggdrasil on your laptop, phone or other devices
- [Configuration reference](https://yggdrasil-network.github.io/configurationref.html) ([source](https://github.com/yggdrasil-network/yggdrasil-network.github.io/blob/master/configurationref.md)) — peer address formats and options
- [Public peers](https://github.com/yggdrasil-network/public-peers) — public nodes, listed by country, to connect to

## What you get on StartOS

- A Yggdrasil node with its own permanent address, kept in your backups.
- An **Add Yggdrasil Address** button on the interface page of every service on this server. Each service you add gets its own Yggdrasil address and keeps its usual port.
- A firewall in front of all of it. Nothing on this server can be reached over Yggdrasil until you add it, and each address you add is reachable only by your **trusted devices** unless you choose otherwise.

## Getting set up

A new node has no peers, so it connects to nobody until you add some. Make your privacy choice before that:

1. Choose how the node connects. To hide your home address while staying fast, first open Yggdrasil's **Outbound Traffic** tab and set **Gateway** to StartTunnel or a VPN. Then run **Network Privacy** and pick **Direct** or **Through Tor** (see [Hiding your server's internet address](#hiding-your-servers-internet-address)). Both the form and **Add Public Peers** show the route your connections will take right now. **Add Public Peers** stays unavailable until you have run **Network Privacy** once, so nothing is downloaded before you choose.
2. Connect the node to the network. If you don't know anyone running Yggdrasil, run **Add Public Peers** and choose your country: it adds the most reliable public peers there, from the live list at [publicpeers.neilalexander.dev](https://publicpeers.neilalexander.dev). To use a friend's node or peers you pick yourself, paste their addresses into **Peering** instead. Without peers this node is not on the network.
3. Install Yggdrasil on the devices you'll use, and connect them to the network. Note each device's Yggdrasil address: it starts with 2 (on a computer, `yggdrasilctl getSelf` shows it).
4. Run **Trusted Devices** and add those addresses, one per line, each followed by a name if you like.
5. Open a service, go to the interface you want, and choose **Add Yggdrasil Address**. Leave **Who can reach it** on **Trusted devices only**.
6. Open the new address from one of your trusted devices.

## Using Yggdrasil

### Who can reach your services

**Trusted devices only** lets in exactly the devices listed in **Trusted Devices**. Yggdrasil proves each sender's address cryptographically, so a listed address cannot be faked. **Anyone on the Yggdrasil network** works like a public website: every node on the mesh can connect. Choose it only for a service meant for the public that has its own login, and never for an admin page. The StartOS dashboard can only ever be offered to trusted devices.

To change who can reach an address, or to remove it, use its menu on the service's interface page. **Exposed Services** lists everything you have put on the network and who can reach it.

### Letting other nodes connect to yours

Turn on **Accept incoming peers** in **Peering** so your devices can peer with your server directly, or to help the network. A **Peering** interface then appears with the address other nodes use. To accept peers from the internet, forward its port on your router. **Allowed peer keys** limits who may peer; it does not limit who can reach your services.

### Hiding your server's internet address

The peers your node connects to see your server's internet address. Nobody else on the mesh does: they only see Yggdrasil addresses. If you'd rather peers didn't see it either, **Network Privacy** offers two ways:

- **Direct, through a tunnel (fast).** Keep **Direct**, open Yggdrasil's **Outbound Traffic** tab in StartOS (above **Actions & Config**) and set **Gateway** to StartTunnel or a VPN. Peers then see the tunnel's address instead of your home's, at nearly full speed. If the tunnel goes down, StartOS blocks Yggdrasil's traffic rather than using your home connection, so the node loses its peers until it's back. The tunnel provider knows who you are. Without this, Direct uses your server's default connection, usually your home internet.
- **Through Tor (anonymous, slower).** Every peer connection goes through the Tor service, which must be installed and running. No peer, and no one watching your connection, learns where your server is, and this service makes no direct internet connections at all. Mesh traffic is noticeably slower, and some public peers refuse Tor. QUIC and WebSocket peers can't use Tor and are paused. **Add Public Peers** then also offers Tor onion peers, which never see even a Tor exit address.

With incoming peering on, nodes that connect to your server's own address still see it, whichever you choose.

### Actions

- **Network Privacy**: switch between Direct and Through Tor, as explained above.
- **Add Public Peers**: run again to add more public peers, or after a peer goes offline. Remove peers by editing the list in **Peering**.
- **Node Info**: this node's address, subnet and public key.
- **Connected Peers**: the peers connected right now.

## Limitations

- Only TCP services can be added. A service that needs UDP will not work over Yggdrasil.
- Browsers warn about the certificate on an address you add with **Use HTTPS**, because the certificate names your server, not its Yggdrasil address. Yggdrasil encrypts the connection end to end either way, so plain HTTP is the better choice.
- Devices on your home network are not found automatically. Connect them through **Peering** instead.
