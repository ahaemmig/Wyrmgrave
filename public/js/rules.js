/* ---------- CARDS: change a number here and the whole game follows ---------- */
/* f faction, c cost, a attack, d defense, k keywords, r rarity (1 common, 2 rare, 3 legendary)
   on: effects on arrival (creatures) or when cast (spells), last: effects on death, tg: what it may target, fx: attack style */
const C={
  recruit:{n:'Recruit',q:'Two days ago he had a cow.',f:'order',c:1,a:1,d:1,tok:1,fx:'blade'},
  squire:{n:'Loyal Squire',f:'order',c:1,a:1,d:1,k:['ward'],r:1,fx:'blade'},
  spearman:{n:'Spearman',q:'The sharp end does the talking.',f:'order',c:2,a:3,d:2,r:1,fx:'thrust'},
  shieldbearer:{n:'Shieldbearer',f:'order',c:2,a:1,d:4,k:['guard'],r:1,fx:'slam'},
  cleric:{n:'Wayside Cleric',f:'order',c:3,a:2,d:3,tg:'ally',on:[{o:'heal',n:4,to:'t'}],r:1,fx:'bolt'},
  lancer:{n:'Border Lancer',f:'order',c:4,a:4,d:2,k:['charge'],r:1,fx:'thrust'},
  knight:{n:'Knight of the Vigil',f:'order',c:4,a:4,d:3,k:['ward'],r:2,fx:'blade'},
  captain:{n:'Knight-Captain',f:'order',c:5,a:4,d:4,on:[{o:'buff',a:1,h:1,to:'others'}],r:2,fx:'blade'},
  paladin:{n:'Grail Paladin',f:'order',c:6,a:4,d:6,k:['guard','drain'],r:3,fx:'blade'},
  blackknight:{n:'Black Knight',f:'order',c:6,a:6,d:5,tg:'foeUnit',on:[{o:'dmg',n:3,to:'t'}],r:2,fx:'blade'},
  apprentice:{n:'Hedge Apprentice',f:'order',c:2,a:2,d:2,k:['arcane'],r:1,fx:'bolt'},
  battlemage:{n:'Battlemage',f:'order',c:4,a:3,d:3,tg:'any',on:[{o:'dmg',n:2,to:'t'}],r:1,fx:'bolt'},
  archmage:{n:'Archmage',f:'order',c:7,a:4,d:7,k:['arcane'],on:[{o:'draw',n:2}],r:3,fx:'bolt'},
  runt:{n:'Goblin Runt',q:'Brave, if there are three of him.',f:'goblin',c:1,a:1,d:1,tok:1,fx:'claw'},
  sneak:{n:'Goblin Sneak',q:'You will miss him. And your purse.',f:'goblin',c:1,a:2,d:1,r:1,fx:'blade'},
  torch:{n:'Goblin Torchbearer',f:'goblin',c:2,a:2,d:2,tg:'any',on:[{o:'dmg',n:1,to:'t'}],r:1,fx:'fireball'},
  brute:{n:'Goblin Brute',q:'Counts his enemies. Up to one.',f:'goblin',c:3,a:4,d:3,r:1,fx:'slam'},
  rider:{n:'Wolfback Raider',f:'goblin',c:3,a:3,d:2,k:['charge'],r:1,fx:'bite'},
  shaman:{n:'Goblin Shaman',f:'goblin',c:3,a:2,d:3,on:[{o:'buff',a:1,h:1,to:'tribe'}],r:2,fx:'bolt'},
  champion:{n:'Goblin Champion',f:'goblin',c:5,a:4,d:5,k:['cleave'],r:2,fx:'slam'},
  goblinking:{n:'Goblin King',f:'goblin',c:7,a:6,d:6,on:[{o:'summon',id:'sneak',n:2},{o:'buff',a:1,h:0,to:'tribe'}],r:3,fx:'slam'},
  slimelet:{n:'Slimelet',q:'Almost sweet, until it eats a boot.',f:'slime',c:1,a:1,d:1,tok:1,fx:'splat'},
  slime:{n:'Meadow Slime',q:'The grass grows back. The sheep do not.',f:'slime',c:1,a:1,d:3,r:1,fx:'splat'},
  acid:{n:'Acid Slime',f:'slime',c:2,a:1,d:2,k:['venom'],r:1,fx:'splat'},
  bogslime:{n:'Bog Slime',f:'slime',c:3,a:2,d:3,last:[{o:'summon',id:'slimelet',n:2}],r:1,fx:'splat'},
  ironslime:{n:'Iron Slime',f:'slime',c:4,a:2,d:6,k:['guard'],r:1,fx:'slam'},
  slimeking:{n:'Slime King',f:'slime',c:9,a:5,d:8,k:['guard'],last:[{o:'summon',id:'bogslime',n:2}],r:3,fx:'splat'},
  harpy:{n:'Harpy',f:'beast',c:4,a:2,d:4,k:['frenzy'],r:1,fx:'claw'},
  cockatrice:{n:'Cockatrice',f:'beast',c:4,a:2,d:4,k:['guard','venom'],r:2,fx:'bite'},
  minotaur:{n:'Minotaur',q:'He was never lost.',f:'beast',c:5,a:6,d:5,r:1,fx:'slam'},
  griffin:{n:'Griffin',f:'beast',c:6,a:5,d:4,k:['charge'],r:2,fx:'claw'},
  manticore:{n:'Manticore',f:'beast',c:5,a:4,d:4,tg:'hurt',on:[{o:'kill',to:'t'}],r:2,fx:'bite'},
  chimera:{n:'Chimera',f:'beast',c:7,a:6,d:7,k:['cleave'],r:3,fx:'bite'},
  whelp:{n:'Ash Whelp',f:'dragon',c:3,a:2,d:3,on:[{o:'dmg',n:1,to:'foes'}],r:2,fx:'fire'},
  frostdrake:{n:'Frost Drake',f:'dragon',c:6,a:4,d:6,on:[{o:'freeze',to:'foes'}],r:2,fx:'frost'},
  emberdragon:{n:'Ember Dragon',f:'dragon',c:8,a:6,d:6,on:[{o:'dmg',n:3,to:'foes'}],r:3,fx:'fire'},
  vharoth:{n:'Vharoth, the Ashen Sky',f:'dragon',c:10,a:9,d:9,k:['cleave'],on:[{o:'dmg',n:4,to:'foesAll'}],r:3,boss:1,fx:'fire'},
  sparks:{n:'Scattered Sparks',f:'spell',c:1,on:[{o:'dmg',n:3,to:'split'}],r:1},
  firebolt:{n:'Firebolt',f:'spell',c:2,tg:'any',on:[{o:'dmg',n:3,to:'t'}],r:1},
  frostbind:{n:'Frostbind',f:'spell',c:2,tg:'foeUnit',on:[{o:'dmg',n:2,to:'t'},{o:'freeze',to:'t'}],r:1},
  hail:{n:'Hailstorm',f:'spell',c:4,on:[{o:'dmg',n:2,to:'foes'}],r:1},
  meteor:{n:'Falling Star',f:'spell',c:5,tg:'any',on:[{o:'dmg',n:6,to:'t'}],r:2},
  heal:{n:'Pilgrim’s Chalice',f:'spell',c:2,tg:'ally',on:[{o:'heal',n:6,to:'t'}],r:1},
  whetstone:{n:'Whetstone',f:'spell',c:1,tg:'allyUnit',on:[{o:'buff',a:2,h:0,to:'t'}],r:1},
  blessing:{n:'Royal Blessing',f:'spell',c:3,tg:'allyUnit',on:[{o:'buff',a:3,h:3,to:'t'}],r:2},
  horn:{n:'War Horn',f:'spell',c:4,on:[{o:'buff',a:2,h:1,to:'allies'}],r:2},
  tome:{n:'Forbidden Tome',f:'spell',c:3,on:[{o:'draw',n:2}],r:1},
  axe:{n:'Headsman’s Axe',f:'spell',c:5,tg:'foeUnit',on:[{o:'kill',to:'t'}],r:2},
  wardlight:{n:'Wardlight',f:'spell',c:1,tg:'allyUnit',on:[{o:'ward',to:'t'},{o:'buff',a:0,h:1,to:'t'}],r:1},
  raid:{n:'Goblin Raid',f:'spell',c:3,on:[{o:'summon',id:'runt',n:3}],r:1},
  gel:{n:'Gelatinate',f:'spell',c:4,tg:'foeUnit',on:[{o:'morph',id:'slimelet',to:'t'}],r:2},
  dragonbreath:{n:'Dragon’s Breath',f:'spell',c:7,on:[{o:'dmg',n:4,to:'foesAll'}],r:3},
  /* set "grave": Veyra's undead */
  bones:{n:'Restless Bones',f:'grave',set:'grave',c:1,a:1,d:1,k:['undying'],r:1,fx:'bone'},
  ghoul:{n:'Grave Ghoul',f:'grave',set:'grave',c:2,a:2,d:3,k:['harvest'],r:1,fx:'claw'},
  wraith:{n:'Hollow Wraith',f:'grave',set:'grave',c:3,a:3,d:2,k:['veil'],r:1,fx:'soul'},
  banshee:{n:'Banshee',f:'grave',set:'grave',c:4,a:3,d:4,on:[{o:'buff',a:-2,h:0,to:'foes'}],r:2,fx:'scream'},
  boneknight:{n:'Bone Knight',f:'grave',set:'grave',c:5,a:3,d:4,k:['guard','undying'],r:2,fx:'bone'},
  vampire:{n:'Vampire Countess',f:'grave',set:'grave',c:5,a:3,d:5,k:['drain'],tg:'foeUnit',on:[{o:'dmg',n:2,to:'t'}],r:2,fx:'bats'},
  lich:{n:'Lich of the Ninth Tomb',f:'grave',set:'grave',c:8,a:5,d:6,on:[{o:'raise',n:2}],r:3,fx:'soul'},
  bonedragon:{n:'Bone Dragon',f:'grave',set:'grave',c:9,a:7,d:7,k:['undying'],on:[{o:'dmg',n:2,to:'foes'}],r:3,fx:'soulfire'},
  siphon:{n:'Soul Siphon',f:'spell',set:'grave',c:3,tg:'any',on:[{o:'dmg',n:3,to:'t'},{o:'heal',n:3,to:'me'}],r:1},
  opengrave:{n:'Open Grave',f:'spell',set:'grave',c:4,on:[{o:'raise',n:1}],r:2},
  plague:{n:'Black Plague',f:'spell',set:'grave',c:5,on:[{o:'cull',n:2,to:'foes'}],r:3},
  /* set "storm": Kaelen's sea and sky */
  wisp:{n:'Storm Wisp',f:'storm',set:'storm',c:1,a:1,d:2,k:['surge'],r:1,fx:'lightning'},
  eel:{n:'Volt Eel',f:'storm',set:'storm',c:2,a:2,d:2,k:['arc'],r:1,fx:'lightning'},
  siren:{n:'Tide Siren',f:'storm',set:'storm',c:3,a:2,d:3,tg:'foeUnit',on:[{o:'freeze',to:'t'}],r:1,fx:'wave'},
  coral:{n:'Coral Golem',f:'storm',set:'storm',c:4,a:3,d:5,k:['guard'],r:1,fx:'slam'},
  tempest:{n:'Living Tempest',f:'storm',set:'storm',c:4,a:3,d:4,k:['surge'],r:2,fx:'lightning'},
  thunderbird:{n:'Thunderbird',f:'storm',set:'storm',c:5,a:4,d:4,k:['arc'],tg:'any',on:[{o:'dmg',n:2,to:'t'}],r:2,fx:'lightning'},
  stormgiant:{n:'Storm Giant',f:'storm',set:'storm',c:6,a:5,d:6,on:[{o:'dmg',n:4,to:'split'}],r:2,fx:'slam'},
  kraken:{n:'The Drowned Kraken',f:'storm',set:'storm',c:9,a:7,d:9,on:[{o:'dmg',n:2,to:'foesAll'},{o:'freeze',to:'foes'}],r:3,fx:'tentacle'},
  chainbolt:{n:'Chain Lightning',f:'spell',set:'storm',c:3,tg:'any',on:[{o:'chain',n:3,to:'t'}],r:1},
  riptide:{n:'Riptide',f:'spell',set:'storm',c:3,tg:'foeUnit',on:[{o:'bounce',to:'t'}],r:2},
  maelstrom:{n:'Maelstrom',f:'spell',set:'storm',c:6,on:[{o:'dmg',n:1,to:'foes'},{o:'dmg',n:1,to:'foes'},{o:'dmg',n:1,to:'foes'}],tx:n=>`Deal ${n} damage to all enemy creatures, three times`,r:3},
  /* set "unique": one of a kind, for any deck */
  phoenix:{n:'Ashen Phoenix',f:'beast',set:'unique',c:6,a:5,d:3,k:['charge','undying'],r:3,fx:'dive'},
  gorgon:{n:'Gorgon Queen',f:'beast',set:'unique',c:6,a:4,d:6,tg:'foeUnit',on:[{o:'stone',to:'t'}],r:3,fx:'gaze'},
  treant:{n:'Elder Treant',f:'beast',set:'unique',c:7,a:5,d:8,k:['guard'],eot:[{o:'heal',n:2,to:'me'}],r:3,fx:'vine'},
  runegolem:{n:'Runic Golem',f:'order',set:'unique',c:5,a:4,d:4,k:['ward','cleave'],r:3,fx:'slam'},
  hydra:{n:'Swamp Hydra',f:'beast',set:'unique',c:7,a:3,d:7,k:['cleave','frenzy'],r:3,fx:'bite'},
  assassin:{n:'Shade Assassin',f:'order',set:'unique',c:4,a:3,d:2,k:['veil','venom'],r:3,fx:'shade'},
  werewolf:{n:'Werewolf',f:'beast',set:'unique',c:4,a:3,d:5,k:['rage'],r:2,fx:'claw'},
  djinn:{n:'Bound Djinn',f:'storm',set:'unique',c:5,a:4,d:5,on:[{o:'gift',n:1}],r:3,fx:'bolt'},
  unicorn:{n:'Pale Unicorn',f:'beast',set:'unique',c:5,a:3,d:5,on:[{o:'ward',to:'others'}],r:3,fx:'holy'},
  mimic:{n:'Mimic Chest',f:'beast',set:'unique',c:5,a:3,d:3,tg:'foeUnit',on:[{o:'copy',to:'t'}],r:3,fx:'bite'},
  kegger:{n:'Powder Keg Goblin',f:'goblin',set:'unique',c:3,a:3,d:1,last:[{o:'dmg',n:2,to:'foes'}],r:2,fx:'fireball'},
  /* Act II: dwarves, elves, ice and heaven. Act III: hell */
  miner:{n:'Deep Miner',f:'dwarf',c:1,a:1,d:2,on:[{o:'armor',n:2}],r:1,fx:'slam'},
  brewer:{n:'Barrel Brewer',f:'dwarf',c:2,a:2,d:2,on:[{o:'heal',n:2,to:'mine'}],r:1,fx:'slam'},
  axeman:{n:'Gatehall Axeman',f:'dwarf',c:3,a:4,d:2,k:['armored'],r:1,fx:'blade'},
  runesmith:{n:'Old Rune Smith',f:'dwarf',c:3,a:2,d:3,tg:'allyUnit',on:[{o:'buff',a:1,h:2,to:'t'}],r:2,fx:'hammer'},
  holdguard:{n:'Hold Guardian',f:'dwarf',c:4,a:2,d:5,k:['guard','armored'],r:2,fx:'hammer'},
  bombardier:{n:'Dwarven Bombardier',f:'dwarf',c:4,a:3,d:3,on:[{o:'dmg',n:3,to:'split'}],r:1,fx:'cannon'},
  boarrider:{n:'Boar Rider',f:'dwarf',c:5,a:4,d:4,k:['charge'],r:2,fx:'thrust'},
  hammermaid:{n:'Twin-Hammer Maiden',f:'dwarf',c:5,a:3,d:6,k:['frenzy'],r:2,fx:'hammer'},
  ballista:{n:'Siege Ballista',f:'dwarf',c:6,a:4,d:5,tg:'foeUnit',on:[{o:'dmg',n:4,to:'t'}],r:2,fx:'cannon'},
  sprite:{n:'Bark Sprite',f:'elf',c:1,a:1,d:2,k:['regrow'],r:1,fx:'vine'},
  archer:{n:'Wood Elf Archer',f:'elf',c:3,a:3,d:2,tg:'foeUnit',on:[{o:'dmg',n:2,to:'t'}],r:1,fx:'arrow'},
  owl:{n:'Great Owl',f:'elf',c:3,a:2,d:3,on:[{o:'draw',n:1}],r:1,fx:'claw'},
  elfhealer:{n:'Grove Healer',f:'elf',c:3,a:2,d:3,on:[{o:'heal',n:3,to:'mine'}],r:1,fx:'bolt'},
  bladedancer:{n:'Blade Dancer',f:'elf',c:4,a:3,d:4,k:['frenzy'],r:2,fx:'blade'},
  panther:{n:'Panther Rider',f:'elf',c:4,a:4,d:4,k:['veil'],r:1,fx:'claw'},
  druid:{n:'Antler Druid',f:'elf',c:5,a:3,d:5,eot:[{o:'heal',n:2,to:'mine'}],r:2,fx:'vine'},
  stag:{n:'Moonlit Stag',f:'elf',c:5,a:4,d:5,k:['regrow'],r:2,fx:'slam'},
  winterwolf:{n:'Winter Wolf',f:'frost',c:2,a:3,d:2,k:['chill'],r:1,fx:'bite'},
  northman:{n:'Northern Reaver',f:'frost',c:3,a:3,d:3,k:['rage'],r:1,fx:'blade'},
  draugr:{n:'Frozen Draugr',f:'frost',c:3,a:2,d:2,k:['undying','chill'],r:2,fx:'blade'},
  icebear:{n:'Armored Ice Bear',f:'frost',c:4,a:4,d:3,k:['armored'],r:1,fx:'claw'},
  icewitch:{n:'Ice Witch',f:'frost',c:4,a:3,d:4,tg:'foeUnit',on:[{o:'freeze',to:'t'}],r:1,fx:'icicle'},
  yeti:{n:'Yeti',q:'It was here first.',f:'frost',c:5,a:5,d:6,k:['chill'],r:2,fx:'slam'},
  icegolem:{n:'Ice Golem',f:'frost',c:6,a:4,d:7,k:['guard','chill'],r:2,fx:'icicle'},
  mammoth:{n:'War Mammoth',f:'frost',c:7,a:6,d:8,k:['guard'],r:2,fx:'slam'},
  squireangel:{n:'Angel Squire',f:'heaven',c:2,a:2,d:2,k:['ward'],r:1,fx:'thrust'},
  priestess:{n:'Dawn Priestess',f:'heaven',c:3,a:2,d:4,eot:[{o:'heal',n:1,to:'mine'}],r:1,fx:'holy'},
  lightarcher:{n:'Archer of Light',f:'heaven',c:4,a:3,d:3,tg:'any',on:[{o:'dmg',n:2,to:'t'},{o:'heal',n:2,to:'me'}],r:1,fx:'lightarrow'},
  pegasus:{n:'Golden Pegasus',f:'heaven',c:4,a:3,d:4,k:['charge'],r:2,fx:'slam'},
  shieldangel:{n:'Shield Angel',f:'heaven',c:5,a:3,d:5,k:['guard','ward'],r:2,fx:'thrust'},
  scholar:{n:'Keeper of the Book',f:'heaven',c:5,a:2,d:5,on:[{o:'draw',n:2}],r:2,fx:'holy'},
  winglion:{n:'Winged Lion',f:'heaven',c:6,a:4,d:5,k:['charge','ward'],r:2,fx:'claw'},
  ophanim:{n:'Wheel of Eyes',f:'heaven',c:8,a:5,d:7,on:[{o:'dmg',n:2,to:'foesAll'},{o:'heal',n:4,to:'me'}],r:3,fx:'holy'},
  imp:{n:'Fork Imp',f:'hell',c:1,a:3,d:1,on:[{o:'pay',n:1}],r:1,fx:'fireball'},
  cultist:{n:'Red Cultist',f:'hell',c:2,a:2,d:2,on:[{o:'draw',n:1},{o:'pay',n:2}],r:1,fx:'fireball'},
  damned:{n:'Chained Soul',f:'hell',c:2,a:2,d:2,last:[{o:'dmg',n:2,to:'face'}],r:1,fx:'soul'},
  hellhound:{n:'Hellhound',f:'hell',c:3,a:4,d:2,k:['charge'],on:[{o:'pay',n:2}],r:1,fx:'bite'},
  gargoyle:{n:'Black Gargoyle',f:'hell',c:4,a:3,d:4,k:['armored'],r:1,fx:'claw'},
  scorpion:{n:'Ember Scorpion',f:'hell',c:4,a:2,d:4,k:['venom','frenzy'],r:2,fx:'bite'},
  ferryman:{n:'The Ferryman',f:'hell',c:4,a:3,d:3,last:[{o:'raise',n:1}],r:2,fx:'soul'},
  jailer:{n:'Iron Jailer',f:'hell',c:5,a:3,d:6,k:['guard'],tg:'foeUnit',on:[{o:'freeze',to:'t'}],r:2,fx:'slam'},
  fury:{n:'Hell Fury',f:'hell',c:5,a:4,d:5,k:['frenzy'],on:[{o:'pay',n:2}],r:2,fx:'whip'},
  demonknight:{n:'Demon Knight',f:'hell',c:5,a:6,d:6,on:[{o:'pay',n:2}],r:2,fx:'fireblade'},
  nightmare:{n:'Nightmare',f:'hell',c:6,a:6,d:4,k:['charge'],on:[{o:'pay',n:2}],r:2,fx:'dive'},
  collector:{n:'Soul Collector',f:'hell',c:6,a:4,d:5,k:['harvest','drain'],r:2,fx:'scythe'},
  ogre:{n:'Two-Headed Ogre',f:'hell',c:6,a:5,d:6,k:['cleave'],r:2,fx:'slam'},
  magma:{n:'Magma Colossus',f:'hell',c:7,a:6,d:6,eot:[{o:'dmg',n:1,to:'foes'}],r:3,fx:'fire'},
  lavaserpent:{n:'Lava Serpent',f:'hell',c:8,a:7,d:7,tg:'foeUnit',on:[{o:'dmg',n:4,to:'t'}],r:3,fx:'fire'},
  ale:{n:'Dwarven Ale',f:'spell',c:2,tg:'allyUnit',on:[{o:'buff',a:2,h:2,to:'t'}],r:1},
  contract:{n:'Burning Contract',f:'spell',c:2,on:[{o:'draw',n:3},{o:'pay',n:4}],r:2},
  icespikes:{n:'Ice Spikes',f:'spell',c:3,tg:'foeUnit',on:[{o:'dmg',n:5,to:'t'}],r:1},
  roots:{n:'Grasping Roots',f:'spell',c:3,tg:'foeUnit',on:[{o:'dmg',n:3,to:'t'},{o:'freeze',to:'t'}],r:1},
  elixir:{n:'Silverleaf Elixir',f:'spell',c:3,tg:'ally',on:[{o:'heal',n:6,to:'t'},{o:'draw',n:1}],r:1},
  arrowrain:{n:'Rain of Arrows',f:'spell',c:3,on:[{o:'dmg',n:1,to:'foes'},{o:'draw',n:1}],r:1},
  shadowhands:{n:'Shadow Hands',f:'spell',c:3,tg:'weak',on:[{o:'kill',to:'t'}],r:2},
  runeblast:{n:'Rune Blast',f:'spell',c:4,on:[{o:'dmg',n:6,to:'split'}],r:1},
  moltengold:{n:'Molten Forge',f:'spell',c:4,tg:'foeUnit',on:[{o:'dmg',n:5,to:'t'},{o:'armor',n:3}],r:2},
  sanctuary:{n:'Sanctuary',f:'spell',c:4,on:[{o:'ward',to:'allies'},{o:'heal',n:4,to:'me'}],r:2},
  moonspring:{n:'Moonlit Spring',f:'spell',c:4,on:[{o:'heal',n:6,to:'mine'},{o:'draw',n:1}],r:2},
  frozenhour:{n:'The Frozen Hour',f:'spell',c:5,on:[{o:'freeze',to:'foes'},{o:'draw',n:2}],r:2},
  hellfire:{n:'Hellfire',f:'spell',c:5,on:[{o:'dmg',n:3,to:'foes'},{o:'pay',n:2}],r:2},
  portal:{n:'Hell Gate',f:'spell',c:5,on:[{o:'summon',id:'hellhound',n:2}],r:2},
  renewal:{n:'Renewal',f:'spell',c:6,on:[{o:'raise',n:2},{o:'heal',n:4,to:'me'}],r:3},
  blizzard:{n:'Smothering Snow',f:'spell',c:6,on:[{o:'dmg',n:2,to:'foes'},{o:'freeze',to:'foes'}],r:3},
  avalanche:{n:'Avalanche',f:'spell',c:7,on:[{o:'dmg',n:4,to:'foes'}],r:2},
  judgement:{n:'Judgement',f:'spell',c:8,on:[{o:'kill',to:'strongest'},{o:'dmg',n:3,to:'foes'}],r:3},
  /* bosses as cards: only in the campaign, once you have beaten them */
  korgan:{n:'High Thane Durmak',f:'dwarf',c:8,a:6,d:8,k:['guard','armored'],on:[{o:'buff',a:1,h:1,to:'others'}],r:3,boss:1,fx:'hammer'},
  elfqueen:{n:'Queen Vaeloria',f:'elf',c:8,a:5,d:8,k:['regrow'],on:[{o:'buff',a:1,h:2,to:'others'},{o:'heal',n:5,to:'me'}],r:3,boss:1,fx:'vine'},
  isgrim:{n:'Isgrim, Blizzard King',f:'frost',c:9,a:7,d:8,k:['chill'],on:[{o:'dmg',n:2,to:'foes'},{o:'freeze',to:'foes'}],r:3,boss:1,fx:'icicle'},
  archangel:{n:'Archangel Valathiel',f:'heaven',c:10,a:8,d:8,k:['ward','drain'],on:[{o:'kill',to:'strongest'}],r:3,boss:1,fx:'fireblade'},
  cerberus:{n:'Cerberus',f:'hell',c:9,a:5,d:8,k:['frenzy','cleave'],on:[{o:'summon',id:'hellhound',n:1}],r:3,boss:1,fx:'bite'},
  sloth:{n:'Belphegor, Sloth',f:'hell',c:7,a:2,d:11,k:['guard'],on:[{o:'freeze',to:'foes'}],r:3,boss:1,fx:'slam'},
  gluttony:{n:'Beelzebub, Gluttony',f:'hell',c:8,a:4,d:5,tg:'foeUnit',on:[{o:'devour',to:'t'}],r:3,boss:1,fx:'bite'},
  greed:{n:'Mammon, Greed',f:'hell',c:6,a:4,d:5,on:[{o:'steal',n:1},{o:'draw',n:1}],r:3,boss:1,fx:'claw'},
  lust:{n:'Asmodeus, Lust',f:'hell',c:8,a:4,d:6,tg:'weak',on:[{o:'charm',to:'t'}],r:3,boss:1,fx:'fireball'},
  envy:{n:'Leviathan, Envy',f:'hell',c:8,a:4,d:6,on:[{o:'mirror'}],r:3,boss:1,fx:'gaze'},
  wrath:{n:'Satan, Wrath',f:'hell',c:9,a:6,d:8,k:['rage','frenzy'],r:3,boss:1,fx:'fireblade'},
  pride:{n:'Lucifer, Pride',f:'hell',c:10,a:9,d:9,k:['ward'],on:[{o:'kill',to:'strongest'},{o:'buff',a:2,h:2,to:'others'}],r:3,boss:1,fx:'scythe'},
  seraph:{n:'Fallen Seraph',f:'order',set:'unique',c:9,a:6,d:6,tg:'foeUnit',on:[{o:'kill',to:'t'},{o:'heal',n:5,to:'me'}],r:3,fx:'holy'},
};
/* a set joins the game once its pictures are in the art folder as <id>.webp (3:4): flip it to true.
   Picture sheets are 4 across, 3 down, in this order:
   grave  h_grave bones ghoul wraith / banshee boneknight vampire lich / bonedragon siphon opengrave plague
   storm  h_storm wisp eel siren / coral tempest thunderbird stormgiant / kraken chainbolt riptide maelstrom
   unique phoenix gorgon treant runegolem / hydra assassin werewolf djinn / unicorn mimic kegger seraph */
const LIVE={grave:true,storm:true,unique:true};
const live=id=>!C[id].set||LIVE[C[id].set];
/* ---------- FUSION: two copies make rank 2, three make rank 3. "brute+" is rank 2, "brute++" rank 3 ---------- */
/* the trait a creature gains at rank 3 */
const APEX={miner:'guard',brewer:'regrow',axeman:'charge',runesmith:'armored',holdguard:'ward',bombardier:'cleave',boarrider:'cleave',hammermaid:'armored',ballista:'guard',sprite:'guard',archer:'veil',owl:'veil',elfhealer:'regrow',bladedancer:'veil',panther:'charge',druid:'guard',stag:'guard',winterwolf:'charge',northman:'charge',draugr:'guard',icebear:'guard',icewitch:'chill',yeti:'cleave',icegolem:'armored',mammoth:'cleave',squireangel:'charge',priestess:'guard',lightarcher:'charge',pegasus:'ward',shieldangel:'drain',scholar:'arcane',winglion:'cleave',ophanim:'ward',imp:'charge',cultist:'arcane',damned:'undying',hellhound:'frenzy',gargoyle:'guard',scorpion:'charge',ferryman:'undying',jailer:'armored',fury:'charge',demonknight:'charge',nightmare:'cleave',collector:'charge',ogre:'charge',magma:'guard',lavaserpent:'cleave',korgan:'cleave',elfqueen:'ward',isgrim:'cleave',archangel:'charge',cerberus:'charge',sloth:'regrow',gluttony:'drain',greed:'drain',lust:'ward',envy:'veil',wrath:'charge',pride:'charge',
  recruit:'guard',squire:'guard',spearman:'charge',shieldbearer:'ward',cleric:'guard',lancer:'cleave',knight:'charge',captain:'ward',paladin:'ward',blackknight:'cleave',apprentice:'ward',battlemage:'arcane',archmage:'ward',runt:'charge',sneak:'venom',torch:'charge',brute:'charge',rider:'frenzy',shaman:'ward',champion:'charge',goblinking:'guard',slimelet:'venom',slime:'guard',acid:'ward',bogslime:'guard',ironslime:'drain',slimeking:'drain',harpy:'ward',cockatrice:'ward',minotaur:'charge',griffin:'ward',manticore:'venom',chimera:'frenzy',whelp:'ward',frostdrake:'guard',emberdragon:'cleave',vharoth:'frenzy',
  bones:'charge',ghoul:'drain',wraith:'drain',banshee:'veil',boneknight:'cleave',vampire:'charge',lich:'undying',bonedragon:'cleave',wisp:'charge',eel:'charge',siren:'veil',coral:'ward',tempest:'arc',thunderbird:'charge',stormgiant:'arc',kraken:'cleave',phoenix:'cleave',gorgon:'venom',treant:'ward',runegolem:'guard',hydra:'drain',assassin:'charge',werewolf:'charge',djinn:'arcane',unicorn:'drain',mimic:'ward',kegger:'charge',seraph:'charge'};
const base=id=>id.replace(/\+/g,''),rankOf=id=>1+id.length-base(id).length,ranked=(id,r)=>base(id)+'+'.repeat(r-1);
for(const id of Object.keys(C))for(const r of[2,3]){const c=C[id],g=v=>Math.max(v+r-1,Math.round(v*(r===2?1.25:1.6))),x=v=>v>0?g(v):v<0?-g(-v):v;let grew=false;
  const up=L=>L&&L.map(o=>{const q={...o};if(['dmg','heal','armor','chain'].includes(o.o)){q.n=x(o.n);grew=true}else if(['draw','summon','raise','gift','cull','steal'].includes(o.o)){q.n=o.n+r-1;grew=true}else if(o.o==='buff'){q.a=x(o.a);q.h=x(o.h);grew=true}return q});
  const d={...c,rk:r,on:up(c.on),last:up(c.last),eot:up(c.eot),q:undefined};if(c.f==='spell'){if(!grew)d.c=Math.max(0,c.c-(r-1))}else{d.a=x(c.a);d.d=x(c.d);d.k=[...new Set([...(c.k||[]),...(r===3?[APEX[id]]:[])])]}
  C[ranked(id,r)]=d}
const KW={
  guard:['Guard','Enemies must attack this creature first.'], charge:['Charge','Can attack on the turn it is played.'],
  ward:['Ward','The first damage it takes is blocked.'], drain:['Drain','Damage it deals also heals your hero.'],
  venom:['Venom','Destroys any creature it damages.'], frenzy:['Frenzy','Attacks twice each turn.'],
  cleave:['Cleave','Also hits the creatures beside its target.'], arcane:['Arcane','Your spells deal 1 more damage.'],
  undying:['Undying','The first time it dies, it comes back with 1 defense.'], harvest:['Harvest','Gains 1 attack whenever another creature dies.'],
  veil:['Veil','Enemies cannot target it until it attacks.'], surge:['Surge','Gains 1 attack whenever you cast a spell.'],
  armored:['Armored','Takes 1 less damage from every hit.'], regrow:['Regrow','Heals fully at the end of your turn.'],
  chill:['Chill','Freezes any creature it damages.'],
  arc:['Arc','When it attacks, lightning also hits another enemy for 2.'], rage:['Rage','Gains 2 attack whenever it is wounded.']};
const kwLive=k=>Object.keys(C).some(i=>!C[i].rk&&live(i)&&C[i].k?.includes(k));
const FACTION={order:'Order',goblin:'Goblin',slime:'Slime',beast:'Beast',dragon:'Dragon',spell:'Spell',grave:'Undead',storm:'Storm',dwarf:'Dwarf',elf:'Elf',frost:'Ice',heaven:'Heaven',hell:'Hell'};
const RARITY=['','Common','Rare','Legendary'];
const TGT={any:'any target',ally:'a friendly target',allyUnit:'a friendly creature',foeUnit:'an enemy creature',hurt:'a wounded enemy creature',weak:'an enemy creature with 3 or less attack'};
function opText(x,id){const t=TGT[C[id]?.tg||POWER_TG]||'';const W=n=>['no','a','two','three','four','five','six'][n]||n,pl=(n,w)=>n>1?`${W(n)} ${C[w].n}s`:`a ${C[w].n}`;
  switch(x.o){
    case'dmg':return{t:`Deal ${x.n} damage to ${t}`,foes:`Deal ${x.n} damage to all enemy creatures`,foesAll:`Deal ${x.n} damage to all enemies`,split:`Deal ${x.n} damage split randomly among all enemies`,face:`Deal ${x.n} damage to the enemy hero`}[x.to];
    case'heal':return x.to==='mine'?`Restore ${x.n} health to your hero and your creatures`:x.to==='me'?`Restore ${x.n} health to your hero`:`Restore ${x.n} health to ${t}`;
    case'buff':{if(x.to==='foes')return`Enemy creatures lose ${-x.a} attack`;const v=x.h&&x.a?`+${x.a} attack and +${x.h} defense`:x.a?`+${x.a} attack`:`+${x.h} defense`;return`Give ${{t:'it',others:'your other creatures',allies:'your creatures',tribe:'your other '+(FACTION[C[id]?.f]||'').toLowerCase()+'s'}[x.to].replace(/^it$/,C[id]?.on?.length>1?'it':t)} ${v}`}
    case'summon':return`Summon ${pl(x.n,x.id)}`; case'draw':return`Draw ${x.n>1?W(x.n)+' cards':'a card'}`;case'raise':return`Bring back ${x.n>1?W(x.n)+' creatures':'a creature'} you lost this battle`;case'gift':return`Add ${x.n>1?W(x.n)+' random spells':'a random spell'} to your hand`;
    case'cull':return`Destroy all enemy creatures with ${x.n} or less attack`;case'chain':return`Deal ${x.n} damage to ${t}, then ${x.n-1} and ${x.n-2} to other enemies`;case'bounce':return`Return ${t} to its owner’s hand`;case'stone':return`Turn ${t} to stone. It has 0 attack`;case'copy':return`Become a copy of ${t}`;
    case'freeze':return x.to==='t'?(C[id]?.on?.[0].o==='freeze'?`Freeze ${t}`:'Freeze it'):'Freeze all enemy creatures'; case'kill':return x.to==='strongest'?'Destroy the enemy creature with the most attack':x.to==='weakest'?'Destroy the weakest enemy creature':`Destroy ${t}`; case'ward':return x.to==='allies'?'Give your creatures Ward':x.to==='others'?'Give your other creatures Ward':`Give ${t} Ward`;
    case'morph':return`Turn ${t} into a ${C[x.id].n}`; case'armor':return`Gain ${x.n} armor`;case'pay':return`Your hero loses ${x.n} health`;case'steal':return`Steal ${x.n>1?W(x.n)+' random cards':'a random card'} from the enemy hand`;case'charm':return x.to==='weakest'?'Take control of the weakest enemy creature':`Take control of ${t}`;case'devour':return`Devour ${t} and gain its attack and defense`;case'mirror':return'Summon a copy of the enemy creature with the most attack'}}
let POWER_TG='';
const cardText=id=>{const c=C[id],j=a=>a.map(x=>opText(x,id)).join('. ')+'.';
  return[(c.k||[]).map(k=>KW[k][0]).join(', '),c.on?(c.f==='spell'?'':'Arrival: ')+(c.tx?c.tx(c.on[0].n)+'.':j(c.on)):'',c.last?'Last breath: '+j(c.last):'',c.eot?'End of your turn: '+j(c.eot):''].filter(Boolean)};

/* ---------- HEROES ---------- */
const HERO={
  knight:{n:'Sir Aldric',t:'The Knight',art:'h_knight',hp:30,fac:'order',about:'Shields, wards and steel. Hold the line, then break theirs.',
    pow:{n:'Muster',c:2,on:[{o:'summon',id:'recruit',n:1}],txt:'Summon a 1/1 Recruit.'},
    deck:'squire*2 spearman*2 shieldbearer*2 cleric*2 knight*2 lancer*2 captain*1 whetstone*2 wardlight*1 firebolt*1 heal*1 minotaur*1 horn*1'},
  mage:{n:'Maelis',t:'The Mage',art:'h_mage',hp:30,fac:'spell',about:'Burn, freeze and outthink them. Few creatures, many spells.',
    pow:{n:'Cinder',c:2,tg:'any',on:[{o:'dmg',n:1,to:'t'}],txt:'Deal 1 damage to any target.'},
    deck:'sparks*2 firebolt*2 frostbind*2 apprentice*2 shieldbearer*2 battlemage*2 ironslime*1 tome*1 hail*1 meteor*1 gel*1 whelp*2 archmage*1'},
  binder:{n:'Brakka',t:'The Beastbinder',art:'h_binder',hp:30,fac:'goblin',about:'Goblins, slimes and worse, all on one leash. Swarm them.',
    pow:{n:'Goad',c:2,tg:'allyUnit',on:[{o:'buff',a:1,h:1,to:'t'}],txt:'Give a friendly creature +1 attack and +1 defense.'},
    deck:'sneak*2 slime*2 torch*2 acid*1 bogslime*2 rider*2 brute*1 shaman*1 raid*1 harpy*2 minotaur*2 champion*1 firebolt*1'},
  grave:{n:'Veyra',t:'The Gravecaller',art:'h_grave',set:'grave',hp:30,fac:'grave',about:'Her army never stays buried. Trade, bleed them, and raise it all again.',
    pow:{n:'Exhume',c:3,on:[{o:'summon',id:'bones',n:1}],txt:'Summon a 1/1 Restless Bones with Undying.'},
    deck:'bones*2 ghoul*2 sneak*1 wraith*2 siphon*2 banshee*2 opengrave*1 boneknight*2 vampire*2 acid*1 firebolt*1 plague*1 lich*1'},
  storm:{n:'Kaelen',t:'The Stormcaller',art:'h_storm',set:'storm',hp:30,fac:'storm',about:'Every spell feeds the storm. Freeze them, soak them, strike twice.',
    pow:{n:'Static',c:2,on:[{o:'dmg',n:2,to:'split'}],txt:'Deal 2 damage split randomly among all enemies.'},
    deck:'wisp*2 sparks*1 eel*2 firebolt*1 siren*2 chainbolt*2 coral*2 tempest*2 riptide*1 thunderbird*2 tome*1 stormgiant*1 maelstrom*1'}};
/* Campaign only: a hero's power rises after Act I (rank 2) and again after Act II (rank 3). Each time the
   player picks one of two ways, a or b; art and el are the look of it. Duels always use the power in HERO. */
const WAYS={
  knight:{
    a:{t:'Way of the Veteran',art:'captain',el:'steel',r:[
      {n:'Call to Arms',c:2,on:[{o:'summon',id:'recruit+',n:1}],txt:'Summon a 2/2 Recruit.'},
      {n:'The Old Guard',c:2,on:[{o:'summon',id:'recruit++',n:1}],txt:'Summon a 3/3 Recruit with Guard.'}]},
    b:{t:'Way of the Shield',art:'shieldbearer',el:'holy',r:[
      {n:'Shield Wall',c:2,on:[{o:'summon',id:'recruit',n:1},{o:'armor',n:2}],txt:'Summon a 1/1 Recruit and gain 2 armor.'},
      {n:'Unbroken Line',c:2,on:[{o:'summon',id:'recruit',n:2},{o:'armor',n:2}],txt:'Summon two 1/1 Recruits and gain 2 armor.'}]}},
  mage:{
    a:{t:'Way of Fire',art:'meteor',el:'fire',r:[
      {n:'Blaze',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}],txt:'Deal 2 damage to any target.'},
      {n:'Inferno',c:3,tg:'any',on:[{o:'dmg',n:3,to:'t'}],txt:'Deal 3 damage to any target.'}]},
    b:{t:'Way of Frost',art:'icespikes',el:'frost',r:[
      {n:'Rime',c:3,tg:'foeUnit',on:[{o:'dmg',n:1,to:'t'},{o:'freeze',to:'t'}],txt:'Deal 1 damage to an enemy creature and freeze it.'},
      {n:'Deep Winter',c:3,tg:'foeUnit',on:[{o:'dmg',n:2,to:'t'},{o:'freeze',to:'t'}],txt:'Deal 2 damage to an enemy creature and freeze it.'}]}},
  binder:{
    a:{t:'Way of the Alpha',art:'werewolf',el:'rage',r:[
      {n:'Blood Goad',c:2,tg:'allyUnit',on:[{o:'buff',a:2,h:1,to:'t'}],txt:'Give a friendly creature +2 attack and +1 defense.'},
      {n:'Apex',c:2,tg:'allyUnit',on:[{o:'buff',a:2,h:2,to:'t'}],txt:'Give a friendly creature +2 attack and +2 defense.'}]},
    b:{t:'Way of the Pack',art:'raid',el:'leaf',r:[
      {n:'Whistle',c:2,tg:'allyUnit',on:[{o:'buff',a:1,h:1,to:'t'},{o:'summon',id:'runt',n:1}],txt:'Give a friendly creature +1 attack and +1 defense. Summon a 1/1 Goblin Runt.'},
      {n:'Hunting Horn',c:2,on:[{o:'summon',id:'runt',n:1},{o:'buff',a:1,h:0,to:'allies'}],txt:'Summon a 1/1 Goblin Runt, then give all your creatures +1 attack.'}]}},
  grave:{
    a:{t:'Way of Bone',art:'bones',el:'soul',r:[
      {n:'Unearth',c:3,on:[{o:'summon',id:'bones+',n:1}],txt:'Summon 2/2 Restless Bones with Undying.'},
      {n:'Ossuary',c:4,on:[{o:'summon',id:'bones++',n:1}],txt:'Summon 3/3 Restless Bones with Undying and Charge.'}]},
    b:{t:'Way of Blood',art:'siphon',el:'blood',r:[
      {n:'Blood Rite',c:3,on:[{o:'summon',id:'bones',n:1},{o:'heal',n:2,to:'me'}],txt:'Summon 1/1 Restless Bones with Undying. Restore 2 health to your hero.'},
      {n:'Crimson Rite',c:3,on:[{o:'summon',id:'bones',n:1},{o:'dmg',n:2,to:'face'},{o:'heal',n:2,to:'me'}],txt:'Summon 1/1 Restless Bones with Undying. Drain 2 health from the enemy hero.'}]}},
  storm:{
    a:{t:'Way of Lightning',art:'chainbolt',el:'arcane',r:[
      {n:'Live Wire',c:2,on:[{o:'dmg',n:3,to:'split'}],txt:'Deal 3 damage split randomly among all enemies.'},
      {n:'Storm Front',c:2,on:[{o:'dmg',n:4,to:'split'}],txt:'Deal 4 damage split randomly among all enemies.'}]},
    b:{t:'Way of the Tide',art:'riptide',el:'water',r:[
      {n:'Undertow',c:2,on:[{o:'dmg',n:1,to:'foes'}],txt:'Deal 1 damage to all enemy creatures.'},
      {n:'Flood',c:3,on:[{o:'dmg',n:2,to:'foes'}],txt:'Deal 2 damage to all enemy creatures.'}]}}};
/* which rank the campaign has earned after so many beaten foes, and the power for a choice such as 'a2' or 'b3' */
const rankAt=node=>1+ACTS.slice(0,-1).filter(a=>node>a.to).length;
const skillRank=k=>/^[ab][23]$/.test(k||'')?+k[1]:1;
const powAt=(hero,k)=>skillRank(k)>1?WAYS[hero][k[0]].r[k[1]-2]:HERO[hero].pow;
/* ready-made decks for duels between players */
const DUEL={
  knight:'squire wardlight spearman*2 shieldbearer firebolt*2 squireangel*2 cleric*2 knight lancer horn battlemage pegasus captain*2 runegolem minotaur axe hammermaid blackknight paladin seraph',
  mage:'sparks firebolt*2 frostbind apprentice*2 shieldbearer whelp tome siphon icespikes battlemage*2 hail ironslime*2 gel moltengold opengrave meteor runegolem djinn gorgon frostdrake',
  binder:'sneak*2 slime whetstone torch*2 bogslime rider*2 shaman kegger*2 brute harpy*2 werewolf*2 minotaur champion axe*2 unicorn gorgon treant goblinking',
  grave:'bones*2 sneak*2 imp ghoul frostbind spearman wraith*2 siphon*2 brute cleric banshee opengrave gargoyle boneknight plague vampire collector ogre lich bonedragon',
  storm:'wisp sparks eel*2 firebolt winterwolf siren chainbolt*2 riptide*2 tome*2 coral tempest*2 icewitch thunderbird*2 djinn phoenix stormgiant maelstrom kraken'};
const DECKMIN=18,DECKMAX=30;
/* what a player may bring to a duel: real cards, right size, no more than three copies counting fused ones */
function okDeck(d){if(!Array.isArray(d)||d.length<DECKMIN||d.length>DECKMAX)return false;const n={};for(const i of d){if(typeof i!=='string'||!Object.hasOwn(C,i)||C[i].tok||!live(i))return false;n[base(i)]=(n[base(i)]||0)+rankOf(i);if(n[base(i)]>(C[i].boss?1:3))return false}return true}
/* decks that players build for duels from all cards: no fused cards, three copies, each legendary once and four of them at most */
const LEGMAX=4,copiesMax=id=>C[id].r===3?1:3,legends=d=>d.filter(i=>C[i].r===3).length;
const CARDS=Object.keys(C).filter(i=>!C[i].tok&&!C[i].boss&&!C[i].rk&&live(i));
const okOwn=d=>okDeck(d)&&d.every(i=>!C[i].rk&&!C[i].boss&&d.filter(x=>x===i).length<=copiesMax(i))&&legends(d)<=LEGMAX;
/* what a game has to allow for this deck: 1 own decks, 2 campaign decks as well, 0 not a deck */
const deckTier=d=>okOwn(d)?1:okDeck(d)?2:0;
/* very strong decks: examples for the deck builder and the opponents in its test battles */
const STRONG={
  knight:'squire*2 miner*2 ghoul shieldbearer bogslime kegger whelp knight banshee horn*2 captain*2 runegolem scholar portal blackknight winglion avalanche slimeking seraph kraken',
  mage:'firebolt heal whelp kegger arrowrain tome siphon elixir banshee*2 gel moonspring ferryman shieldangel*2 portal*2 boneknight frostdrake dragonbreath avalanche slimeking seraph kraken',
  binder:'slime*2 firebolt torch bogslime kegger*2 arrowrain riptide gel ferryman*2 horn manticore*2 champion druid*2 gorgon stormgiant blackknight dragonbreath slimeking kraken',
  grave:'bones*2 ghoul*2 acid siphon kegger*2 bogslime banshee*2 gel ferryman*2 boneknight vampire stormgiant*2 dragonbreath avalanche mammoth lich slimeking bonedragon',
  storm:'wisp bones sprite ghoul*2 damned riptide*2 draugr*2 arrowrain archer bogslime ferryman thunderbird*2 portal*2 stormgiant*2 dragonbreath mammoth kraken seraph'};
const deckOf=s=>s.split(' ').flatMap(x=>{const[i,n]=x.split('*');return Array(+n||1).fill(i)});

/* ---------- RELICS ---------- */
const RELIC={
  reliquary:{n:'Iron Reliquary',t:'You start each battle with 8 more health.'}, phial:{n:'Cinder Phial',t:'Your spells deal 1 more damage.'},
  ledger:{n:'Quartermaster’s Ledger',t:'Draw two extra cards at the start of each battle.'}, tooth:{n:'Wyrm Tooth',t:'You start each battle with 1 extra mana crystal.'},
  bell:{n:'Goblin Bell',t:'A Goblin Sneak starts each battle on your side.'}, aegis:{n:'Martyr’s Aegis',t:'The first creature you play each battle has Ward.'},
  leech:{n:'Leech Stone',t:'Restore 2 health to your hero at the end of your turn.'}, banner:{n:'Tattered Banner',t:'Creatures you play have 1 more defense.'},
  anvil:{n:'The Thane’s Anvil',t:'You start each battle with 6 armor.'}, acorn:{n:'Silver Acorn',t:'Your creatures heal 1 at the end of your turn.'},
  signet:{n:'Signet of the Vigil',t:'Your hero power costs 1 less mana.'}, halo:{n:'Broken Halo',t:'The first time you would die in a battle, you survive with 1 health.'}};

/* ---------- CAMPAIGN ---------- */
const FOES=[
  {id:'mother',gives:'slime acid bogslime ironslime sparks wisp',n:'Mother Ooze',place:'The Drowned Field',sky:'bog',hp:14,x:14,y:80,slip:.35,story:'Reedmarsh lost its harvest, then its scarecrow, then the farmer. Something out in the flooded rows is still hungry.',line:'Glub.',
    pow:{n:'Bud',c:2,on:[{o:'summon',id:'slimelet',n:1}]},deck:'slime*5 acid*2 bogslime*4 ironslime*2 slimelet*3'},
  {id:'torch',gives:'sneak torch brute rider raid whetstone',n:'Snikkit',art:'snikkit',place:'The Toll Bridge',sky:'cave',hp:21,x:17,y:58,slip:.25,story:'The old bridge has a new tollkeeper. He takes coin, boots, teeth, or whatever is left when his cousins are done.',line:'Toll’s gone up! Pay in fingers!',
    pow:{n:'Hurl Rock',c:2,tg:'any',on:[{o:'dmg',n:1,to:'t'}]},deck:'sneak*4 torch*3 rider*3 brute*3 raid*2 shaman*1'},
  {id:'screech',gives:'harpy cockatrice werewolf frostbind eel wraith',n:'Old Screech',place:'The Hanged Wood',sky:'crag',hp:23,cap:1,x:9,y:41,slip:.18,story:'Travellers follow a crying child off the road. There is no child. There are feathers, and a great many shoes.',line:'Pretty eyes. Mine soon.',
    pow:{n:'Rake',c:2,on:[{o:'dmg',n:1,to:'foes'}]},deck:'harpy*4 cockatrice*2 slime*2 rider*2 minotaur*2 acid*2 brute*1 werewolf*1 frostbind*1'},
  {id:'goblinking',gives:'shaman champion kegger horn goblinking',n:'Grubnash',art:'grubnash',title:'the Goblin King',place:'Gutterhall',sky:'fire',hp:34,x:30,y:22,boss:1,slip:.1,story:'Forty clans under one stolen crown. Grubnash built his throne from castle doors, and he is looking for yours.',line:'Kneel, or get shorter!',trait:'Starts with two Goblin Runts in play. Every second turn he fuses two of the same creature.',fuses:1,start:['runt','runt'],
    phase:{at:10,line:'GUARDS! ALL OF YOU! NOW!',on:[{o:'summon',id:'sneak',n:2}]},
    pow:{n:'Rabble',c:2,on:[{o:'summon',id:'runt',n:1}]},deck:'sneak*3 torch*3 rider*2 brute*2 brute+*1 shaman*1 champion*2 goblinking*1 raid*2 runt*3'},
  {id:'slimeking',gives:'gel heal siren riptide coral slimeking',n:'His Viscous Majesty',title:'the Slime King',place:'The Sunken Cellar',sky:'bog',hp:34,cap:1,x:42,y:48,boss:1,slip:.08,story:'Beneath the abbey, a hundred years of spilled wine and lost knights have learned to wear a crown.',line:'We have digested better than you.',trait:'Starts with an Iron Slime in play. Every second turn he fuses two of the same slime.',fuses:1,start:['ironslime'],
    phase:{at:12,line:'We are... legion!',on:[{o:'summon',id:'slimelet',n:3}]},
    pow:{n:'Ooze',c:2,on:[{o:'summon',id:'slimelet',n:1}]},deck:'slime*5 acid*2 bogslime*3 ironslime*2 slimeking*1 gel*1 slimelet*5 heal*1'},
  {id:'harrow',gives:'minotaur manticore griffin axe mimic hydra',n:'Harrowhorn',place:'The Labyrinth of Horn',sky:'blood',hp:38,cap:1,x:52,y:84,slip:.06,story:'The walls move at night. The thing inside has stopped looking for the exit and started enjoying the company.',line:'Run. It is better when you run.',trait:'Starts with a Goblin Brute in play.',start:['brute'],
    pow:{n:'Sharpen Horns',c:2,tg:'allyUnit',on:[{o:'buff',a:1,h:1,to:'t'}]},deck:'minotaur*3 minotaur+*1 harpy*3 rider*2 rider+*1 brute*2 brute+*1 cockatrice*2 manticore*2 griffin*2 champion*2 axe*1 torch*2'},
  {id:'blackknight',gives:'squire spearman shieldbearer cleric lancer knight captain blackknight blessing wardlight bones ghoul boneknight paladin',n:'Sir Corvane',art:'corvane',title:'the Black Knight',place:'The Broken Vigil',sky:'castle',hp:34,cap:1,x:69,y:58,boss:1,slip:.04,story:'He swore to hold the gate until relieved. Nobody came. He is holding it still, against everyone.',line:'None shall pass. None ever have.',trait:'Starts with a Shieldbearer in play. Every second turn he fuses two of the same creature.',fuses:1,start:['shieldbearer'],
    phase:{at:12,line:'The Vigil does not end!',on:[{o:'summon',id:'knight',n:1},{o:'armor',n:3}]},
    pow:{n:'Muster',c:2,on:[{o:'summon',id:'recruit',n:1}]},deck:'squire*1 squire+*1 spearman*1 spearman+*1 shieldbearer*2 lancer*2 knight*1 knight+*1 captain*2 blackknight*2 paladin*1 horn*1 wardlight*1 axe*1 cleric*1 boneknight*1 bones*2'},
  {id:'archmage',gives:'apprentice battlemage firebolt hail tome meteor siphon opengrave banshee djinn runegolem archmage',n:'Ysidor the Unlit',art:'ysidor',place:'The Glass Tower',sky:'tower',hp:42,cap:2,x:63,y:27,slip:.03,story:'He read the last page first. Now every candle in the tower burns downward and nobody remembers his students.',line:'I have already seen how you die.',
    pow:{n:'Cinder',c:2,tg:'any',on:[{o:'dmg',n:1,to:'t'}]},deck:'apprentice*3 battlemage*2 battlemage+*2 shieldbearer*2 shieldbearer+*1 archmage*2 firebolt+*2 frostbind*1 frostbind+*1 hail*1 meteor*2 tome*1 gel*1 frostdrake*2 whelp+*2 knight*1 knight+*1'},
  {id:'threefold',gives:'chainbolt tempest thunderbird gorgon phoenix chimera stormgiant',n:'The Threefold Beast',place:'Chimera’s Crag',sky:'crag',hp:38,cap:2,x:86,y:42,slip:.02,story:'Lion, goat and wyrm sewn into one hide by a wizard who did not live to regret it. The heads disagree on everything but supper.',line:'WE hunger. I hunger. Baaa.',
    pow:{n:'Savage',c:2,on:[{o:'dmg',n:2,to:'split'}]},deck:'harpy*2 harpy+*2 cockatrice*1 cockatrice+*2 minotaur*1 minotaur+*2 manticore+*2 griffin*1 griffin+*1 chimera*2 whelp+*2 torch*2 hydra*1 rider+*2'},
  {id:'vharoth',gives:'whelp frostdrake emberdragon dragonbreath plague lich bonedragon maelstrom kraken seraph vharoth',n:'Vharoth',title:'the Ashen Sky',place:'Wyrmgrave',sky:'fire',hp:42,cap:1,x:81,y:14,boss:1,slip:0,story:'The mountain was never a mountain. It is awake, it wears the last king’s crown on its brow, still dripping, and it has noticed you.',line:'Another candle, come to be snuffed.',trait:'Burns every enemy creature for 1 damage every fourth turn. Every second turn he fuses two of the same creature.',fuses:1,burn:4,
    phase:{at:15,line:'ENOUGH. LET THE SKY FALL.',on:[{o:'dmg',n:2,to:'foesAll'},{o:'summon',id:'whelp',n:1}]},
    pow:{n:'Cinder',c:2,tg:'any',on:[{o:'dmg',n:1,to:'t'}]},deck:'whelp*2 whelp+*1 whelp++*1 frostdrake*1 frostdrake+*1 emberdragon*1 vharoth*1 firebolt*2 firebolt+*1 dragonbreath*1 ironslime+*1 minotaur+*2 brute+*1 sneak*2 kegger*1 torch*3 runt*3'},
  /* ----- Act II ----- */
  {id:'borgrim',n:'Borgrim Blackbraid',place:'The Stone Gate',sky:'cave',board:'board',el:'steel',hp:40,cap:2,armor:4,x:10.5,y:82,slip:.02,gives:'miner axeman holdguard boarrider ale',story:'The dwarves closed their gate the day the mountain woke. Borgrim has not slept since, and he does not like visitors who smell of dragon.',line:'Gate’s shut. So will be your mouth.',trait:'Starts with 4 armor and a Gatehall Axeman in play.',start:['axeman'],
    pow:{n:'Brace',c:2,on:[{o:'armor',n:3}]},deck:'miner*3 brewer*2 axeman*2 axeman+*2 holdguard*2 holdguard+*1 boarrider*2 boarrider+*1 runesmith*2 bombardier*2 ale*2 spearman+*2 hammermaid*2'},
  {id:'korgan',n:'High Thane Durmak',title:'Lord of the Burning Forge',place:'The Burning Forge',sky:'fire',board:'board-hell',el:'fire',hp:64,cap:1,armor:6,x:13,y:42,boss:1,slip:.01,gives:'brewer runesmith bombardier hammermaid ballista runeblast moltengold korgan',story:'Seven kings forged this hall and none of them ever left it. Durmak sits on their anvils and has already picked the metal for your headstone.',line:'You will make a fine nail.',trait:'Starts with 6 armor and a Hold Guardian in play. Every third turn he gains 4 armor. Every second turn he fuses two of the same creature.',fuses:1,start:['holdguard'],every:{n:3,name:'Temper',on:[{o:'armor',n:4}]},
    phase:{at:18,line:'STOKE THE FORGE!',on:[{o:'dmg',n:2,to:'foes'},{o:'summon',id:'axeman+',n:1}]},
    pow:{n:'Hammer Blow',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'miner*2 miner+*1 brewer*2 axeman+*2 runesmith*1 runesmith+*1 holdguard+*2 bombardier*1 bombardier+*2 hammermaid*1 hammermaid+*1 boarrider+*1 ballista*2 korgan*1 runeblast*2 moltengold*2 runegolem*1'},
  {id:'sylwen',n:'Sylwen Greyleaf',place:'The Whispering Boughs',sky:'bog',board:'board-elf',el:'leaf',hp:54,cap:3,x:31.5,y:67,slip:.01,gives:'archer sprite owl arrowrain panther',story:'You never see the first arrow in this forest. It is the one that lands at your feet, as a courtesy. There is no second courtesy.',line:'That was the warning.',trait:'Starts with a Wood Elf Archer and a Bark Sprite in play.',start:['archer','sprite+'],
    pow:{n:'Aimed Shot',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'sprite*2 sprite+*1 archer*2 archer+*2 owl*2 owl+*1 elfhealer*2 panther*2 panther+*2 bladedancer*2 bladedancer+*1 druid*1 stag*2 arrowrain*2 arrowrain+*1 roots*2'},
  {id:'prince',n:'Prince Faelar',place:'The Silver Palace',sky:'tower',board:'board-elf',el:'leaf',hp:46,cap:2,x:53,y:61,slip:.01,gives:'elfhealer bladedancer stag elixir unicorn',story:'Three hundred years old and still waiting for the crown. He has fought every champion his mother sent him, and he has buried them all politely.',line:'Do try to make this interesting.',trait:'Starts with a Blade Dancer and a Great Owl in play.',start:['bladedancer','owl'],
    pow:{n:'Silver Edge',c:2,tg:'allyUnit',on:[{o:'buff',a:2,h:1,to:'t'}]},deck:'sprite+*2 owl*2 archer+*2 elfhealer*2 elfhealer+*1 bladedancer*2 bladedancer+*2 panther+*2 stag*2 stag+*1 druid*2 unicorn*1 elixir*2 blessing*1 arrowrain*1 roots+*1'},
  {id:'elfqueen',n:'Queen Vaeloria',title:'Heart of the Tree',place:'The Elder Tree',sky:'bog',board:'board-elf',el:'leaf',hp:50,cap:2,x:78,y:63,boss:1,slip:0,gives:'druid roots moonspring treant elfqueen',story:'The tree grew before there were names for things, and she has been its voice for most of that time. It is hungry this year.',line:'You have walked on my children to get here.',trait:'Every second turn she restores 3 health to herself and her creatures, and she fuses two of the same creature.',fuses:1,start:['sprite+'],every:{n:2,name:'Bloom',on:[{o:'heal',n:3,to:'mine'}]},
    phase:{at:20,line:'Roots, WAKE!',on:[{o:'freeze',to:'foes'},{o:'summon',id:'treant',n:1}]},
    pow:{n:'Thorns',c:2,on:[{o:'dmg',n:1,to:'foes'}]},deck:'sprite+*2 sprite++*1 elfhealer*1 elfhealer+*1 archer+*2 owl+*1 bladedancer+*2 panther+*2 stag+*2 druid*1 druid+*2 treant*1 elfqueen*1 roots*2 roots+*1 moonspring*2 arrowrain+*1'},
  {id:'wolfmother',n:'Hvita, the Wolf Mother',place:'The Pass of Teeth',sky:'tower',board:'board-ice',by:.499,el:'frost',hp:60,cap:3,x:64,y:50.5,slip:0,gives:'winterwolf northman icebear',story:'Her pack has eaten nothing but travellers since the snow came down from the mountain. The bells you hear are from the last sleigh.',line:'(She does not growl. She counts you.)',trait:'Starts with three Winter Wolves in play.',start:['winterwolf','winterwolf','winterwolf'],
    pow:{n:'Call the Pack',c:3,on:[{o:'summon',id:'winterwolf',n:1}]},deck:'winterwolf*3 winterwolf+*3 northman*2 northman+*2 icebear*2 icebear+*2 rider+*2 draugr*2 yeti*2 icewitch*2 werewolf+*2 frostbind+*2 mammoth*1'},
  {id:'oldyeti',n:'Grandfather Frost',place:'The Bone Cave',sky:'tower',board:'board-ice',by:.499,el:'frost',hp:54,cap:2,x:49,y:35,slip:0,gives:'yeti icegolem mammoth icespikes avalanche',story:'Oldest thing on the ice, and the angriest. He keeps the bones in rows. There is one gap left in the row by the door.',line:'RRRAAAAGH.',trait:'Starts with a Yeti in play. Every fourth turn he throws a boulder at your strongest creature.',start:['yeti'],every:{n:4,name:'Boulder',on:[{o:'kill',to:'strongest'}]},
    pow:{n:'Roar',c:2,on:[{o:'buff',a:-1,h:0,to:'foes'}]},deck:'winterwolf+*2 northman+*2 icebear+*3 icewitch*2 icewitch+*1 yeti*2 yeti+*2 icegolem*2 icegolem+*1 mammoth*2 mammoth+*1 icespikes*2 icespikes+*1 avalanche*1 draugr+*1'},
  {id:'isgrim',n:'Isgrim',title:'the Blizzard King',place:'The Palace of Ice',sky:'tower',board:'board-ice',by:.499,el:'frost',hp:52,cap:3,armor:4,x:60,y:18,boss:1,slip:0,gives:'draugr icewitch frozenhour blizzard isgrim',story:'He was a king of summer countries once. He asked for a realm that would never change, and something under the ice said yes.',line:'Stand still. You will do it forever.',trait:'Every fourth turn a storm freezes all your creatures. Every second turn he fuses two of the same creature.',fuses:1,every:{n:4,name:'Whiteout',on:[{o:'freeze',to:'foes'}]},start:['draugr+'],
    phase:{at:25,line:'WINTER HAS NO END!',on:[{o:'dmg',n:3,to:'foes'},{o:'summon',id:'icegolem',n:1}]},
    pow:{n:'Icicle',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'winterwolf+*2 draugr*1 draugr+*2 northman+*2 icewitch*1 icewitch+*2 icebear+*2 yeti+*2 icegolem+*2 mammoth+*1 frostdrake+*1 isgrim*1 icespikes+*2 blizzard*1 avalanche*1 frozenhour*1 frostbind+*2'},
  {id:'gatekeeper',n:'Seriel, Keeper of the Gate',place:'The Golden Stair',sky:'castle',board:'board-heaven',el:'holy',hp:52,cap:3,x:78,y:24,slip:0,gives:'squireangel winglion lightarcher pegasus shieldangel sanctuary',story:'Ten thousand steps, and an angel on the last one. He is not cruel. He has simply never let anyone living pass, and sees no reason to begin.',line:'Turn back. I will not ask again.',trait:'Starts with a Shield Angel in play. Every third turn his creatures gain Ward.',start:['shieldangel'],every:{n:3,name:'Aegis',on:[{o:'ward',to:'allies'}]},
    pow:{n:'Smite',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'squireangel*2 squireangel+*2 priestess*2 priestess+*1 lightarcher*1 lightarcher+*2 pegasus*2 pegasus+*2 shieldangel*2 shieldangel+*1 winglion*2 winglion+*1 scholar*2 sanctuary*2 blessing+*1 paladin*1'},
  {id:'archangel',n:'Valathiel',title:'the Archangel',place:'The Citadel of Light',sky:'castle',board:'board-heaven',el:'holy',hp:78,armor:5,x:89,y:13,boss:1,slip:0,gives:'priestess scholar ophanim renewal judgement archangel',story:'First sword of heaven. He has watched you since the dragon fell. He does not hate you. He wants to know whether you are enough.',line:'Show me what killed the Ashen Sky.',trait:'Starts with 5 armor and a Shield Angel. Every fourth turn he smites your strongest creature. Every second turn he fuses two of the same creature.',fuses:1,start:['shieldangel'],every:{n:4,name:'Judgement',on:[{o:'dmg',n:5,to:'strongest'}]},
    phase:[{at:40,line:'Good. Now I will try.',on:[{o:'ward',to:'allies'},{o:'summon',id:'winglion',n:1}]},{at:18,line:'BY ALL THE LIGHT THAT IS!',on:[{o:'dmg',n:3,to:'foesAll'},{o:'heal',n:8,to:'me'}]}],
    pow:{n:'Holy Fire',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'squireangel+*2 priestess+*2 lightarcher+*2 pegasus+*2 shieldangel+*2 winglion*1 winglion+*2 scholar*1 scholar+*1 ophanim*2 archangel*1 judgement*1 sanctuary*1 sanctuary+*1 blessing+*1 meteor+*1 paladin+*1 seraph*1'},
  /* ----- Act III ----- */
  {id:'cerberus',n:'Cerberus',title:'the Three-Headed',place:'The Gates of Hell',sky:'blood',board:'board-hell',el:'fire',hp:74,cap:2,x:11.5,y:79,boss:1,slip:0,gives:'imp hellhound gargoyle ferryman cerberus',story:'One head sleeps, one watches, one eats. Tonight all three are awake, and the chain that held them is lying in pieces on the road.',line:'Grrrr. GRRRR. (Sniff.)',trait:'Starts with three Hellhounds in play.',start:['hellhound','hellhound','hellhound'],
    phase:{at:28,line:'All three heads howl at once!',on:[{o:'buff',a:2,h:1,to:'allies'},{o:'summon',id:'hellhound+',n:1}]},
    pow:{n:'Three Bites',c:2,on:[{o:'dmg',n:3,to:'split'}]},deck:'imp+*2 hellhound*2 hellhound+*3 damned+*2 gargoyle*1 gargoyle+*2 scorpion+*2 ferryman*2 fury*1 fury+*1 nightmare+*2 demonknight+*1 ogre*1 cerberus*1 hellfire*1 rider++*1'},
  {id:'sloth',n:'Belphegor',title:'Sloth',place:'The Sunken Palace',sky:'bog',board:'board-hell',el:'shadow',hp:54,cap:3,x:24,y:58,boss:1,slip:0,gives:'damned jailer shadowhands sloth',story:'Nothing here moves but the water, and the water is in no hurry. Sit a moment. Everyone does. You can see their boots, under the lilies.',line:'Must we? ...Oh, very well.',trait:'Every third turn all your creatures fall asleep.',every:{n:3,name:'Drowse',on:[{o:'freeze',to:'foes'}]},start:['jailer'],
    phase:{at:38,line:'You are being... LOUD.',on:[{o:'summon',id:'jailer+',n:1},{o:'heal',n:10,to:'me'}]},
    pow:{n:'Weariness',c:2,on:[{o:'buff',a:-1,h:0,to:'foes'}]},deck:'damned+*3 cultist+*1 gargoyle+*2 holdguard+*2 jailer*1 jailer+*2 ironslime++*1 ferryman+*2 boneknight+*2 sloth*1 mammoth+*2 collector+*1 magma*1 shadowhands*2 frozenhour*1 plague*1 siphon+*2'},
  {id:'gluttony',n:'Beelzebub',title:'Gluttony',place:'The Endless Feast',sky:'cave',board:'board-hell',el:'rage',hp:56,cap:1,x:58,y:79,boss:1,slip:0,gives:'scorpion ogre hellfire gluttony',story:'The table has no end and the guests have no names. The mouth in the armor does the talking. The other one is busy.',line:'Sit! You are just in time to be served.',trait:'Every fourth turn he eats your weakest creature and heals 4.',every:{n:4,name:'Second Helping',on:[{o:'kill',to:'weakest'},{o:'heal',n:4,to:'me'}]},start:['ogre'],
    phase:{at:36,line:'MORE! BRING ME MORE!',on:[{o:'summon',id:'scorpion+',n:2}]},
    pow:{n:'Gnaw',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'imp+*2 acid++*2 damned+*2 scorpion*1 scorpion+*3 gargoyle+*2 bogslime++*1 fury+*2 demonknight+*2 ogre*1 ogre+*2 gluttony*1 hydra+*1 magma*1 hellfire+*2 siphon+*1'},
  {id:'greed',n:'Mammon',title:'Greed',place:'The Golden Vault',sky:'cave',board:'board-hell',el:'holy',hp:68,cap:4,x:50,y:53,boss:1,slip:0,gives:'cultist contract collector greed',story:'He has never owned enough to stop. Every coin on this hill was somebody’s last one, and he remembers each face.',line:'Lovely cards. Mine, I think.',trait:'Every third turn he steals a card from your hand.',every:{n:3,name:'Tithe',on:[{o:'steal',n:1}]},start:['gargoyle+'],
    phase:{at:35,line:'MINE! ALL OF IT, MINE!',on:[{o:'steal',n:2},{o:'armor',n:8}]},
    pow:{n:'Bribe',c:2,on:[{o:'draw',n:1}]},deck:'imp+*2 cultist*1 cultist+*2 hellhound+*2 gargoyle+*2 ferryman+*1 demonknight+*2 fury+*2 collector*1 collector+*2 greed*1 lavaserpent*2 contract*2 hellfire+*1 shadowhands*2 mimic*1 runegolem*1 djinn*1'},
  {id:'lust',n:'Asmodeus',title:'Lust',place:'The Palace of Roses',sky:'blood',board:'board-hell',el:'fire',hp:66,cap:4,x:84,y:59,boss:1,slip:0,gives:'fury portal vampire lust',story:'Behind the mask is whatever you miss most. The roses grow on those who looked. He has kept a space for you between two of them.',line:'Come closer. You already want to.',trait:'Every fourth turn he takes control of your weakest creature.',every:{n:4,name:'Beguile',on:[{o:'charm',to:'weakest'}]},start:['fury'],
    phase:{at:38,line:'You would raise a hand to ME?',on:[{o:'dmg',n:3,to:'foes'},{o:'summon',id:'fury+',n:1}]},
    pow:{n:'Burning Heart',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'imp+*2 cultist+*2 hellhound+*2 archer++*1 vampire*1 vampire+*2 fury*1 fury+*2 scorpion+*2 nightmare+*2 lust*1 lavaserpent*1 collector+*1 portal*2 hellfire+*2 shadowhands*2 gorgon*1'},
  {id:'envy',n:'Leviathan',title:'Envy',place:'The Lake of Mirrors',sky:'bog',board:'board-hell',el:'acid',hp:70,cap:4,x:22,y:33,boss:1,slip:0,gives:'lavaserpent assassin envy',story:'The mirrors show you as you might have been. She has broken every one that would not show her the same. She would like to try yours.',line:'Why should YOU have them?',trait:'Every third turn she summons a copy of your strongest creature.',every:{n:3,name:'Reflection',on:[{o:'mirror'}]},start:['scorpion+'],
    phase:{at:40,line:'I will wear your FACE!',on:[{o:'mirror'},{o:'freeze',to:'foes'}]},
    pow:{n:'Venom Spit',c:2,tg:'any',on:[{o:'dmg',n:2,to:'t'}]},deck:'acid++*2 damned+*2 winterwolf++*2 scorpion+*3 siren+*2 gargoyle++*1 cockatrice+*2 hydra+*1 lavaserpent*2 lavaserpent+*1 envy*1 gorgon*1 mimic*1 icespikes+*2 riptide+*1 hellfire+*2 shadowhands*2'},
  {id:'wrath',n:'Satan',title:'Wrath',place:'The Red Fortress',sky:'fire',board:'board-hell',el:'fire',hp:76,cap:3,armor:8,x:64,y:24,boss:1,slip:0,gives:'demonknight nightmare magma wrath',story:'The war here ended when there was nobody left to fight. He kept going. The walls are red because they have never been allowed to cool.',line:'FINALLY.',trait:'Every second turn all his creatures gain 1 attack.',every:{n:2,name:'Fury',on:[{o:'buff',a:1,h:0,to:'allies'}]},start:['demonknight'],
    phase:{at:42,line:'I. AM. NOT. DONE.',on:[{o:'dmg',n:3,to:'foesAll'},{o:'summon',id:'demonknight+',n:1}]},
    pow:{n:'Axe Throw',c:2,on:[{o:'dmg',n:4,to:'split'}]},deck:'imp+*2 hellhound+*3 northman++*2 werewolf++*1 gargoyle+*2 fury+*3 demonknight+*3 nightmare+*2 ogre+*2 magma*2 magma+*1 wrath*1 lavaserpent+*1 hellfire+*2 meteor+*1'},
  {id:'pride',n:'Lucifer',title:'Pride',place:'The Black Throne',sky:'castle',board:'board-hell',el:'shadow',hp:86,cap:1,armor:10,x:86,y:15,boss:1,slip:0,gives:'pride',story:'The first to fall, and the only one who never looked down. The other six are dead behind you. He has not stood up yet.',line:'Kneel, and I may let you serve.',trait:'Starts with 10 armor. Every fourth turn he destroys your strongest creature.',every:{n:4,name:'Humble',on:[{o:'kill',to:'strongest'}]},start:['gargoyle+'],
    phase:[{at:60,line:'You are... permitted to continue.',on:[{o:'summon',id:'fury+',n:1},{o:'buff',a:1,h:1,to:'allies'}]},{at:28,line:'I WAS THE MORNING STAR!',on:[{o:'dmg',n:3,to:'foesAll'},{o:'heal',n:10,to:'me'},{o:'summon',id:'demonknight+',n:1}]}],
    pow:{n:'Black Flame',c:2,tg:'any',on:[{o:'dmg',n:3,to:'t'}]},deck:'imp++*2 hellhound+*2 gargoyle+*2 scorpion+*2 fury+*2 demonknight+*2 nightmare+*2 collector+*2 ogre+*1 magma+*2 lavaserpent+*2 pride*1 seraph*1 bonedragon*1 hellfire+*2 shadowhands*2 judgement*1 portal*1'},
];
/* the three acts: which fights belong to them and what they look like */
const ACTS=[{n:'Act I',t:'The Ashen Sky',from:0,to:9,map:'map'},{n:'Act II',t:'The Gates of Heaven',from:10,to:19,map:'map2'},{n:'Act III',t:'The Seven Sins',from:20,to:27,map:'map3'}];
const actOf=i=>Math.max(0,ACTS.findIndex(a=>i<=a.to));
/* cards a player has access to in the campaign: the hero's first deck and what the beaten foes gave */
const unlocked=(hero,node)=>[...new Set([...deckOf(HERO[hero].deck),...FOES.slice(0,node).flatMap(f=>f.gives.split(' '))])];
/* what a foe hands over when beaten for the first time */
const giftOf=(i,owned=[])=>FOES[i].gives.split(' ').flatMap(c=>{const n=owned.filter(x=>base(x)===c).reduce((a,x)=>a+rankOf(x),0);return Array(Math.max(0,Math.min(C[c].r===3||C[c].boss?1:2,(C[c].boss?1:3)-n))).fill(c)});

/* ---------- ENGINE: plain JSON state, no drawing. fx.* are hooks the screen fills in ---------- */
const MAXB=6,MAXH=9;
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const nofx=new Proxy({},{get:(o,k)=>k==='attack'?async(x,t,strike)=>strike():async()=>{}});
const has=(u,k)=>u.k.includes(k);
const mkUnit=(g,id)=>({u:++g.uid,id,a:C[id].a,h:C[id].d,m:C[id].d,k:[...(C[id].k||[])],sick:1,used:0,ice:0});
const mkCard=(g,id)=>({u:++g.uid,id});
function newBattle(heroId,deck,relics,foeIx,skill=null){const h=HERO[heroId],f=FOES[foeIx],R=k=>relics.includes(k);const g={uid:0,foe:foeIx,turn:0,act:0,over:null,phase:0,p:[]};
  const side=(o,d)=>({hp:o.hp,max:o.hp,armor:0,mana:0,cap:0,deck:shuffle(d.map(id=>mkCard(g,id))),hand:[],b:[],pow:0,tired:0,...o.x});
  const hp=h.hp+(R('reliquary')?8:0);
  g.p[0]=side({hp,x:{hero:heroId,skill,relics:[...relics],cap:R('tooth')?1:0,armor:R('anvil')?6:0}},deck);g.p[1]=side({hp:f.hp,x:{foe:foeIx,relics:[],armor:f.armor||0,cap:f.cap||0}},deckOf(f.deck));
  if(R('bell'))g.p[0].b.push(mkUnit(g,'sneak'));
  for(const id of f.start||[])g.p[1].b.push(mkUnit(g,id));
  for(let i=0;i<3+(R('ledger')?2:0);i++)g.p[0].hand.push(g.p[0].deck.pop());for(let i=0;i<4;i++)g.p[1].hand.push(g.p[1].deck.pop());return g}
/* two players: side 0 goes first, side 1 gets an extra card and some armor for waiting */
function newDuel(a,b){const g={uid:0,foe:null,duel:1,turn:0,act:0,over:null,phase:0,p:[]};
  for(const[i,q]of[a,b].entries()){const hp=HERO[q.hero].hp,p={hp,max:hp,armor:i?SECOND.armor:0,mana:0,cap:0,deck:shuffle(q.deck.map(id=>mkCard(g,id))),hand:[],b:[],pow:0,tired:0,hero:q.hero,relics:[]};for(let k=0;k<3+i*SECOND.cards;k++)p.hand.push(p.deck.pop());g.p.push(p)}return g}
const SECOND={cards:2,armor:4};
const whose=(g,s)=>g.p[s].foe!=null?FOES[g.p[s].foe]:HERO[g.p[s].hero];
const powOf=(g,s)=>g.p[s].foe!=null?FOES[g.p[s].foe].pow:powAt(g.p[s].hero,g.p[s].skill);
const findU=(g,u)=>{for(const s of[0,1]){const i=g.p[s].b.findIndex(x=>x.u===u);if(i>=0)return{s,i,x:g.p[s].b[i]}}return null};
/* a target is 'h0', 'h1' or a creature's number */
const isH=t=>t==='h0'||t==='h1', hs=t=>+t[1];
const sideOf=(g,t)=>isH(t)?hs(t):findU(g,t)?.s;
function targets(g,s,tg){const me=g.p[s].b.map(x=>x.u),seen=g.p[1-s].b.filter(x=>!has(x,'veil')),fo=seen.map(x=>x.u);
  return{any:[...fo,'h'+(1-s),...me,'h'+s],ally:[...me,'h'+s],allyUnit:me,foeUnit:fo,hurt:seen.filter(x=>x.h<x.m).map(x=>x.u),weak:seen.filter(x=>x.a<=3).map(x=>x.u)}[tg]||[]}
const twins=(g,s,u)=>{const f=findU(g,u);return!f||f.s!==s||rankOf(f.x.id)>2?[]:g.p[s].b.filter(x=>x.u!==u&&base(x.id)===base(f.x.id)&&rankOf(x.id)<3).map(x=>x.u)};
const arcane=(g,s)=>g.p[s].b.filter(x=>has(x,'arcane')).length+(g.p[s].relics.includes('phial')?1:0);
function canPlay(g,s,c){const d=C[c.id],p=g.p[s];if(d.c>p.mana)return false;if(d.f!=='spell')return p.b.length<MAXB;
  if(d.tg&&!targets(g,s,d.tg).length)return false;if(d.on.some(o=>o.o==='summon'||o.o==='raise'||o.o==='charm')&&p.b.length>=MAXB)return false;if(d.on[0].o==='raise'&&!p.dead?.length)return false;return true}
const powCost=(g,s)=>Math.max(0,powOf(g,s).c-(g.p[s].relics.includes('signet')?1:0));
const canPow=(g,s)=>{const w=powOf(g,s),p=g.p[s];return!p.pow&&p.mana>=powCost(g,s)&&(!w.tg||targets(g,s,w.tg).length>0)&&!(w.on[0].o==='summon'&&p.b.length>=MAXB)};
const ready=(x)=>x.a>0&&!x.ice&&(!x.sick||has(x,'charge'))&&x.used<(has(x,'frenzy')?2:1);
function attackable(g,s){const b=g.p[1-s].b.filter(x=>!has(x,'veil')),gd=b.filter(x=>has(x,'guard'));return gd.length?gd.map(x=>x.u):[...b.map(x=>x.u),'h'+(1-s)]}

function makeEngine(g,fx){
  /* one packet of damage to many targets at once: hits=[[target,n]] */
  async function hurt(hits,src){const shown=[],mad=[],cold=[];let drained=0;
    for(const[t,n0]of hits){let n=n0;if(n<=0)continue;
      if(isH(t)){const p=g.p[hs(t)];const ab=Math.min(p.armor,n);p.armor-=ab;p.hp-=n-ab;shown.push([t,n,'hit']);drained+=n}
      else{const f=findU(g,t);if(!f)continue;const k=f.x.k.indexOf('ward');if(k>=0){f.x.k.splice(k,1);shown.push([t,0,'ward']);continue}
        if(has(f.x,'armored'))n--;if(n<1){shown.push([t,0,'hit']);continue}if(src&&has(src,'chill')&&!f.x.ice){f.x.ice=1;cold.push(t)}
        f.x.h-=n;drained+=n;if(has(f.x,'rage')&&f.x.h>0){f.x.a+=2;mad.push(t)}if(src&&has(src,'venom'))f.x.dead=1;shown.push([t,n,'hit'])}}
    await fx.hurt(shown,src);if(mad.length)await fx.buff(mad,{o:'buff'});if(cold.length)await fx.freeze(cold);if(src&&has(src,'drain')&&drained){const f=findU(g,src.u);if(f)await heal('h'+f.s,drained)}}
  async function heal(t,n){if(isH(t)){const p=g.p[hs(t)],d=Math.min(n,p.max-p.hp);p.hp+=d;await fx.heal(t,d)}else{const f=findU(g,t);if(!f)return;const d=Math.min(n,f.x.m-f.x.h);f.x.h+=d;await fx.heal(t,d)}}
  async function summon(s,id,at){const p=g.p[s];if(p.b.length>=MAXB)return null;const x=mkUnit(g,id);
    if(p.relics.includes('banner')){x.h++;x.m++}
    p.b.splice(at??p.b.length,0,x);await fx.arrive(s,x);return x}
  const used=(s,...ids)=>(g.p[s].pile||=[]).push(...ids);
  async function draw(s,n=1){const p=g.p[s];for(let i=0;i<n&&!g.over;i++){if(!p.deck.length){const L=p.pile||[];if(!L.length)return;p.pile=[];p.deck=shuffle(L.map(id=>mkCard(g,id)));await fx.reshuffle(s,L.length)}      // an empty deck is refilled with the cards already used
      const c=p.deck.pop();if(p.hand.length>=MAXH){used(s,c.id);await fx.burnt(s,c);continue}p.hand.push(c);await fx.draw(s,c)}}
  const area=(s,to,t,me)=>{const a=g.p[s].b,f=g.p[1-s].b,top=(L,v)=>L.length?[L.reduce((p,x)=>v(x)>v(p)?x:p).u]:[];return{strongest:top(f,x=>x.a*10+x.h),weakest:top(f,x=>-x.a-x.h),mine:[...a.map(x=>x.u),'h'+s],t:t!=null?[t]:[],foes:f.map(x=>x.u),foesAll:[...f.map(x=>x.u),'h'+(1-s)],face:['h'+(1-s)],allies:a.map(x=>x.u),others:a.filter(x=>x.u!==me?.u).map(x=>x.u),tribe:a.filter(x=>x.u!==me?.u&&C[x.id].f===(me?C[me.id].f:'')).map(x=>x.u),me:['h'+s]}[to]||[]};
  async function run(s,ops,o={}){ /* o: target t, unit me, spell id, at */
    for(const x of ops){if(g.over)return;const L=area(s,x.to,o.t,o.me);const bonus=o.spell?arcane(g,s):0;
      switch(x.o){
        case'dmg':{const n=x.n+bonus;if(x.to==='split'){const m=new Map();for(let i=0;i<n;i++){const live=['h'+(1-s),...g.p[1-s].b.filter(u=>u.h>(m.get(u.u)||0)).map(u=>u.u)];const t=pick(live);m.set(t,(m.get(t)||0)+1)}await fx.cast(s,o,x,[...m.keys()]);await hurt([...m])}
          else{await fx.cast(s,o,x,L);await hurt(L.map(t=>[t,n]))}break}
        case'heal':{const H=L.filter(t=>isH(t)?g.p[hs(t)].hp<g.p[hs(t)].max:findU(g,t)?.x.h<findU(g,t)?.x.m);if(x.to==='mine'&&!H.length)break;await fx.cast(s,o,x,x.to==='mine'?H:L);for(const t of x.to==='mine'?H:L)await heal(t,x.n);break}
        case'buff':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f){f.x.a=Math.max(0,f.x.a+x.a);f.x.h+=x.h;f.x.m+=x.h}}if(L.length)await fx.buff(L,x);break;
        case'ward':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f&&!has(f.x,'ward'))f.x.k.push('ward')}await fx.buff(L,x);break;
        case'freeze':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f)f.x.ice=1}if(L.length)await fx.freeze(L);break;
        case'kill':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f)f.x.dead=1}break;
        case'morph':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f){const n=mkUnit(g,x.id);n.card=f.x.card;g.p[f.s].b[f.i]=n;await fx.morph(f.x,n)}}break;
        case'summon':if(o.spell||o.pow)await fx.cast(s,o,x,[]);for(let i=0;i<x.n;i++)await summon(s,x.id,o.at!=null?o.at+i:undefined);break;
        case'draw':await fx.cast(s,o,x,[]);await draw(s,x.n);break;
        case'raise':await fx.cast(s,o,x,[]);for(let i=0;i<x.n;i++){const D=g.p[s].dead||[];if(!D.length||g.p[s].b.length>=MAXB)break;await fx.raise(s);await summon(s,D.splice(rnd(D.length),1)[0])}break;
        case'cull':{const V=g.p[1-s].b.filter(u=>u.a<=x.n).map(u=>u.u);await fx.cast(s,o,x,V);for(const t of V)findU(g,t).x.dead=1;break}
        case'chain':{await fx.cast(s,o,x,L);await hurt(L.map(t=>[t,x.n+bonus]));let from=o.t;const hit=[o.t];for(const n of[x.n-1,x.n-2]){const T=['h'+(1-s),...g.p[1-s].b.filter(u=>u.h>0).map(u=>u.u)].filter(t=>!hit.includes(t));if(!T.length||n<1)break;const t=pick(T);await fx.arc(from,t);await hurt([[t,n+bonus]]);hit.push(t);from=t}break}
        case'bounce':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(!f)continue;await fx.bounce(f.s,f.x);g.p[f.s].b.splice(f.i,1);if(!C[f.x.id].tok&&g.p[f.s].hand.length<MAXH)g.p[f.s].hand.push(mkCard(g,f.x.id))}break;
        case'stone':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t);if(f){f.x.a=0;f.x.stone=1}}await fx.stone(L);break;
        case'copy':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t),m=findU(g,o.me.u);if(f&&m){const n=mkUnit(g,f.x.id);n.a=f.x.a;n.h=n.m=Math.max(1,f.x.h);n.k=[...f.x.k];n.card=m.x.card;g.p[m.s].b[m.i]=n;await fx.morph(m.x,n)}}break;
        case'gift':await fx.cast(s,o,x,[]);for(let i=0;i<x.n;i++){if(g.p[s].hand.length>=MAXH)break;const c=mkCard(g,pick(Object.keys(C).filter(i=>C[i].f==='spell'&&!C[i].rk&&live(i))));g.p[s].hand.push(c);await fx.draw(s,c)}break;
        case'pay':g.p[s].hp-=x.n;await fx.hurt([['h'+s,x.n,'hit']],null);break;
        case'steal':await fx.cast(s,o,x,[]);for(let i=0;i<x.n;i++){const H=g.p[1-s].hand;if(!H.length||g.p[s].hand.length>=MAXH)break;const c=H.splice(rnd(H.length),1)[0];await fx.steal(s);g.p[s].hand.push(c);await fx.draw(s,c)}break;
        case'charm':for(const t of L){const f=findU(g,t);if(!f||g.p[s].b.length>=MAXB)continue;await fx.cast(s,o,x,[t]);g.p[f.s].b.splice(f.i,1);f.x.sick=1;f.x.used=0;f.x.ice=0;g.p[s].b.push(f.x);await fx.charm(s,f.x)}break;
        case'devour':await fx.cast(s,o,x,L);for(const t of L){const f=findU(g,t),m=o.me&&findU(g,o.me.u);if(f&&m){f.x.dead=1;m.x.a+=f.x.a;m.x.h+=Math.max(1,f.x.h);m.x.m+=Math.max(1,f.x.h);await fx.buff([m.x.u],{o:'buff'})}}break;
        case'mirror':{const t=area(s,'strongest')[0],f=t!=null&&findU(g,t);if(!f||g.p[s].b.length>=MAXB)break;await fx.cast(s,o,x,[t]);const n=await summon(s,f.x.id);if(n){n.a=f.x.a;n.h=n.m=Math.max(1,f.x.h);n.k=[...f.x.k]}break}
        case'armor':g.p[s].armor+=x.n;await fx.armor(s,x.n);break}
      await fx.sync()}}
  /* remove the dead, trigger last breaths, check for a winner and boss phases */
  async function settle(){for(let guard=0;guard<20;guard++){
      const h0=g.p[0];if(!g.over&&h0.hp<=0&&h0.relics.includes('halo')&&!h0.halo&&g.p[1].hp>0){h0.halo=1;h0.hp=1;await fx.halo(0)}
      if(!g.over&&(g.p[0].hp<=0||g.p[1].hp<=0)){g.over=g.p[0].hp>0?'win':g.p[1].hp>0||!g.duel?'lose':'draw';await fx.over(g.over);return}
      if(g.over)return;
      const dead=[];for(const s of[0,1])g.p[s].b.forEach((x,i)=>{if(x.h<=0||x.dead)dead.push({s,i,x})});
      if(dead.length){await fx.die(dead);for(const d of dead){d.at=g.p[d.s].b.indexOf(d.x);g.p[d.s].b.splice(d.at,1)}await fx.sync();
        for(const d of dead){const p=g.p[d.s];if(has(d.x,'undying')){d.rise=1}else{if(!C[d.x.id].tok)(p.dead||=[]).push(d.x.id);if(d.x.card)used(d.s,...d.x.card)}}
        const fed=[];for(const s of[0,1])for(const x of g.p[s].b)if(has(x,'harvest')){x.a+=dead.length;fed.push(x.u)}if(fed.length)await fx.buff(fed,{o:'buff'});
        for(const d of dead){const p=g.p[d.s];if(C[d.x.id].last)await run(d.s,C[d.x.id].last,{at:Math.min(d.at,p.b.length)});
          if(d.rise&&p.b.length<MAXB){const x=mkUnit(g,d.x.id);x.k=x.k.filter(k=>k!=='undying');x.h=1;x.card=d.x.card;p.b.splice(Math.min(d.at,p.b.length),0,x);await fx.rise(d.s,x)}}continue}
      const f=FOES[g.foe],ph=f?.phase&&[f.phase].flat()[g.phase];if(ph&&g.p[1].hp<=ph.at){g.phase++;await fx.phase(ph);await run(1,ph.on);continue}
      return}}
  async function play(s,cu,t){const p=g.p[s],i=p.hand.findIndex(c=>c.u===cu);if(i<0||!canPlay(g,s,p.hand[i])||g.over)return false;const c=p.hand[i],d=C[c.id];
    if(d.tg){const T=targets(g,s,d.tg);if(T.length&&!T.includes(t))return false;if(!T.length)t=null}
    p.hand.splice(i,1);p.mana-=d.c;
    if(d.f==='spell'){used(s,c.id);await fx.reveal(s,c);await run(s,d.on,{t,spell:c.id});const up=p.b.filter(x=>has(x,'surge')&&x.h>0);if(up.length&&!g.over){for(const x of up)x.a++;await fx.buff(up.map(x=>x.u),{o:'surge'})}}
    else{await fx.reveal(s,c);const x=await summon(s,c.id);if(x)x.card=[c.id];if(x&&!p.first&&p.relics.includes('aegis')){p.first=1;if(!has(x,'ward')){x.k.push('ward');await fx.buff([x.u],{o:'ward'})}}
      if(d.on&&x&&(!d.tg||t!=null))await run(s,d.on,{t,me:x})}
    await settle();await fx.sync();return true}
  async function power(s,t){if(!canPow(g,s)||g.over)return false;const w=powOf(g,s),p=g.p[s];if(w.tg&&!targets(g,s,w.tg).includes(t))return false;
    p.mana-=powCost(g,s);p.pow=1;await fx.power(s,w);await run(s,w.on,{t,pow:1});await settle();await fx.sync();return true}
  async function attack(s,u,t){const f=findU(g,u);if(!f||f.s!==s||g.over||!ready(f.x)||!attackable(g,s).includes(t))return false;const x=f.x;x.used++;const vi=x.k.indexOf('veil');if(vi>=0)x.k.splice(vi,1);
    await fx.attack(x,t,async()=>{const hits=[[t,x.a]];
      if(has(x,'cleave')&&!isH(t)){const q=findU(g,t);for(const n of[g.p[q.s].b[q.i-1],g.p[q.s].b[q.i+1]])if(n)hits.push([n.u,x.a])}
      const back=isH(t)?null:findU(g,t).x,ba=back?.a||0;await hurt(hits,x);if(back&&ba>0)await hurt([[u,ba]],back)});
    if(has(x,'arc')&&!g.over){const T=['h'+(1-s),...g.p[1-s].b.filter(y=>y.h>0).map(y=>y.u)].filter(y=>y!==t);if(T.length&&g.p[1-s].hp>0){const y=pick(T);await fx.arc(t,y);await hurt([[y,2]])}}
    await settle();await fx.sync();return true}
  /* two of the same creature become one: attack and defense add up, plus 1 each, and the rank rises */
  async function fuse(s,from,to){if(g.over||!twins(g,s,from).includes(to))return false;const A=findU(g,from),B=findU(g,to),a=A.x,b=B.x,r=Math.min(3,rankOf(a.id)+rankOf(b.id)),id=ranked(b.id,r);
    await fx.fuse(s,a,b,r);g.p[s].b.splice(A.i,1);b.id=id;b.a+=a.a+1;b.h+=a.h+1;b.m+=a.m+1;b.k=[...new Set([...b.k,...a.k,...(r===3&&C[id].f!=='spell'?[APEX[base(id)]]:[])])];b.card=[...(b.card||[]),...(a.card||[])];b.used=Math.max(a.used,b.used);b.ice=a.ice&&b.ice;
    await fx.fused(s,b,r);await fx.sync();return true}
  async function begin(s){const p=g.p[s];g.act=s;if(s===0)g.turn++;p.cap=Math.min(10,p.cap+1);p.mana=p.cap;p.pow=0;for(const x of p.b){x.sick=0;x.used=0}
    await fx.turn(s);await draw(s,1);await fx.sync()}
  async function end(s){const p=g.p[s];if(p.relics.includes('leech')&&p.hp<p.max)await heal('h'+s,2);if(p.relics.includes('acorn'))for(const x of p.b)if(x.h<x.m)await heal(x.u,1);for(const x of p.b)if(has(x,'regrow')&&x.h<x.m)await heal(x.u,x.m-x.h);for(const x of[...p.b])if(C[x.id].eot&&x.h>0){await run(s,C[x.id].eot,{me:x});await settle();if(g.over)return}for(const x of p.b)x.ice=0;
    const w=whose(g,s);if(w.burn&&g.turn%w.burn===0&&g.p[1-s].b.length){await run(s,[{o:'dmg',n:1,to:'foes'}],{pow:1,burn:1});await settle()}
    if(w.every&&g.turn%w.every.n===0&&!g.over){await fx.power(s,w.every);await run(s,w.every.on,{pow:1});await settle()}await fx.sync()}
  return{g,play,power,attack,fuse,begin,end,draw,settle}}

/* ---------- ENEMY AI ---------- */
const worth=x=>x.a+x.h+.5+(has(x,'guard')?1:0)+(has(x,'ward')?2:0)+(has(x,'venom')?2.5:0)+(has(x,'frenzy')?x.a:0)+(has(x,'drain')?1.5:0)+(has(x,'cleave')?2:0)+(C[x.id].last?2:0)+(has(x,'undying')?2:0)+(has(x,'arc')?2:0)+(has(x,'harvest')||has(x,'surge')||has(x,'rage')||has(x,'veil')||has(x,'chill')||has(x,'armored')||has(x,'regrow')?1.5:0)+(C[x.id].eot?2:0);
function opScore(g,s,ops,t,spell,me){let v=0;const f=t!=null&&!isH(t)?findU(g,t):null,mine=t!=null&&sideOf(g,t)===s,bonus=spell?arcane(g,s):0;
  const dm=(x,n)=>has(x,'ward')?1:n>=x.h?worth(x)+1-Math.max(0,n-x.h)*.25:n*.7;
  for(const x of ops){const n=(x.n||0)+bonus,fo=g.p[1-s];
    if(x.o==='pay'){v-=g.p[s].hp<=x.n?500:x.n*(g.p[s].hp<12?1:.45);continue}
    if(x.o==='heal'&&x.to==='mine'){v+=Math.min(x.n,g.p[s].max-g.p[s].hp)*.6+g.p[s].b.reduce((a,u)=>a+Math.min(x.n,u.m-u.h)*.7,0);continue}
    if((x.o==='kill'||x.o==='charm')&&(x.to==='strongest'||x.to==='weakest')){const L=fo.b.map(worth);if(L.length)v+=(x.to==='strongest'?Math.max(...L):Math.min(...L))*(x.o==='charm'?1.8:1);continue}
    if(x.o==='mirror'){v+=fo.b.length?Math.max(...fo.b.map(worth)):0;continue}if(x.o==='steal'){v+=Math.min(x.n,fo.hand.length)*3;continue}
    if(f&&x.o==='charm')v+=worth(f.x)*1.8;if(f&&x.o==='devour')v+=worth(f.x)+f.x.a+f.x.h;
    if(x.o==='ward'&&x.to==='allies'){v+=g.p[s].b.filter(u=>!has(u,'ward')).length*2.4;continue}
    if(x.o==='dmg'){if(x.to==='t'){if(mine)return-99;v+=f?dm(f.x,n):n>=fo.hp+fo.armor?200:n*.75}else if(x.to==='foes'||x.to==='foesAll'){v+=fo.b.reduce((a,u)=>a+dm(u,n),0);if(x.to==='foesAll')v+=n*.7}else v+=n*1.05}
    if(x.o==='heal'){const miss=x.to==='me'?g.p[s].max-g.p[s].hp:isH(t)?g.p[s].max-g.p[s].hp:f?f.x.m-f.x.h:0;v+=Math.min(n,miss)*(isH(t)&&g.p[s].hp<14?.95:.6)}
    if(x.o==='buff'&&x.to==='foes'){v+=fo.b.reduce((a,u)=>a+Math.min(u.a,-x.a)*.9,0);continue}
    if(x.o==='ward'&&x.to==='others'){v+=g.p[s].b.filter(u=>!has(u,'ward')).length*2.2;continue}
    if(x.o==='buff'){const L=x.to==='t'?(f?[f.x]:[]):g.p[s].b.filter(u=>x.to!=='tribe'||C[u.id].f===(me?C[me].f:''));v+=L.reduce((a,u)=>a+(x.a*(ready(u)?1.15:.8)+x.h*.9)*(has(u,'frenzy')?1.3:1),0)}
    if(x.o==='ward'&&f)v+=has(f.x,'ward')?0:f.x.a*.7+1;
    if(x.o==='summon')v+=Math.min(x.n,MAXB-g.p[s].b.length)*(C[x.id].a+C[x.id].d+.5);
    if(x.o==='draw')v+=g.p[s].hand.length>6?0:x.n*2;
    if(x.o==='freeze'){const L=x.to==='t'?(f?[f.x]:[]):fo.b;v+=L.reduce((a,u)=>a+u.a*.6,0)}
    if(x.o==='raise'){const D=g.p[s].dead||[];v+=D.length?Math.min(x.n,D.length,MAXB-g.p[s].b.length)*D.reduce((a,i)=>a+C[i].a+C[i].d+.5,0)/D.length:0}
    if(x.o==='cull')v+=fo.b.filter(u=>u.a<=x.n).reduce((a,u)=>a+worth(u),0);if(x.o==='chain')v+=(f?dm(f.x,n):mine?-99:n*.75)+Math.min(2,fo.b.length)*1.5;if(x.o==='bounce'&&f)v+=worth(f.x)*.75;if(x.o==='stone'&&f)v+=f.x.a*1.2;if(x.o==='copy'&&f)v+=worth(f.x)-6;if(x.o==='gift')v+=x.n*2;
    if(x.o==='kill'&&f)v+=worth(f.x);if(x.o==='morph'&&f)v+=worth(f.x)-2.5}
  return v}
function plans(g,s){const out=[],p=g.p[s];
  for(const c of p.hand){if(!canPlay(g,s,c))continue;const d=C[c.id],T=d.tg?targets(g,s,d.tg):[];const base=d.f==='spell'?-d.c*1.15:d.a+d.d+.5+(d.k?.length||0)+d.c*.3;
    for(const t of T.length?T:[null]){const v=base+(d.on&&(!d.tg||t!=null)?opScore(g,s,d.on,t,d.f==='spell',d.f==='spell'?null:c.id):0);out.push({k:'play',u:c.u,t,v})}}
  if(canPow(g,s)){const w=powOf(g,s),T=w.tg?targets(g,s,w.tg):[null];for(const t of T)out.push({k:'pow',t,v:opScore(g,s,w.on,t,false,null)-.6})}
  return out.sort((a,b)=>b.v-a.v)}
/* foes of the first two acts trade creatures more often: what a hit on the hero is worth, and what losing the own creature costs */
const TASTE={plain:{face:.95,loss:.85},trader:{face:.65,loss:.7}},tasteOf=(g,s)=>{const f=g.p[s].foe;return f!=null&&f<=ACTS[1].to?TASTE.trader:TASTE.plain};
function bestAttack(g,s,slip){const w=tasteOf(g,s),at=g.p[s].b.filter(ready);if(!at.length)return null;const T=attackable(g,s),fo=g.p[1-s],face='h'+(1-s);
  const tot=at.reduce((n,x)=>n+x.a*(has(x,'frenzy')?2-x.used:1),0),lethal=T.includes(face)&&tot>=fo.hp+fo.armor,threat=fo.b.reduce((n,x)=>n+x.a,0),danger=threat>=g.p[s].hp*.6;
  let best=null;for(const x of at){if(Math.random()<slip)return{u:x.u,t:pick(T),v:1};
    for(const t of T){let v;if(isH(t))v=lethal?500:x.a*(danger?Math.min(.55,w.face):w.face);
      else{const y=findU(g,t).x,kill=!has(y,'ward')&&(x.a>=y.h||has(x,'venom')),die=!has(x,'ward')&&(y.a>=x.h||has(y,'venom')&&y.a>0);
        v=(kill?worth(y)+1:has(y,'ward')?1.2:x.a*.55)-(die?worth(x)*w.loss:Math.min(y.a,x.h)*.35)+(has(y,'guard')?1.5:0);if(kill)v-=(x.a-y.h)*.12}
      if(!best||v>best.v)best={u:x.u,t,v}}}
  if(best&&best.v<=0){if(T.includes(face))return{u:best.u,t:face,v:0};if(best.v<-3)return null}return best}
async function aiTurn(E,s,slip=0,pause=async()=>{}){const g=E.g;
  const doPlans=async()=>{for(let i=0;i<14&&!g.over;i++){const L=plans(g,s);if(!L.length)return;let m=L[0];if(Math.random()<slip)m=pick(L.filter(x=>x.v>-5).concat(m));if(m.v<=.4)return;await pause();const ok=m.k==='play'?await E.play(s,m.u,m.t):await E.power(s,m.t);if(!ok)return}};
  await doPlans();if(whose(g,s).fuses&&g.turn%2===0&&!g.over){const a=g.p[s].b.find(x=>twins(g,s,x.u).length);if(a){await pause();await E.fuse(s,a.u,twins(g,s,a.u)[0])}}const skip=new Set();
  for(let i=0;i<16&&!g.over;i++){const a=bestAttack(g,s,slip);if(!a||skip.has(a.u+':'+a.t))break;await pause();if(!await E.attack(s,a.u,a.t))skip.add(a.u+':'+a.t)}
  if(!g.over)await doPlans()}
/* spoils: three cards to choose from, all of them unlocked by now; later foes offer better ones */
function spoils(foeIx,owned,hero){const cnt=i=>owned.filter(x=>base(x)===i).reduce((a,x)=>a+rankOf(x),0),k=Math.min(1,foeIx/20),w=r=>r===1?1-k*.7:r===2?.4+k*.6:.05+k*.4;
  const all=unlocked(hero,foeIx+1).filter(i=>!C[i].tok&&!C[i].boss&&live(i)),mine=FOES[foeIx].gives.split(' ').filter(i=>!C[i].boss);
  const roll=L=>{const pool=L.filter(i=>!out.includes(i)&&cnt(i)<3),q=i=>w(C[i].r)*(cnt(i)===2?1.6:1);let t=pool.reduce((a,i)=>a+q(i),0)*Math.random();for(const i of pool)if((t-=q(i))<=0)return i;return pool[0]};
  const out=[];for(const L of[mine,all,all]){const c=roll(L)||roll(all)||roll(CARDS);if(c)out.push(c)}return out}
/* the duel server loads this same file */
if(typeof module!=='undefined')module.exports={ACTS,actOf,unlocked,giftOf,spoils,newBattle,ranked,WAYS,rankAt,skillRank,powAt,powOf,RELIC,C,live,KW,STRONG,CARDS,LEGMAX,copiesMax,legends,okOwn,deckTier,HERO,DUEL,FOES,SECOND,okDeck,newDuel,makeEngine,aiTurn,twins,shuffle,whose,deckOf,base,rankOf,findU,ready,attackable,nofx};
