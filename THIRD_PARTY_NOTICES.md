# Third-party notices and release review

This is a provisional asset inventory, not a grant of permission or confirmation that all assets can be redistributed.

| Component | Origin / location | Status |
| --- | --- | --- |
| Upstream HUD code | [Lexogrine/cs2-react-hud](https://github.com/lexogrine/cs2-react-hud) | MIT; retain original copyright and full licence in LICENSE. |
| Montserrat | `src/fonts/montserrat/`; [upstream](https://github.com/JulietaUla/Montserrat) | SIL OFL 1.1; match the original licence and copyright to the bundled font revision and include them. |
| Rajdhani | Google Fonts link in `index.html` | External font; check applicable OFL terms if redistributed. |
| Louis George Cafe | `src/fonts/Louis George Cafe.ttf` | Redistribution terms unverified; candidate for removal (no active CSS use found outside its declaration). |
| Rounded Elegance | `src/fonts/Rounded_Elegance.ttf` | Redistribution terms unverified; candidate for removal (no active CSS use found outside its declaration). |
| CS2 agent portraits | Steam CDN; URLs in `scripts/agents.json`; build-time downloads | Valve game assets; no specific redistribution permission established. Source attribution or public URL alone is not a licence. |
| Radar images and weapon/equipment icons | `src/HUD/Radar/LexoRadar/`, `src/assets/` | Inherited or adapted art; confirm individual provenance and rights. |
| Preview images, logos and player photos | `public/`, project media and manager uploads | Confirm provenance, permissions and suitability before public distribution. |
| npm dependencies | `package-lock.json` | Individual package licences apply; audit distributed dependencies and retain required notices. |

## Reference material

- [Upstream HUD](https://github.com/lexogrine/cs2-react-hud)
- [Montserrat OFL](https://github.com/google/fonts/blob/main/ofl/montserrat/OFL.txt)
- [Steam Subscriber Agreement](https://store.steampowered.com/agreement/)
- [ByMykel CSGO-API](https://github.com/ByMykel/CSGO-API) — agent catalogue used to identify Steam CDN assets.

Do not interpret the MIT code licence as covering Valve assets, third-party fonts, player photos, sponsor logos, or tournament branding. Before publication, remove or replace assets whose permissions cannot be established, include applicable licence notices, and check the compiled archive as well as the source tree.
