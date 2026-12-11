# Third-party notices — v1.0.0

ZeroOneClan Broadcast HUD is based on [Lexogrine CS2 React HUD](https://github.com/lexogrine/cs2-react-hud). The original MIT copyright and license are retained in `LICENSE` and `public/licenses/LEXOGRINE-MIT.txt` (included in compiled builds).

## Fonts
- Montserrat 7.200: Copyright 2011 The Montserrat Project Authors; SIL Open Font License 1.1. Full license in `public/licenses/MONTSERRAT-OFL.txt`.
- Rajdhani: loaded externally from Google Fonts; not bundled in this source. See https://github.com/google/fonts/tree/main/ofl/rajdhani.
- Louis George Cafe and Rounded Elegance: unused declarations removed; remove the two old TTF files from the local source before publishing.

## Game and branding assets
Counter-Strike 2 and its game assets belong to their respective rights holders, including Valve. The MIT license for the HUD code does not grant rights in third-party artwork, trademarks or player images. Agent portraits are obtained locally by the build script using Steam CDN URLs listed in `scripts/agents.json` (identified using the ByMykel CSGO-API). Downloaded portraits are excluded from Git by `.gitignore`; this does not establish permission to distribute them in a compiled package. Radar graphics, weapon and equipment icons, and inherited preview artwork require separate rights confirmation before public redistribution. User-provided screenshots and branding are used with the permissions reported by the project maintainer.

References: https://store.steampowered.com/agreement/ and https://github.com/ByMykel/CSGO-API.

## Dependencies
Third-party npm dependencies have their own licenses. Check notices and distribution obligations for the final built archive before release.

This notice does not grant or certify third-party asset rights. Until redistribution rights and the final archive have been checked, keep the source repository and built package private.
