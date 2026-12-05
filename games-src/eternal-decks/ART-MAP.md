# Eternal Decks art map

Every picture is art that already ships with other shelf games (no new art, no glyph or grey placeholders). `tools-art.py` copies them into `games/eternal-decks/media/` with a source prefix:
`dk-` Doorkick Dungeon (`games/doorkick-dungeon/cards`, `media`), `sa-` Sands of Qamar (`games/sands-of-qamar/media`), `sh-` Shipwreck Isle (`games/shipwreck-isle/media`). Owner art in `assets-inbox/eternal-decks` is not touched (none there yet); point an id at it to use it.

## Proof: mapped of total (checked against the files, `node art-map.js`)
| Category | Mapped | Unique pictures |
|---|---|---|
| Cards | 168 of 168 | 153 |
| Enemies (incl. elites and bosses) | 47 of 47 | 47 |
| Relics | 39 of 39 | 39 |
| Heroes | 4 of 4 | 4 |
| Cast portraits | 8 of 8 | 8 |
| Events | 16 of 16 | 16 |

Total distinct pictures used: 221 (plus map, table and end scenes). Shared pictures: some cards reuse art (for example starter Strike/Guard art, tokens and curses share item art); every id still has a real painted picture.

## Map nodes and screens
Fight = Cellar Rat portrait, Elite = Furious Flame, Rest = lantern, Shop = Sands coin icon, Event = Sands rules book, Chest = Doorkick treasure pile, Boss = the act boss portrait. Table: Doorkick vault stone. Music: Doorkick main and fight tracks.

## Cards
| id | name | picture | source |
|---|---|---|---|
| k_strike | Strike | dk-tapsword | games/doorkick-dungeon/cards/tapsword.webp |
| k_guard | Guard | dk-wallshield | games/doorkick-dungeon/cards/wallshield.webp |
| k_bash | Shield Bash | dk-wall | games/doorkick-dungeon/cards/wall.webp |
| k_cleave | Cleave | dk-halberd | games/doorkick-dungeon/cards/halberd.webp |
| k_heavy | Hammerfall | dk-shinhammer | games/doorkick-dungeon/cards/shinhammer.webp |
| k_twin | Twin Cut | dk-double | games/doorkick-dungeon/cards/double.webp |
| k_slam | Shield Slam | dk-boulderitem | games/doorkick-dungeon/cards/boulderitem.webp |
| k_rally | Rally Cry | dk-sousaphone | games/doorkick-dungeon/cards/sousaphone.webp |
| k_iron | Iron Swing | dk-mace | games/doorkick-dungeon/cards/mace.webp |
| k_shrug | Shrug Off | dk-jerkin | games/doorkick-dungeon/cards/jerkin.webp |
| k_flare | Flare Up | dk-hotsauce | games/doorkick-dungeon/cards/hotsauce.webp |
| k_taunt | Taunt | dk-l9 | games/doorkick-dungeon/cards/l9.webp |
| k_pommel | Pommel | dk-cudgel | games/doorkick-dungeon/cards/cudgel.webp |
| k_warcry | War Cry | dk-courage | games/doorkick-dungeon/cards/courage.webp |
| k_oath | Blood Oath | dk-hugjuice | games/doorkick-dungeon/cards/hugjuice.webp |
| k_nerve | Steel Nerve | dk-headband | games/doorkick-dungeon/cards/headband.webp |
| k_entrench | Entrench | dk-stepstool | games/doorkick-dungeon/cards/stepstool.webp |
| k_bulwark | Bulwark | dk-pergola | games/doorkick-dungeon/cards/pergola.webp |
| k_skin | Iron Skin | dk-moonsilver | games/doorkick-dungeon/cards/moonsilver.webp |
| k_mail | Spiked Mail | dk-kneecaps | games/doorkick-dungeon/cards/kneecaps.webp |
| k_fire | Inner Fire | dk-blazing | games/doorkick-dungeon/cards/blazing.webp |
| k_upper | Uppercut | dk-stubby | games/doorkick-dungeon/cards/stubby.webp |
| k_whirl | Whirlwind | dk-buzzsaw | games/doorkick-dungeon/cards/buzzsaw.webp |
| k_sentinel | Sentinel | dk-amazon | games/doorkick-dungeon/cards/amazon.webp |
| k_rampage | Rampage | dk-stompy | games/doorkick-dungeon/cards/stompy.webp |
| k_disarm | Disarm | dk-hexrust | games/doorkick-dungeon/cards/hexrust.webp |
| k_wind | Second Wind | dk-sandwich | games/doorkick-dungeon/cards/sandwich.webp |
| k_trance | Battle Trance | dk-furious | games/doorkick-dungeon/cards/furious.webp |
| k_bludgeon | Bludgeon | dk-boulder | games/doorkick-dungeon/cards/boulder.webp |
| k_imperv | Unbreakable | dk-weighted | games/doorkick-dungeon/cards/weighted.webp |
| k_feast | Feast | dk-snackstick | games/doorkick-dungeon/cards/snackstick.webp |
| k_reaper | Life Reaper | dk-rod | games/doorkick-dungeon/cards/rod.webp |
| k_jugg | Juggernaut | dk-dwarf | games/doorkick-dungeon/cards/dwarf.webp |
| k_offer | Offering | dk-favor | games/doorkick-dungeon/cards/favor.webp |
| k_pact | Burning Pact | dk-wildfire | games/doorkick-dungeon/cards/wildfire.webp |
| k_arms | Armaments | dk-jerkin | games/doorkick-dungeon/cards/jerkin.webp |
| k_limit | Limit Break | dk-genius | games/doorkick-dungeon/cards/genius.webp |
| r_strike | Arrow | dk-longbow | games/doorkick-dungeon/cards/longbow.webp |
| r_dodge | Dodge | dk-flipflops | games/doorkick-dungeon/cards/flipflops.webp |
| r_dart | Venom Dart | dk-dart | games/doorkick-dungeon/cards/dart.webp |
| r_volley | Volley | dk-pole | games/doorkick-dungeon/cards/pole.webp |
| r_quick | Quick Shot | dk-rapier | games/doorkick-dungeon/cards/rapier.webp |
| r_snare | Snare | dk-fishing | games/doorkick-dungeon/cards/fishing.webp |
| r_cloud | Toxic Cloud | dk-fizz | games/doorkick-dungeon/cards/fizz.webp |
| r_flip | Backflip | dk-sneakers | games/doorkick-dungeon/cards/sneakers.webp |
| r_pierce | Piercing Shot | dk-hexrace | games/doorkick-dungeon/cards/hexrace.webp |
| r_twin | Twin Arrows | dk-twin | games/doorkick-dungeon/cards/twin.webp |
| r_sting | Thorn Sting | dk-ficus | games/doorkick-dungeon/cards/ficus.webp |
| r_aim | Steady Aim | dk-l4 | games/doorkick-dungeon/cards/l4.webp |
| r_leap | Leap | dk-kneepads | games/doorkick-dungeon/cards/kneepads.webp |
| r_hawk | Hawk Dive | dk-skygrif | games/doorkick-dungeon/cards/skygrif.webp |
| r_cat | Catalyst | dk-sour | games/doorkick-dungeon/cards/sour.webp |
| r_miasma | Noxious Air | dk-garlic | games/doorkick-dungeon/cards/garlic.webp |
| r_envenom | Envenom | dk-hexrotten | games/doorkick-dungeon/cards/hexrotten.webp |
| r_foot | Footwork | dk-leggings | games/doorkick-dungeon/cards/leggings.webp |
| r_rain | Arrow Rain | dk-hexgust | games/doorkick-dungeon/cards/hexgust.webp |
| r_rico | Ricochet | dk-swash | games/doorkick-dungeon/cards/swash.webp |
| r_camo | Camouflage | dk-cloak | games/doorkick-dungeon/cards/cloak.webp |
| r_trap | Spike Trap | dk-grater | games/doorkick-dungeon/cards/grater.webp |
| r_mark | Mark Prey | dk-hexid | games/doorkick-dungeon/cards/hexid.webp |
| r_wild | Wild Shot | dk-wildfire | games/doorkick-dungeon/cards/wildfire.webp |
| r_balm | Herbal Balm | dk-water | games/doorkick-dungeon/cards/water.webp |
| r_adren | Adrenaline | dk-cizzy | games/doorkick-dungeon/cards/cizzy.webp |
| r_burst | Venom Burst | dk-paste | games/doorkick-dungeon/cards/paste.webp |
| r_bloom | Plague Bloom | dk-hexrotten | games/doorkick-dungeon/cards/hexrotten.webp |
| r_storm | Storm of Arrows | dk-hexcrisis | games/doorkick-dungeon/cards/hexcrisis.webp |
| r_eye | Eagle Eye | dk-lantern | games/doorkick-dungeon/cards/lantern.webp |
| r_shadow | Shadow Step | dk-vanish | games/doorkick-dungeon/cards/vanish.webp |
| r_bulls | Bullseye | dk-l5 | games/doorkick-dungeon/cards/l5.webp |
| r_shade | Nightshade | dk-snooze | games/doorkick-dungeon/cards/snooze.webp |
| r_rot | Rot Harvest | dk-pile | games/doorkick-dungeon/cards/pile.webp |
| r_heart | Wild Heart | dk-hexhen | games/doorkick-dungeon/cards/hexhen.webp |
| m_strike | Spark | sa-djinn-amir | games/sands-of-qamar/media/djinn-amir.webp |
| m_guard | Ward | sa-djinn-burhan | games/sands-of-qamar/media/djinn-burhan.webp |
| m_kindle | Kindle | sa-djinn-dalil | games/sands-of-qamar/media/djinn-dalil.webp |
| m_fireball | Fireball | sa-djinn-dukkan | games/sands-of-qamar/media/djinn-dukkan.webp |
| m_wave | Flame Wave | sa-djinn-fath | games/sands-of-qamar/media/djinn-fath.webp |
| m_bolt | Arc Bolt | sa-djinn-ghulam | games/sands-of-qamar/media/djinn-ghulam.webp |
| m_frost | Frost Shield | dk-frosty | games/doorkick-dungeon/cards/frosty.webp |
| m_study | Study | dk-l1 | games/doorkick-dungeon/cards/l1.webp |
| m_cinder | Cinder Spray | sa-djinn-hafiz | games/sands-of-qamar/media/djinn-hafiz.webp |
| m_focus | Concentrate | sa-djinn-harith | games/sands-of-qamar/media/djinn-harith.webp |
| m_smolder | Smolder | sa-djinn-hikma | games/sands-of-qamar/media/djinn-hikma.webp |
| m_barrier | Mana Barrier | sa-djinn-jamal | games/sands-of-qamar/media/djinn-jamal.webp |
| m_scorch | Scorch | sa-djinn-jawhar | games/sands-of-qamar/media/djinn-jawhar.webp |
| m_zap | Zap | sa-djinn-khanjar | games/sands-of-qamar/media/djinn-khanjar.webp |
| m_inferno | Inferno | sa-djinn-majlis | games/sands-of-qamar/media/djinn-majlis.webp |
| m_pyre | Pyre Heart | sa-djinn-nakhla | games/sands-of-qamar/media/djinn-nakhla.webp |
| m_ember | Ever-Ember | sa-djinn-nuraya | games/sands-of-qamar/media/djinn-nuraya.webp |
| m_flash | Flashfire | sa-djinn-qasra | games/sands-of-qamar/media/djinn-qasra.webp |
| m_mirror | Mirror Ward | dk-hexmirror | games/doorkick-dungeon/cards/hexmirror.webp |
| m_meteor | Meteor | sa-djinn-qirsh | games/sands-of-qamar/media/djinn-qirsh.webp |
| m_surge | Mana Surge | sa-djinn-rawda | games/sands-of-qamar/media/djinn-rawda.webp |
| m_chain | Chain Lightning | sa-djinn-ruya | games/sands-of-qamar/media/djinn-ruya.webp |
| m_ignite | Ignite | sa-djinn-sadim | games/sands-of-qamar/media/djinn-sadim.webp |
| m_runes | Rune Circle | sa-djinn-sana | games/sands-of-qamar/media/djinn-sana.webp |
| m_mind | Arcane Mind | dk-zaphat | games/doorkick-dungeon/cards/zaphat.webp |
| m_blink | Blink | sa-djinn-sirra | games/sands-of-qamar/media/djinn-sirra.webp |
| m_haze | Heat Haze | sa-djinn-suqra | games/sands-of-qamar/media/djinn-suqra.webp |
| m_storm | Firestorm | sa-djinn-tamuz | games/sands-of-qamar/media/djinn-tamuz.webp |
| m_over | Overload | sa-djinn-tariq | games/sands-of-qamar/media/djinn-tariq.webp |
| m_starfall | Starfall | sa-djinn-wahha | games/sands-of-qamar/media/djinn-wahha.webp |
| m_spring | Mana Spring | sa-djinn-wazira | games/sands-of-qamar/media/djinn-wazira.webp |
| m_combust | Combust | sa-djinn-zarifa | games/sands-of-qamar/media/djinn-zarifa.webp |
| m_fold | Time Fold | dk-hexlvl | games/doorkick-dungeon/cards/hexlvl.webp |
| m_echo | Echo Spell | dk-cleric | games/doorkick-dungeon/cards/cleric.webp |
| m_hell | Hellfire | dk-inferno | games/doorkick-dungeon/cards/inferno.webp |
| t_strike | Stab | dk-shiv | games/doorkick-dungeon/cards/shiv.webp |
| t_guard | Duck | dk-bucket | games/doorkick-dungeon/cards/bucket.webp |
| t_sand | Pocket Sand | dk-notmine | games/doorkick-dungeon/cards/notmine.webp |
| t_fan | Blade Fan | sa-thief-assassin | games/sands-of-qamar/media/thief-assassin.webp |
| t_slice | Slice | dk-rascal | games/doorkick-dungeon/cards/rascal.webp |
| t_flurry | Flurry | sa-item-scimitar | games/sands-of-qamar/media/item-scimitar.webp |
| t_finish | Finisher | sa-thief-elder | games/sands-of-qamar/media/thief-elder.webp |
| t_pocket | Pickpocket | dk-borrow | games/doorkick-dungeon/cards/borrow.webp |
| t_smoke | Smokebomb | sa-thief-vizier | games/sands-of-qamar/media/thief-vizier.webp |
| t_acro | Acrobatics | dk-halfling | games/doorkick-dungeon/cards/halfling.webp |
| t_trip | Trip | dk-hexsock | games/doorkick-dungeon/cards/hexsock.webp |
| t_dash | Dash | sa-thief-merchant | games/sands-of-qamar/media/thief-merchant.webp |
| t_sneak | Sneak | sa-thief-builder | games/sands-of-qamar/media/thief-builder.webp |
| t_cheap | Cheap Shot | dk-hexgrab | games/doorkick-dungeon/cards/hexgrab.webp |
| t_sheath | Hidden Sheath | sa-thief-artisan | games/sands-of-qamar/media/thief-artisan.webp |
| t_flow | Flow State | dk-hexsex | games/doorkick-dungeon/cards/hexsex.webp |
| t_whet | Whetstone | dk-l7 | games/doorkick-dungeon/cards/l7.webp |
| t_evis | Eviscerate | dk-l8 | games/doorkick-dungeon/cards/l8.webp |
| t_plan | Plan Ahead | dk-title | games/doorkick-dungeon/cards/title.webp |
| t_cloak | Cloak and Dagger | dk-hexcls | games/doorkick-dungeon/cards/hexcls.webp |
| t_ambush | Ambush | dk-loophole | games/doorkick-dungeon/cards/loophole.webp |
| t_knives | Knife Storm | dk-hexbig | games/doorkick-dungeon/cards/hexbig.webp |
| t_powder | Blinding Powder | dk-tiny | games/doorkick-dungeon/cards/tiny.webp |
| t_parry | Parry | dk-dame | games/doorkick-dungeon/cards/dame.webp |
| t_bag | Loot Bag | sa-good-gold | games/sands-of-qamar/media/good-gold.webp |
| t_back | Backstab | dk-mixed | games/doorkick-dungeon/cards/mixed.webp |
| t_mark | Shadow Mark | dk-hextax | games/doorkick-dungeon/cards/hextax.webp |
| t_storm | Blade Storm | dk-pixie | games/doorkick-dungeon/cards/pixie.webp |
| t_veil | Night Veil | dk-uninvited | games/doorkick-dungeon/cards/uninvited.webp |
| t_finale | Grand Finale | dk-balloons | games/doorkick-dungeon/cards/balloons.webp |
| t_glass | Glass Knife | dk-hexmirror | games/doorkick-dungeon/cards/hexmirror.webp |
| t_rush | Rush | dk-l2 | games/doorkick-dungeon/cards/l2.webp |
| t_heist | Grand Heist | dk-heist | games/doorkick-dungeon/cards/heist.webp |
| t_cuts | Thousand Cuts | dk-parrot | games/doorkick-dungeon/cards/parrot.webp |
| t_belt | Shuriken Belt | dk-antler | games/doorkick-dungeon/cards/antler.webp |
| n_kick | Swift Kick | dk-sneakers | games/doorkick-dungeon/cards/sneakers.webp |
| n_band | Bandage | sa-good-silk | games/sands-of-qamar/media/good-silk.webp |
| n_flash | Flashbang | sa-item-lamp | games/sands-of-qamar/media/item-lamp.webp |
| n_trip | Tripwire | sa-item-flute | games/sands-of-qamar/media/item-flute.webp |
| n_mind | Clear Mind | sa-good-papyrus | games/sands-of-qamar/media/good-papyrus.webp |
| n_instinct | Good Instincts | sa-item-talisman | games/sands-of-qamar/media/item-talisman.webp |
| n_entrance | Grand Entrance | dk-gargantuan | games/doorkick-dungeon/cards/gargantuan.webp |
| n_fate | Hand of Fate | sa-icon-cards | games/sands-of-qamar/media/icon-cards.webp |
| n_ascend | Ascend | sa-item-gem9 | games/sands-of-qamar/media/item-gem9.webp |
| n_jack | Jack of All | sa-item-horn | games/sands-of-qamar/media/item-horn.webp |
| n_bite | Bite | dk-hellmouse | games/doorkick-dungeon/cards/hellmouse.webp |
| n_shard | Metal Shard | sa-good-ivory | games/sands-of-qamar/media/good-ivory.webp |
| n_blind | Blind | sa-item-carpet | games/sands-of-qamar/media/item-carpet.webp |
| n_mindblast | Mind Blast | sa-good-fakir | games/sands-of-qamar/media/good-fakir.webp |
| n_map | Secret Map | sa-good-pottery | games/sands-of-qamar/media/good-pottery.webp |
| n_purge | Purge | dk-hexrotten | games/doorkick-dungeon/cards/hexrotten.webp |
| n_dark | Dark Pact | dk-hexsex | games/doorkick-dungeon/cards/hexsex.webp |
| n_bravado | Bravado | sa-item-gem7 | games/sands-of-qamar/media/item-gem7.webp |
| shiv | Shiv | dk-shiv | games/doorkick-dungeon/cards/shiv.webp |
| wound | Wound | dk-hexrust | games/doorkick-dungeon/cards/hexrust.webp |
| dizzy | Dizzy | dk-snooze | games/doorkick-dungeon/cards/snooze.webp |
| scald | Scald | dk-hotsauce | games/doorkick-dungeon/cards/hotsauce.webp |
| doubt | Doubt | dk-hexcrisis | games/doorkick-dungeon/cards/hexcrisis.webp |
| regret | Regret | dk-sour | games/doorkick-dungeon/cards/sour.webp |
| clumsy | Clumsy | dk-kneecaps | games/doorkick-dungeon/cards/kneecaps.webp |
| injury | Old Injury | dk-hexrotten | games/doorkick-dungeon/cards/hexrotten.webp |

## Enemies (incl. elites and bosses)
| id | name | picture | source |
|---|---|---|---|
| rat | Cellar Rat | dk-hellmouse | games/doorkick-dungeon/cards/hellmouse.webp |
| slugs | Slime Slugs | dk-slugs | games/doorkick-dungeon/cards/slugs.webp |
| toads | Bog Toads | dk-toads | games/doorkick-dungeon/cards/toads.webp |
| mites | Ember Mites | dk-mites | games/doorkick-dungeon/cards/mites.webp |
| hound | Mange Hound | dk-hound | games/doorkick-dungeon/cards/hound.webp |
| gnawers | Gravegnawers | dk-gnawers | games/doorkick-dungeon/cards/gnawers.webp |
| goblin | Goblin Cutter | dk-hexsmall | games/doorkick-dungeon/cards/hexsmall.webp |
| imp | Fire Imp | dk-imp | games/doorkick-dungeon/cards/imp.webp |
| duckbill | Duckbill Brute | dk-duckbill | games/doorkick-dungeon/cards/duckbill.webp |
| rooster | Rage Rooster | dk-rooster | games/doorkick-dungeon/cards/rooster.webp |
| gooey | Gooey Shambler | dk-gooey | games/doorkick-dungeon/cards/gooey.webp |
| hatmuncher | Hatmuncher | dk-hatmuncher | games/doorkick-dungeon/cards/hatmuncher.webp |
| furious | Furious Flame | dk-furious | games/doorkick-dungeon/cards/furious.webp |
| troll | Grumblehide | dk-troll | games/doorkick-dungeon/cards/troll.webp |
| slobber | Mother Slobber | dk-slobber | games/doorkick-dungeon/cards/slobber.webp |
| pharaoh | The Gilded Mummy | dk-pharaoh | games/doorkick-dungeon/cards/pharaoh.webp |
| prism | Jelly Prism | dk-pyramid | games/doorkick-dungeon/cards/pyramid.webp |
| lizards | Wig Lizards | dk-lizards | games/doorkick-dungeon/cards/lizards.webp |
| ogres | Ogre Twins | dk-plusone | games/doorkick-dungeon/cards/plusone.webp |
| porter | Goblin Porter | dk-porter | games/doorkick-dungeon/cards/porter.webp |
| sage | Goblin Sage | dk-nerd | games/doorkick-dungeon/cards/nerd.webp |
| slurper | Slurper | dk-slurper | games/doorkick-dungeon/cards/slurper.webp |
| sniffer | Bat Sniffer | dk-sniffer | games/doorkick-dungeon/cards/sniffer.webp |
| dancer | Night Dancer | dk-poser | games/doorkick-dungeon/cards/poser.webp |
| bones | Rattlebones | dk-rattle | games/doorkick-dungeon/cards/rattle.webp |
| mirrorimp | Mirror Imp | dk-mirrors | games/doorkick-dungeon/cards/mirrors.webp |
| wretches | Twin Wretches | dk-twins | games/doorkick-dungeon/cards/twins.webp |
| horde | Goblin Horde | dk-horde | games/doorkick-dungeon/cards/horde.webp |
| knight | Moonsilver Knight | dk-moonsilver | games/doorkick-dungeon/cards/moonsilver.webp |
| sirens | The Sirens | dk-sirens | games/doorkick-dungeon/cards/sirens.webp |
| golem | Iron Boots | dk-stompy | games/doorkick-dungeon/cards/stompy.webp |
| abbot | The Tentacled Abbot | dk-tentacles | games/doorkick-dungeon/cards/tentacles.webp |
| griffin | Stormgriffin | dk-skygrif | games/doorkick-dungeon/cards/skygrif.webp |
| cindermaw | Cindermaw | dk-inferno | games/doorkick-dungeon/cards/inferno.webp |
| lurker | Doorway Lurker | dk-uninvited | games/doorkick-dungeon/cards/uninvited.webp |
| leech | Grave Leech | dk-leech | games/doorkick-dungeon/cards/leech.webp |
| hare | Blight Hare | dk-barfabunny | games/doorkick-dungeon/cards/barfabunny.webp |
| pixie | Thief Pixie | dk-pixie | games/doorkick-dungeon/cards/pixie.webp |
| peddler | Bone Peddler | dk-pitchman | games/doorkick-dungeon/cards/pitchman.webp |
| sentinel | Deep Sentinel | dk-stubby | games/doorkick-dungeon/cards/stubby.webp |
| hexparrot | Hex Parrot | dk-parrot | games/doorkick-dungeon/cards/parrot.webp |
| pony | Nightmare Pony | dk-pony | games/doorkick-dungeon/cards/pony.webp |
| goose | Hex Goose | dk-hexgoose | games/doorkick-dungeon/cards/hexgoose.webp |
| wyrm | Verdant Wyrm | dk-wyrm | games/doorkick-dungeon/cards/wyrm.webp |
| idol | Primordial Idol | dk-primordial | games/doorkick-dungeon/cards/primordial.webp |
| heroes | The Fallen Pair | dk-mixed | games/doorkick-dungeon/cards/mixed.webp |
| archivist | The Archivist | dk-dread | games/doorkick-dungeon/cards/dread.webp |

## Relics
| id | name | picture | source |
|---|---|---|---|
| oath | Oath Ring | dk-undoring | games/doorkick-dungeon/cards/undoring.webp |
| fang | Viper Fang | sa-item-horn | games/sands-of-qamar/media/item-horn.webp |
| coal | Ember Coal | sa-item-lamp | games/sands-of-qamar/media/item-lamp.webp |
| knuckle | Lucky Knuckle | dk-weighted | games/doorkick-dungeon/cards/weighted.webp |
| anchor | Iron Anchor | sh-icon-res-roof | games/shipwreck-isle/media/icon-res-roof.webp |
| lantern | Loop Lantern | dk-lantern | games/doorkick-dungeon/cards/lantern.webp |
| scroll | Old Scroll | sa-good-papyrus | games/sands-of-qamar/media/good-papyrus.webp |
| vase | Clay Vase | sa-good-pottery | games/sands-of-qamar/media/good-pottery.webp |
| purse | Fat Purse | sa-icon-basket | games/sands-of-qamar/media/icon-basket.webp |
| whet | Whet Stone | sa-good-ivory | games/sands-of-qamar/media/good-ivory.webp |
| boots | Soft Boots | dk-flipflops | games/doorkick-dungeon/cards/flipflops.webp |
| bandana | Red Bandana | dk-headband | games/doorkick-dungeon/cards/headband.webp |
| garlic | Lucky Garlic | dk-garlic | games/doorkick-dungeon/cards/garlic.webp |
| fish | Dried Fish | sa-good-fish | games/sands-of-qamar/media/good-fish.webp |
| wheat | Wheat Bundle | sa-good-wheat | games/sands-of-qamar/media/good-wheat.webp |
| ficus | Pocket Ficus | dk-ficus | games/doorkick-dungeon/cards/ficus.webp |
| spice | Fire Spice | sa-good-spice | games/sands-of-qamar/media/good-spice.webp |
| talisman | Storm Talisman | sa-item-talisman | games/sands-of-qamar/media/item-talisman.webp |
| gem5 | Ruby Shard | sa-item-gem5 | games/sands-of-qamar/media/item-gem5.webp |
| carpet | Flying Carpet | sa-item-carpet | games/sands-of-qamar/media/item-carpet.webp |
| flute | Shepherd Flute | sa-item-flute | games/sands-of-qamar/media/item-flute.webp |
| antler | Stag Antler | dk-antler | games/doorkick-dungeon/cards/antler.webp |
| jewels | Merchant Jewels | sa-good-jewels | games/sands-of-qamar/media/good-jewels.webp |
| balloons | Party Balloons | dk-balloons | games/doorkick-dungeon/cards/balloons.webp |
| gem7 | Emerald Eye | sa-item-gem7 | games/sands-of-qamar/media/item-gem7.webp |
| gem9 | Sapphire Heart | sa-item-gem9 | games/sands-of-qamar/media/item-gem9.webp |
| scimitar | Moon Scimitar | sa-item-scimitar | games/sands-of-qamar/media/item-scimitar.webp |
| lamp | Spirit Lamp | sa-icon-djinn | games/sands-of-qamar/media/icon-djinn.webp |
| silk | Shadow Silk | sa-good-silk | games/sands-of-qamar/media/good-silk.webp |
| trophy | Loop Trophy | sa-ui-trophy | games/sands-of-qamar/media/ui-trophy.webp |
| stool | Step Stool | dk-stepstool | games/doorkick-dungeon/cards/stepstool.webp |
| bucket | Iron Bucket | dk-bucket | games/doorkick-dungeon/cards/bucket.webp |
| b_crown | Cracked Crown | dk-l6 | games/doorkick-dungeon/cards/l6.webp |
| b_glass | Sand Glass | sa-icon-speed | games/sands-of-qamar/media/icon-speed.webp |
| b_mask | Grinning Mask | dk-hexmirror | games/doorkick-dungeon/cards/hexmirror.webp |
| b_tome | Thick Tome | dk-l5 | games/doorkick-dungeon/cards/l5.webp |
| b_coffer | Golden Coffer | dk-pile-treasure | games/doorkick-dungeon/media/pile-treasure.webp |
| b_idol | Stone Heart | sa-icon-star | games/sands-of-qamar/media/icon-star.webp |
| b_bell | Cursed Bell | sa-icon-sound | games/sands-of-qamar/media/icon-sound.webp |

## Heroes
| id | name | picture | source |
|---|---|---|---|
| K | Bram Ironvow | dk-warrior | games/doorkick-dungeon/cards/warrior.webp |
| R | Sylra Thornwind | dk-elf | games/doorkick-dungeon/cards/elf.webp |
| M | Oswin Ashgrave | dk-wizard | games/doorkick-dungeon/cards/wizard.webp |
| T | Nix Halfpenny | dk-thief | games/doorkick-dungeon/cards/thief.webp |

## Cast portraits
| id | name | picture | source |
|---|---|---|---|
| morwen | Old Morwen | dk-camp-morwen | games/doorkick-dungeon/media/camp-morwen.webp |
| pip | Pip | dk-camp-pip | games/doorkick-dungeon/media/camp-pip.webp |
| tansy | Tansy | dk-camp-tansy | games/doorkick-dungeon/media/camp-tansy.webp |
| wrenna | Wrenna | dk-camp-wrenna | games/doorkick-dungeon/media/camp-wrenna.webp |
| hobb | Hobb | dk-camp-hobb | games/doorkick-dungeon/media/camp-hobb.webp |
| grub | Grub | dk-camp-grub | games/doorkick-dungeon/media/camp-grub.webp |
| bodkin | Bodkin | dk-camp-bodkin | games/doorkick-dungeon/media/camp-bodkin.webp |
| archivist | The Archivist | dk-dread | games/doorkick-dungeon/cards/dread.webp |

## Events
| id | name | picture | source |
|---|---|---|---|
| well | The Wishing Well | sa-glyph-lake | games/sands-of-qamar/media/glyph-lake.webp |
| shrine | Shrine of Loops | sa-glyph-sacred | games/sands-of-qamar/media/glyph-sacred.webp |
| peddler | Pip's Back Alley | sa-icon-coin | games/sands-of-qamar/media/icon-coin.webp |
| library | Burnt Library | dk-l5 | games/doorkick-dungeon/cards/l5.webp |
| gamble | Bodkin's Dice | dk-weighted | games/doorkick-dungeon/cards/weighted.webp |
| chest | Trapped Chest | dk-pile | games/doorkick-dungeon/cards/pile.webp |
| forge | Wrenna's Forge | dk-shinhammer | games/doorkick-dungeon/cards/shinhammer.webp |
| mirror | The Long Mirror | dk-hexmirror | games/doorkick-dungeon/cards/hexmirror.webp |
| feast | Goblin Feast | dk-sandwich | games/doorkick-dungeon/cards/sandwich.webp |
| archive | An Archivist Page | dk-title | games/doorkick-dungeon/cards/title.webp |
| beggar | Old Beggar | dk-halfling | games/doorkick-dungeon/cards/halfling.webp |
| spring | Hot Spring | sa-tile-oasis | games/sands-of-qamar/media/tile-oasis.webp |
| duel | Masked Duelist | dk-swash | games/doorkick-dungeon/cards/swash.webp |
| idol | Golden Idol | sa-good-gold | games/sands-of-qamar/media/good-gold.webp |
| lostpage | Lost Page | sa-icon-rules | games/sands-of-qamar/media/icon-rules.webp |
| fountain | Fountain of Echoes | sa-glyph-oasis | games/sands-of-qamar/media/glyph-oasis.webp |
