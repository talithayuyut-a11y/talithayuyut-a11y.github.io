# Dungeon Lava V49 — final frontend
Base: V48 (5a7cdba); Claude's draft #21 baseline, with integration and QA by ChatGPT.
- 30 heroes × 5 distinct outfits, same core hero data and original hair colours.
- Four UR forms (Naruto, Sasuke, chain swordsman and Kaneki), game-native 3D rig, unique attacks, skill trails and ultimate cinema. First summon free, later 500 gold, no duplicates, no debit once all four owned.
- UR forms preserve base stats, equipment stats and existing roster identity, with game-native signature combat and support retained for healer class.
- Responsive grouped menu, direct UR route, five settings groups, scrollable portrait/landscape panels, fullscreen support and iOS Add to Home Screen fallback.
- Citadel NPC role mesh routing and village street layout refined without changing NPC service IDs or quest coordinates.
- Claude pre-integration QA: 63/63 V49, 24/24 smoke, 29/29 gameplay, 27/27 world, 27/27 audio, 12/12 normal summon.
- Integrated Chromium QA: 150 palette combinations, 21 weapons, original summon price, four UR economy, all 12 UR attack/skill/ultimate ribbon IDs, six rig parts per form, no nonfinite matrix transforms, real combat and cinematic title for all four, guest save/equip persists after reopening, UR UI visible and scrollable at 390×844, 844×390 and 320×568, no page errors. Grouped menu and fullscreen entered/exited in Chromium.
- NOT tested on physical iPhone/Safari or real multiplayer and account saves. Backend, paid services and Render not changed. Rollback through the prior V48 frontend commit only.
