# ZeroOneClan Broadcast HUD – v1.0.0

*An open-source Counter-Strike 2 broadcast HUD.*

A custom CS2 spectator overlay for esports broadcasts, built on the React HUD by Lexogrine and redesigned by ZeroOneClan. The HUD uses a green and violet visual identity and is intended for 16:9 broadcast compositions.

> Release preparation: the first public download is not yet available. Third-party asset permissions and the final packaged build are pending review.

## Features

- Compact live player cards and expanded freezetime cards, with auto-sizing player names, equipment, money, and K/D.
- Vertical health depletion on the info panel, animated portrait exits on death, and photo or CT/T agent fallbacks.
- Pixel-glow effects for round multikills and team win streaks.
- Scoreboard with round-win flips, series results, bomb and defuse timers, and tactical/technical pause graphics.
- Radar with matching player numbers, dead-player filtering, rotating veto/event text, completed-map results, and optional branding.
- Sponsor rotation, MVP graphics, and freezetime information.
- Observed-player camera support where provided by the manager, with portrait fallback and a death-reaction effect.

## HUD screenshots

The following screenshots were captured during HUD testing. Team and sponsor branding is illustrative of the test configuration, not an endorsement of the project.

### Live round

![Compact live player cards, player and agent portraits, radar and scoreboard](screenshots/live-round.webp)

### Freezetime

![Expanded player cards, team utility overview, and radar branding](screenshots/freezetime.webp)

### Tactical timeout

![Team-coloured tactical timeout panel with countdown and pause indicator](screenshots/tactical-timeout.webp)

### Round MVP

![Round MVP graphic with agent portrait, multikill, damage and ADR](screenshots/round-mvp.webp)

Additional examples: [Round win](screenshots/round-win.webp) · [Bomb countdown](screenshots/bomb-countdown.webp) · [Defuse countdown](screenshots/defuse-countdown.webp).

## Compatibility

| HUD manager | Status |
| --- | --- |
| Praxis HUD Manager | Tested by ZeroOneClan in live match workflows |
| OpenHUD | Tested by ZeroOneClan |
| Lexogrine HUD Manager | Original upstream target; this modified version is not independently verified |

Compatibility depends on the manager's match data, camera support, import format, and available settings. The final release archive still needs an import test.

## Install the HUD

Once v1.0.0 is published, download the compiled HUD archive from [Releases](https://github.com/BOTC95/ZeroOneClan-HUD/releases), import it through your HUD manager, and select the HUD. Add the manager-provided overlay URL as a browser source in OBS if required by your workflow. Start with a 1920 × 1080 canvas and configure match, player and sponsor data in the manager.

Do not use GitHub's automatically generated source-code ZIP as an importable HUD package.

## Build from source

Requirements: Node.js LTS, npm, and internet access for dependencies and configured asset downloads. Only obtain and use third-party assets if you have the necessary rights.

On Windows, run `BUILD-Z1C.bat` in the project directory. Alternatively:

```sh
npm ci
npm run pack
```

The build runs TypeScript and Vite, writes to `build/`, and creates the HUD archive using the project's ZIP script. The prebuild step currently downloads the ten agent portraits listed in `scripts/agents.json`. Redistribution of the resulting assets remains under review.

## Controls

The available settings are defined in `public/panel.json`. Match and player information depends on the connected manager. Default keyboard actions, where supported:

| Shortcut | Action |
| --- | --- |
| Alt+C | Toggle cameras |
| Alt+V | Increase radar size |
| Alt+B | Decrease radar size |

## Feedback

Report bugs through [GitHub Issues](https://github.com/BOTC95/ZeroOneClan-HUD/issues). Include the HUD version, manager and version, match phase, expected behaviour, and a screenshot or relevant log (without private information).

## Credits and licensing

Developed by ZeroOneClan, based on [Lexogrine/cs2-react-hud](https://github.com/lexogrine/cs2-react-hud). The original MIT copyright and licence are retained in `LICENSE`. The MIT licence applies to the code, not automatically to third-party game art, fonts, logos, or other media. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Counter-Strike 2 is a Valve game. This is an independent community project, not an official Valve, PGL, Praxis, or OpenHUD product.
