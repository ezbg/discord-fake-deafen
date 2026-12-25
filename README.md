<div align="center">
  <picture><source media="(max-width: 600px)" srcset="assets/readme/banner-mobile.svg"><img src="assets/readme/banner.svg" alt="Discord Fake Deafen: Affiche l’icône sourdine en vocal, tout en gardant le son" width="100%"></picture>
</div>

<br>

<p align="center">
  <picture><img src="assets/readme/step-1.svg" alt="1. Ouvre la console, Ctrl + Maj + I, Console" width="260"></picture>
  <picture><img src="assets/readme/step-2.svg" alt="2. Colle le script, Puis appuie sur Entrée" width="260"></picture>
  <picture><img src="assets/readme/step-3.svg" alt="3. Active le mode, Bouton ou Ctrl + Maj + D" width="260"></picture>
</p>

<p align="center">
  <picture><img src="assets/readme/preview.svg" alt="Aperçu animé: Discord Fake Deafen" width="440"></picture>
</p>

> Modifier le client va à l’encontre des conditions d’utilisation de Discord. À utiliser en connaissance de cause.

## Utilisation

1. Ouvre Discord dans le navigateur, ou l’application avec les DevTools activés.
2. Ouvre la console avec `Ctrl + Maj + I`, onglet **Console**.
3. Colle le contenu de [`discord-fake-deafen.js`](discord-fake-deafen.js) et valide.
4. Un panneau apparaît en bas à droite. Tu peux le déplacer en le glissant par son fond.

## Panneau

| Bouton | Effet |
| --- | --- |
| **Fake Deafen : ON / OFF** | Active ou coupe le mode, comme `Ctrl + Maj + D` |
| **Désinstaller** | Remet tout comme avant : connexion, micro et panneau |

## Bon à savoir

- **Ton micro est vraiment coupé** pendant le mode. Il est rétabli à la fin s’il était ouvert avant.
- Relancer le script le réinstalle proprement.
- `Modules introuvables` dans la console : Discord a changé, le script doit être adapté.

## Plus de détails

<details>
<summary><b>Comment ça marche</b></summary>
<br>

Le script intercepte les messages `op 4` (Voice State Update) envoyés par le client. Quand le mode est actif, il force `self_deaf` et `self_mute` à `true`.

L’icône affichée aux participants et ce que tu entends peuvent donc être différents : l’icône seule ne dit pas qui écoute.

</details>

---

<div align="center">
  <sub>Un bug ou une idée ? <a href="https://github.com/ezbg/discord-fake-deafen/issues">Ouvre une issue</a>.</sub>
</div>
