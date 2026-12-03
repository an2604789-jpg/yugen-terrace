# YUGEN TERRACE — Geothermal Mountain Onsen & Tea-House Tycoon

[![Make the best tycoon game](https://make.fun/badge/best-tycoon-game-20261203-0400.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400)
[![Rank](https://make.fun/badge/best-tycoon-game-20261203-0400/an2604789-jpg/yugen-terrace/rank.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400)
[![Reward](https://make.fun/badge/best-tycoon-game-20261203-0400/an2604789-jpg/yugen-terrace/reward.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400)

An original 2.5D isometric alpine hot-spring resort tycoon built with zero external dependencies, procedural Web Audio SFX, cascading stone terraces, an active mountain gondola, and a real geothermal pressure-and-temperature pipe simulation for the [make.fun Best Tycoon Game Bounty](https://make.fun/bounty/best-tycoon-game-20261203-0400).

## Core Mechanics
- **Three Cascading Terraces (15 Isometric Plots)**:
  - **Upper Cliff (`GEYSER +20%`)**: High geothermal pressure & heat retention near the volcanic wellhead.
  - **Middle Ridge (`SCENIC +15%`)**: Valley vista tips & prestige multiplier.
  - **Lower Valley (`GONDOLA +20%`)**: Direct foot-traffic flow from arriving cable-car waves.
- **9 Distinct Buildings × 3 Upgrade Tiers (`Lv1`–`Lv3`)**:
  - `Hinoki Bath`, `Matcha Tea`, `Izakaya Hearth`, `Valve Pump`, `Bamboo Spa`, `Herbal Glasshouse`, `Gondola Depot`, `Maple Shrine`, and `Ryokan Inn`.
- **Live Geothermal Water & Pressure Network**:
  - Pipes and stone channels visibly shift between turquoise (`OPTIMAL`), amber (`STRAINED`), and frost blue (`COLD`).
  - Switch valve modes (`ECO` / `BALANCED` / `SURGE`) or build & upgrade **Valve Pumps** before **M2 Winter Blizzard** hits, or lose guests to freezing baths (`COLD!`) and overpriced walkouts.
- **Compounding Operations**:
  - Manage 3 perishable stock crates (`Herbs`, `Matcha`, `Linens`), hire & train 5 specialized staff roles (`Bathmaster`, `Tea Artisan`, `Head Chef`, `Concierge`, `Botanist`), balance pricing across 4 guest cohorts (`Hikers`, `Couples`, `Critics`, `VIPs`), and review monthly P&L statements with root-cause turnaround diagnostics.

## Controls
- `1`–`9`: Select building card to construct
- `Click`: Build on open diamond plot, inspect/upgrade built attraction, restock crates, or toggle valve mode
- `Space`: Pause / Resume | `[` / `]`: Adjust speed (`1x` / `2x` / `4x`)
- `Q` / `W` / `E`: Restock Herbs / Matcha / Linens | `V`: Cycle Geothermal Valve Mode
- `C`: Open Staff Roster & Cohort Pricing | `P`: Open Monthly P&L Statement | `M`: Toggle Audio | `Esc`: Close

## Run Locally
```bash
node serve.ts --port 8080
# Open http://127.0.0.1:8080 in Chrome

# Build dossier bundle check
MAKEFUN_OUTPUT_DIR=out node main.ts
```
