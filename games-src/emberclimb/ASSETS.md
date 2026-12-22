# Emberclimb assets (2D only)

Every picture is a named slot: drop `games/emberclimb/media/<stem>.webp` and it is drawn, with no code change. Missing file = tidy code-drawn placeholder. Manifest: `assets.json` (new slots: `node tools/add-slots.js`, it only adds). Prompts: `games-src/next-wave/flow-2d/emberclimb/prompts-wave{1,2,3}.json` (also split `-tall`, `-wide`, `-square`).

## Fit rules
- `card`, `bg`, `board` kinds are cover-fitted (cropped, never stretched). `portrait`, `token`, `icon`, `ui`, `fx` are contain-fitted (never stretched).
- Card frames (`frame-*`, `gem-*`) are full-card overlays 5:7; their window sits at y 14%-53% of the card, full width. Card art (`4:3`) shows behind it.
- Backgrounds are 9:16 and centre-cropped on wide screens. Keep the centre calm.

## Drop files in (3 steps, see PLAYBOOK "Finished pictures from the owner")
1. Generate a wave in Google Flow from the prompts file, key the white background to transparent where `alpha` is true, save as `<stem>.webp`.
2. Put the files in `assets-inbox/emberclimb/` and run `python3 games-src/scripts/ingest-assets.py` (`--check` first = dry run).
3. Tell the orchestrator; it runs the build-all deploy. The placeholders stay as fallback.

## Wave 1 (62 pictures)

| stem | kind | size | ratio | alpha | slot |
|---|---|---|---|---|---|
| bg-title | bg | 1080x1920 | 9:16 | no | Title screen |
| bg-map | bg | 1080x1920 | 9:16 | no | Map screen |
| bg-battle-1 | bg | 1080x1920 | 9:16 | no | Fight 1 (floors 1,4,7) |
| hero-w | portrait | 768x1024 | 3:4 | yes | Title select, battle panel (Garrick Cinderplate) |
| hero-s | portrait | 768x1024 | 3:4 | yes | Title select, battle panel (Sable Quillfinger) |
| hero-a | portrait | 768x1024 | 3:4 | yes | Title select, battle panel (Cog-9) |
| hero-m | portrait | 768x1024 | 3:4 | yes | Title select, battle panel (Ione Stillwater) |
| frame-attack | ui | 500x700 | 5:7 | yes | Overlay on every attack card (window: upper half, y 14%-53%) |
| frame-skill | ui | 500x700 | 5:7 | yes | Overlay on every skill card (window: upper half, y 14%-53%) |
| frame-power | ui | 500x700 | 5:7 | yes | Overlay on every power card (window: upper half, y 14%-53%) |
| frame-status | ui | 500x700 | 5:7 | yes | Overlay on every status card (window: upper half, y 14%-53%) |
| gem-common | ui | 500x700 | 5:7 | yes | Rarity badge overlay at the card bottom centre (common) |
| gem-uncommon | ui | 500x700 | 5:7 | yes | Rarity badge overlay at the card bottom centre (uncommon) |
| gem-rare | ui | 500x700 | 5:7 | yes | Rarity badge overlay at the card bottom centre (rare) |
| card-back | card | 500x700 | 5:7 | no | Draw pile icon, card back |
| w-strike | card | 512x384 | 4:3 | no | Card art window (Cinder Strike, warrior) |
| w-defend | card | 512x384 | 4:3 | no | Card art window (Plate Guard, warrior) |
| w-hammer | card | 512x384 | 4:3 | no | Card art window (Anvil Blow, warrior) |
| s-strike | card | 512x384 | 4:3 | no | Card art window (Quick Cut, rogue) |
| s-defend | card | 512x384 | 4:3 | no | Card art window (Cloak Guard, rogue) |
| s-pinprick | card | 512x384 | 4:3 | no | Card art window (Pinprick, rogue) |
| s-slip-away | card | 512x384 | 4:3 | no | Card art window (Slip Away, rogue) |
| a-strike | card | 512x384 | 4:3 | no | Card art window (Piston Jab, automaton) |
| a-defend | card | 512x384 | 4:3 | no | Card art window (Plating Shift, automaton) |
| a-zap | card | 512x384 | 4:3 | no | Card art window (Spark Up, automaton) |
| a-dualcast | card | 512x384 | 4:3 | no | Card art window (Twin Pulse, automaton) |
| m-strike | card | 512x384 | 4:3 | no | Card art window (Open Palm, monk) |
| m-defend | card | 512x384 | 4:3 | no | Card art window (Guarded Stance, monk) |
| m-eruption | card | 512x384 | 4:3 | no | Card art window (Wrath Eruption, monk) |
| m-vigilance | card | 512x384 | 4:3 | no | Card art window (Quiet Vigil, monk) |
| shiv | card | 512x384 | 4:3 | no | Card art window (Shiv, status) |
| enemy-mire-slug | portrait | 768x768 | 1:1 | yes | Battle enemy: Mire Slug |
| enemy-gnawer | portrait | 768x768 | 1:1 | yes | Battle enemy: Gnawer |
| enemy-hex-acolyte | portrait | 768x768 | 1:1 | yes | Battle enemy: Hex Acolyte |
| enemy-gape-grub | portrait | 768x768 | 1:1 | yes | Battle enemy: Gape Grub |
| enemy-rust-tick | portrait | 768x768 | 1:1 | yes | Battle enemy: Rust Tick |
| relic-ember-brand | token | 256x256 | 1:1 | yes | Relic icon: Ember Brand |
| relic-whetstone-ring | token | 256x256 | 1:1 | yes | Relic icon: Whetstone Ring |
| relic-spark-core | token | 256x256 | 1:1 | yes | Relic icon: Spark Core |
| relic-prayer-beads | token | 256x256 | 1:1 | yes | Relic icon: Prayer Beads |
| node-monster | token | 256x256 | 1:1 | yes | Map node icon |
| node-elite | token | 256x256 | 1:1 | yes | Map node icon |
| node-rest | token | 256x256 | 1:1 | yes | Map node icon |
| node-shop | token | 256x256 | 1:1 | yes | Map node icon |
| node-event | token | 256x256 | 1:1 | yes | Map node icon |
| node-treasure | token | 256x256 | 1:1 | yes | Map node icon |
| node-boss | token | 256x256 | 1:1 | yes | Map node icon |
| intent-attack | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-attack-big | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-defend | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-buff | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-debuff | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-weak | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-vuln | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-frail | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-poison | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-burn | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-slime | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-daze | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-unknown | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| intent-sleep | icon | 128x128 | 1:1 | yes | Enemy intent bubble |
| icon-energy | ui | 256x256 | 1:1 | yes | Energy orb behind the number |

## Wave 2 (154 pictures)

| stem | kind | size | ratio | alpha | slot |
|---|---|---|---|---|---|
| bg-battle-2 | bg | 1080x1920 | 9:16 | no | Fight 2 (floors 2,5,8) |
| bg-battle-3 | bg | 1080x1920 | 9:16 | no | Fight 3 (floors 3,6,9) |
| bg-elite | bg | 1080x1920 | 9:16 | no | Elite fights |
| bg-boss-mire-behemoth | bg | 1080x1920 | 9:16 | no | Boss: mire behemoth |
| bg-boss-ashen-wraith | bg | 1080x1920 | 9:16 | no | Boss: ashen wraith |
| bg-boss-gate-colossus | bg | 1080x1920 | 9:16 | no | Boss: gate colossus |
| bg-reward | bg | 1080x1920 | 9:16 | no | Reward and treasure screens |
| bg-rest | bg | 1080x1920 | 9:16 | no | Campfire screen |
| bg-shop | bg | 1080x1920 | 9:16 | no | Shop screen |
| bg-event | bg | 1080x1920 | 9:16 | no | Event screen |
| w-cleave | card | 512x384 | 4:3 | no | Card art window (Sweeping Arc, warrior) |
| w-twin-slash | card | 512x384 | 4:3 | no | Card art window (Twin Slash, warrior) |
| w-warm-up | card | 512x384 | 4:3 | no | Card art window (Warm Up, warrior) |
| w-bulwark-bash | card | 512x384 | 4:3 | no | Card art window (Bulwark Bash, warrior) |
| w-sunder | card | 512x384 | 4:3 | no | Card art window (Sunder Plate, warrior) |
| w-iron-skin | card | 512x384 | 4:3 | no | Card art window (Iron Skin, warrior) |
| w-skull-rap | card | 512x384 | 4:3 | no | Card art window (Skull Rap, warrior) |
| w-roar | card | 512x384 | 4:3 | no | Card art window (Intimidating Roar, warrior) |
| w-wild-swing | card | 512x384 | 4:3 | no | Card art window (Wild Swing, warrior) |
| w-whirlwind | card | 512x384 | 4:3 | no | Card art window (Whirling Gale, warrior) |
| w-kindle | card | 512x384 | 4:3 | no | Card art window (Kindle, warrior) |
| w-slow-burn | card | 512x384 | 4:3 | no | Card art window (Slow Burn, warrior) |
| w-body-check | card | 512x384 | 4:3 | no | Card art window (Body Check, warrior) |
| w-second-wind | card | 512x384 | 4:3 | no | Card art window (Second Wind, warrior) |
| w-berserk-roll | card | 512x384 | 4:3 | no | Card art window (Berserk Roll, warrior) |
| w-reapers-edge | card | 512x384 | 4:3 | no | Card art window (Reaper's Edge, warrior) |
| w-plate-up | card | 512x384 | 4:3 | no | Card art window (Plate Up, warrior) |
| w-pyre-heart | card | 512x384 | 4:3 | no | Card art window (Pyre Heart, warrior) |
| w-colossus-slam | card | 512x384 | 4:3 | no | Card art window (Colossus Slam, warrior) |
| w-double-down | card | 512x384 | 4:3 | no | Card art window (Double Down, warrior) |
| w-final-gambit | card | 512x384 | 4:3 | no | Card art window (Final Gambit, warrior) |
| s-blade-fan | card | 512x384 | 4:3 | no | Card art window (Blade Fan, rogue) |
| s-toxic-vial | card | 512x384 | 4:3 | no | Card art window (Toxic Vial, rogue) |
| s-quick-stab | card | 512x384 | 4:3 | no | Card art window (Gutter Stab, rogue) |
| s-dodge-roll | card | 512x384 | 4:3 | no | Card art window (Dodge Roll, rogue) |
| s-hidden-knives | card | 512x384 | 4:3 | no | Card art window (Hidden Knives, rogue) |
| s-dagger-spray | card | 512x384 | 4:3 | no | Card art window (Dagger Spray, rogue) |
| s-cripple | card | 512x384 | 4:3 | no | Card art window (Hamstring, rogue) |
| s-lucky-pick | card | 512x384 | 4:3 | no | Card art window (Lucky Pick, rogue) |
| s-snap-cut | card | 512x384 | 4:3 | no | Card art window (Barbed Cut, rogue) |
| s-catalyst | card | 512x384 | 4:3 | no | Card art window (Catalyst, rogue) |
| s-noxious | card | 512x384 | 4:3 | no | Card art window (Noxious Haze, rogue) |
| s-envenom | card | 512x384 | 4:3 | no | Card art window (Coat Blades, rogue) |
| s-knife-rain | card | 512x384 | 4:3 | no | Card art window (Knife Rain, rogue) |
| s-backstab | card | 512x384 | 4:3 | no | Card art window (Backstab, rogue) |
| s-choking-cloud | card | 512x384 | 4:3 | no | Card art window (Choking Cloud, rogue) |
| s-needle-rain | card | 512x384 | 4:3 | no | Card art window (Needle Volley, rogue) |
| s-venom-storm | card | 512x384 | 4:3 | no | Card art window (Venom Storm, rogue) |
| s-afterimage | card | 512x384 | 4:3 | no | Card art window (Afterimage, rogue) |
| s-final-flourish | card | 512x384 | 4:3 | no | Card art window (Final Flourish, rogue) |
| s-plague-doctor | card | 512x384 | 4:3 | no | Card art window (Plague Brew, rogue) |
| a-ball-lightning | card | 512x384 | 4:3 | no | Card art window (Ball Lightning, automaton) |
| a-cool-circuit | card | 512x384 | 4:3 | no | Card art window (Cool Circuit, automaton) |
| a-charge-up | card | 512x384 | 4:3 | no | Card art window (Charge Up, automaton) |
| a-barrier-pulse | card | 512x384 | 4:3 | no | Card art window (Barrier Pulse, automaton) |
| a-beam-cell | card | 512x384 | 4:3 | no | Card art window (Beam Cell, automaton) |
| a-sweeping-beam | card | 512x384 | 4:3 | no | Card art window (Sweeping Beam, automaton) |
| a-overclock | card | 512x384 | 4:3 | no | Card art window (Overclock, automaton) |
| a-static-jolt | card | 512x384 | 4:3 | no | Card art window (Static Jolt, automaton) |
| a-compile-strike | card | 512x384 | 4:3 | no | Card art window (Compile Strike, automaton) |
| a-capacitor | card | 512x384 | 4:3 | no | Card art window (Capacitor Bank, automaton) |
| a-defrag | card | 512x384 | 4:3 | no | Card art window (Focus Lattice, automaton) |
| a-glacier | card | 512x384 | 4:3 | no | Card art window (Glacier Core, automaton) |
| a-darkness | card | 512x384 | 4:3 | no | Card art window (Dark Matter, automaton) |
| a-tempest | card | 512x384 | 4:3 | no | Card art window (Storm Array, automaton) |
| a-multicast | card | 512x384 | 4:3 | no | Card art window (Multicast, automaton) |
| a-core-breach | card | 512x384 | 4:3 | no | Card art window (Core Breach, automaton) |
| a-biased-core | card | 512x384 | 4:3 | no | Card art window (Biased Core, automaton) |
| a-meteor-strike | card | 512x384 | 4:3 | no | Card art window (Meteor Strike, automaton) |
| a-hyperbeam | card | 512x384 | 4:3 | no | Card art window (Hyperbeam, automaton) |
| a-reactor | card | 512x384 | 4:3 | no | Card art window (Mini Reactor, automaton) |
| m-palm-flurry | card | 512x384 | 4:3 | no | Card art window (Palm Flurry, monk) |
| m-crush-joints | card | 512x384 | 4:3 | no | Card art window (Crush Joints, monk) |
| m-pressure-point | card | 512x384 | 4:3 | no | Card art window (Pressure Point, monk) |
| m-still-water | card | 512x384 | 4:3 | no | Card art window (Still Water, monk) |
| m-sash-whip | card | 512x384 | 4:3 | no | Card art window (Sash Whip, monk) |
| m-cut-through | card | 512x384 | 4:3 | no | Card art window (Cut Through, monk) |
| m-empty-fist | card | 512x384 | 4:3 | no | Card art window (Empty Fist, monk) |
| m-bow | card | 512x384 | 4:3 | no | Card art window (Deep Bow, monk) |
| m-third-eye | card | 512x384 | 4:3 | no | Card art window (Third Eye, monk) |
| m-inner-peace | card | 512x384 | 4:3 | no | Card art window (Inner Peace, monk) |
| m-wheel-kick | card | 512x384 | 4:3 | no | Card art window (Wheel Kick, monk) |
| m-rushdown | card | 512x384 | 4:3 | no | Card art window (Rushdown, monk) |
| m-mental-fort | card | 512x384 | 4:3 | no | Card art window (Mental Fortress, monk) |
| m-flying-sleeves | card | 512x384 | 4:3 | no | Card art window (Flying Sleeves, monk) |
| m-windmill | card | 512x384 | 4:3 | no | Card art window (Windmill Strike, monk) |
| m-roll-with-it | card | 512x384 | 4:3 | no | Card art window (Roll With It, monk) |
| m-sky-hammer | card | 512x384 | 4:3 | no | Card art window (Sky Hammer, monk) |
| m-zen-burst | card | 512x384 | 4:3 | no | Card art window (Zen Burst, monk) |
| m-deva-form | card | 512x384 | 4:3 | no | Card art window (Deva Form, monk) |
| m-judgment | card | 512x384 | 4:3 | no | Card art window (Final Verdict, monk) |
| n-bandage | card | 512x384 | 4:3 | no | Card art window (Bandage Up, neutral) |
| n-good-instincts | card | 512x384 | 4:3 | no | Card art window (Good Instincts, neutral) |
| n-finesse | card | 512x384 | 4:3 | no | Card art window (Finesse, neutral) |
| n-panic-button | card | 512x384 | 4:3 | no | Card art window (Panic Button, neutral) |
| n-hand-of-greed | card | 512x384 | 4:3 | no | Card art window (Hand of Greed, neutral) |
| wound | card | 512x384 | 4:3 | no | Card art window (Wound, status) |
| dazed | card | 512x384 | 4:3 | no | Card art window (Dazed, status) |
| burn | card | 512x384 | 4:3 | no | Card art window (Burn, status) |
| slimed | card | 512x384 | 4:3 | no | Card art window (Slimed, status) |
| regret | card | 512x384 | 4:3 | no | Card art window (Regret, curse) |
| doubt | card | 512x384 | 4:3 | no | Card art window (Doubt, curse) |
| injury | card | 512x384 | 4:3 | no | Card art window (Lingering Injury, curse) |
| calm-spark | card | 512x384 | 4:3 | no | Card art window (Calm Spark, status) |
| enemy-bile-blob | portrait | 768x768 | 1:1 | yes | Battle enemy: Bile Blob |
| enemy-snare-vine | portrait | 768x768 | 1:1 | yes | Battle enemy: Snare Vine |
| enemy-ash-imp | portrait | 768x768 | 1:1 | yes | Battle enemy: Ash Imp |
| enemy-thorn-brute | portrait | 768x768 | 1:1 | yes | Battle enemy: Thorn Brute (elite) |
| enemy-sleeper-statue | portrait | 768x768 | 1:1 | yes | Battle enemy: Sleeper Statue (elite) |
| enemy-iron-warden | portrait | 768x768 | 1:1 | yes | Battle enemy: Iron Warden (elite) |
| enemy-mire-behemoth | portrait | 768x768 | 1:1 | yes | Battle enemy: Mire Behemoth (boss) |
| enemy-ashen-wraith | portrait | 768x768 | 1:1 | yes | Battle enemy: Ashen Wraith (boss) |
| enemy-gate-colossus | portrait | 768x768 | 1:1 | yes | Battle enemy: Gate Colossus (boss) |
| relic-lucky-coin | token | 256x256 | 1:1 | yes | Relic icon: Lucky Coin |
| relic-iron-bangle | token | 256x256 | 1:1 | yes | Relic icon: Iron Bangle |
| relic-lantern | token | 256x256 | 1:1 | yes | Relic icon: Tin Lantern |
| relic-bag-of-marbles | token | 256x256 | 1:1 | yes | Relic icon: Bag of Marbles |
| relic-clover-dice | token | 256x256 | 1:1 | yes | Relic icon: Clover Dice |
| relic-healing-moss | token | 256x256 | 1:1 | yes | Relic icon: Healing Moss |
| relic-gold-tooth | token | 256x256 | 1:1 | yes | Relic icon: Gold Tooth |
| relic-oak-heart | token | 256x256 | 1:1 | yes | Relic icon: Oak Heart |
| relic-candle-stub | token | 256x256 | 1:1 | yes | Relic icon: Candle Stub |
| relic-pocket-satchel | token | 256x256 | 1:1 | yes | Relic icon: Pocket Satchel |
| relic-tin-flute | token | 256x256 | 1:1 | yes | Relic icon: Tin Flute |
| relic-smoking-censer | token | 256x256 | 1:1 | yes | Relic icon: Smoking Censer |
| relic-dawnstone | token | 256x256 | 1:1 | yes | Relic icon: Dawnstone |
| relic-gale-cloak | token | 256x256 | 1:1 | yes | Relic icon: Gale Cloak |
| relic-phoenix-ash | token | 256x256 | 1:1 | yes | Relic icon: Phoenix Ash |
| pot-fire-flask | token | 256x256 | 1:1 | yes | Potion belt and rewards: Fire Flask |
| pot-block-brew | token | 256x256 | 1:1 | yes | Potion belt and rewards: Block Brew |
| pot-strength-tonic | token | 256x256 | 1:1 | yes | Potion belt and rewards: Strength Tonic |
| pot-swift-draught | token | 256x256 | 1:1 | yes | Potion belt and rewards: Swift Draught |
| pot-energy-vial | token | 256x256 | 1:1 | yes | Potion belt and rewards: Energy Vial |
| pot-venom-vial | token | 256x256 | 1:1 | yes | Potion belt and rewards: Venom Vial |
| pot-frost-gas | token | 256x256 | 1:1 | yes | Potion belt and rewards: Frost Gas |
| pot-healing-draught | token | 256x256 | 1:1 | yes | Potion belt and rewards: Healing Draught |
| pot-fortune-die | token | 256x256 | 1:1 | yes | Potion belt and rewards: Fortune Die |
| event-ember-shrine | card | 512x384 | 4:3 | no | Event screen picture: Ember Shrine |
| event-wandering-tinker | card | 512x384 | 4:3 | no | Event screen picture: Wandering Tinker |
| event-whispering-well | card | 512x384 | 4:3 | no | Event screen picture: Whispering Well |
| event-stranded-caravan | card | 512x384 | 4:3 | no | Event screen picture: Stranded Caravan |
| event-mirror-pool | card | 512x384 | 4:3 | no | Event screen picture: Mirror Pool |
| event-back-alley-gambler | card | 512x384 | 4:3 | no | Event screen picture: Back Alley Gambler |
| st-str | icon | 128x128 | 1:1 | yes | Status chip icon |
| st-vuln | icon | 128x128 | 1:1 | yes | Status chip icon |
| st-weak | icon | 128x128 | 1:1 | yes | Status chip icon |
| st-poison | icon | 128x128 | 1:1 | yes | Status chip icon |
| st-frail | icon | 128x128 | 1:1 | yes | Status chip icon |
| orb-L | token | 128x128 | 1:1 | yes | Automaton orb slot |
| orb-F | token | 128x128 | 1:1 | yes | Automaton orb slot |
| orb-D | token | 128x128 | 1:1 | yes | Automaton orb slot |
| stance-w | icon | 128x128 | 1:1 | yes | Monk stance badge |
| stance-c | icon | 128x128 | 1:1 | yes | Monk stance badge |
| icon-remove | icon | 128x128 | 1:1 | yes | Shop: remove a card |

## Wave 3 (13 pictures)

| stem | kind | size | ratio | alpha | slot |
|---|---|---|---|---|---|
| bg-victory | bg | 1080x1920 | 9:16 | no | Win screen |
| bg-defeat | bg | 1080x1920 | 9:16 | no | Lose screen |
| die-1 | token | 192x192 | 1:1 | yes | Dice roll popup (face 1) |
| die-2 | token | 192x192 | 1:1 | yes | Dice roll popup (face 2) |
| die-3 | token | 192x192 | 1:1 | yes | Dice roll popup (face 3) |
| die-4 | token | 192x192 | 1:1 | yes | Dice roll popup (face 4) |
| die-5 | token | 192x192 | 1:1 | yes | Dice roll popup (face 5) |
| die-6 | token | 192x192 | 1:1 | yes | Dice roll popup (face 6) |
| fx-slash | fx | 256x256 | 1:1 | yes | Effect over a target |
| fx-block-burst | fx | 256x256 | 1:1 | yes | Effect over a target |
| fx-heal-sparkle | fx | 256x256 | 1:1 | yes | Effect over a target |
| fx-poison-cloud | fx | 256x256 | 1:1 | yes | Effect over a target |
| fx-fire-burst | fx | 256x256 | 1:1 | yes | Effect over a target |


## Temporary art credits

Glyphs from game-icons.net, licensed CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), drawn on our own code-made shapes. Stems in `temp-art/` are placeholders: a Flow file with the same stem replaces them.

- badges (game-icons.net/1x1/badges/): skull
- carl-olsen (game-icons.net/1x1/carl-olsen/): flame, mite-alt
- caro-asercion (game-icons.net/1x1/caro-asercion/): round-potion
- delapouite (game-icons.net/1x1/delapouite/): bracer, crosshair, diamond-ring, dice-six-faces-four, dice-six-faces-six, dungeon-gate, flute, gate, health-potion, knocked-out-stars, magic-potion, marbles, night-sleep, ogre, pearl-necklace, rat, shop, slime, snail-eyes, swamp, tire-iron, trash-can, two-coins
- lorc (game-icons.net/1x1/lorc/): acorn, barbute, broadsword, broken-bone, broken-shield, campfire, candle-light, cog, crossed-swords, crowned-skull, cultist, fire-bowl, ghost, hood, horned-skull, imp-laugh, incense, knapsack, lantern, lightning-arc, lightning-frequency, locked-chest, lotus, meditation, moon, orbital, poison-bottle, potion-ball, robot-golem, round-bottom-flask, snowflake-2, sprout, standing-potion, star-swirl, stone-tower, strong, sun, thorny-vine, tooth, uncertainty, worm-mouth
- lucasms (game-icons.net/1x1/lucasms/): cloak
- sbed (game-icons.net/1x1/sbed/): shield

<!-- wave 4: written by tools/add-slots.js -->
## Wave 4: the full box (350 pictures, Dec 2026)

Until a slot gets its own picture the game shows the best fitting older one, turned and tinted. The full prompt of each slot is in `assets.json`.

| stem | kind | size | alpha | slot |
|---|---|---|---|---|
| w-grudge | card | 512x384 | no | Card art window (Old Grudge, warrior) |
| w-wreck | card | 512x384 | no | Card art window (Kick the Door, warrior) |
| w-greatblade | card | 512x384 | no | Card art window (Great Blade, warrior) |
| w-red-mist | card | 512x384 | no | Card art window (Red Mist, warrior) |
| w-grit | card | 512x384 | no | Card art window (Clenched Jaw, warrior) |
| w-war-drum | card | 512x384 | no | Card art window (War Drum, warrior) |
| w-trance | card | 512x384 | no | Card art window (Battle Rush, warrior) |
| w-blood-price | card | 512x384 | no | Card art window (Blood Price, warrior) |
| w-pact | card | 512x384 | no | Card art window (Burnt Offering, warrior) |
| w-clash | card | 512x384 | no | Card art window (Steel on Steel, warrior) |
| w-dark-bond | card | 512x384 | no | Card art window (Ash Bond, warrior) |
| w-fortify | card | 512x384 | no | Card art window (Dig In, warrior) |
| w-scar-tissue | card | 512x384 | no | Card art window (Scar Tissue, warrior) |
| w-no-pain | card | 512x384 | no | Card art window (Beyond Pain, warrior) |
| w-fire-breath | card | 512x384 | no | Card art window (Ember Breath, warrior) |
| w-flame-wall | card | 512x384 | no | Card art window (Wall of Flame, warrior) |
| w-ghost-mail | card | 512x384 | no | Card art window (Ghost Mail, warrior) |
| w-headlock | card | 512x384 | no | Card art window (Headlock, warrior) |
| w-flawless | card | 512x384 | no | Card art window (Flawless Strike, warrior) |
| w-push-through | card | 512x384 | no | Card art window (Push Through, warrior) |
| w-rampage | card | 512x384 | no | Card art window (Ashen Rampage, warrior) |
| w-blood-pact | card | 512x384 | no | Card art window (Scorched Veins, warrior) |
| w-sentinel | card | 512x384 | no | Card art window (Gate Watch, warrior) |
| w-soul-cleave | card | 512x384 | no | Card art window (Split the Soul, warrior) |
| w-spot-gap | card | 512x384 | no | Card art window (Spot the Gap, warrior) |
| w-shockwave | card | 512x384 | no | Card art window (Shock Stomp, warrior) |
| w-barricade | card | 512x384 | no | Card art window (Never Yield, warrior) |
| w-berserk | card | 512x384 | no | Card art window (Pyre Dance, warrior) |
| w-corrupt | card | 512x384 | no | Card art window (Ember Curse, warrior) |
| w-double-tap | card | 512x384 | no | Card art window (Strike Twice, warrior) |
| w-exhume | card | 512x384 | no | Card art window (Out of the Ashes, warrior) |
| w-feast | card | 512x384 | no | Card art window (Victory Feast, warrior) |
| w-immolate | card | 512x384 | no | Card art window (Set It Alight, warrior) |
| w-impervious | card | 512x384 | no | Card art window (Stone Bastion, warrior) |
| w-juggernaut | card | 512x384 | no | Card art window (Rolling Fortress, warrior) |
| w-offering | card | 512x384 | no | Card art window (Blood Offering, warrior) |
| w-uppercut | card | 512x384 | no | Card art window (Rising Fist, warrior) |
| s-acrobat | card | 512x384 | no | Card art window (Rooftop Run, rogue) |
| s-backflip | card | 512x384 | no | Card art window (Tumble Back, rogue) |
| s-dagger-throw | card | 512x384 | no | Card art window (Long Throw, rogue) |
| s-deflect | card | 512x384 | no | Card art window (Turned Blade, rogue) |
| s-sneak | card | 512x384 | no | Card art window (From Behind, rogue) |
| s-true-aim | card | 512x384 | no | Card art window (Keen Edge, rogue) |
| s-all-out | card | 512x384 | no | Card art window (Everything Flies, rogue) |
| s-bane | card | 512x384 | no | Card art window (Twist the Knife, rogue) |
| s-blur | card | 512x384 | no | Card art window (Half Seen, rogue) |
| s-bounce-vial | card | 512x384 | no | Card art window (Skipping Vial, rogue) |
| s-gamble | card | 512x384 | no | Card art window (Fresh Hand, rogue) |
| s-choke | card | 512x384 | no | Card art window (Choke Hold, rogue) |
| s-focus-breath | card | 512x384 | no | Card art window (One Deep Breath, rogue) |
| s-dash | card | 512x384 | no | Card art window (Dash Through, rogue) |
| s-distraction | card | 512x384 | no | Card art window (Look Over There, rogue) |
| s-escape | card | 512x384 | no | Card art window (Way Out, rogue) |
| s-know-how | card | 512x384 | no | Card art window (Tricks of the Trade, rogue) |
| s-finisher | card | 512x384 | no | Card art window (Last Cut, rogue) |
| s-flechettes | card | 512x384 | no | Card art window (Dart Volley, rogue) |
| s-footwork | card | 512x384 | no | Card art window (Light Feet, rogue) |
| s-inf-blades | card | 512x384 | no | Card art window (Sleeves Full of Steel, rogue) |
| s-master-stab | card | 512x384 | no | Card art window (Steady Hand, rogue) |
| s-outwit | card | 512x384 | no | Card art window (Wait for It, rogue) |
| s-wail | card | 512x384 | no | Card art window (Chilling Whistle, rogue) |
| s-predator | card | 512x384 | no | Card art window (On the Hunt, rogue) |
| s-reflex | card | 512x384 | no | Card art window (Quick Reflex, rogue) |
| s-setup | card | 512x384 | no | Card art window (Open the Way, rogue) |
| s-tactic | card | 512x384 | no | Card art window (Second Plan, rogue) |
| s-terror | card | 512x384 | no | Card art window (Nightmare Mask, rogue) |
| s-plans | card | 512x384 | no | Card art window (Up the Sleeve, rogue) |
| s-thousand | card | 512x384 | no | Card art window (Death by Inches, rogue) |
| s-adrenaline | card | 512x384 | no | Card art window (Racing Heart, rogue) |
| s-bullet-time | card | 512x384 | no | Card art window (Time Stands Still, rogue) |
| s-burst | card | 512x384 | no | Card art window (Double Trick, rogue) |
| s-die-trio | card | 512x384 | no | Card art window (Three Quick Graves, rogue) |
| s-mimic | card | 512x384 | no | Card art window (Borrowed Face, rogue) |
| s-steel-storm | card | 512x384 | no | Card art window (Storm of Knives, rogue) |
| s-tools | card | 512x384 | no | Card art window (Tool Belt, rogue) |
| s-unload | card | 512x384 | no | Card art window (Empty the Coat, rogue) |
| s-wraith | card | 512x384 | no | Card art window (Ghost Walk, rogue) |
| a-barrage | card | 512x384 | no | Card art window (Orb Barrage, automaton) |
| a-claw | card | 512x384 | no | Card art window (Scrap Claw, automaton) |
| a-cold-snap | card | 512x384 | no | Card art window (Cold Snap, automaton) |
| a-eyes | card | 512x384 | no | Card art window (Blinding Flash, automaton) |
| a-recursion | card | 512x384 | no | Card art window (Feedback Loop, automaton) |
| a-scrape | card | 512x384 | no | Card art window (Scrap Scoop, automaton) |
| a-skim | card | 512x384 | no | Card art window (Skim the Tape, automaton) |
| a-steam | card | 512x384 | no | Card art window (Steam Curtain, automaton) |
| a-turbo | card | 512x384 | no | Card art window (Red Lever, automaton) |
| a-blizzard | card | 512x384 | no | Card art window (White Out, automaton) |
| a-consume | card | 512x384 | no | Card art window (Hungry Core, automaton) |
| a-double-en | card | 512x384 | no | Card art window (Double Voltage, automaton) |
| a-equilibrium | card | 512x384 | no | Card art window (Level Head, automaton) |
| a-force-field | card | 512x384 | no | Card art window (Force Dome, automaton) |
| a-ftl | card | 512x384 | no | Card art window (Ahead of Sound, automaton) |
| a-fusion | card | 512x384 | no | Card art window (Small Sun, automaton) |
| a-heatsinks | card | 512x384 | no | Card art window (Cooling Fins, automaton) |
| a-hologram | card | 512x384 | no | Card art window (Light Copy, automaton) |
| a-loop | card | 512x384 | no | Card art window (Spinning Ring, automaton) |
| a-learning | card | 512x384 | no | Card art window (Self Study, automaton) |
| a-melter | card | 512x384 | no | Card art window (Melting Beam, automaton) |
| a-recycle | card | 512x384 | no | Card art window (Melt Down, automaton) |
| a-body | card | 512x384 | no | Card art window (Thicker Plates, automaton) |
| a-reprogram | card | 512x384 | no | Card art window (Rewired, automaton) |
| a-stack | card | 512x384 | no | Card art window (Stacked Shields, automaton) |
| a-storm | card | 512x384 | no | Card art window (Storm Coil, automaton) |
| a-streamline | card | 512x384 | no | Card art window (Smooth Casing, automaton) |
| a-sunder | card | 512x384 | no | Card art window (Break the Seal, automaton) |
| a-all-for-one | card | 512x384 | no | Card art window (Every Last Bolt, automaton) |
| a-amplify | card | 512x384 | no | Card art window (Deep Dark, automaton) |
| a-buffer | card | 512x384 | no | Card art window (Spare Heart, automaton) |
| a-core-surge | card | 512x384 | no | Card art window (Clean Restart, automaton) |
| a-fission | card | 512x384 | no | Card art window (Split the Orbs, automaton) |
| a-rainbow | card | 512x384 | no | Card art window (Three Colours, automaton) |
| a-seek | card | 512x384 | no | Card art window (Search Beam, automaton) |
| a-static-field | card | 512x384 | no | Card art window (Static Field, automaton) |
| a-thunder | card | 512x384 | no | Card art window (Thunder Fist, automaton) |
| m-crescendo | card | 512x384 | no | Card art window (Rising Chant, monk) |
| m-protect | card | 512x384 | no | Card art window (Shelter, monk) |
| m-empty-body | card | 512x384 | no | Card art window (Hollow Reed, monk) |
| m-lucky-palm | card | 512x384 | no | Card art window (Lucky Palm, monk) |
| m-consecrate | card | 512x384 | no | Card art window (Sacred Ground, monk) |
| m-hymn | card | 512x384 | no | Card art window (Battle Hymn, monk) |
| m-carve | card | 512x384 | no | Card art window (Split the Air, monk) |
| m-conclude | card | 512x384 | no | Card art window (Final Word, monk) |
| m-empty-mind | card | 512x384 | no | Card art window (Clear Mind, monk) |
| m-no-evil | card | 512x384 | no | Card art window (Unshaken, monk) |
| m-borrow | card | 512x384 | no | Card art window (Borrowed Form, monk) |
| m-foresight | card | 512x384 | no | Card art window (Foresight, monk) |
| m-indignation | card | 512x384 | no | Card art window (Righteous Anger, monk) |
| m-like-water | card | 512x384 | no | Card art window (Like Water, monk) |
| m-meditate | card | 512x384 | no | Card art window (Long Breath, monk) |
| m-nirvana | card | 512x384 | no | Card art window (Open Sky, monk) |
| m-persevere | card | 512x384 | no | Card art window (Stand Firm, monk) |
| m-pray | card | 512x384 | no | Card art window (Morning Prayer, monk) |
| m-prostrate | card | 512x384 | no | Card art window (Forehead to Stone, monk) |
| m-reach | card | 512x384 | no | Card art window (Reach for the Sun, monk) |
| m-sands | card | 512x384 | no | Card art window (Falling Sand, monk) |
| m-fury | card | 512x384 | no | Card art window (Simmering Fury, monk) |
| m-study | card | 512x384 | no | Card art window (Old Scrolls, monk) |
| m-tantrum | card | 512x384 | no | Card art window (Outburst, monk) |
| m-wallop | card | 512x384 | no | Card art window (Heavy Palm, monk) |
| m-weave | card | 512x384 | no | Card art window (Woven Fate, monk) |
| m-worship | card | 512x384 | no | Card art window (Endless Prayer, monk) |
| m-wreath | card | 512x384 | no | Card art window (Wreath of Fire, monk) |
| m-blasphemy | card | 512x384 | no | Card art window (Forbidden Verse, monk) |
| m-brilliance | card | 512x384 | no | Card art window (Brilliance, monk) |
| m-miracle-rain | card | 512x384 | no | Card art window (Golden Rain, monk) |
| m-devotion | card | 512x384 | no | Card art window (Three Vows, monk) |
| m-establish | card | 512x384 | no | Card art window (Patient Way, monk) |
| m-omega | card | 512x384 | no | Card art window (The Last Bell, monk) |
| m-omni | card | 512x384 | no | Card art window (All Is One, monk) |
| m-scrawl | card | 512x384 | no | Card art window (Wild Brush, monk) |
| m-spirit-shield | card | 512x384 | no | Card art window (Spirit Shield, monk) |
| m-vault | card | 512x384 | no | Card art window (Leap of Time, monk) |
| m-wish | card | 512x384 | no | Card art window (One Wish, monk) |
| m-conjure | card | 512x384 | no | Card art window (Blade of Light, monk) |
| n-flash | card | 512x384 | no | Card art window (Flash of Steel, colourless) |
| n-swift-strike | card | 512x384 | no | Card art window (Swift Kick, colourless) |
| n-shackles | card | 512x384 | no | Card art window (Dark Shackles, colourless) |
| n-trip | card | 512x384 | no | Card art window (Trip Wire, colourless) |
| n-blind | card | 512x384 | no | Card art window (Sand in the Eyes, colourless) |
| n-panacea | card | 512x384 | no | Card art window (Clean Water, colourless) |
| n-impatience | card | 512x384 | no | Card art window (Restless, colourless) |
| n-purity | card | 512x384 | no | Card art window (Lighter Pack, colourless) |
| n-madness | card | 512x384 | no | Card art window (Moon Madness, colourless) |
| n-thinking | card | 512x384 | no | Card art window (Think Ahead, colourless) |
| n-entrance | card | 512x384 | no | Card art window (Grand Entrance, colourless) |
| n-master-plan | card | 512x384 | no | Card art window (Master Plan, colourless) |
| n-apotheosis | card | 512x384 | no | Card art window (Moment of Glory, colourless) |
| n-mayhem | card | 512x384 | no | Card art window (Loose Cannon, colourless) |
| n-sadistic | card | 512x384 | no | Card art window (Cruel Streak, colourless) |
| n-bomb | card | 512x384 | no | Card art window (Slow Fuse, colourless) |
| n-secret | card | 512x384 | no | Card art window (Hidden Weapon, colourless) |
| parasite | card | 512x384 | no | Card art window (Parasite, junk or Curse) |
| decay | card | 512x384 | no | Card art window (Slow Rot, junk or Curse) |
| shame | card | 512x384 | no | Card art window (Shame, junk or Curse) |
| clumsy | card | 512x384 | no | Card art window (Clumsy, junk or Curse) |
| heavy | card | 512x384 | no | Card art window (Heavy Heart, junk or Curse) |
| climbers-bane | card | 512x384 | no | Card art window (Climber's Bane, junk or Curse) |
| enemy-moss-tick | portrait | 768x768 | yes | Foe card, act 1: Moss Tick |
| enemy-ooze-drop | portrait | 768x768 | yes | Foe card, act 1: Ooze Drop |
| enemy-spine-slug | portrait | 768x768 | yes | Foe card, act 1: Spine Slug |
| enemy-gape-grub-b | portrait | 768x768 | yes | Foe card, act 1: Pale Grub |
| enemy-coin-snatcher | portrait | 768x768 | yes | Foe card, act 1: Coin Snatcher |
| enemy-mad-imp | portrait | 768x768 | yes | Foe card, act 1: Mad Imp |
| enemy-sly-imp | portrait | 768x768 | yes | Foe card, act 1: Sly Imp |
| enemy-fat-imp | portrait | 768x768 | yes | Foe card, act 1: Fat Imp |
| enemy-shield-imp | portrait | 768x768 | yes | Foe card, act 1: Shield Imp |
| enemy-hat-imp | portrait | 768x768 | yes | Foe card, act 1: Hat Imp |
| enemy-iron-warden-a | portrait | 768x768 | yes | Foe card, act 1: Iron Guard |
| enemy-iron-warden-b | portrait | 768x768 | yes | Foe card, act 1: Iron Lookout |
| enemy-smoke-hexer | portrait | 768x768 | yes | Foe card, act 2: Smoke Hexer |
| enemy-grave-crab | portrait | 768x768 | yes | Foe card, act 2: Grave Crab |
| enemy-road-thief | portrait | 768x768 | yes | Foe card, act 2: Road Thief |
| enemy-road-bully | portrait | 768x768 | yes | Foe card, act 2: Road Bully |
| enemy-grave-knight | portrait | 768x768 | yes | Foe card, act 2: Grave Knight |
| enemy-bone-caller | portrait | 768x768 | yes | Foe card, act 2: Bone Caller |
| enemy-cellar-bat | portrait | 768x768 | yes | Foe card, act 2: Cellar Bat |
| enemy-stone-orb | portrait | 768x768 | yes | Foe card, act 2: Stone Orb |
| enemy-strangler | portrait | 768x768 | yes | Foe card, act 2: Strangler Plant |
| enemy-odd-lizard | portrait | 768x768 | yes | Foe card, act 2: Odd Lizard |
| enemy-cinder-hound | portrait | 768x768 | yes | Foe card, act 2: Cinder Hound |
| enemy-ash-wisp | portrait | 768x768 | yes | Foe card, act 2: Ash Wisp |
| enemy-slave-master | portrait | 768x768 | yes | Foe card, act 2: Whip Master |
| enemy-imp-king | portrait | 768x768 | yes | Foe card, act 2: Imp King |
| enemy-soul-keeper | portrait | 768x768 | yes | Foe card, act 2: Soul Keeper |
| enemy-lamp-soul | portrait | 768x768 | yes | Foe card, act 2: Lamp Soul |
| enemy-brass-titan | portrait | 768x768 | yes | Foe card, act 2: Brass Titan |
| enemy-titan-eye | portrait | 768x768 | yes | Foe card, act 2: Titan Eye |
| enemy-pit-champion | portrait | 768x768 | yes | Foe card, act 2: Pit Champion |
| enemy-night-crawler | portrait | 768x768 | yes | Foe card, act 3: Night Crawler |
| enemy-night-crawler-b | portrait | 768x768 | yes | Foe card, act 3: Night Creeper |
| enemy-spike-stone | portrait | 768x768 | yes | Foe card, act 3: Spike Stone |
| enemy-burst-stone | portrait | 768x768 | yes | Foe card, act 3: Burst Stone |
| enemy-push-stone | portrait | 768x768 | yes | Foe card, act 3: Push Stone |
| enemy-orb-walker | portrait | 768x768 | yes | Foe card, act 3: Lamp Walker |
| enemy-tower-root | portrait | 768x768 | yes | Foe card, act 3: Tower Root |
| enemy-fading-giant | portrait | 768x768 | yes | Foe card, act 3: Fading Giant |
| enemy-flesh-knot | portrait | 768x768 | yes | Foe card, act 3: Restless Knot |
| enemy-great-maw | portrait | 768x768 | yes | Foe card, act 3: Great Maw |
| enemy-old-gnawer | portrait | 768x768 | yes | Foe card, act 3: Old Gnawer |
| enemy-dagger-mother | portrait | 768x768 | yes | Foe card, act 3: Dagger Mother |
| enemy-live-dagger | portrait | 768x768 | yes | Foe card, act 3: Living Dagger |
| enemy-pale-rider | portrait | 768x768 | yes | Foe card, act 3: Pale Rider |
| enemy-hour-eater | portrait | 768x768 | yes | Foe card, act 3: Hour Eater |
| enemy-sun-idol | portrait | 768x768 | yes | Foe card, act 3: Sun Idol |
| enemy-moon-idol | portrait | 768x768 | yes | Foe card, act 3: Moon Idol |
| enemy-feather-god | portrait | 768x768 | yes | Foe card, act 3: Feather God |
| enemy-ember-shield | portrait | 768x768 | yes | Foe card, act 4: Heart Shield |
| enemy-ember-spear | portrait | 768x768 | yes | Foe card, act 4: Heart Spear |
| enemy-warden-captain | portrait | 768x768 | yes | Foe card, act 1: Warden Captain |
| relic-loaded-die | token | 256x256 | yes | Relic icon: Weighted Die |
| relic-sun-seed | token | 256x256 | yes | Relic icon: Sun Seed |
| relic-red-scarf | token | 256x256 | yes | Relic icon: Red Scarf |
| relic-sun-clock | token | 256x256 | yes | Relic icon: Shadow Clock |
| relic-iron-boot | token | 256x256 | yes | Relic icon: Iron Boot |
| relic-grey-rod | token | 256x256 | yes | Relic icon: Grey Rod |
| relic-three-watch | token | 256x256 | yes | Relic icon: Pocket Watch |
| relic-split-quill | token | 256x256 | yes | Relic icon: Split Quill |
| relic-ink-pot | token | 256x256 | yes | Relic icon: Ink Pot |
| relic-sand-glass | token | 256x256 | yes | Relic icon: Falling Sand |
| relic-twin-mirror | token | 256x256 | yes | Relic icon: Twin Mirror |
| relic-odd-codex | token | 256x256 | yes | Relic icon: Odd Codex |
| relic-ash-urn | token | 256x256 | yes | Relic icon: Ash Urn |
| relic-ship-wheel | token | 256x256 | yes | Relic icon: Skipper's Wheel |
| relic-stone-steps | token | 256x256 | yes | Relic icon: Stone Steps |
| relic-thumb-weight | token | 256x256 | yes | Relic icon: Thumb Weight |
| relic-cracked-die | token | 256x256 | yes | Relic icon: Cracked Die |
| relic-wild-root | token | 256x256 | yes | Relic icon: Wild Root |
| relic-knife-roll | token | 256x256 | yes | Relic icon: Knife Roll |
| relic-spore-jar | token | 256x256 | yes | Relic icon: Spore Jar |
| relic-hex-doll | token | 256x256 | yes | Relic icon: Hex Doll |
| relic-thunder-rod | token | 256x256 | yes | Relic icon: Thunder Rod |
| relic-smooth-stone | token | 256x256 | yes | Relic icon: Smooth Stone |
| relic-gold-lens | token | 256x256 | yes | Relic icon: Gold Lens |
| relic-dead-twig | token | 256x256 | yes | Relic icon: Dead Twig |
| relic-soft-clay | token | 256x256 | yes | Relic icon: Soft Clay |
| relic-last-piece | token | 256x256 | yes | Relic icon: Last Piece |
| relic-black-book | token | 256x256 | yes | Relic icon: Black Book |
| relic-callipers | token | 256x256 | yes | Relic icon: Brass Callipers |
| relic-red-ox | token | 256x256 | yes | Relic icon: Red Ox |
| relic-straw-man | token | 256x256 | yes | Relic icon: Straw Man |
| relic-mummy-hand | token | 256x256 | yes | Relic icon: Wrapped Hand |
| relic-feather-urn | token | 256x256 | yes | Relic icon: Feather Urn |
| relic-red-skull | token | 256x256 | yes | Relic icon: Red Skull |
| relic-dull-rock | token | 256x256 | yes | Relic icon: Dull Rock |
| relic-frozen-milk | token | 256x256 | yes | Relic icon: Frozen Milk |
| relic-blue-candle | token | 256x256 | yes | Relic icon: Blue Candle |
| relic-soup-bone | token | 256x256 | yes | Relic icon: Soup Bone |
| relic-thorn-ring | token | 256x256 | yes | Relic icon: Thorn Ring |
| relic-long-pipe | token | 256x256 | yes | Relic icon: Long Pipe |
| relic-good-knot | token | 256x256 | yes | Relic icon: Good Knot |
| relic-ember-egg | token | 256x256 | yes | Relic icon: Ember Egg |
| relic-moss-egg | token | 256x256 | yes | Relic icon: Moss Egg |
| relic-frost-egg | token | 256x256 | yes | Relic icon: Frost Egg |
| relic-feather-boots | token | 256x256 | yes | Relic icon: Feather Boots |
| relic-road-peddler | token | 256x256 | yes | Relic icon: Peddler's Friend |
| relic-oil-stone | token | 256x256 | yes | Relic icon: Oil Stone |
| relic-war-paint | token | 256x256 | yes | Relic icon: War Paint |
| relic-star-map | token | 256x256 | yes | Relic icon: Star Map |
| relic-hand-bell | token | 256x256 | yes | Relic icon: Hand Bell |
| relic-dark-key | token | 256x256 | yes | Relic icon: Dark Key |
| relic-green-ghost | token | 256x256 | yes | Relic icon: Green Ghost |
| relic-open-cage | token | 256x256 | yes | Relic icon: Open Cage |
| relic-thick-book | token | 256x256 | yes | Relic icon: Thick Book |
| relic-ice-core | token | 256x256 | yes | Relic icon: Ice Core |
| relic-great-hammer | token | 256x256 | yes | Relic icon: Great Hammer |
| relic-clear-spring | token | 256x256 | yes | Relic icon: Clear Spring |
| relic-pain-mark | token | 256x256 | yes | Relic icon: Mark of Thorns |
| relic-clockwork-sky | token | 256x256 | yes | Relic icon: Clockwork Sky |
| relic-strange-box | token | 256x256 | yes | Relic icon: Strange Box |
| relic-snake-eye | token | 256x256 | yes | Relic icon: Snake Eye |
| relic-dry-cork | token | 256x256 | yes | Relic icon: Dry Cork |
| relic-doll-house | token | 256x256 | yes | Relic icon: Doll House |
| relic-wrist-blade | token | 256x256 | yes | Relic icon: Wrist Blade |
| pot-blast-flask | token | 256x256 | yes | Potion belt and rewards: Blast Flask |
| pot-rust-oil | token | 256x256 | yes | Potion belt and rewards: Rust Oil |
| pot-old-remedy | token | 256x256 | yes | Potion belt and rewards: Old Remedy |
| pot-fury-draught | token | 256x256 | yes | Potion belt and rewards: Fury Draught |
| pot-echo-draught | token | 256x256 | yes | Potion belt and rewards: Echo Draught |
| pot-knife-draught | token | 256x256 | yes | Potion belt and rewards: Knife Draught |
| pot-chaos-draught | token | 256x256 | yes | Potion belt and rewards: Chaos Draught |
| pot-cellar-mix | token | 256x256 | yes | Potion belt and rewards: Cellar Mix |
| pot-bottled-fairy | token | 256x256 | yes | Potion belt and rewards: Bottled Sprite |
| pot-ghost-jar | token | 256x256 | yes | Potion belt and rewards: Ghost Jar |
| pot-memory-draught | token | 256x256 | yes | Potion belt and rewards: Memory Draught |
| pot-clean-spirit | token | 256x256 | yes | Potion belt and rewards: Clean Spirit |
| pot-dizzy-oil | token | 256x256 | yes | Potion belt and rewards: Dizzy Oil |
| event-harvest-table | card | 512x384 | no | Event screen picture: Harvest Table |
| event-ash-library | card | 512x384 | no | Event screen picture: Ash Library |
| event-kind-pilgrim | card | 512x384 | no | Event screen picture: Kind Pilgrim |
| event-sudden-fight | card | 512x384 | no | Event screen picture: Not Alone |
| event-stone-face | card | 512x384 | no | Event screen picture: Stone Face |
| event-forge-spirit | card | 512x384 | no | Event screen picture: Forge Spirit |
| event-golden-idol | card | 512x384 | no | Event screen picture: Golden Idol |
| event-talking-skull | card | 512x384 | no | Event screen picture: Talking Skull |
| event-old-friend | card | 512x384 | no | Event screen picture: Old Friend |
| event-mask-trader | card | 512x384 | no | Event screen picture: Mask Trader |
| event-winding-halls | card | 512x384 | no | Event screen picture: Winding Halls |
| event-bone-fire | card | 512x384 | no | Event screen picture: Bone Fire |
| event-note-in-wall | card | 512x384 | no | Event screen picture: Note in the Wall |
| event-hungry-shade | card | 512x384 | no | Event screen picture: Hungry Shade |
| event-herb-witch | card | 512x384 | no | Event screen picture: Herb Witch |
| event-tooth-puller | card | 512x384 | no | Event screen picture: Tooth Puller |
| event-silent-forge | card | 512x384 | no | Event screen picture: Silent Forge |
| event-cursed-chest | card | 512x384 | no | Event screen picture: Cursed Chest |
| event-masked-gang | card | 512x384 | no | Event screen picture: Masked Gang |
| event-beggar | card | 512x384 | no | Event screen picture: The Beggar |
| event-secret-door | card | 512x384 | no | Event screen picture: Secret Door |
| event-mind-garden | card | 512x384 | no | Event screen picture: Mind Garden |
| event-falling | card | 512x384 | no | Event screen picture: Falling |
| event-sphere-room | card | 512x384 | no | Event screen picture: Two Orbs |
| event-white-tomb | card | 512x384 | no | Event screen picture: White Tomb |
| event-sensory-stone | card | 512x384 | no | Event screen picture: Memory Stone |
| event-last-shrine | card | 512x384 | no | Event screen picture: Last Shrine |
| event-grave-goods | card | 512x384 | no | Event screen picture: Grave Goods |
| event-peddler-summit | card | 512x384 | no | Event screen picture: High Peddler |
| event-ash-choir | card | 512x384 | no | Event screen picture: Ash Choir |
| event-wind-wheel | card | 512x384 | no | Event screen picture: Wheel of Wind |
| event-thin-ice | card | 512x384 | no | Event screen picture: Thin Ice |
| event-hungry-floor | card | 512x384 | no | Event screen picture: Hungry Floor |
| event-toll-gate | card | 512x384 | no | Event screen picture: Toll Gate |
| event-cold-camp | card | 512x384 | no | Event screen picture: Cold Camp |
| event-bad-water | card | 512x384 | no | Event screen picture: Bad Water |
| event-ambush | card | 512x384 | no | Event screen picture: Ambush |
| event-blood-price-door | card | 512x384 | no | Event screen picture: Blood Door |
| event-tax-man | card | 512x384 | no | Event screen picture: Tax Man |
| event-false-fire | card | 512x384 | no | Event screen picture: False Fire |
| event-hunted | card | 512x384 | no | Event screen picture: Hunted |
| event-rotten-stair | card | 512x384 | no | Event screen picture: Rotten Stair |
| event-empty-throne | card | 512x384 | no | Event screen picture: Empty Throne |
| event-last-toll | card | 512x384 | no | Event screen picture: Last Toll |
