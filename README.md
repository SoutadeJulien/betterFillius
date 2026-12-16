# BetterFilius

Simulateur de réseau pédagogique inspiré de Filius, avec un panneau **Claude** qui voit ton réseau en direct et t'explique tout.

## Lancer

Prérequis : Node.js 18+ et le CLI [Claude Code](https://claude.com/claude-code) (`claude`) installé et connecté.

```powershell
npm start
```

Puis ouvre http://localhost:5173.

## Ce qu'on peut faire

- **Mode conception** : glisser des PC, portables, serveurs, switchs et routeurs ; les relier avec l'outil Câble (touche `C`) ; configurer IP, masque, passerelle, DNS, DHCP, routes statiques ; activer des services (DNS, Web, DHCP) sur n'importe quel hôte.
- **Mode simulation** : clic sur un appareil pour ouvrir son terminal, façon Windows sur les PC et portables (`ipconfig`, `ping`, `tracert`, `arp -a`, `route print`, `nslookup`) et façon Linux sur les serveurs (`ip`, `ping`, `traceroute`, `ss`, `systemctl`, `curl`, `dig`), son navigateur web, le journal des échanges (avec le détail couche par couche de chaque trame) et ses tables ARP / MAC / routage. Les paquets sont animés sur les câbles.
- **Protocoles simulés** : Ethernet, apprentissage MAC des switchs, ARP, IPv4 et routage (TTL, ICMP time-exceeded / unreachable), ICMP echo, UDP, DNS, DHCP (DISCOVER/OFFER/REQUEST/ACK), TCP simplifié et HTTP.

## Le panneau Claude

À chaque message, l'application joint automatiquement l'état complet du simulateur : appareils, configuration, câbles, tables ARP/MAC, derniers paquets, contenu des terminaux, plus une capture du viewport (désactivable). Le serveur (`server.js`) le transmet au CLI `claude -p` (sans outils, avec le prompt de `prompts/system.md`) et renvoie la réponse en streaming. La conversation est reprise d'un message à l'autre (`--resume`).

Raccourcis : boutons « ✦ Demander à Claude » dans le panneau de configuration, dans les fenêtres d'appareils, sur chaque paquet du journal, et dans le menu du clic droit. Les noms d'appareils dans les réponses sont cliquables.

Variables d'environnement : `PORT` (5173 par défaut), `CLAUDE_BIN` (chemin du CLI si `claude` n'est pas dans le PATH).
