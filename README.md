# Fretboard Master Studio — beta

A separate, installable studio-themed guitar learning app, based on the Fretboard Trainer development branch. Its features include the original note and theory exercises, lessons, tuner and metronome, tab tools, and seven guitar profiles with customizable fretboards.

## Hosting

Publish this repository using GitHub Pages with the main branch and / (root) as the source. The app is static and needs no build step.

## iPhone

Open the published HTTPS site in Safari. Choose Share → Add to Home Screen, then open the new Fretboard Studio icon.

## Data and testing

- The beta uses a different local-storage key prefix and service-worker cache from Fretboard Trainer, making its practice history and settings independent of the original app. This is logical separation, not a security boundary between sites on the same origin.
- To copy supported existing progress, go to Settings & backup in the original app, copy progress, then paste and restore it in the beta. Nothing is migrated automatically. Backups don't contain the API key.
- The optional sheet-music scanner needs a user-provided Anthropic API key. Photos used in that feature are submitted to Anthropic. Do not commit API keys or user backups.
- Guitar pictures are generated approximations, not photos of the actual instruments.
- Microphone tuning and physical-device iPhone behavior need real-world testing.

See STUDIO-CHANGELOG.md for the prior redesign notes.
