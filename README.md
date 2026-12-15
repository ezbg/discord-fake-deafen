# Discord Fake Deafen

Script JavaScript qui modifie la façon dont le client Discord présente l’état d’assourdissement en vocal.

## Comprendre l’indicateur

L’icône affichée aux participants et la réception audio locale peuvent diverger. L’icône seule ne permet donc pas de savoir qui entend la conversation.

## Utilisation

1. Ouvre Discord dans le navigateur (ou le client desktop avec les DevTools activés).
2. Ouvre la console (`Ctrl + Maj + I`, onglet **Console**).
3. Colle le contenu de [`discord-fake-deafen.js`](./discord-fake-deafen.js) et valide.
4. Un panneau apparaît en bas à droite :
   - **Fake Deafen : ON/OFF** bascule le mode (raccourci **Ctrl + Maj + D**)
   - **Désinstaller** remet tout comme avant (socket, micro, panneau)
   - le panneau se déplace en le glissant par son fond

Relancer le script le réinstalle proprement (l’ancienne instance est nettoyée d’abord).

## Fonctionnement

- Le script intercepte les messages `op 4` (Voice State Update) envoyés par le client et force `self_deaf` / `self_mute` à `true` quand le mode est actif.
- Ton micro est réellement coupé pendant le mode, puis rétabli à la désactivation s’il était ouvert avant.

## Limites

- Dépend de modules internes du client Discord (webpack) qui peuvent changer à chaque mise à jour. Si la console affiche `Modules introuvables`, le script doit être adapté.
- Modifier le comportement du client va à l’encontre des conditions d’utilisation de Discord. À utiliser en connaissance de cause.
