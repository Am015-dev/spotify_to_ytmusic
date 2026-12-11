/* Eternal Decks: all content as plain data (DOM-free, node-safe).
   Card ops DSL (engine.js parses it): ops split by ';'
     dmg N[xH]   attack target N damage H times      aoe N[xH] all enemies     rnd N[xH] random enemy per hit
     blk N       gain block                           draw N / en N / heal N / lose N (lose HP) / gold N
     ap S N      apply status S to target              apa S N all enemies       me S N  status on self
     add ID N    add N copies of card ID to hand       copy  copy of this card into discard
     dmgblk      deal damage equal to your block       dblblk double your block  dblmight double your Might
     combo N     deal N per card played before it this turn     bonus S N  +N damage if target has S
     mulven N    multiply target Venom by N            burnx N   multiply target Burn by N
     burntick    target takes its Burn now             burnall   every enemy takes its Burn now
     dmgven      damage equal to target Venom          dmgdeck   damage equal to cards in draw pile
     feed N      if this kills, +N max HP              leech     heal unblocked damage dealt
     grow N      this card deals +N each time played   shrink N  this card deals -N each time played
     disc N      discard N random cards                up [N]    upgrade N random cards in hand   upall  upgrade every card this fight
     x           exhaust                               ret       retain (stays in hand)           unplay  cannot be played
   Card: [id, name, hero K/R/M/T/N/X, type atk/skl/pow/sts/cur, cost, rarity s/c/u/r/t, ops, upgraded ops (or '+cost N'), art]  */
var ED_DATA = (function () {
  var HEROES = {
    K: { id: 'K', name: 'Bram Ironvow', title: 'the Vowknight', art: 'dk-warrior', hp: 80, relic: 'oath', color: '#b8452e',
      keys: ['Might', 'Guard'], blurb: 'Big hits. Big shields.', deck: ['k_strike', 'k_strike', 'k_strike', 'k_strike', 'k_guard', 'k_guard', 'k_guard', 'k_bash'] },
    R: { id: 'R', name: 'Sylra Thornwind', title: 'the Ranger', art: 'dk-elf', hp: 72, relic: 'fang', color: '#4f8a3a',
      keys: ['Venom', 'Volley'], blurb: 'Poison them. Watch them wilt.', deck: ['r_strike', 'r_strike', 'r_strike', 'r_strike', 'r_dodge', 'r_dodge', 'r_dodge', 'r_dart'] },
    M: { id: 'M', name: 'Oswin Ashgrave', title: 'the Ember Mage', art: 'dk-wizard', hp: 76, relic: 'coal', color: '#d0662b',
      keys: ['Burn', 'Focus'], blurb: 'Set it alight. Let it spread.', deck: ['m_strike', 'm_strike', 'm_strike', 'm_kindle', 'm_guard', 'm_guard', 'm_guard', 'm_kindle'] },
    T: { id: 'T', name: 'Nix Halfpenny', title: 'the Cutpurse', art: 'dk-thief', hp: 68, relic: 'knuckle', color: '#6b5aa8',
      keys: ['Shiv', 'Combo'], blurb: 'Many small knives. Very fast.', deck: ['t_strike', 't_strike', 't_strike', 't_strike', 't_guard', 't_guard', 't_guard', 't_sand'] }
  };
  var C = [
    // ---- Vowknight
    ['k_strike', 'Strike', 'K', 'atk', 1, 's', 'dmg 6', 'dmg 9', 'dk-tapsword'],
    ['k_guard', 'Guard', 'K', 'skl', 1, 's', 'blk 5', 'blk 8', 'dk-amazon'],
    ['k_bash', 'Shield Bash', 'K', 'atk', 2, 's', 'dmg 8;ap exposed 2', 'dmg 10;ap exposed 3', 'dk-wall'],
    ['k_cleave', 'Cleave', 'K', 'atk', 1, 'c', 'aoe 8', 'aoe 11', 'dk-halberd'],
    ['k_heavy', 'Hammerfall', 'K', 'atk', 2, 'c', 'dmg 14', 'dmg 18', 'dk-shinhammer'],
    ['k_twin', 'Twin Cut', 'K', 'atk', 1, 'c', 'dmg 5x2', 'dmg 7x2', 'dk-double'],
    ['k_slam', 'Shield Slam', 'K', 'atk', 1, 'c', 'dmgblk', '+cost 0', 'dk-boulderitem'],
    ['k_rally', 'Rally Cry', 'K', 'skl', 1, 'c', 'blk 6;me might 1', 'blk 8;me might 1', 'dk-sousaphone'],
    ['k_iron', 'Iron Swing', 'K', 'atk', 1, 'c', 'dmg 5;blk 5', 'dmg 7;blk 7', 'dk-mace'],
    ['k_shrug', 'Shrug Off', 'K', 'skl', 1, 'c', 'blk 8;draw 1', 'blk 11;draw 1', 'dk-jerkin'],
    ['k_flare', 'Flare Up', 'K', 'atk', 0, 'c', 'dmg 6;copy', 'dmg 8;copy', 'dk-hotsauce'],
    ['k_taunt', 'Taunt', 'K', 'skl', 1, 'c', 'ap dazed 2;blk 4', 'ap dazed 3;blk 6', 'dk-l9'],
    ['k_pommel', 'Pommel', 'K', 'atk', 1, 'c', 'dmg 9;draw 1', 'dmg 10;draw 2', 'dk-cudgel'],
    ['k_warcry', 'War Cry', 'K', 'skl', 0, 'c', 'draw 2;x', 'draw 3;x', 'dk-courage'],
    ['k_oath', 'Blood Oath', 'K', 'skl', 0, 'u', 'lose 3;en 2', 'lose 3;en 3', 'dk-hugjuice'],
    ['k_nerve', 'Steel Nerve', 'K', 'skl', 0, 'u', 'me might 2;x', 'me might 3;x', 'dk-headband'],
    ['k_entrench', 'Entrench', 'K', 'skl', 2, 'u', 'dblblk', '+cost 1', 'dk-stepstool'],
    ['k_bulwark', 'Bulwark', 'K', 'pow', 2, 'u', 'me guard 1', '+cost 1', 'dk-pergola'],
    ['k_skin', 'Iron Skin', 'K', 'pow', 1, 'u', 'me armor 4', 'me armor 6', 'dk-moonsilver'],
    ['k_mail', 'Spiked Mail', 'K', 'pow', 1, 'u', 'me spikes 3', 'me spikes 5', 'dk-kneecaps'],
    ['k_fire', 'Inner Fire', 'K', 'pow', 1, 'u', 'me might 2', 'me might 3', 'dk-blazing'],
    ['k_upper', 'Uppercut', 'K', 'atk', 2, 'u', 'dmg 13;ap dazed 1;ap exposed 1', 'dmg 13;ap dazed 2;ap exposed 2', 'dk-stubby'],
    ['k_whirl', 'Whirlwind', 'K', 'atk', 2, 'u', 'aoe 5x3', 'aoe 7x3', 'dk-buzzsaw'],
    ['k_sentinel', 'Sentinel', 'K', 'skl', 1, 'u', 'blk 5;en 1', 'blk 8;en 1', 'dk-wallshield'],
    ['k_rampage', 'Rampage', 'K', 'atk', 1, 'u', 'dmg 8;grow 5', 'dmg 8;grow 8', 'dk-stompy'],
    ['k_disarm', 'Disarm', 'K', 'skl', 1, 'u', 'ap might -2;x', 'ap might -3;x', 'dk-hexrust'],
    ['k_wind', 'Second Wind', 'K', 'skl', 1, 'u', 'heal 6;x', 'heal 9;x', 'dk-sandwich'],
    ['k_trance', 'Battle Trance', 'K', 'pow', 3, 'r', 'me fury 2', '+cost 2', 'dk-furious'],
    ['k_bludgeon', 'Bludgeon', 'K', 'atk', 3, 'r', 'dmg 32', 'dmg 42', 'dk-boulder'],
    ['k_imperv', 'Unbreakable', 'K', 'skl', 2, 'r', 'blk 30;x', 'blk 40;x', 'dk-weighted'],
    ['k_feast', 'Feast', 'K', 'atk', 1, 'r', 'dmg 10;feed 3;x', 'dmg 12;feed 4;x', 'dk-snackstick'],
    ['k_reaper', 'Life Reaper', 'K', 'atk', 2, 'r', 'aoe 4;leech;x', 'aoe 5;leech;x', 'dk-rod'],
    ['k_jugg', 'Juggernaut', 'K', 'pow', 2, 'r', 'me jugg 5', 'me jugg 7', 'dk-dwarf'],
    ['k_offer', 'Offering', 'K', 'skl', 0, 'r', 'ether;lose 6;en 2;draw 3;x', 'ether;lose 6;en 2;draw 5;x', 'dk-favor'],
    ['k_pact', 'Burning Pact', 'K', 'skl', 1, 'u', 'exh 1;draw 2', 'exh 1;draw 3', 'dk-wildfire'],
    ['k_arms', 'Armaments', 'K', 'skl', 1, 'c', 'blk 5;up 1', 'blk 7;up 1', 'dk-l8'],
    ['k_limit', 'Limit Break', 'K', 'skl', 1, 'r', 'dblmight;x', 'dblmight', 'dk-genius'],
    // ---- Ranger
    ['r_strike', 'Arrow', 'R', 'atk', 1, 's', 'dmg 6', 'dmg 9', 'dk-longbow'],
    ['r_dodge', 'Dodge', 'R', 'skl', 1, 's', 'blk 5', 'blk 8', 'dk-flipflops'],
    ['r_dart', 'Venom Dart', 'R', 'atk', 1, 's', 'dmg 4;ap venom 3', 'dmg 5;ap venom 5', 'dk-dart'],
    ['r_volley', 'Volley', 'R', 'atk', 1, 'c', 'rnd 3x3', 'rnd 3x4', 'dk-pole'],
    ['r_quick', 'Quick Shot', 'R', 'atk', 0, 'c', 'dmg 4;draw 1', 'dmg 6;draw 1', 'dk-rapier'],
    ['r_snare', 'Snare', 'R', 'skl', 1, 'c', 'ap dazed 2;blk 4', 'ap dazed 3;blk 6', 'dk-fishing'],
    ['r_cloud', 'Toxic Cloud', 'R', 'skl', 1, 'c', 'apa venom 3', 'apa venom 4', 'dk-fizz'],
    ['r_flip', 'Backflip', 'R', 'skl', 1, 'c', 'blk 5;draw 2', 'blk 8;draw 2', 'dk-sneakers'],
    ['r_pierce', 'Piercing Shot', 'R', 'atk', 2, 'c', 'dmg 12;ap exposed 1', 'dmg 15;ap exposed 2', 'dk-hexrace'],
    ['r_twin', 'Twin Arrows', 'R', 'atk', 1, 'c', 'dmg 4x2', 'dmg 6x2', 'dk-twin'],
    ['r_sting', 'Thorn Sting', 'R', 'atk', 1, 'c', 'dmg 7;ap venom 2', 'dmg 9;ap venom 3', 'dk-ficus'],
    ['r_aim', 'Steady Aim', 'R', 'skl', 0, 'c', 'draw 2;disc 1', 'draw 3;disc 1', 'dk-l4'],
    ['r_leap', 'Leap', 'R', 'skl', 1, 'c', 'blk 9', 'blk 12', 'dk-kneepads'],
    ['r_hawk', 'Hawk Dive', 'R', 'atk', 1, 'c', 'dmg 9', 'dmg 12', 'dk-skygrif'],
    ['r_cat', 'Catalyst', 'R', 'skl', 1, 'u', 'mulven 2;x', 'mulven 3;x', 'dk-sour'],
    ['r_miasma', 'Noxious Air', 'R', 'pow', 1, 'u', 'me miasma 1', 'me miasma 2', 'dk-garlic'],
    ['r_envenom', 'Envenom', 'R', 'pow', 2, 'u', 'me envenom 1', '+cost 1', 'dk-hexrotten'],
    ['r_foot', 'Footwork', 'R', 'pow', 1, 'u', 'me grit 2', 'me grit 3', 'dk-leggings'],
    ['r_rain', 'Arrow Rain', 'R', 'atk', 2, 'u', 'aoe 6x2', 'aoe 8x2', 'dk-hexgust'],
    ['r_rico', 'Ricochet', 'R', 'atk', 1, 'u', 'rnd 2x4;apa venom 1', 'rnd 3x4;apa venom 1', 'dk-swash'],
    ['r_camo', 'Camouflage', 'R', 'skl', 1, 'u', 'blk 7;me grit 1', 'blk 9;me grit 1', 'dk-cloak'],
    ['r_trap', 'Spike Trap', 'R', 'skl', 1, 'u', 'me spikes 4', 'me spikes 6', 'dk-grater'],
    ['r_mark', 'Mark Prey', 'R', 'skl', 1, 'u', 'ap exposed 3;draw 1', 'ap exposed 4;draw 1', 'dk-hexid'],
    ['r_wild', 'Wild Shot', 'R', 'atk', 0, 'u', 'rnd 5', 'rnd 8', 'dk-wildfire'],
    ['r_balm', 'Herbal Balm', 'R', 'skl', 1, 'u', 'heal 5;x', 'heal 8;x', 'dk-water'],
    ['r_adren', 'Adrenaline', 'R', 'skl', 0, 'u', 'en 1;draw 2;x', 'en 2;draw 2;x', 'dk-cizzy'],
    ['r_burst', 'Venom Burst', 'R', 'atk', 1, 'u', 'dmgven', '+cost 0', 'dk-paste'],
    ['r_bloom', 'Plague Bloom', 'R', 'skl', 2, 'r', 'ap venom 10;x', 'ap venom 14;x', 'dk-hexrotten'],
    ['r_storm', 'Storm of Arrows', 'R', 'atk', 3, 'r', 'rnd 4x8', 'rnd 5x8', 'dk-hexcrisis'],
    ['r_eye', 'Eagle Eye', 'R', 'pow', 2, 'r', 'inn;me insight 1', '+cost 1', 'dk-lantern'],
    ['r_shadow', 'Shadow Step', 'R', 'pow', 1, 'r', 'me echoblk 1', 'me echoblk 2', 'dk-vanish'],
    ['r_bulls', 'Bullseye', 'R', 'atk', 2, 'r', 'dmg 20;ap exposed 2', 'dmg 26;ap exposed 3', 'dk-l5'],
    ['r_shade', 'Nightshade', 'R', 'pow', 2, 'r', 'me venomup 1', '+cost 1', 'dk-snooze'],
    ['r_rot', 'Rot Harvest', 'R', 'atk', 1, 'r', 'aoe 3;apa venom 5;x', 'aoe 5;apa venom 7;x', 'dk-pile'],
    ['r_heart', 'Wild Heart', 'R', 'pow', 2, 'r', 'me might 2;me grit 2', 'me might 3;me grit 3', 'dk-hexhen'],
    // ---- Ember Mage (djinn and arcane art)
    ['m_strike', 'Spark', 'M', 'atk', 1, 's', 'dmg 6', 'dmg 9', 'sa-djinn-amir'],
    ['m_guard', 'Ward', 'M', 'skl', 1, 's', 'blk 6', 'blk 9', 'sa-djinn-burhan'],
    ['m_kindle', 'Kindle', 'M', 'atk', 1, 's', 'dmg 4;ap burn 5', 'dmg 5;ap burn 7', 'sa-djinn-dalil'],
    ['m_fireball', 'Fireball', 'M', 'atk', 2, 'c', 'dmg 10;ap burn 3', 'dmg 13;ap burn 4', 'sa-djinn-dukkan'],
    ['m_wave', 'Flame Wave', 'M', 'atk', 1, 'c', 'aoe 3;apa burn 2', 'aoe 4;apa burn 3', 'sa-djinn-fath'],
    ['m_bolt', 'Arc Bolt', 'M', 'atk', 1, 'c', 'dmg 8', 'dmg 11', 'sa-djinn-ghulam'],
    ['m_frost', 'Frost Shield', 'M', 'skl', 1, 'c', 'blk 8;ap dazed 1', 'blk 11;ap dazed 2', 'dk-frosty'],
    ['m_study', 'Study', 'M', 'skl', 1, 'c', 'ret;draw 2', 'ret;draw 3', 'dk-l1'],
    ['m_cinder', 'Cinder Spray', 'M', 'atk', 0, 'c', 'rnd 3x2', 'rnd 4x2', 'sa-djinn-hafiz'],
    ['m_focus', 'Concentrate', 'M', 'skl', 1, 'c', 'me focus 1;draw 1;disc 1', 'me focus 2;draw 2;disc 1', 'sa-djinn-harith'],
    ['m_smolder', 'Smolder', 'M', 'skl', 0, 'c', 'ap burn 3', 'ap burn 5', 'sa-djinn-hikma'],
    ['m_barrier', 'Mana Barrier', 'M', 'skl', 2, 'c', 'blk 13', 'blk 17', 'sa-djinn-jamal'],
    ['m_scorch', 'Scorch', 'M', 'atk', 1, 'c', 'dmg 5;ap burn 2', 'dmg 7;ap burn 3', 'sa-djinn-jawhar'],
    ['m_zap', 'Zap', 'M', 'atk', 1, 'c', 'dmg 5;draw 1', 'dmg 7;draw 1', 'sa-djinn-khanjar'],
    ['m_inferno', 'Inferno', 'M', 'atk', 2, 'u', 'aoe 6;apa burn 4', 'aoe 8;apa burn 5', 'sa-djinn-majlis'],
    ['m_pyre', 'Pyre Heart', 'M', 'pow', 1, 'u', 'me pyre 1', 'me pyre 2', 'sa-djinn-nakhla'],
    ['m_ember', 'Ever-Ember', 'M', 'pow', 2, 'u', 'me kindle 1', 'me kindle 2', 'sa-djinn-nuraya'],
    ['m_flash', 'Flashfire', 'M', 'skl', 1, 'u', 'burnx 2;x', 'burnx 2', 'sa-djinn-qasra'],
    ['m_mirror', 'Mirror Ward', 'M', 'skl', 1, 'u', 'blk 6;me spikes 2', 'blk 8;me spikes 3', 'dk-hexmirror'],
    ['m_meteor', 'Meteor', 'M', 'atk', 3, 'u', 'dmg 24;ap burn 6', 'dmg 30;ap burn 8', 'sa-djinn-qirsh'],
    ['m_surge', 'Mana Surge', 'M', 'skl', 0, 'u', 'en 2;x', 'en 3;x', 'sa-djinn-rawda'],
    ['m_chain', 'Chain Lightning', 'M', 'atk', 2, 'u', 'rnd 4x4', 'rnd 5x4', 'sa-djinn-ruya'],
    ['m_ignite', 'Ignite', 'M', 'skl', 1, 'u', 'burntick', '+cost 0', 'sa-djinn-sadim'],
    ['m_runes', 'Rune Circle', 'M', 'pow', 1, 'u', 'me armor 3', 'me armor 5', 'sa-djinn-sana'],
    ['m_mind', 'Arcane Mind', 'M', 'pow', 1, 'u', 'me insight 1', '+cost 0', 'dk-zaphat'],
    ['m_blink', 'Blink', 'M', 'skl', 0, 'u', 'blk 4;draw 1', 'blk 6;draw 1', 'sa-djinn-sirra'],
    ['m_haze', 'Heat Haze', 'M', 'skl', 1, 'u', 'apa dazed 1;apa exposed 1', 'apa dazed 2;apa exposed 1', 'sa-djinn-suqra'],
    ['m_storm', 'Firestorm', 'M', 'pow', 3, 'r', 'me kindle 3', '+cost 2', 'sa-djinn-tamuz'],
    ['m_over', 'Overload', 'M', 'skl', 1, 'r', 'en 3;lose 4;x', 'en 4;lose 4;x', 'sa-djinn-tariq'],
    ['m_starfall', 'Starfall', 'M', 'atk', 2, 'r', 'ether;aoe 14;x', 'ether;aoe 18;x', 'sa-djinn-wahha'],
    ['m_spring', 'Mana Spring', 'M', 'pow', 1, 'r', 'me surge 1', '+cost 0', 'sa-djinn-wazira'],
    ['m_combust', 'Combust', 'M', 'atk', 1, 'r', 'burnall', 'burnall;draw 1', 'sa-djinn-zarifa'],
    ['m_fold', 'Time Fold', 'M', 'skl', 2, 'r', 'draw 4;en 2;x', '+cost 1', 'dk-hexlvl'],
    ['m_echo', 'Echo Spell', 'M', 'pow', 2, 'r', 'me echo 1', '+cost 1', 'dk-cleric'],
    ['m_hell', 'Hellfire', 'M', 'atk', 2, 'r', 'apa burn 10;x', 'apa burn 14;x', 'dk-inferno'],
    // ---- Cutpurse
    ['t_strike', 'Stab', 'T', 'atk', 1, 's', 'dmg 6', 'dmg 9', 'dk-shiv'],
    ['t_guard', 'Duck', 'T', 'skl', 1, 's', 'blk 5', 'blk 8', 'dk-bucket'],
    ['t_sand', 'Pocket Sand', 'T', 'skl', 1, 's', 'ap dazed 1;add shiv 1', 'ap dazed 2;add shiv 2', 'dk-notmine'],
    ['t_fan', 'Blade Fan', 'T', 'skl', 1, 'c', 'add shiv 3', 'add shiv 4', 'sa-thief-assassin'],
    ['t_slice', 'Slice', 'T', 'atk', 0, 'c', 'dmg 5', 'dmg 8', 'dk-rascal'],
    ['t_flurry', 'Flurry', 'T', 'atk', 1, 'c', 'dmg 2x4', 'dmg 3x4', 'sa-item-scimitar'],
    ['t_finish', 'Finisher', 'T', 'atk', 1, 'c', 'combo 3', 'combo 4', 'sa-thief-elder'],
    ['t_pocket', 'Pickpocket', 'T', 'atk', 1, 'c', 'dmg 7;gold 5', 'dmg 9;gold 8', 'dk-borrow'],
    ['t_smoke', 'Smokebomb', 'T', 'skl', 1, 'c', 'blk 6;ap dazed 1', 'blk 8;ap dazed 2', 'sa-thief-vizier'],
    ['t_acro', 'Acrobatics', 'T', 'skl', 1, 'c', 'draw 3;disc 1', 'draw 4;disc 1', 'dk-halfling'],
    ['t_trip', 'Trip', 'T', 'atk', 1, 'c', 'dmg 6;ap exposed 2', 'dmg 8;ap exposed 3', 'dk-hexsock'],
    ['t_dash', 'Dash', 'T', 'atk', 2, 'c', 'dmg 10;blk 10', 'dmg 13;blk 13', 'sa-thief-merchant'],
    ['t_sneak', 'Sneak', 'T', 'skl', 0, 'c', 'blk 4', 'blk 7', 'sa-thief-builder'],
    ['t_cheap', 'Cheap Shot', 'T', 'atk', 1, 'c', 'dmg 5;ap dazed 1', 'dmg 7;ap dazed 2', 'dk-hexgrab'],
    ['t_sheath', 'Hidden Sheath', 'T', 'pow', 1, 'u', 'me quiver 1', 'me quiver 2', 'sa-thief-artisan'],
    ['t_flow', 'Flow State', 'T', 'pow', 1, 'u', 'me flow 1', '+cost 0', 'dk-hexsex'],
    ['t_whet', 'Whetstone', 'T', 'pow', 1, 'u', 'me edge 2', 'me edge 3', 'dk-l7'],
    ['t_evis', 'Eviscerate', 'T', 'atk', 3, 'u', 'dmg 7x3', 'dmg 9x3', 'dk-double'],
    ['t_plan', 'Plan Ahead', 'T', 'skl', 1, 'u', 'ret;en 1;draw 1', 'ret;en 1;draw 2', 'dk-title'],
    ['t_cloak', 'Cloak and Dagger', 'T', 'skl', 1, 'u', 'blk 6;add shiv 1', 'blk 6;add shiv 2', 'dk-hexcls'],
    ['t_ambush', 'Ambush', 'T', 'atk', 1, 'u', 'dmg 6;bonus dazed 6', 'dmg 8;bonus dazed 8', 'dk-loophole'],
    ['t_knives', 'Knife Storm', 'T', 'atk', 2, 'u', 'aoe 4x2;add shiv 1', 'aoe 6x2;add shiv 1', 'dk-hexbig'],
    ['t_powder', 'Blinding Powder', 'T', 'skl', 1, 'u', 'apa dazed 2', 'apa dazed 3', 'dk-tiny'],
    ['t_parry', 'Parry', 'T', 'skl', 1, 'u', 'blk 10', 'blk 14', 'dk-dame'],
    ['t_bag', 'Loot Bag', 'T', 'skl', 1, 'u', 'gold 15;x', 'gold 25;x', 'sa-good-gold'],
    ['t_back', 'Backstab', 'T', 'atk', 0, 'u', 'dmg 11;x', 'dmg 15;x', 'dk-mixed'],
    ['t_mark', 'Shadow Mark', 'T', 'skl', 1, 'u', 'ap exposed 2;ap dazed 2', 'ap exposed 3;ap dazed 3', 'dk-hextax'],
    ['t_storm', 'Blade Storm', 'T', 'skl', 2, 'r', 'add shiv 6', 'add shiv 8', 'dk-pixie'],
    ['t_veil', 'Night Veil', 'T', 'pow', 2, 'r', 'me echoblk 2', 'me echoblk 3', 'dk-uninvited'],
    ['t_finale', 'Grand Finale', 'T', 'atk', 0, 'r', 'combo 6;x', 'combo 8;x', 'dk-balloons'],
    ['t_glass', 'Glass Knife', 'T', 'atk', 1, 'r', 'dmg 8x2;shrink 2', 'dmg 12x2;shrink 2', 'dk-hexmirror'],
    ['t_rush', 'Rush', 'T', 'skl', 0, 'r', 'en 2;draw 2;x', 'en 2;draw 3;x', 'dk-l2'],
    ['t_heist', 'Grand Heist', 'T', 'atk', 2, 'r', 'dmg 15;gold 25;x', 'dmg 20;gold 35;x', 'dk-heist'],
    ['t_cuts', 'Thousand Cuts', 'T', 'pow', 2, 'r', 'me cuts 1', 'me cuts 2', 'dk-parrot'],
    ['t_belt', 'Shuriken Belt', 'T', 'pow', 2, 'r', 'inn;me might 1;me quiver 1', '+cost 1', 'dk-antler'],
    // ---- neutral (shop, events)
    ['n_kick', 'Swift Kick', 'N', 'atk', 0, 'c', 'dmg 3;draw 1', 'dmg 5;draw 1', 'dk-sneakers'],
    ['n_band', 'Bandage', 'N', 'skl', 0, 'c', 'heal 4;x', 'heal 6;x', 'sa-good-silk'],
    ['n_flash', 'Flashbang', 'N', 'skl', 0, 'c', 'apa dazed 1;x', 'apa dazed 2;x', 'sa-item-lamp'],
    ['n_trip', 'Tripwire', 'N', 'skl', 0, 'c', 'ap exposed 2;x', 'ap exposed 3;x', 'sa-item-flute'],
    ['n_mind', 'Clear Mind', 'N', 'skl', 0, 'c', 'draw 2;x', 'draw 3;x', 'sa-good-papyrus'],
    ['n_instinct', 'Good Instincts', 'N', 'skl', 0, 'c', 'blk 6', 'blk 9', 'sa-item-talisman'],
    ['n_entrance', 'Grand Entrance', 'N', 'atk', 2, 'u', 'aoe 8;x', 'aoe 12;x', 'dk-gargantuan'],
    ['n_fate', 'Hand of Fate', 'N', 'skl', 0, 'u', 'up 1;draw 1', 'up 2;draw 1', 'sa-icon-cards'],
    ['n_ascend', 'Ascend', 'N', 'skl', 2, 'r', 'upall;x', '+cost 1', 'sa-item-gem9'],
    ['n_jack', 'Jack of All', 'N', 'skl', 0, 'u', 'rnd 4;blk 4', 'rnd 6;blk 6', 'sa-item-horn'],
    ['n_bite', 'Bite', 'N', 'atk', 1, 'c', 'dmg 7;heal 2', 'dmg 8;heal 3', 'dk-hellmouse'],
    ['n_shard', 'Metal Shard', 'N', 'pow', 1, 'u', 'me armor 3', 'me armor 4', 'sa-good-ivory'],
    ['n_blind', 'Blind', 'N', 'skl', 0, 'c', 'ap dazed 2', 'apa dazed 2', 'sa-item-carpet'],
    ['n_mindblast', 'Mind Blast', 'N', 'atk', 2, 'r', 'dmgdeck', '+cost 1', 'sa-good-fakir'],
    ['n_map', 'Secret Map', 'N', 'skl', 0, 'u', 'inn;draw 1;en 1;x', 'inn;draw 2;en 1;x', 'sa-good-pottery'],
    ['n_purge', 'Purge', 'N', 'skl', 0, 'u', 'exh 1;x', 'exh 2;x', 'dk-water'],
    ['n_dark', 'Dark Pact', 'N', 'skl', 1, 'r', 'inn;exh 1;en 2;x', 'inn;exh 1;en 3;x', 'dk-hexsex'],
    ['n_bravado', 'Bravado', 'N', 'pow', 0, 'u', 'me spikes 2', 'me spikes 3', 'sa-item-gem7'],
    // ---- tokens, statuses, curses
    ['shiv', 'Shiv', 'X', 'atk', 0, 't', 'dmg 3;x', 'dmg 5;x', 'dk-shiv'],
    ['wound', 'Wound', 'X', 'sts', 0, 't', 'unplay', 'unplay', 'dk-hexrust'],
    ['dizzy', 'Dizzy', 'X', 'sts', 0, 't', 'unplay;ether', 'unplay;ether', 'dk-snooze'],
    ['scald', 'Scald', 'X', 'sts', 0, 't', 'unplay;scald 2', 'unplay;scald 2', 'dk-hotsauce'],
    ['doubt', 'Doubt', 'X', 'cur', 0, 't', 'unplay;doubt', 'unplay;doubt', 'dk-hexcrisis'],
    ['regret', 'Regret', 'X', 'cur', 0, 't', 'unplay', 'unplay', 'dk-sour'],
    ['clumsy', 'Clumsy', 'X', 'cur', 0, 't', 'unplay;ether', 'unplay;ether', 'dk-kneecaps'],
    ['injury', 'Old Injury', 'X', 'cur', 0, 't', 'unplay', 'unplay', 'dk-hexid']
  ];
  var CARDS = {};
  C.forEach(function (c) { CARDS[c[0]] = { id: c[0], name: c[1], hero: c[2], type: c[3], cost: c[4], rar: c[5], ops: c[6], up: c[7], art: c[8] }; });

  // ---- statuses: kind b = buff, d = debuff; tick = what happens each turn
  var STATUS = {
    might: { n: 'Might', k: 'b', d: 'Attacks deal +1 per stack.' }, grit: { n: 'Grit', k: 'b', d: 'Block cards give +1 per stack.' },
    guard: { n: 'Guard', k: 'b', d: 'Block stays between turns.' }, armor: { n: 'Armor', k: 'b', d: 'Gain this much Block each turn end.' },
    spikes: { n: 'Spikes', k: 'b', d: 'Attackers take this much damage.' }, fury: { n: 'Fury', k: 'b', d: 'Gain this much Might each turn.' },
    jugg: { n: 'Juggernaut', k: 'b', d: 'Gaining Block hits a random foe.' }, miasma: { n: 'Miasma', k: 'b', d: 'Each turn, all foes gain Venom.' },
    envenom: { n: 'Envenom', k: 'b', d: 'Hits that wound add this much Venom.' }, insight: { n: 'Insight', k: 'b', d: 'Draw this many extra each turn.' },
    echoblk: { n: 'Afterimage', k: 'b', d: 'Each card you play gives Block.' }, venomup: { n: 'Nightshade', k: 'b', d: 'Venom you apply is stronger.' },
    focus: { n: 'Focus', k: 'b', d: 'Burn you apply is stronger.' }, pyre: { n: 'Pyre', k: 'b', d: 'Burn you apply is stronger.' },
    kindle: { n: 'Kindle', k: 'b', d: 'Each turn, all foes gain Burn.' }, surge: { n: 'Surge', k: 'b', d: 'Gain this much Energy each turn.' },
    echo: { n: 'Echo', k: 'b', d: 'First attack each turn plays twice.' }, quiver: { n: 'Quiver', k: 'b', d: 'Gain Shivs each turn.' },
    flow: { n: 'Flow', k: 'b', d: 'Every third card draws a card.' }, edge: { n: 'Edge', k: 'b', d: 'Shivs deal this much more.' },
    cuts: { n: 'Cuts', k: 'b', d: 'Each card played hits all foes.' }, regen: { n: 'Regen', k: 'b', d: 'Heal this much each turn.' },
    enrage: { n: 'Enrage', k: 'b', d: 'Gains Might when you play skills.' }, shell: { n: 'Shell', k: 'b', d: 'Takes at most 12 damage per hit.' },
    dazed: { n: 'Dazed', k: 'd', d: 'Deals 25% less attack damage. 1 less each turn.' }, exposed: { n: 'Exposed', k: 'd', d: 'Takes 50% more attack damage. 1 less each turn.' },
    frail: { n: 'Frail', k: 'd', d: 'Gains 25% less Block. 1 less each turn.' }, venom: { n: 'Venom', k: 'd', d: 'Loses this much HP each turn, then 1 less.' },
    burn: { n: 'Burn', k: 'd', d: 'Takes this much at turn end, then loses a third.' }
  };

  // ---- enemies: moves {n, a dmg, x hits, b block, buf {}, dbf {}, add card id, heal}; pat 'cyc' or 'rnd'
  var E = [
    // act 1 normals
    ['rat', 'Cellar Rat', 'dk-hellmouse', 1, 'n', [12, 15], 'rnd', [{ n: 'Bite', a: 5 }, { n: 'Gnaw', a: 3, dbf: { exposed: 1 } }]],
    ['slugs', 'Slime Slugs', 'dk-slugs', 1, 'n', [18, 22], 'cyc', [{ n: 'Slap', a: 6 }, { n: 'Ooze', a: 3, b: 5 }]],
    ['toads', 'Bog Toads', 'dk-toads', 1, 'n', [16, 20], 'cyc', [{ n: 'Spit', a: 4, dbf: { dazed: 1 } }, { n: 'Croak', buf: { might: 1 } }, { n: 'Leap', a: 7 }]],
    ['mites', 'Ember Mites', 'dk-mites', 1, 'n', [10, 12], 'cyc', [{ n: 'Swarm', a: 2, x: 3 }, { n: 'Smolder', a: 4 }]],
    ['hound', 'Mange Hound', 'dk-hound', 1, 'n', [20, 24], 'cyc', [{ n: 'Howl', buf: { might: 2 } }, { n: 'Pounce', a: 7 }, { n: 'Bite', a: 5 }]],
    ['gnawers', 'Gravegnawers', 'dk-gnawers', 1, 'n', [24, 28], 'rnd', [{ n: 'Claw', a: 7 }, { n: 'Feast', b: 6, heal: 4 }]],
    ['goblin', 'Goblin Cutter', 'dk-hexsmall', 1, 'n', [18, 22], 'cyc', [{ n: 'Slash', a: 6 }, { n: 'Dirty Cut', a: 3, add: 'wound' }]],
    ['imp', 'Fire Imp', 'dk-imp', 1, 'n', [14, 16], 'cyc', [{ n: 'Taunt', dbf: { exposed: 1 } }, { n: 'Firebolt', a: 7 }]],
    ['duckbill', 'Duckbill Brute', 'dk-duckbill', 1, 'n', [26, 30], 'cyc', [{ n: 'Grunt', b: 8 }, { n: 'Smash', a: 10 }]],
    ['rooster', 'Rage Rooster', 'dk-rooster', 1, 'n', [15, 18], 'cyc', [{ n: 'Peck', a: 2, x: 4 }, { n: 'Strut', buf: { might: 1 }, b: 4 }]],
    // act 1 elites
    ['gooey', 'Gooey Shambler', 'dk-gooey', 1, 'e', [50, 55], 'cyc', [{ n: 'Splatter', a: 6, add: 'dizzy' }, { n: 'Slam', a: 12 }, { n: 'Absorb', b: 10, heal: 6 }]],
    ['hatmuncher', 'Hatmuncher', 'dk-hatmuncher', 1, 'e', [46, 50], 'cyc', [{ n: 'Roar', buf: { might: 3 } }, { n: 'Munch', a: 11 }, { n: 'Gulp', b: 8, heal: 6 }, { n: 'Munch', a: 11 }]],
    ['furious', 'Furious Flame', 'dk-furious', 1, 'e', [42, 46], 'cyc', [{ n: 'Blaze', a: 6, x: 2 }, { n: 'Flare', buf: { might: 2 } }, { n: 'Scorch', a: 10, add: 'scald' }]],
    // act 1 bosses
    ['troll', 'Grumblehide', 'dk-troll', 1, 'b', [120, 120], 'cyc', [{ n: 'Club', a: 14 }, { n: 'Roar', buf: { might: 3 }, b: 10 }, { n: 'Stomp', a: 6, x: 2, dbf: { dazed: 1 } }, { n: 'Crush', a: 22 }]],
    ['slobber', 'Mother Slobber', 'dk-slobber', 1, 'b', [130, 130], 'cyc', [{ n: 'Lick', a: 8, dbf: { frail: 2 } }, { n: 'Spew', a: 4, x: 3, add: 'dizzy' }, { n: 'Wallow', b: 14, heal: 8 }, { n: 'Belly Flop', a: 20 }]],
    ['pharaoh', 'The Gilded Mummy', 'dk-pharaoh', 1, 'b', [115, 115], 'cyc', [{ n: 'Curse', dbf: { dazed: 2, exposed: 2 } }, { n: 'Wrap', a: 12, b: 8 }, { n: 'Sandstorm', a: 5, x: 3 }, { n: 'Embalm', buf: { might: 2 }, heal: 10 }]],
    // act 2 normals
    ['prism', 'Jelly Prism', 'dk-pyramid', 2, 'n', [38, 44], 'cyc', [{ n: 'Engulf', a: 11 }, { n: 'Harden', b: 12 }, { n: 'Acid', a: 6, dbf: { frail: 2 } }]],
    ['lizards', 'Wig Lizards', 'dk-lizards', 2, 'n', [34, 38], 'cyc', [{ n: 'Objection', dbf: { dazed: 2 } }, { n: 'Verdict', a: 13 }, { n: 'Recess', b: 10 }]],
    ['ogres', 'Ogre Twins', 'dk-plusone', 2, 'n', [44, 50], 'cyc', [{ n: 'Double Punch', a: 7, x: 2 }, { n: 'Bellow', buf: { might: 2 } }]],
    ['porter', 'Goblin Porter', 'dk-porter', 2, 'n', [30, 34], 'cyc', [{ n: 'Swing Pack', a: 12 }, { n: 'Throw Junk', a: 5, add: 'wound' }]],
    ['sage', 'Goblin Sage', 'dk-nerd', 2, 'n', [26, 30], 'cyc', [{ n: 'Hex', dbf: { exposed: 2, frail: 1 } }, { n: 'Bolt', a: 10 }, { n: 'Chant', buf: { might: 2 }, b: 6 }]],
    ['slurper', 'Slurper', 'dk-slurper', 2, 'n', [40, 46], 'cyc', [{ n: 'Slurp', a: 9, heal: 5 }, { n: 'Spit', a: 4, x: 2 }]],
    ['sniffer', 'Bat Sniffer', 'dk-sniffer', 2, 'n', [28, 32], 'rnd', [{ n: 'Dive', a: 8 }, { n: 'Screech', dbf: { dazed: 1 }, a: 4 }]],
    ['dancer', 'Night Dancer', 'dk-poser', 2, 'n', [34, 38], 'cyc', [{ n: 'Twirl', b: 10, buf: { might: 1 } }, { n: 'Kiss of Night', a: 6, x: 2 }]],
    ['bones', 'Rattlebones', 'dk-rattle', 2, 'n', [30, 30], 'cyc', [{ n: 'Rattle', a: 5, x: 2 }, { n: 'Reassemble', heal: 12 }, { n: 'Bone Toss', a: 12 }]],
    ['mirrorimp', 'Mirror Imp', 'dk-mirrors', 2, 'n', [32, 36], 'cyc', [{ n: 'Reflect', b: 12, buf: { spikes: 3 } }, { n: 'Shard', a: 9 }]],
    ['wretches', 'Twin Wretches', 'dk-twins', 2, 'n', [36, 40], 'rnd', [{ n: 'Shove', a: 10 }, { n: 'Giggle', dbf: { frail: 2 }, a: 4 }]],
    // act 2 elites
    ['horde', 'Goblin Horde', 'dk-horde', 2, 'e', [80, 86], 'cyc', [{ n: 'Swarm', a: 3, x: 5 }, { n: 'Rally', buf: { might: 2 }, b: 12 }, { n: 'Trample', a: 18 }]],
    ['knight', 'Moonsilver Knight', 'dk-moonsilver', 2, 'e', [90, 96], 'cyc', [{ n: 'Shield Wall', b: 20 }, { n: 'Lance', a: 18 }, { n: 'Smite', a: 9, dbf: { exposed: 2 } }]],
    ['sirens', 'The Sirens', 'dk-sirens', 2, 'e', [76, 80], 'cyc', [{ n: 'Lullaby', dbf: { dazed: 2, frail: 2 }, add: 'dizzy' }, { n: 'Shriek', a: 7, x: 3 }, { n: 'Chorus', buf: { might: 3 }, heal: 10 }]],
    ['golem', 'Iron Boots', 'dk-stompy', 2, 'e', [100, 100], 'cyc', [{ n: 'Brace', b: 15, buf: { shell: 1 } }, { n: 'Stomp', a: 24 }, { n: 'Kick', a: 8, x: 2 }]],
    // act 2 bosses
    ['abbot', 'The Tentacled Abbot', 'dk-tentacles', 2, 'b', [220, 220], 'cyc', [{ n: 'Grasp', a: 8, x: 3 }, { n: 'Sermon', dbf: { dazed: 2, frail: 2 }, add: 'doubt' }, { n: 'Ink Wall', b: 25, buf: { might: 3 } }, { n: 'Crushing Coil', a: 30 }]],
    ['griffin', 'Stormgriffin', 'dk-skygrif', 2, 'b', [200, 200], 'cyc', [{ n: 'Gale', a: 6, x: 4 }, { n: 'Soar', b: 30 }, { n: 'Thunder Dive', a: 28, dbf: { exposed: 2 } }, { n: 'Screech', buf: { might: 4 }, dbf: { dazed: 2 } }]],
    ['cindermaw', 'Cindermaw', 'dk-inferno', 2, 'b', [210, 210], 'cyc', [{ n: 'Breath', a: 10, x: 2, add: 'scald' }, { n: 'Stoke', buf: { might: 3, regen: 5 } }, { n: 'Eruption', a: 32 }, { n: 'Ash Cloud', dbf: { dazed: 2 }, b: 20 }]],
    // act 3 normals
    ['lurker', 'Doorway Lurker', 'dk-uninvited', 3, 'n', [56, 62], 'cyc', [{ n: 'Ambush', a: 18 }, { n: 'Hide', b: 16 }, { n: 'Drag', a: 9, dbf: { frail: 2 } }]],
    ['leech', 'Grave Leech', 'dk-leech', 3, 'n', [52, 58], 'cyc', [{ n: 'Drain', a: 12, heal: 8 }, { n: 'Latch', a: 6, x: 2, dbf: { dazed: 1 } }]],
    ['hare', 'Blight Hare', 'dk-barfabunny', 3, 'n', [48, 52], 'cyc', [{ n: 'Retch', a: 8, add: 'scald' }, { n: 'Hop', a: 5, x: 3 }, { n: 'Blight', dbf: { exposed: 2, dazed: 2 } }]],
    ['pixie', 'Thief Pixie', 'dk-pixie', 3, 'n', [44, 48], 'cyc', [{ n: 'Swipe', a: 10 }, { n: 'Dust', dbf: { dazed: 2 }, b: 12 }, { n: 'Stab', a: 4, x: 4 }]],
    ['peddler', 'Bone Peddler', 'dk-pitchman', 3, 'n', [54, 58], 'cyc', [{ n: 'Hard Sell', a: 14 }, { n: 'Bad Deal', add: 'regret', dbf: { frail: 2 } }, { n: 'Bribe', b: 18, buf: { might: 3 } }]],
    ['sentinel', 'Deep Sentinel', 'dk-stubby', 3, 'n', [64, 70], 'cyc', [{ n: 'Brace', b: 20 }, { n: 'Hammer', a: 20 }, { n: 'Quake', a: 8, x: 2 }]],
    ['hexparrot', 'Hex Parrot', 'dk-parrot', 3, 'n', [40, 44], 'cyc', [{ n: 'Mimic', a: 7, x: 2 }, { n: 'Squawk', dbf: { dazed: 2, exposed: 1 } }, { n: 'Peck', a: 15 }]],
    ['pony', 'Nightmare Pony', 'dk-pony', 3, 'n', [58, 64], 'cyc', [{ n: 'Trample', a: 16 }, { n: 'Neigh', buf: { might: 3 }, b: 10 }, { n: 'Kick', a: 8, x: 2 }]],
    ['goose', 'Hex Goose', 'dk-hexgoose', 3, 'n', [46, 52], 'rnd', [{ n: 'Honk', dbf: { dazed: 2 }, a: 6 }, { n: 'Wing Beat', a: 6, x: 3 }, { n: 'Hiss', buf: { might: 2 } }]],
    // act 3 elites
    ['wyrm', 'Verdant Wyrm', 'dk-wyrm', 3, 'e', [140, 150], 'cyc', [{ n: 'Coil', b: 24, buf: { might: 3 } }, { n: 'Venom Fang', a: 16, dbf: { frail: 2 } }, { n: 'Thrash', a: 9, x: 3 }]],
    ['idol', 'Primordial Idol', 'dk-primordial', 3, 'e', [150, 150], 'cyc', [{ n: 'Awaken', buf: { might: 2, regen: 6 } }, { n: 'Stone Gaze', dbf: { dazed: 3, exposed: 2 } }, { n: 'Crush', a: 28 }]],
    ['heroes', 'The Fallen Pair', 'dk-mixed', 3, 'e', [130, 140], 'cyc', [{ n: 'Arrow and Axe', a: 12, x: 2 }, { n: 'Second Wind', heal: 20, b: 15 }, { n: 'Battle Song', buf: { might: 4 } }]],
    // act 3 boss: the villain
    ['archivist', 'The Archivist', 'dk-dread', 3, 'b', [320, 320], 'cyc', [{ n: 'Rewrite', dbf: { dazed: 2, frail: 2, exposed: 2 }, add: 'doubt' }, { n: 'Page Storm', a: 7, x: 5 }, { n: 'Unbind', b: 40, buf: { might: 4 } }, { n: 'Final Word', a: 40 }]]
  ];
  var ENEMIES = {};
  E.forEach(function (e) { ENEMIES[e[0]] = { id: e[0], name: e[1], art: e[2], act: e[3], kind: e[4], hp: e[5], pat: e[6], moves: e[7] }; });

  // encounters per act: easy (first 3 fights), hard, elite, boss
  var ENC = {
    1: { easy: [['rat'], ['slugs'], ['toads'], ['mites', 'mites'], ['imp'], ['rooster']],
      hard: [['hound'], ['gnawers'], ['goblin', 'rat'], ['duckbill'], ['toads', 'mites'], ['imp', 'rat'], ['slugs', 'goblin'], ['rooster', 'mites'], ['hound', 'rat']],
      elite: [['gooey'], ['hatmuncher'], ['furious']], boss: [['troll'], ['slobber'], ['pharaoh']] },
    2: { easy: [['prism'], ['lizards'], ['sniffer', 'sniffer'], ['bones'], ['sage']],
      hard: [['ogres'], ['porter', 'sage'], ['slurper'], ['dancer', 'sniffer'], ['mirrorimp', 'bones'], ['wretches'], ['prism', 'sniffer'], ['lizards', 'porter']],
      elite: [['horde'], ['knight'], ['sirens'], ['golem']], boss: [['abbot'], ['griffin'], ['cindermaw']] },
    3: { easy: [['lurker'], ['leech'], ['hexparrot', 'goose'], ['pixie']],
      hard: [['hare', 'pixie'], ['peddler', 'hexparrot'], ['sentinel'], ['pony', 'goose'], ['leech', 'hare'], ['lurker', 'pixie']],
      elite: [['wyrm'], ['idol'], ['heroes']], boss: [['archivist']] }
  };

  // ---- relics: when = pickup | combat (start of fight) | turn (start of each turn) | turn1 | endturn | kill | rest | win (after a fight) | passive
  var R = [
    ['oath', 'Oath Ring', 'dk-undoring', 's', 'win', 'heal 6', 'Heal 6 after each fight.'],
    ['fang', 'Viper Fang', 'sa-item-horn', 's', 'combat', 'apa venom 2', 'Fights start: foes gain 2 Venom.'],
    ['coal', 'Ember Coal', 'sa-item-lamp', 's', 'combat', 'apa burn 6;me focus 1', 'Fights start: foes get 6 Burn. +1 Focus.'],
    ['knuckle', 'Lucky Knuckle', 'dk-weighted', 's', 'combat', 'add shiv 2', 'Fights start: gain 2 Shivs.'],
    ['anchor', 'Iron Anchor', 'sh-icon-res-roof', 'c', 'combat', 'blk 10', 'Fights start: gain 10 Block.'],
    ['lantern', 'Loop Lantern', 'dk-lantern', 'c', 'turn1', 'en 1', 'First turn: +1 Energy.'],
    ['scroll', 'Old Scroll', 'sa-good-papyrus', 'c', 'turn1', 'draw 2', 'First turn: draw 2 more.'],
    ['vase', 'Clay Vase', 'sa-good-pottery', 'c', 'pickup', 'maxhp 8', '+8 max HP.'],
    ['purse', 'Fat Purse', 'sa-icon-basket', 'c', 'pickup', 'gold 120', 'Gain 120 gold.'],
    ['whet', 'Whet Stone', 'sa-good-ivory', 'c', 'combat', 'me might 1', 'Fights start: +1 Might.'],
    ['boots', 'Soft Boots', 'dk-flipflops', 'c', 'combat', 'me grit 1', 'Fights start: +1 Grit.'],
    ['bandana', 'Red Bandana', 'dk-headband', 'c', 'kill', 'en 1', 'Kill a foe: +1 Energy.'],
    ['garlic', 'Lucky Garlic', 'dk-garlic', 'c', 'combat', 'apa dazed 1', 'Fights start: foes are Dazed.'],
    ['fish', 'Dried Fish', 'sa-good-fish', 'c', 'rest', 'heal 10', 'Rest heals 10 more.'],
    ['wheat', 'Wheat Bundle', 'sa-good-wheat', 'c', 'win', 'heal 2', 'Heal 2 after each fight.'],
    ['ficus', 'Pocket Ficus', 'dk-ficus', 'u', 'turn', 'blk 2', 'Each turn: gain 2 Block.'],
    ['spice', 'Fire Spice', 'sa-good-spice', 'u', 'combat', 'me might 2;me dazed 1', 'Fights start: +2 Might, Dazed 1.'],
    ['talisman', 'Storm Talisman', 'sa-item-talisman', 'u', 'turn', 'rnd 3', 'Each turn: hit a foe for 3.'],
    ['gem5', 'Ruby Shard', 'sa-item-gem5', 'u', 'combat', 'apa exposed 1', 'Fights start: foes are Exposed.'],
    ['carpet', 'Flying Carpet', 'sa-item-carpet', 'u', 'pickup', 'maxhp 14', '+14 max HP.'],
    ['flute', 'Shepherd Flute', 'sa-item-flute', 'u', 'endturn', 'heal 1', 'Each turn end: heal 1.'],
    ['antler', 'Stag Antler', 'dk-antler', 'u', 'combat', 'me spikes 3', 'Fights start: 3 Spikes.'],
    ['jewels', 'Merchant Jewels', 'sa-good-jewels', 'u', 'passive', 'shop 25', 'Shops cost 25% less.'],
    ['balloons', 'Party Balloons', 'dk-balloons', 'u', 'passive', 'reward 1', 'Card rewards show 1 more.'],
    ['gem7', 'Emerald Eye', 'sa-item-gem7', 'r', 'passive', 'energy 1', '+1 Energy each turn.'],
    ['gem9', 'Sapphire Heart', 'sa-item-gem9', 'r', 'passive', 'draw 1', 'Draw 1 more each turn.'],
    ['scimitar', 'Moon Scimitar', 'sa-item-scimitar', 'r', 'combat', 'me might 3', 'Fights start: +3 Might.'],
    ['lamp', 'Spirit Lamp', 'sa-icon-djinn', 'r', 'combat', 'me regen 3', 'Fights start: Regen 3.'],
    ['silk', 'Shadow Silk', 'sa-good-silk', 'r', 'turn1', 'blk 14', 'First turn: gain 14 Block.'],
    ['trophy', 'Loop Trophy', 'sa-ui-trophy', 'r', 'kill', 'heal 3', 'Kill a foe: heal 3.'],
    ['stool', 'Step Stool', 'dk-stepstool', 'u', 'passive', 'rest 1', 'Rest sites also upgrade a card.'],
    ['bucket', 'Iron Bucket', 'dk-bucket', 'c', 'combat', 'blk 6;me grit 1', 'Fights start: 6 Block, +1 Grit.']
  ];
  var RELICS = {};
  R.forEach(function (r) { RELICS[r[0]] = { id: r[0], name: r[1], art: r[2], rar: r[3], when: r[4], ops: r[5], d: r[6] }; });

  // ---- events: who = cast id; each option ops (run-level): gold N, hp N (+/-), maxhp N, card rand|ID, relic, remove, upgrade, curse ID, fight elite
  var EVENTS = [
    { id: 'well', title: 'The Wishing Well', who: 'tansy', art: 'sa-glyph-lake', text: 'A coin for the well? It hums back.',
      opts: [{ t: 'Toss 30 gold', ops: 'gold -30;relic', need: 30 }, { t: 'Drink deep', ops: 'hp 12' }, { t: 'Walk on', ops: '' }] },
    { id: 'shrine', title: 'Shrine of Loops', who: 'morwen', art: 'sa-glyph-sacred', text: 'The shrine offers to sharpen a page.',
      opts: [{ t: 'Pray: upgrade a card', ops: 'upgrade' }, { t: 'Offer blood: 2 upgrades', ops: 'hp -8;upgrade;upgrade' }] },
    { id: 'peddler', title: 'Pip\'s Back Alley', who: 'pip', art: 'sa-icon-coin', text: 'Pip has a crate. No refunds.',
      opts: [{ t: 'Buy the crate: 50 gold', ops: 'gold -50;card rare', need: 50 }, { t: 'Swap a card for gold', ops: 'remove;gold 40' }, { t: 'Leave', ops: '' }] },
    { id: 'library', title: 'Burnt Library', who: 'hobb', art: 'dk-l5', text: 'Torn pages of the Eternal Deck lie here.',
      opts: [{ t: 'Read: gain a card', ops: 'card rand' }, { t: 'Rest among books', ops: 'hp 15' }] },
    { id: 'gamble', title: 'Bodkin\'s Dice', who: 'bodkin', art: 'dk-weighted', text: 'Double or nothing, friend?',
      opts: [{ t: 'Bet 40 gold', ops: 'gamble 40', need: 40 }, { t: 'No bet', ops: '' }] },
    { id: 'chest', title: 'Trapped Chest', who: 'grub', art: 'dk-pile', text: 'Grub swears it is not trapped.',
      opts: [{ t: 'Open it', ops: 'hp -6;relic' }, { t: 'Kick it open', ops: 'gold 60;curse clumsy' }, { t: 'Leave it', ops: '' }] },
    { id: 'forge', title: 'Wrenna\'s Forge', who: 'wrenna', art: 'dk-shinhammer', text: 'The fire is hot. Hand me a card.',
      opts: [{ t: 'Reforge: remove a card', ops: 'remove' }, { t: 'Temper: upgrade a card', ops: 'upgrade' }] },
    { id: 'mirror', title: 'The Long Mirror', who: 'morwen', art: 'dk-hexmirror', text: 'Your other self offers a trade.',
      opts: [{ t: 'Copy a card', ops: 'dupe' }, { t: 'Shatter it', ops: 'maxhp 6;curse regret' }] },
    { id: 'feast', title: 'Goblin Feast', who: 'grub', art: 'dk-sandwich', text: 'The goblins invite you to eat.',
      opts: [{ t: 'Eat everything', ops: 'maxhp 5;hp 10;curse doubt' }, { t: 'Eat a little', ops: 'hp 8' }] },
    { id: 'archive', title: 'An Archivist Page', who: 'archivist', art: 'dk-title', text: 'A page whispers your name.',
      opts: [{ t: 'Burn the page', ops: 'hp -5;card rare' }, { t: 'Keep it', ops: 'gold 35' }] },
    { id: 'beggar', title: 'Old Beggar', who: 'hobb', art: 'dk-halfling', text: 'Spare a coin? I can clean your deck.',
      opts: [{ t: 'Give 40 gold', ops: 'gold -40;remove', need: 40 }, { t: 'Shake hands', ops: 'card rand' }, { t: 'Ignore', ops: '' }] },
    { id: 'spring', title: 'Hot Spring', who: 'tansy', art: 'sa-tile-oasis', text: 'Steam rises from warm water.',
      opts: [{ t: 'Soak', ops: 'hp 20' }, { t: 'Fill a flask', ops: 'maxhp 4' }] },
    { id: 'duel', title: 'Masked Duelist', who: 'bodkin', art: 'dk-swash', text: 'A masked blade wants a quick duel.',
      opts: [{ t: 'Duel', ops: 'hp -10;card rare;gold 30' }, { t: 'Bow out', ops: '' }] },
    { id: 'idol', title: 'Golden Idol', who: 'pip', art: 'sa-good-gold', text: 'A golden idol on a pressure plate.',
      opts: [{ t: 'Grab and run', ops: 'gold 90;hp -12' }, { t: 'Leave it', ops: '' }] },
    { id: 'lostpage', title: 'Lost Page', who: 'morwen', art: 'sa-icon-rules', text: 'An Eternal page, glowing faintly.',
      opts: [{ t: 'Take it: upgrade 2', ops: 'upgrade;upgrade;curse injury' }, { t: 'Leave it', ops: 'hp 6' }] },
    { id: 'fountain', title: 'Fountain of Echoes', who: 'tansy', art: 'sa-glyph-oasis', text: 'Echoes ask you to forget.',
      opts: [{ t: 'Forget a curse', ops: 'uncurse' }, { t: 'Forget pain', ops: 'hp 10' }] }
  ];

  // ---- cast (story shell)
  var CAST = {
    morwen: { name: 'Old Morwen', art: 'dk-camp-morwen', role: 'Keeper of the Loop' },
    pip: { name: 'Pip', art: 'dk-camp-pip', role: 'Merchant' },
    tansy: { name: 'Tansy', art: 'dk-camp-tansy', role: 'Wanderer' },
    wrenna: { name: 'Wrenna', art: 'dk-camp-wrenna', role: 'Smith' },
    hobb: { name: 'Hobb', art: 'dk-camp-hobb', role: 'Scholar' },
    grub: { name: 'Grub', art: 'dk-camp-grub', role: 'Goblin cook' },
    bodkin: { name: 'Bodkin', art: 'dk-camp-bodkin', role: 'Gambler' },
    archivist: { name: 'The Archivist', art: 'dk-dread', role: 'Villain' }
  };

  // ---- meta unlocks (Embers): every core rule is on from run 1; levels add heroes and Eternal slots
  var UNLOCKS = [
    { lvl: 0, f: 'base', t: 'Three acts: fights, elites, rests, shops, events, chests.' },
    { lvl: 0, f: 'relics', t: 'Relics and potions: elites, chests and shops give them.' },
    { lvl: 0, f: 'upgrades', t: 'Upgrades: rest sites can sharpen a card.' },
    { lvl: 0, f: 'shop', t: 'Pip\'s shop on the map.' },
    { lvl: 0, f: 'events', t: 'Events: strangers on the road.' },
    { lvl: 2, f: 'hero_R', t: 'New hero: Sylra the Ranger.' },
    { lvl: 4, f: 'slot2', t: 'Eternal vault: bring 2 Eternal cards.' },
    { lvl: 6, f: 'hero_M', t: 'New hero: Oswin the Ember Mage.' },
    { lvl: 8, f: 'slot3', t: 'Eternal vault: bring 3 Eternal cards.' },
    { lvl: 10, f: 'hero_T', t: 'New hero: Nix the Cutpurse.' },
    { lvl: 15, f: 'slot4', t: 'Eternal vault: bring 4 Eternal cards.' }
  ];
  var LEVEL_EMBERS = function (l) { return Math.round(30 * l + 6 * l * l); };   // embers needed to reach level l

  var ASC = [
    'Elites appear more often.', 'Foes have 6% more HP.', 'Elites hit 10% harder.', 'Bosses have 8% more HP.', 'Rest heals 25%, not 30%.',
    'Start with 10% less HP.', 'Foes deal 1 more damage.', 'Start with a Doubt curse.', 'Less gold from fights.', 'Bosses hit 10% harder.'
  ];

  var ACH = [
    { id: 'first', n: 'First Loop', d: 'Finish your first run.' }, { id: 'act1', n: 'Troll Toppler', d: 'Beat an Act 1 boss.' },
    { id: 'act2', n: 'Deep Delver', d: 'Beat an Act 2 boss.' }, { id: 'win', n: 'Unbound', d: 'Defeat the Archivist.' },
    { id: 'asc5', n: 'Steep Climb', d: 'Win on Ascension 5.' }, { id: 'asc10', n: 'Eternal', d: 'Win on Ascension 10.' },
    { id: 'heroK', n: 'Vow Kept', d: 'Win with Bram.' }, { id: 'heroR', n: 'Thornwind', d: 'Win with Sylra.' },
    { id: 'heroM', n: 'Ashgrave', d: 'Win with Oswin.' }, { id: 'heroT', n: 'Halfpenny', d: 'Win with Nix.' },
    { id: 'big', n: 'Big Hit', d: 'Deal 50 in one hit.' }, { id: 'combo', n: 'Juggler', d: 'Play 10 cards in one turn.' },
    { id: 'venom', n: 'Plague', d: 'Stack 30 Venom on a foe.' }, { id: 'burn', n: 'Bonfire', d: 'Stack 30 Burn on a foe.' },
    { id: 'rich', n: 'Hoarder', d: 'Hold 400 gold.' }, { id: 'thin', n: 'Minimalist', d: 'Win with 12 cards or fewer.' },
    { id: 'fat', n: 'Collector', d: 'Have 35 cards in a deck.' }, { id: 'relics', n: 'Curator', d: 'Hold 10 relics.' },
    { id: 'eternal5', n: 'Growing Loop', d: 'Own 5 Eternal cards.' }, { id: 'noharm', n: 'Untouched', d: 'Win a fight taking no damage.' },
    { id: 'elite10', n: 'Elite Hunter', d: 'Defeat 10 elites.' }, { id: 'runs25', n: 'Loop Walker', d: 'Finish 25 runs.' }
  ];

  // ---- potions: 3 slots; use on your turn (heal ones also on the map); ops as cards. tgt = needs a foe
  var P = [
    ['p_fire', 'Fire Flask', 'dk-hotsauce', 'c', 'dmg 20', 1, 'Deal 20 to a foe.'],
    ['p_block', 'Iron Tonic', 'dk-l6', 'c', 'blk 12', 0, 'Gain 12 Block.'],
    ['p_swift', 'Swift Draught', 'dk-sneakers', 'c', 'draw 3', 0, 'Draw 3 cards.'],
    ['p_energy', 'Ember Tea', 'dk-cizzy', 'c', 'en 2', 0, 'Gain 2 Energy.'],
    ['p_venom', 'Venom Vial', 'dk-fizz', 'c', 'ap venom 7', 1, 'Apply 7 Venom.'],
    ['p_daze', 'Dizzy Brew', 'dk-snooze', 'c', 'apa dazed 3', 0, 'All foes: 3 Dazed.'],
    ['p_expose', 'Cracking Oil', 'dk-sour', 'c', 'ap exposed 3', 1, 'Apply 3 Exposed.'],
    ['p_might', 'Ox Draught', 'dk-courage', 'u', 'me might 2', 0, 'Gain 2 Might.'],
    ['p_heal', 'Healing Tea', 'dk-hugjuice', 'u', 'heal 20', 0, 'Heal 20. Works on the map too.'],
    ['p_bomb', 'Smoke Bomb', 'dk-gargantuan', 'u', 'aoe 10', 0, 'Deal 10 to all foes.'],
    ['p_burn', 'Spark Bottle', 'dk-frosty', 'u', 'apa burn 8', 0, 'All foes: 8 Burn.'],
    ['p_shiv', 'Knife Pouch', 'dk-notmine', 'u', 'add shiv 4', 0, 'Add 4 Shivs to your hand.'],
    ['p_grit', 'Stone Tonic', 'dk-water', 'r', 'me grit 3', 0, 'Gain 3 Grit.'],
    ['p_ghost', 'Ghost Ink', 'dk-zaphat', 'r', 'me guard 1;blk 10', 0, 'Block stays all fight. +10 Block.']
  ];
  var POTIONS = {};
  P.forEach(function (p) { POTIONS[p[0]] = { id: p[0], name: p[1], art: p[2], rar: p[3], ops: p[4], tgt: !!p[5], d: p[6] }; });
  // ---- boss relics: picked 1 of 3 after an act boss; big upside, many with a drawback (pas = passive keys)
  [['b_crown', 'Cracked Crown', 'dk-l6', 'passive', 'energy 1;reward -1', '+1 Energy each turn. Card rewards show 1 fewer.'],
   ['b_glass', 'Sand Glass', 'sa-icon-speed', 'passive', 'energy 1;norest 1', '+1 Energy each turn. Rest no longer heals.'],
   ['b_mask', 'Grinning Mask', 'dk-hexmirror', 'combat', 'me dazed 2', '+1 Energy each turn. Fights start with 2 Dazed.', 'energy 1'],
   ['b_tome', 'Thick Tome', 'dk-l5', 'passive', 'draw 1', 'Draw 1 more card each turn.'],
   ['b_coffer', 'Golden Coffer', 'dk-pile-treasure', 'pickup', 'gold 250', 'Gain 250 gold.'],
   ['b_idol', 'Stone Heart', 'sa-icon-star', 'pickup', 'maxhp 25', '+25 max HP.'],
   ['b_bell', 'Cursed Bell', 'sa-icon-sound', 'pickup', 'curse regret', '+1 Energy each turn. Gain a Regret curse.', 'energy 1']
  ].forEach(function (b) { RELICS[b[0]] = { id: b[0], name: b[1], art: b[2], rar: 'b', when: b[3], ops: b[4], d: b[5], pas: b[6] || '' }; });
  // ---- opening blessing (Old Morwen, at each run start after the tutorial run): 3 of these
  var BLESS = [['maxhp 10', '+10 max HP'], ['card rare', 'A random rare card'], ['remove', 'Remove a card from your deck'], ['gold 100', '100 gold'],
    ['relic', 'A random relic'], ['upgrade', 'Upgrade a card'], ['potion 2', '2 random potions'], ['upgrade;upgrade;hp -8', 'Upgrade 2 cards, lose 8 HP']];
  // ---- the rules of the game (RULES-CHECKLIST.md): each has a coach line taught the first time it matters, beside its target
  var RULES = [
    ['energy', 'Energy', 'Cards cost Energy, shown in the gem. You get 3 each turn.'],
    ['play', 'Playing cards', 'Tap a card, then a foe. Or drag it onto the foe.'],
    ['intent', 'Intents', 'The icon over a foe is its next move. A sword is an attack.'],
    ['block', 'Block', 'Block soaks damage. It is lost at the start of your turn.'],
    ['endturn', 'End turn', 'Unplayed cards are discarded. Foes then act.'],
    ['draw', 'Draw and discard', 'You draw 5 each turn. Played cards go to the discard pile.'],
    ['shuffle', 'Reshuffle', 'When the draw pile is empty, the discard pile is shuffled in.'],
    ['types', 'Card types', 'Attacks hit, Skills help, Powers stay all fight.'],
    ['exhaust', 'Exhaust', 'Exhausted cards are gone until the fight ends.'],
    ['power', 'Powers', 'A Power leaves your hand and works for the rest of the fight.'],
    ['status', 'Statuses', 'Tap a status chip to read it. Most fade each turn.'],
    ['choose', 'Choosing a card', 'Some cards ask you to pick a card in your hand.'],
    ['keywords', 'Keywords', 'Innate starts in hand. Retain stays. Ethereal fades.'],
    ['hand', 'Hand size', 'You can hold 10 cards. Extra draws are lost.'],
    ['reward', 'Rewards', 'Take one card or skip. A thin deck draws its best cards.'],
    ['gold', 'Gold', 'Gold buys cards, relics, potions and removals in shops.'],
    ['map', 'The map', 'Climb one room per floor along the paths. The boss waits on top.'],
    ['rooms', 'Rooms', 'Fight, Elite, Rest, Shop, Event, Chest. Plan your path.'],
    ['rest', 'Rest', 'Heal 30% of your HP, or upgrade one card.'],
    ['upgrade', 'Upgrades', 'An upgraded card is stronger. Its name turns green.'],
    ['shop', 'Shop', 'Buy cards, relics, potions. Removing a card costs more each time.'],
    ['event', 'Events', 'Strangers offer deals. Read the choices.'],
    ['relic', 'Relics', 'Relics work on their own, all run long.'],
    ['potion', 'Potions', 'Tap a potion to drink or throw it. You hold 3.'],
    ['elite', 'Elites', 'Elites are tough but drop a relic.'],
    ['boss', 'Bosses', 'Beat the boss to finish the act and pick a boss relic.'],
    ['hp', 'HP', 'HP carries between fights. At 0 the run ends.'],
    ['eternal', 'The Eternal card', 'When a run ends, one card stays in your deck forever.'],
    ['embers', 'Embers', 'Runs earn Embers. Levels unlock heroes and Eternal slots.'],
    ['ascension', 'Ascension', 'Win all 3 acts to unlock a harder level with one new rule.'],
    ['bless', 'Blessing', 'Each run starts with a gift. Pick one.']
  ];
  return { POTIONS: POTIONS, BLESS: BLESS, RULES: RULES, HEROES: HEROES, CARDS: CARDS, STATUS: STATUS, ENEMIES: ENEMIES, ENC: ENC, RELICS: RELICS, EVENTS: EVENTS, CAST: CAST, UNLOCKS: UNLOCKS, LEVEL_EMBERS: LEVEL_EMBERS, ASC: ASC, ACH: ACH };
})();
if (typeof module !== 'undefined') module.exports = ED_DATA;
