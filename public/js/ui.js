/* ---------- ICONS ---------- */
const I=(d,o='')=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${o}>${d}</svg>`;
const IC={
  sword:I('<path d="M21 2l-1 6-8.6 8.6-3-3L17 5zM7 14.2l2.9 2.9 1.4-.3-.2 2.1-2.2.1-1.6-1.4L4 21.8 2.2 20l4.2-3.4L5 15l.1-2.2 2.1-.2z"/>'),
  shield:I('<path d="M12 2c3 1.6 6 2.2 9 2.2 0 8-2.4 14-9 17.8C5.4 18.2 3 12.2 3 4.2 6 4.2 9 3.6 12 2z"/>'),
  order:I('<path d="M12 2c3 1.6 6 2.2 9 2.2 0 8-2.4 14-9 17.8C5.4 18.2 3 12.2 3 4.2 6 4.2 9 3.6 12 2zM10.5 6v4h-4v3h4v6l1.5 1 1.5-1v-6h4v-3h-4V6z" fill-rule="evenodd"/>'),
  goblin:I('<path d="M1 7c3 0 5 1 6 2.6C8 6 10 5 12 5s4 1 5 4.6C18 8 20 7 23 7c-1 4-3 6.5-5.6 7.2C16.6 18 14.5 20.5 12 21c-2.5-.5-4.6-3-5.4-6.8C4 13.5 2 11 1 7zm7.2 4.2c.6 1.6 1.6 2.2 3 2.2-.2-1.4-1.4-2.2-3-2.2zm7.6 0c-1.6 0-2.8.8-3 2.2 1.4 0 2.4-.6 3-2.2zM9 16.5c2 1.3 4 1.3 6 0l-1 1.9h-4z" fill-rule="evenodd"/>'),
  slime:I('<path d="M12 2.5c3 4.5 7.5 8 7.5 12.5a7.5 7 0 0 1-15 0C4.5 10.5 9 7 12 2.5zM8 14a4 4 0 0 0 3 4.8c-1.2-1.3-1.6-3-1.2-4.9z" fill-rule="evenodd"/>'),
  beast:I('<path d="M5 2c2 5 2.5 11 .5 18C2.5 15 2.5 8 5 2zm6 0c2.2 6 2.7 13 .5 20C8 16 8 8 11 2zm6.5 0c2 5 2.5 11 .5 18-3-5-3-12-.5-18z"/>'),
  dragon:I('<path d="M12.5 1.5c.5 4 5.5 6 5.5 12.5 0 4.5-2.7 8-6 8s-6.2-3-6.2-7.5c0-3 1.7-4.5 2.2-7 1.3.8 2 2 2.2 3.3 1.6-2.3 2.6-5.3 2.3-9.3zM12 13c-1.6 1.7-2.6 3-2.6 4.7 0 1.7 1.1 2.9 2.6 2.9s2.6-1.2 2.6-2.9c0-1.7-1-3-2.6-4.7z" fill-rule="evenodd"/>'),
  spell:I('<path d="M12 1l2.3 7.5L22 11l-7.7 2.4L12 23l-2.3-9.6L2 11l7.7-2.5z"/>'),
  gem:I('<path d="M12 .8l8.5 5.8v10.800L12 23.2 3.5 17.4V6.600z" fill="#0d3138"/><path d="M12 2.6l7 4.8v9.200l-7 4.8-7-4.8V7.400z" fill="#1f91a2"/><path d="M12 2.6l7 4.8-7 4.6-7-4.6z" fill="#7fe3ec"/><path d="M5 7.4l7 4.6v9.400l-7-4.8z" fill="#2fb0c0"/>'),
  heart:I('<path d="M12 22C5 16.5 1.5 12.5 1.5 8A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 10.5 3c0 4.5-3.5 8.5-10.5 14z" fill="#2a0709"/><path d="M12 20C6 15.2 3 11.7 3 8.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 9 1.2c0 3.5-3 7-9 11.8z" fill="#b3262e"/><path d="M5 8.5a2.6 2.6 0 0 1 3-2.5c-1.5.8-2 1.7-2 3.3z" fill="#ff9a8a"/>'),
  aSt:I('<circle cx="12" cy="12" r="11" fill="#1a0f0b"/><circle cx="12" cy="12" r="9.6" fill="#b5762a"/><path d="M12 2.4a9.6 9.6 0 0 0-9.6 9.6c5-6 12-8 18-4.7A9.6 9.6 0 0 0 12 2.4z" fill="#e6ac54"/><path d="M17.5 5l-.6 3.4-6.7 6.7-1.8-1.8 6.7-6.7z" fill="#5c3410" opacity=".55"/>'),
  hSt:I('<path d="M12 .8c3.3 1.8 6.7 2.4 10.2 2.4 0 9.5-2.8 16-10.2 20.2C4.6 19.2 1.8 12.7 1.8 3.2 5.3 3.2 8.7 2.6 12 .8z" fill="#1a0a0a"/><path d="M12 2.6c2.7 1.3 5.6 1.9 8.6 2 -.3 7.7-2.8 13.2-8.6 16.7-5.8-3.5-8.3-9-8.6-16.7 3-.1 5.9-.7 8.6-2z" fill="#9c2a2e"/><path d="M12 2.6v18.700C6.2 17.8 3.7 12.3 3.4 4.6c3-.1 5.9-.7 8.6-2z" fill="#c9484a"/>'),
  arSt:I('<path d="M12 .8c3.3 1.8 6.7 2.4 10.2 2.4 0 9.5-2.8 16-10.2 20.2C4.6 19.2 1.8 12.7 1.8 3.2 5.3 3.2 8.7 2.6 12 .8z" fill="#11161a"/><path d="M12 2.6c2.7 1.3 5.6 1.9 8.6 2-.3 7.7-2.8 13.2-8.6 16.7-5.8-3.5-8.3-9-8.6-16.7 3-.1 5.9-.7 8.6-2z" fill="#7c8b94"/>'),
  drain:I('<path d="M12 2c3 5 7 8.5 7 13a7 7 0 0 1-14 0c0-4.5 4-8 7-13z"/>'),
  venom:I('<path d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5 3.5 6v4h9v-4c2-1 3.5-3 3.5-6a8 8 0 0 0-8-8zM8.5 9a2 2.3 0 1 1 0 4.6 2 2.3 0 0 1 0-4.6zm7 0a2 2.3 0 1 1 0 4.6 2 2.3 0 0 1 0-4.6z" fill-rule="evenodd"/>'),
  frenzy:I('<path d="M3 4l8 8-8 8 2-8zM12 4l9 8-9 8 3-8z"/>'),cleave:I('<path d="M3 5c8-3 15 1 18 9-1 4-3 6-5 7C17 13 11 8 3 9z"/>'),arcane:I('<path d="M12 1l2.3 7.5L22 11l-7.7 2.4L12 23l-2.3-9.6L2 11l7.7-2.5z"/>'),
  last:I('<path d="M11 2h2v5h5v2.500h-5V22h-2V9.500H6V7h5z"/>'),
  sound:I('<path d="M3 9v6h4l6 5V4L7 9zM16 8c1.5 1 2.2 2.4 2.2 4S17.5 15 16 16v-2c.6-.5.9-1.2.900-2s-.3-1.5-.9-2zM18 4.5c2.7 1.7 4 4.4 4 7.5s-1.3 5.8-4 7.5v-2.3c1.5-1.3 2.2-3.1 2.2-5.2S19.5 8.1 18 6.8z"/>'),
  mute:I('<path d="M3 9v6h4l6 5V4L7 9zM15.5 9.5l1.5-1.5 2.5 2.5L22 8l1.5 1.5L21 12l2.5 2.5L22 16l-2.5-2.5L17 16l-1.5-1.5L18 12z"/>'),
  menu:I('<path d="M4 5.5h16V8H4zM4 10.8h16v2.400H4zM4 16h16v2.500H4z"/>'),home:I('<path d="M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z"/>'),
  reliquary:I('<path d="M12 21C5.5 16 3 12.5 3 9a4.7 4.7 0 0 1 9-1.8A4.7 4.7 0 0 1 21 9c0 3.5-2.5 7-9 12zM11 9v2H9v2h2v3h2v-3h2v-2h-2V9z" fill-rule="evenodd"/>'),phial:I('<path d="M9 2h6v2l-1 1v4l4.5 8.5A3 3 0 0 1 16 22H8a3 3 0 0 1-2.5-4.5L10 9V5L9 4z"/>'),
  ledger:I('<path d="M4 3h13l3 3v15H4zM7 7v2h9V7zm0 4v2h9v-2zm0 4v2h6v-2z" fill-rule="evenodd"/>'),tooth:I('<path d="M6 2h12c1 5-1 12-6 20C7 14 5 7 6 2z"/>'),bell:I('<path d="M12 2a2 2 0 0 1 2 2c3 1 5 4 5 8v4l2 2v1H3v-1l2-2v-4c0-4 2-7 5-8a2 2 0 0 1 2-2zM9.5 20h5a2.5 2.5 0 0 1-5 0z"/>'),
  aegis:I('<path d="M12 2c3 1.6 6 2.2 9 2.2 0 8-2.4 14-9 17.8C5.4 18.2 3 12.2 3 4.2 6 4.2 9 3.6 12 2z"/>'),leech:I('<path d="M12 2c3 5 7 8.5 7 13a7 7 0 0 1-14 0c0-4.5 4-8 7-13z"/>'),banner:I('<path d="M5 2h2v20H5zM8 3h13l-3 5 3 5H8z"/>'),
  grave:I('<path d="M12 1.5a7 7 0 0 1 7 7V19h2v3H3v-3h2V8.500a7 7 0 0 1 7-7zM10.800 6v2.500H8.300v2.300h2.500V17h2.400v-6.2h2.500V8.500h-2.5V6z" fill-rule="evenodd"/>'),
  storm:I('<path d="M14 1L4 14h6.500L8 23 20 9.5h-6.8z"/>'),
  undying:I('<path d="M12 3a9 9 0 1 1-8.6 6.3l2.900.9A6 6 0 1 0 12 6v3.500L6.500 5 12 .5z"/>'),harvest:I('<path d="M4 3c9-2 16 3 17 12-4-5-8-7-13-6.5L9.500 22H7z"/>'),
  veil:I('<path d="M12 2c5 0 7.5 4 7.5 9V22l-2.5-2-2.5 2-2.5-2-2.5 2L7 20l-2.5 2V11C4.500 6 7 2 12 2zM9 9a1.700 2.2 0 1 0 0 4.4A1.700 2.2 0 0 0 9 9zm6 0a1.700 2.2 0 1 0 0 4.4A1.700 2.2 0 0 0 15 9z" fill-rule="evenodd"/>'),
  surge:I('<path d="M12 1l8 9h-4.5l4.500 5h-5v7H9v-7H4l4.500-5H4z"/>'),arc:I('<path d="M2 13l7-10-1 7h5l-1-5 10 6-7 10 1-7h-5l1 5z"/>'),rage:I('<path d="M12 1l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z"/>'),
  fuse:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="8.5" cy="12" r="6"/><circle cx="15.5" cy="12" r="6"/></svg>',
  star:I('<path d="M12 1.5l3.200 6.9 7.5.9-5.6 5.1 1.5 7.5L12 18.2l-6.6 3.7 1.5-7.5L1.300 9.3l7.500-.9z" fill="#4a1c05"/><path d="M12 4.5l2.300 5 5.4.7-4 3.7 1.1 5.4-4.8-2.7-4.8 2.7 1.1-5.4-4-3.7 5.4-.7z" fill="#ffd34a"/><path d="M12 4.5l2.300 5 5.4.7-7.7 2.3z" fill="#fff0b0"/>'),
  dwarf:I('<path d="M4 3h12l4 3-4 3h-2.500v13h-3.500V9H4z"/>'),elf:I('<path d="M21 2C9 2 3 8 3 15c0 1.500.3 2.800.8 4L2 21.500 3.500 23l2.300-1.900C7 21.700 8.400 22 10 22 17 22 21 14 21 2zM7 17.500C9 12 12.500 8.500 17 6 13.500 9.500 10.500 13 8.700 18.300z" fill-rule="evenodd"/>'),
  frost:I('<path d="M10.900 1h2.200v3.200l2-1.200 1.100 1.900-3.100 1.800v3.400l2.900-1.700v-3.600h2.200v2.300l2.800-1.600 1.100 1.900-2.800 1.600 2 1.200-1.100 1.900-3.100-1.800-2.900 1.700 2.900 1.700 3.100-1.800 1.100 1.900-2 1.200 2.800 1.600-1.100 1.900-2.800-1.600v2.300H16v-3.600l-2.900-1.700v3.400l3.100 1.800-1.100 1.900-2-1.200V23h-2.200v-3.200l-2 1.200-1.100-1.900 3.100-1.800v-3.400L8 15.600v3.600H5.800v-2.300L3 18.500l-1.100-1.900L4.700 15l-2-1.200 1.100-1.900 3.100 1.800L9.800 12l-2.900-1.700-3.100 1.800-1.100-1.900 2-1.200-2.800-1.600L3 5.500l2.800 1.600V4.800H8v3.600l2.900 1.700V6.700L7.800 4.900 8.900 3l2 1.200z"/>'),
  heaven:I('<path d="M12 1c3 0 5 .9 5 2.200S15 5.500 12 5.500 7 4.500 7 3.200 9 1 12 1zm0 1.300c-2 0-3.400.4-3.400.9s1.400.9 3.400.9 3.400-.4 3.400-.9-1.400-.9-3.400-.9zM11 8v14c-2-1-3-3-3-5-3 0-6-2.500-7-9 3 1.500 4.500 1.500 6 1.500S10 9 11 8zm2 0v14c2-1 3-3 3-5 3 0 6-2.500 7-9-3 1.500-4.500 1.500-6 1.500S14 9 13 8z" fill-rule="evenodd"/>'),
  hell:I('<path d="M3 1c.5 4 2 6 4.500 7C8.800 7.300 10.300 7 12 7s3.200.3 4.500 1C19 7 20.500 5 21 1c2 5 1 8.500-1.500 10.500.3 1 .5 2 .5 3 0 4.500-3.500 8.500-8 8.500s-8-4-8-8.500c0-1 .2-2 .5-3C2 9.500 1 6 3 1zm4 12l1 3 3 .5zm10 0l-4 3.500 3-.5zm-8 6c2 1.300 4 1.300 6 0z" fill-rule="evenodd"/>'),
  armored:I('<path d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4zM5.500 6v4h5V4.400zm8-1.600V10h5V6zM5.700 12.500c.5 3 2.300 5 4.800 6.600v-6.600zm7.800 0v6.600c2.500-1.600 4.300-3.600 4.800-6.600z" fill-rule="evenodd"/>'),regrow:I('<path d="M11 22v-7C6 15 3 12 3 6c5 0 8 2 8.700 6C12 6 15 3 21 3c0 7-3 10-8 10.500V22z"/>'),chill:I('<path d="M12 1l2 5 4-3-1.500 5L22 9l-4.500 3 4.500 3-5.500 1L18 21l-4-3-2 5-2-5-4 3 1.500-5L2 15l4.500-3L2 9l5.500-1L6 3l4 3z"/>'),
  anvil:I('<path d="M2 6h20v3c-3 0-5 1.500-6 4h-1v4h4v4H6v-4h4v-4C6 13 3 11 2 6z"/>'),acorn:I('<path d="M11 1h2.500v3C18 4 21 6.500 21 9.500H3C3 6.500 6 4 11 4zM4.500 11h15c0 5.500-3.500 10-7.500 12-4-2-7.500-6.500-7.500-12z"/>'),signet:I('<path d="M8 1h8l3 4-3.500 4A8 8 0 1 1 8.500 9L5 5zm4 9.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" fill-rule="evenodd"/>'),halo:I('<path d="M12 5c6 0 10 2.200 10 5.500 0 2-1.700 3.700-4.500 4.600l-.8-2.200c1.600-.6 2.700-1.500 2.700-2.400 0-1.700-3.300-3-7.400-3s-7.400 1.300-7.400 3c0 1.600 2.900 2.800 6.600 3l-.2 2.500C5.700 15.700 2 13.600 2 10.500 2 7.200 6 5 12 5z"/>'),
  lock:I('<path d="M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z" fill-rule="evenodd"/>'),
  gear:I('<path d="M10 1.500h4l.6 2.900 1.900.8 2.500-1.600 2.800 2.800-1.600 2.500.8 1.900 2.900.6v4l-2.900.6-.8 1.900 1.600 2.500-2.800 2.800-2.500-1.600-1.900.8-.6 2.900h-4l-.6-2.900-1.900-.8-2.500 1.600-2.800-2.800 1.600-2.500-.8-1.900L.500 14v-4l2.500-.6.8-1.900-1.600-2.500L5 2.200l2.500 1.600 1.900-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>'),book:I('<path d="M1.500 4.500C5 3 8.500 3 11.200 4.800v15C8.500 18 5 18 1.500 19.500zM22.500 4.500C19 3 15.500 3 12.800 4.800v15c2.700-1.800 6.200-1.800 9.700-.3zM3.700 8v1.700c1.800-.6 3.600-.6 5.300 0V8c-1.700-.6-3.500-.6-5.300 0zm0 4v1.700c1.800-.6 3.600-.6 5.300 0V12c-1.700-.6-3.500-.6-5.300 0zM15 8v1.700c1.700-.6 3.500-.6 5.300 0V8c-1.800-.6-3.600-.6-5.300 0zm0 4v1.700c1.700-.6 3.500-.6 5.300 0V12c-1.800-.6-3.600-.6-5.300 0z" fill-rule="evenodd"/>'),
  hand:I('<path d="M4 6l9-3 5 13-9 4zM16 5l5 1-1 14-4 1z"/>')};

/* where the face sits in each painting: x%, y%, zoom% for the round-topped board pieces */
const FOCUS={recruit:[50,3,150],squire:[62,3,150],spearman:[56,3,150],shieldbearer:[45,3,140],cleric:[52,4,150],lancer:[45,10,118],knight:[55,16,150],captain:[58,4,150],paladin:[50,4,150],blackknight:[52,4,150],apprentice:[50,6,150],battlemage:[62,4,150],archmage:[50,6,140],h_knight:[48,8,150],h_mage:[52,8,150],h_binder:[62,5,150],
  runt:[45,18,150],sneak:[45,14,150],torch:[45,22,140],brute:[50,3,140],rider:[40,30,110],shaman:[48,10,140],champion:[55,16,140],goblinking:[55,14,140],slimelet:[50,58,130],slime:[50,35,110],acid:[50,40,108],bogslime:[50,30,108],ironslime:[48,14,140],slimeking:[50,8,108],mother:[50,45,112],harpy:[45,36,150],screech:[34,30,150],cockatrice:[30,12,140],minotaur:[55,8,140],harrow:[45,6,140],griffin:[38,24,140],manticore:[18,48,140],chimera:[42,58,118],threefold:[40,55,118],whelp:[72,18,150],frostdrake:[25,40,130],emberdragon:[38,36,130],vharoth:[52,40,122],ysidor:[52,13,170],corvane:[50,0,180],grubnash:[68,0,150],snikkit:[50,10,160],
  phoenix:[88,6,115],gorgon:[41,18,150],treant:[85,0,140],runegolem:[30,0,125],hydra:[50,32,115],assassin:[50,0,160],werewolf:[100,0,140],djinn:[50,0,145],unicorn:[100,21,140],mimic:[20,77,120],kegger:[22,30,140],seraph:[50,0,140],h_storm:[48,0,170],wisp:[50,42,120],eel:[100,7,125],siren:[69,0,160],coral:[85,0,130],tempest:[96,0,140],thunderbird:[100,50,125],stormgiant:[50,3,140],kraken:[0,17,130],h_grave:[58,5,165],bones:[63,31,145],ghoul:[5,24,140],wraith:[22,0,140],banshee:[82,3,145],boneknight:[53,0,150],vampire:[50,4,160],lich:[50,0,150],bonedragon:[50,0,130],
  miner:[50,19,145],axeman:[100,8,145],holdguard:[50,8,145],bombardier:[44,11,145],runesmith:[50,11,145],boarrider:[89,11,118],archer:[34,22,145],bladedancer:[60,6,145],druid:[47,14,145],stag:[100,27,128],sprite:[21,22,145],winterwolf:[100,27,130],yeti:[89,3,145],icewitch:[69,0,145],draugr:[47,6,145],mammoth:[100,20,112],squireangel:[60,8,145],winglion:[37,16,145],shieldangel:[50,0,145],priestess:[53,0,145],ophanim:[50,76,112],borgrim:[56,35,145],korgan:[56,27,145],sylwen:[44,6,145],prince:[50,0,145],elfqueen:[50,27,145],wolfmother:[100,40,130],oldyeti:[50,50,130],isgrim:[44,27,145],gatekeeper:[50,19,145],archangel:[50,0,145],cerberus:[85,27,106],sloth:[15,24,145],gluttony:[50,14,145],greed:[34,6,145],lust:[47,8,145],envy:[53,0,145],wrath:[47,3,145],pride:[50,8,145],imp:[76,34,130],demonknight:[53,0,145],damned:[21,0,145],brewer:[56,11,145],hammermaid:[53,6,145],ballista:[100,19,145],elfhealer:[47,11,145],panther:[100,28,108],owl:[92,12,120],icegolem:[24,8,145],icebear:[0,16,145],northman:[50,0,145],lightarcher:[37,0,145],pegasus:[100,11,130],scholar:[60,19,145],hellhound:[100,40,122],gargoyle:[50,17,130],magma:[50,0,145],collector:[60,19,145],fury:[50,0,145],jailer:[44,0,145],nightmare:[0,8,130],cultist:[44,0,145],lavaserpent:[10,0,125],scorpion:[17,100,110],ogre:[61,0,122],ferryman:[67,0,130]};
const foeArt=f=>f.art||f.id;
/* on the full card: how far to lift a painting whose subject sits low, so the text panel does not cover it */
const LIFT={slimelet:7,slime:4.5,acid:5.5,mother:6.5,rider:5,bogslime:3,slimeking:1.5,manticore:4,griffin:2,whelp:2,chimera:3.5,threefold:4.5,vharoth:2.5,emberdragon:3,sneak:3,runt:2.5,torch:2.5,firebolt:3,frostbind:6,meteor:1,heal:2.5,whetstone:3,horn:2,tome:5.5,axe:6.5,wardlight:5,gel:5,raid:3,harpy:4,frostdrake:3,sparks:3,dragonbreath:3,
  gorgon:1,treant:0.5,runegolem:2.5,hydra:2.5,assassin:2,werewolf:3,djinn:1,unicorn:2.5,mimic:5.5,kegger:4,seraph:1,wisp:3,eel:2.5,siren:3,coral:2.5,tempest:2.5,thunderbird:1.5,stormgiant:1,kraken:3,chainbolt:7,riptide:5,maelstrom:8,bones:5,ghoul:4.5,wraith:2.5,banshee:2,boneknight:2,vampire:2.5,lich:1,bonedragon:1.5,siphon:3,opengrave:6.5,plague:4,
  miner:2.4,axeman:1.1,holdguard:1.1,bombardier:1.4,runesmith:1.4,boarrider:2.7,archer:2.7,bladedancer:0.8,druid:1.7,stag:3.7,sprite:2.7,winterwolf:3.7,draugr:0.8,mammoth:3.7,squireangel:1.1,winglion:2.1,ophanim:6.0,borgrim:4.4,korgan:3.4,sylwen:0.8,elfqueen:3.4,wolfmother:5.1,oldyeti:6.0,isgrim:3.4,gatekeeper:2.4,cerberus:4.4,sloth:3.1,gluttony:1.7,greed:0.8,lust:1.1,pride:1.1,imp:4.4,brewer:1.4,hammermaid:0.8,ballista:2.4,elfhealer:1.4,panther:4.4,owl:2.7,icegolem:1.1,icebear:2.1,pegasus:2.1,scholar:2.4,hellhound:5.1,gargoyle:2.7,collector:2.4,nightmare:1.7,scorpion:6.0,roots:7.0,blizzard:2.3,judgement:5.7,avalanche:5.7,elixir:7.0,hellfire:7.0,runeblast:4.0,moltengold:5.7,ale:5.7,arrowrain:2.3,moonspring:7.0,icespikes:5.7,frozenhour:5.7,sanctuary:7.0,renewal:7.0,contract:5.0,portal:5.7,shadowhands:5.0};
const pic=(i0,tok)=>{const id=base(i0),f=FOCUS[id]||[50,14,118];return`background-image:url(art/${id}.webp);`+(tok?`background-position:${f[0]}% ${f[1]}%;background-size:${f[2]}%`:`background-position:50% -${LIFT[id]||0}em;background-size:100% auto;background-repeat:no-repeat`)};
const mark=t=>t.replace(/\b(Guard|Charge|Ward|Drain|Venom|Frenzy|Cleave|Arcane|Freeze|Undying|Harvest|Veil|Surge|Arc|Rage|Armored|Regrow|Chill|Arrival:|Last breath:|End of your turn:)/g,'<b>$1</b>');
/* small: the face for widths under 200px. Cost, name, painting, rules in at least 12px, attack and defense; the panel grows with the text */
function cardHTML(id,x,small){const c=C[id],T=cardText(id),n=T.join(' ').length;
  const cls=(v,b)=>v>b?'up':v<b?'dn':'';
  if(small){const t=T.join('. ').replace(/\+(\d+) attack and \+(\d+) defense/g,'+$1/+$2'),st=(k,i,v,q)=>`<div class="st ${k}">${i}<b class="${q}">${v}</b></div>`;return`<div class="card sm f-${c.f} r${c.r||1}${c.rk?' k'+c.rk:''}" data-card="${id}" style="background-image:url(art/frame-${c.f}.webp)"><div class="pic" style="${pic(id)}"></div><div class="frm"></div><div class="cost">${IC.gem}<b>${c.c}</b></div><div class="nm ${c.n.length>16?'xl':c.n.length>12?'long':''}"><b>${c.n}</b></div>${c.rk?'<div class="sheen"></div>':''}<div class="tx ${t?'':'none'}${T.length===1&&!/[.:]/.test(t)?'kw':''}${t.length>58?'lg':''}">${c.rk?`<div class="stars">${IC.star.repeat(c.rk)}</div>`:c.tok?'':'<div class="gem"></div>'}${t?`<p>${mark(t)}</p>`:''}</div>${c.f==='spell'?'':st('at',IC.aSt,x?x.a:c.a,x?cls(x.a,c.a):'')+st('df',IC.hSt,x?x.h:c.d,x?x.h<x.m?'dn':cls(x.h,c.d):'')}</div>`}
  return`<div class="card f-${c.f} r${c.r||1}${c.rk?' k'+c.rk:''}" data-card="${id}"><div class="pic" style="${pic(id)}"></div><div class="frm" style="background-image:url(art/frame-${c.f}.webp)"></div><div class="cost">${IC.gem}<b>${c.c}</b></div><div class="nm ${c.n.length>19?'long xl':c.n.length>13?'long':''}"><b>${c.n}</b></div><div class="fac">${IC[c.f]}</div>${c.rk?`<div class="sheen"></div><div class="stars">${IC.star.repeat(c.rk)}</div>`:c.tok?'':'<div class="gem"></div>'}<div class="tx ${n>62?'sm':''}">${T.map(t=>`<p>${mark(t)}</p>`).join('')||`<p class="q">${c.q||''}</p>`}</div><div class="ty"><span>${FACTION[c.f]}</span></div>${c.f==='spell'?'':`<div class="st at">${IC.aSt}<b class="${x?cls(x.a,c.a):''}">${x?x.a:c.a}</b></div><div class="st df">${IC.hSt}<b class="${x?(x.h<x.m?'dn':cls(x.h,c.d)):''}">${x?x.h:c.d}</b></div>`}</div>`}

/* ---------- SAVED STATE ---------- */
const KEY='wyrmgrave-1';
let S={v:2,hero:null,node:0,deck:[],spare:[],relics:[],fresh:[],scene:null,skill:null,snd:true,done:false,battle:null,loot:null};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
/* is the keyboard in use? Then the focus follows from screen to screen; for the mouse it would only leave a frame */
let kb=false;const useKb=v=>{if(kb!==v)document.documentElement.classList.toggle('kb',kb=v)};addEventListener('keydown',e=>{if(/^(Tab|Enter$| |Arrow|Esc)/.test(e.key))useKb(true)},true);addEventListener('pointerdown',()=>useKb(false),true);
const lead=e=>{if(kb)e?.focus({preventScroll:true})};
/* the new screen is there at once, a dark curtain only clears in front of it */
const curtain=(ms=200)=>$('#curt').animate([{opacity:1},{opacity:1,offset:.15},{opacity:0}],{duration:ms,easing:'ease-out'});
const show=id=>{const from=$('#app').dataset.v;document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id===id));$('#app').dataset.v=id;if(from&&from!==id)curtain();score();tell('screen',id)};
/* kind: slim for a question, wide, bare for things that stand without a box on the darkened screen.
   Escape presses the button marked data-esc. The red button has the focus first, never a card and never one that destroys something */
let dlgFrom=null;
function dialog(html,kind=''){const o=$('#ov');if(!o.classList.contains('on'))dlgFrom=document.activeElement;o.dataset.kind=kind;o.innerHTML=`<div class="box ${kind==='bare'?'':'panel '}${kind}" tabindex="-1">${html}</div>`;o.setAttribute('aria-label',o.querySelector('h2')?.textContent||'');o.classList.add('on');o.scrollTop=0;
  const L=[...o.querySelectorAll('.btn:not(.bad):not(:disabled)')].filter(b=>!b.querySelector('.card'));(L.find(b=>!b.matches('.alt,.quiet,.gold'))||L[0]||o.firstChild).focus({preventScroll:true});return o}
const closeDlg=()=>{const o=$('#ov'),f=dlgFrom;if(!o.classList.contains('on'))return;o.classList.remove('on');dlgFrom=null;if(f?.isConnected&&f.getClientRects().length)lead(f)};
document.addEventListener('keydown',e=>{if(e.defaultPrevented)return;const o=$('#ov'),on=o.classList.contains('on');
  if(e.key==='Escape'){const b=(on?o:$('.view.on'))?.querySelector('[data-esc]');if(on)e.stopImmediatePropagation();if(b&&!b.disabled){e.preventDefault();b.click()}}
  else if(e.key==='Tab'&&on){const L=[...o.querySelectorAll('button,input,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length),i=L.indexOf(document.activeElement);if(!L.length)return e.preventDefault();if(i<0||(e.shiftKey?i===0:i===L.length-1)){e.preventDefault();L[e.shiftKey?(i<0?0:L.length-1):0].focus()}}});

/* ---------- TITLE, HEROES ---------- */
const place=()=>S.done?'The quest is done':`${HERO[S.hero].n}, ${FOES[Math.min(S.node,FOES.length-1)].place}`;
function goTitle(){show('title');$('#bgo b').textContent=S.hero?'Continue campaign':'Begin campaign';$('#bgo small').textContent=S.hero?place():'';$('#bnew').hidden=!S.hero;$('#bchron .dot').hidden=!Chronicle.fresh();lead($('#bgo'));if(!S.hero)setTimeout(()=>Film.warm(),1500)}
/* first look at everyone, then set out */
let heroK='knight';
/* a new campaign opens with the film; coming back from the choice of hero does not show it again */
let told=false;
async function begin(){if(!told){told=true;await playFilm(true);if($('#app').dataset.v!=='title')return}goHeroes()}
function goHeroes(){show('heroes');$('#hs').innerHTML=Object.entries(HERO).filter(([k,h])=>!h.set||LIVE[h.set]).map(([k,h])=>`<button class="hpick" data-h="${k}">${k==='knight'?'<em>Good first choice</em>':''}<i style="background-image:url(art/${h.art}.webp)"></i><h3>${h.n}</h3><small>${h.t}</small><p>${h.about}</p><div class="hpow"><i class="pw r1" style="${skillVars(k)}">${emblem(k)}</i><b>${h.pow.n}<span>${h.pow.c} mana</span></b><span>${h.pow.txt}</span></div></button>`).join('');pickHero(heroK);lead($('#hgo'))}
function pickHero(k){heroK=k;$('#hs').querySelectorAll('.hpick').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===k));$('#hgo').textContent=`Set out as ${HERO[k].n}`}
function setOut(){told=false;sfx.horn();S={v:2,hero:heroK,node:0,deck:deckOf(HERO[heroK].deck),spare:[],relics:[],fresh:[],scene:'act1',skill:null,snd:S.snd,done:false,battle:null,loot:null};heroAt=null;save();goMap()}
$('#hs').onclick=e=>{const b=e.target.closest('[data-h]');if(b&&b.dataset.h!==heroK){sfx.card();pickHero(b.dataset.h)}};
$('#hs').ondblclick=e=>{if(e.target.closest('[data-h]'))setOut()};
$('#hs').onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=[...$('#hs').children],b=L[(L.findIndex(x=>x.dataset.h===heroK)+d+L.length)%L.length];sfx.card();pickHero(b.dataset.h);b.focus();b.scrollIntoView({block:'nearest'})};
$('#hgo').onclick=setOut;
$('#ver').textContent=`Version ${VERSION}`;$('#tline').textContent=LORE.title;
/* the desktop app looks for a newer release; the browser version is always the newest one */
window.desktop?.update?.().then(v=>{if(!v)return;$('#newst').textContent=`Version ${v} is out. You have ${VERSION}.`;$('#news').hidden=false}).catch(()=>{});
$('#newsget').onclick=()=>{sfx.click();window.desktop.download()};$('#newsno').onclick=()=>{sfx.click();$('#news').hidden=true};
$('#hback').onclick=()=>{sfx.click();goTitle()};$('#mhome .ico').innerHTML=IC.home;$('#mdeck .ico').innerHTML=IC.hand;$('#mbook .ico').innerHTML=IC.book;$('#bmenu').innerHTML=IC.menu;$('#mhome').onclick=()=>{sfx.click();goTitle()};
document.querySelectorAll('.gear').forEach(b=>{(b.querySelector('.ico')||b).innerHTML=IC.gear;b.onclick=()=>{sfx.click();Settings.open()}});$('#bset').onclick=()=>{sfx.click();Settings.open()};
$('#bchron').onclick=$('#mbook').onclick=()=>{sfx.click();Chronicle.open()};
$('#bgo').onclick=()=>{sfx.click();if(!S.hero)begin();else if(S.battle)resume();else goMap()};
$('#bnew').onclick=()=>{sfx.click();dialog('<h2>Start over?</h2><p>Your current campaign, deck and relics will be replaced.</p><div class="rowb"><button class="btn" id="n" data-esc>Keep playing</button><button class="btn alt bad" id="y">Start over</button></div>','slim');$('#y').onclick=()=>{closeDlg();begin()};$('#n').onclick=closeDlg};
$('#bhow').onclick=()=>howTo();
function howTo(page,back){Guide.book(typeof page==='string'||page>0?page:0,back)}

/* ---------- MAP ---------- */
let pickN=0,actN=0;
const artUrl=n=>`url("${new URL(`art/${n}.webp`,document.baseURI).href}")`;
const reached=()=>ACTS.filter(a=>a.from<=Math.min(S.node,FOES.length-1)).length;
function goMap(){show('map');if(S.loot)return void lootStep();if(S.scene)return goScene(S.scene);pickN=Math.min(S.node,FOES.length-1);actN=actOf(pickN);drawMap();if(skillDue())skillStep();else lead($('#fight'))}
/* the brass ring of a boss: twelve spikes */
const SPIKES=(()=>{const at=(r,a)=>`${(50+r*Math.cos(a)).toFixed(1)} ${(50+r*Math.sin(a)).toFixed(1)}`,q=Math.PI/6;let d='',e='';for(let i=0;i<12;i++){const a=i*q-q*3;d+=`M${at(39,a-.17)}L${at(49.500,a)}L${at(39,a+.17)}z`;e+=`M${at(39,a-.17)}L${at(49.500,a)}L${at(39,a)}z`}return`<svg class="spk" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="#c79a4b" stroke="#1a0d08" stroke-width="1.500"/><path d="${e}" fill="#ffe0a0"/><circle cx="50" cy="50" r="38" fill="none" stroke="#1a0d08" stroke-width="7"/><circle cx="50" cy="50" r="38" fill="none" stroke="#c79a4b" stroke-width="4.500"/><circle cx="50" cy="50" r="39.300" fill="none" stroke="#ffe0a0" stroke-width="1"/></svg>`})();
/* where the hero's medallion stood when the map was last drawn */
let heroAt=null;
const nodeAt=i=>[FOES[i].x*3,FOES[i].y*2];
/* the road from place i-1 to place i, in the units of the map (300 x 200) */
const bend=i=>{const p=nodeAt(i-1),q=nodeAt(i),s=i%2?1:-1;return`Q${(p[0]+q[0])/2+s*(q[1]-p[1])*.16} ${(p[1]+q[1])/2-s*(q[0]-p[0])*.16} ${q[0]} ${q[1]}`};
const cap1=t=>t[0].toUpperCase()+t.slice(1);
function drawMap(){const A=ACTS[actN],L=[];for(let i=A.from;i<=A.to;i++)L.push(i);const seg=b=>{let d=`M${nodeAt(A.from)}`;for(let i=A.from+1;i<=b;i++)d+=bend(i);return d},far=Math.min(A.to,S.node),here=Math.min(S.node,FOES.length-1),mine=here>=A.from&&here<=A.to,step=mine&&heroAt===here-1&&here>A.from;
  const hot=document.activeElement,back=hot?.dataset?.n?`[data-n="${pickN}"]`:hot?.dataset?.a?`[data-a="${actN+(+hot.dataset.a>+$('#map').dataset.act?1:-1)}"]:not(:disabled)`:'';$('#map').dataset.act=actN;
  $('#map .land').style.setProperty('--map',artUrl(A.map));
  $('#land').innerHTML=`<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d="${seg(A.to)}" fill="none" stroke="#120809" stroke-width="2.6" opacity=".55"/><path d="${seg(A.to)}" fill="none" stroke="#efe3c8" stroke-width=".9" stroke-dasharray="2.2 2.2" opacity=".55"/>${far>A.from?`<path d="${seg(far-(step?1:0))}" fill="none" stroke="#ffc85a" stroke-width="1.3"/>`:''}${step?`<path id="way" d="M${nodeAt(here-1)}${bend(here)}" pathLength="1" fill="none" stroke="#ffc85a" stroke-width="1.3" stroke-dasharray="1 1"/>`:''}</svg>`+
    L.map(i=>{const f=FOES[i],st=i<S.node?'beaten':i===S.node?'next battle':'locked';return`<button class="node ${f.boss?'boss':''} ${i<S.node?'done':i===S.node?'now':'far'} ${i===pickN?'sel':''}" data-n="${i}" style="left:${f.x}%;top:${f.y}%" data-tip="${f.place}\n${f.n}, ${f.boss?'boss, ':''}${st}" aria-label="${f.place}: ${f.n}${f.boss?', boss':''}, ${st}"><i style="${FOCUS[foeArt(f)]?pic(foeArt(f),1):`background-image:url(art/${foeArt(f)}.webp)`}"></i>${f.boss?SPIKES:''}${i<S.node?'<s></s>':''}</button>`}).join('')+
    (mine?`<div id="pin" style="left:${FOES[here].x}%;top:${FOES[here].y}%" class="${FOES[here].boss?'boss':''}"><i style="${pic(HERO[S.hero].art,1)}"></i></div>`:'');
  const n=reached(),won=Math.max(0,Math.min(A.to+1,S.node)-A.from);$('#mact').innerHTML=`${n>1?`<button data-a="${actN-1}" aria-label="Previous act" ${actN?'':'disabled'}>‹</button>`:''}<div><b>${A.n}</b><span>${A.t}</span><small>${won} of ${L.length} beaten</small></div>${n>1?`<button data-a="${actN+1}" aria-label="Next act" ${actN<n-1?'':'disabled'}>›</button>`:''}`;
  drawFoe();if(back)($('#map').querySelector(back)||$('#mact button:not(:disabled)'))?.focus({preventScroll:true});
  $('#mrel').innerHTML=S.relics.map(r=>`<button class="relic" data-r="${r}" data-tip="${RELIC[r].n}\n${RELIC[r].t}" aria-label="${RELIC[r].n}">${IC[r]}</button>`).join('');
  const pw=powAt(S.hero,S.skill),mp=$('#mpow i');mp.className='pw r'+skillRank(S.skill);mp.style=skillVars(S.hero,S.skill);mp.innerHTML=emblem(S.hero,S.skill);$('#mpow').setAttribute('aria-label','Your power: '+pw.n);$('#mpow').dataset.tip=`${pw.n}\n${pw.c} mana, once each turn. ${pw.txt}`;
  $('#mdeck span').innerHTML=`Deck (${S.deck.length})`;$('#mdeck').classList.toggle('new',!!S.fresh?.length);$('#mdeck').dataset.tip=S.fresh?.length?'New cards wait in your collection.':'Change and fuse your cards';$('#mbook').classList.toggle('new',Chronicle.fresh()>0);score();
  const go=step;if(mine)heroAt=here;if(go)walk(here)}
/* what waits at the chosen place */
function drawFoe(){const f=FOES[pickN],lock=pickN>S.node,U=pickN>=S.node?giftOf(pickN,[...S.deck,...S.spare]):[],K=[...new Set(U)];
  $('#dos').innerHTML=`<div class="scr"><div class="face ${lock?'dark':''}" style="background-image:url(art/${foeArt(f)}.webp)"></div><div class="body"><h2>${f.n}</h2><div class="pl">${f.title?cap1(f.title)+'. ':''}${f.place}</div><p>${f.story}</p><div class="fst"><span>${IC.heart}<b>${f.hp}</b> health</span>${f.cap?`<span>${IC.gem}<b>+${f.cap}</b> mana at the start</span>`:''}</div><dl><dt>Power</dt><dd><b>${f.pow.n}.</b> ${powText(f)}</dd>${f.trait?`<dt>${f.boss?'Boss':'Trait'}</dt><dd>${f.trait}</dd>`:''}</dl>${
    K.length||f.boss&&pickN>=S.node?`<h3>Spoils</h3><div class="uns">${K.map(i=>`<button data-c="${i}" class="r${C[i].r}" style="background-image:url(art/${i}.webp);background-position:50% ${FOCUS[i]?.[1]??14}%" data-tip="${C[i].n}\n${C[i].c} mana. ${C[i].f==='spell'?'':`${C[i].a} attack, ${C[i].d} defense. `}${cardText(i).join('. ').replace(/\.\./g,'.')}" aria-label="${C[i].n}, costs ${C[i].c}"><b>${C[i].c}</b>${U.filter(x=>x===i).length>1?`<small>×${U.filter(x=>x===i).length}</small>`:''}</button>`).join('')}</div>${f.boss?'<p class="also">And a relic of your choice.</p>':''}`:''}${pickN<S.node?'<button class="btn quiet" id="fbook">Read about it in the chronicle</button>':''}</div></div><div class="go">${lock?`<p>${FOES[S.node].n} comes first.</p>`:`<button class="btn" id="fight">${pickN<S.node?'Fight again':'Fight'}</button>`}</div>`;
  const b=$('#fight');if(b)b.onclick=()=>startBattle(pickN);const k=$('#fbook');if(k)k.onclick=()=>{sfx.click();Chronicle.open(f.id)}}
$('#dos').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return;sfx.card();dialog(`<div style="display:contents">${cardHTML(c)}</div>${kwHTML(c)}<p>Beat ${FOES[pickN].n} and it is yours.</p><button class="btn" id="n" data-esc>Close</button>`,'bare');$('#ov .card').style.setProperty('--w','min(300px,72vw,46vh)');$('#n').onclick=closeDlg};
/* the seal falls on the beaten foe, then the medallion takes the road to the next place */
async function walk(i){const pin=$('#pin'),way=$('#way'),now=$(`#land [data-n="${i}"]`),seal=$(`#land [data-n="${i-1}"] s`),T=1500,E='cubic-bezier(.45,.05,.4,1)';if(!pin||!way)return;
  if(calm)return void pin.animate([{opacity:0},{opacity:1}],{duration:500});
  now.classList.add('wait');const len=way.getTotalLength(),N=26,F=Array.from({length:N+1},(_,k)=>{const p=way.getPointAtLength(len*k/N);return{left:p.x/3+'%',top:p.y/2+'%',translate:`0 ${k%N?-Math.abs(Math.sin(k/N*Math.PI*5))*7:0}px`}}),wait=620;
  way.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:T,delay:wait,easing:E,fill:'backwards'});const w=pin.animate(F,{duration:T,delay:wait,easing:E,fill:'backwards'});
  seal?.animate([{scale:3.2,opacity:0},{scale:.9,opacity:1,offset:.7},{scale:1,opacity:1}],{duration:260,delay:140,easing:'cubic-bezier(.6,0,1,.7)',fill:'backwards'});setTimeout(()=>{if(seal?.isConnected)sfx.hit()},330);
  try{await w.finished}catch{return}if(!pin.isConnected)return;now.classList.remove('wait');if(!$('#map').classList.contains('on'))return;const p=mid(now);sfx.star();ring(p.x,p.y,'#ffd98a',90,620,8)}
$('#mact').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;actN=+b.dataset.a;const A=ACTS[actN];pickN=S.node>=A.from&&S.node<=A.to?S.node:A.from;sfx.click();drawMap()};
/* story pictures between the acts */
const SCENE={
  act1:{art:'key',n:'Act I',t:'The Ashen Sky',p:'The mountain above the old road has woken, and it is not a mountain. Every village from Reedmarsh to the Glass Tower is burning or waiting to burn. You have a deck of cards, a few friends and no better plan.',b:'Take the road'},
  act2:{art:'map2',n:'Act II',t:'The Gates of Heaven',p:'The dragon is dead. With his last breath he tore the sky open, and behind the smoke there was light. The old songs say the way up leads through the halls of the dwarves, under the elder tree and over the ice. Somebody up there has watched all of it and never said a word.',b:'Climb'},
  act3:{art:'quest',n:'Act III',t:'The Seven Sins',p:'“You are the first who made me kneel,” says the Archangel. “So hear what I should have said long ago. The dragon was a lid. Under him sit seven lords, one for every sin, and now nothing lies on them. A hound guards their gate. Go down. End them. And come back to me.”',b:'Accept the quest'},
  end:{art:'ending',n:'The quest is done',t:'Seven thrones stand empty',p:()=>`${HERO[S.hero].n} climbs the last steps out of the dark. Nobody cheers. The angels only lower their heads, and the first sword of heaven lowers his. Far below, for the first time since anyone can remember, it is quiet.`,b:'Return to the map'}};
function goScene(k){const q=SCENE[k],one=k==='act1';$('#scene').style.setProperty('--art',artUrl(one?ACTS[0].map:q.art));$('#scene').dataset.k=k;show('scene');
  /* the road begins with the hero who takes it */
  const p=$('#scp');p.hidden=!one;if(one)p.style.backgroundImage=artUrl(HERO[S.hero].art);
  $('#sct').innerHTML=`<b>${q.n}</b><h2>${q.t}</h2><p>${one&&LORE.hero[S.hero]?.road||(typeof q.p==='function'?q.p():q.p)}</p><div class="rowb"><button class="btn" id="scgo">${q.b}</button>${k==='end'?'<button class="btn alt" id="scnew">New campaign</button>':''}</div>`;
  /* the first time, the Archangel says it himself; the screen waits below his film */
  const film=k==='act3'&&!S.oath&&!calm;if(!one&&!film)sfx.choir();
  const E={duration:calm?1:900,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'};$('#sct').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{...E,delay:one&&!calm?240:0});if(one)p.animate([{opacity:0,transform:'translateX(-22px)'},{opacity:1,transform:'none'}],E);
  lead($('#scgo'));if(film){S.oath=1;save();playFilm(true,Oath).then(()=>{sfx.choir();lead($('#scgo'))})}$('#scgo').onclick=()=>{sfx.horn();S.scene=null;save();goMap()};const n=$('#scnew');if(n)n.onclick=()=>{S.scene=null;save();goHeroes()}}
const powText=f=>{POWER_TG=f.pow.tg;const t=f.pow.on.map(x=>opText(x,'')).join('. ')+'.';POWER_TG='';return t};
const pickPlace=n=>{pickN=n;sfx.click();drawMap()};
$('#land').onclick=e=>{const b=e.target.closest('.node');if(b){b.focus({preventScroll:true});pickPlace(+b.dataset.n)}};
$('#land').onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key],n=pickN+d;if(d&&e.target.closest('.node')){e.preventDefault();if(n>=ACTS[actN].from&&n<=ACTS[actN].to)pickPlace(n)}};
$('#mrel').onclick=e=>{const b=e.target.closest('[data-r]');if(b){const r=RELIC[b.dataset.r];sfx.click();dialog(`<div class="bigrel">${IC[b.dataset.r]}</div><h2>${r.n}</h2><p>${r.t}</p><button class="btn" id="n" data-esc>Close</button>`,'slim');$('#n').onclick=closeDlg}};

/* ---------- DECK ---------- */
const MIN=18,MAX=30;
$('#mdeck').onclick=()=>{sfx.card();goDeck()};
const order=(a,b)=>C[base(a)].c-C[base(b)].c||C[a].n.localeCompare(C[b].n)||rankOf(a)-rankOf(b);
/* what can be made from this card with the copies the player owns */
function recipes(id){const b=base(id),all=[...S.deck,...S.spare],n=r=>all.filter(x=>x===ranked(b,r)).length,out=[],r=rankOf(id);
  if(r===1&&n(1)>1)out.push({use:[b,b],to:ranked(b,2)});if(r===1&&n(1)>2)out.push({use:[b,b,b],to:ranked(b,3)});if(r<3&&n(1)&&n(2))out.push({use:[ranked(b,2),b],to:ranked(b,3)});
  for(const q of out){const sp=[...S.spare];let d=0;for(const u of q.use){const i=sp.indexOf(u);i>=0?sp.splice(i,1):d++}q.ok=S.deck.length-d+1>=MIN}return out}
function forgeAsk(q){const n=q.use.length,c=C[q.to],was=C[q.use[0]];dialog(`<h2>Fuse ${n} cards</h2><p>${n>2?'Three copies':rankOf(q.use[0])>1?'The ★★ card and one more copy':'Two copies'} of ${c.n} become one stronger card. This cannot be undone.</p><div class="fuse" data-notip><div class="from">${q.use.map(u=>cardHTML(u,null,1)).join('')}</div><i>${IC.fuse}</i>${cardHTML(q.to)}<div class="got">${c.f==='spell'?'':`<p>Attack <b>${was.a}</b> becomes <b>${c.a}</b>. Defense <b>${was.d}</b> becomes <b>${c.d}</b>.</p>`}${kwHTML(q.to)}</div></div><div class="rowb"><button class="btn gold" id="y">${IC.fuse}Fuse</button><button class="btn alt" id="n" data-esc>Not now</button></div>`,'wide');
  $('#n').onclick=closeDlg;$('#y').onclick=()=>forge(q)}
async function forge(q){for(const u of q.use){const L=S.spare.includes(u)?S.spare:S.deck;L.splice(L.indexOf(u),1)}(S.deck.length<MAX?S.deck:S.spare).push(q.to);save();closeDlg();
  const w=Math.min(230,innerWidth*.46,innerHeight*.36),f=document.createElement('div');f.id='forge';f.innerHTML=q.use.map(u=>cardHTML(u)).join('');$('#app').append(f);const cs=[...f.children],n=cs.length,X=innerWidth/2,Y=innerHeight/2;
  cs.forEach((c,i)=>{c.style.setProperty('--w',w+'px');const a=-Math.PI/2+i*2*Math.PI/n+(n===2?Math.PI/2:0),R0=Math.min(innerWidth*.3,innerHeight*.3,260),at=(t,r,s)=>({transform:`translate(-50%,-50%) translate(${Math.cos(a+t)*r}px,${Math.sin(a+t)*r*.8}px) rotate(${t*9}deg) scale(${s})`});
    c.animate([{...at(-.6,innerWidth*.9,.8),opacity:0},{...at(0,R0,1),opacity:1,offset:.28,easing:'ease-in'},{...at(.7,R0*.95,1),filter:'brightness(1.2)',offset:.5,easing:'ease-in'},{...at(4.2,R0*.5,.8),filter:'brightness(2)',offset:.8},{...at(7.5,0,.3),filter:'brightness(6)',opacity:1}],{duration:calm?500:1500,fill:'forwards'})});
  sfx.whoosh();await sleep(420);sfx.fuse();spiral(X,Y,1050,Math.min(innerWidth,innerHeight)*.48,'holy');spiral(X,Y,1050,Math.min(innerWidth,innerHeight)*.36,'fire');await sleep(1050);
  cs.forEach(c=>c.remove());sfx.forge();flash(X,Y,'#ffe9a8',420,520);ring(X,Y,'#ffd98a',innerWidth*.5,720,20);ring(X,Y,'#ff8a2a',innerWidth*.35,560,12);burst(X,Y,'fire',70,1.9);burst(X,Y,'holy',50,1.5);if(!calm)rays(X,Y,'#ffd98a',2600,Math.max(innerWidth,innerHeight)*.6);
  f.insertAdjacentHTML('beforeend',cardHTML(q.to)+'<button class="btn" id="fdone">Keep it</button>');const k=f.querySelector('.card');k.style.setProperty('--w',Math.min(290,innerWidth*.66,innerHeight*.46)+'px');k.animate([{transform:'translate(-50%,-50%) scale(.1) rotateY(540deg)',filter:'brightness(5)'},{transform:'translate(-50%,-50%) scale(1.18) rotateY(0deg)',filter:'brightness(1.5)',offset:.55},{transform:'translate(-50%,-50%)',filter:'none'}],{duration:calm?200:760,easing:'ease-out'});
  const st=[...k.querySelectorAll('.stars svg')];st.forEach(s=>s.style.opacity=0);await sleep(620);for(const s of st){s.style.opacity=1;s.animate([{transform:'scale(5) rotate(-90deg)',opacity:0},{transform:'none',opacity:1}],{duration:200});sfx.star();const p=mid(s);await sleep(170);burst(p.x,p.y,'holy',14,.8)}
  $('#fdone').onclick=()=>{f.remove();goDeck()};$('#fdone').focus({preventScroll:true})}
/* the words on a card that need explaining; x is the creature on the board, which may have gained or used up some */
const WORDS={arrival:['Arrival','Happens when you play it from your hand.'],last:['Last breath','Happens when it dies.'],freeze:['Freeze','A frozen creature misses its next turn.'],armor:['Armor','Takes damage before your health does.']};
const kwOf=(id,x)=>{const t=cardText(id).join(' ');return Object.keys(KW).filter(k=>x&&has(x,k)||new RegExp(`\\b${KW[k][0]}\\b`).test(t)&&(!x||!C[id].k?.includes(k)||['ward','undying','veil'].includes(k)))};
const kwHTML=(id,x)=>{const c=C[id],t=cardText(id).join(' '),ops=[...(x?[]:c.on||[]),...(c.last||[]),...(c.eot||[])],row=(n,w)=>`<div><b>${n}</b> ${w}</div>`,L=kwOf(id,x).map(k=>row(KW[k][0],KW[k][1]+(x&&!has(x,k)&&c.k?.includes(k)?' Already used up.':'')));
  const w=k=>L.push(row(...WORDS[k]));if(/[Ff]reeze|frozen/.test(t)||has({k:c.k||[]},'chill')||x?.ice)w('freeze');if(!x&&/Arrival:/.test(t))w('arrival');if(c.last)w('last');if(ops.some(o=>o.o==='armor'))w('armor');
  for(const i of new Set(ops.filter(o=>o.id&&o.id!==id).map(o=>o.id)))L.push(row(C[i].n,`${C[i].a} attack, ${C[i].d} defense${C[i].k?.length?', '+C[i].k.map(k=>KW[k][0]).join(', '):''}.`));
  return L.length?`<div class="kws">${L.join('')}</div>`:''};

/* ---------- BATTLE SCREEN ---------- */
let G=null,E=null,busy=false,sel=null,runId=0;const toks=new Map(),hc=new Map();
const TINT={bog:'#2f6a4a',cave:'#8a5a20',castle:'#3a5a86',crag:'#8a4a34',fire:'#b03a14',tower:'#1f7a96',blood:'#8a1420'};
function layout(){fit();const W=Math.min(innerWidth,1240),H=innerHeight,r=document.documentElement.style;const n=G?Math.max(4,G.p[0].b.length,G.p[1].b.length):4,tw=Math.min((W-20)/(n+.6),H*.152,170),cw=Math.max(H<520?66:84,Math.min(H*.193,W*.27,210)),hw=Math.min(H*.12,W*.2,140),hh=cw*1.4+Math.max(8,cw*.11);LAY={tw,cw,hw,W,H,n,hh};r.setProperty('--tw',tw+'px');r.setProperty('--cw',cw+'px');r.setProperty('--hw',hw+'px');r.setProperty('--hh',hh+'px');/* everything around the board grows with the window */r.setProperty('--k',Math.max(1,Math.min(1.7,H/800)));if(G&&$('#battle').classList.contains('on')){const m=$('#mid').getBoundingClientRect(),y=m.top+m.height/2+14,h2=H+28,F=G.foe!=null?FOES[G.foe]:{},by=F.by||.461,bx=F.by?.5:.51,ih=Math.max(y/by,(h2-y)/(1-by)),iw=Math.max(ih*16/9,innerWidth+28),b=$('#battle .bgp');b.style.backgroundSize=`${iw}px ${ih}px`;b.style.backgroundImage=`url(art/${F.board||'board'}.webp)`;b.style.backgroundPosition=`${(innerWidth+28)/2-iw*bx}px ${y-ih*by}px`;render()}}
let LAY={};addEventListener('resize',()=>layout());
const heroEl=s=>$('#hero'+s),elOf=t=>isH(t)?heroEl(hs(t)):toks.get(t),at=t=>{const e=elOf(t);return e?mid(e):mid(heroEl(0))};
/* the opponent on screen: a campaign foe, or another player in a duel */
let duel=null;
const foeInfo=()=>G.foe!=null?FOES[G.foe]:{...HERO[G.p[1].hero],n:duel?.foe||HERO[G.p[1].hero].n,id:G.p[1].hero,sky:'castle'};
function buildBars(){const f=foeInfo(),me=G.p[0],h=HERO[me.hero],pw=powOf(G,0);
  const face=(s,id)=>`<div class="hero" id="hero${s}" data-t="h${s}"><div class="pic" style="${pic(id,1)}"></div><div class="frm" style="background-image:url(art/tok-${s?'foe':'hero'}.webp)"></div><div class="ar">${IC.arSt}<b></b></div><div class="hp">${IC.heart}<b></b></div></div>`;
  /* name, mana and hand of one side on one plate beside its hero */
  const who=(s,n)=>`<div class="who plate" id="who${s}"><b class="hn">${n}</b><span class="mana" id="mana${s}"></span>${s?`<span class="held" id="held1">${IC.hand}<b></b></span>`:''}</div>`;
  $('#bar1').innerHTML=`<div class="side l"><div class="fan" id="fan"></div><div class="cnt" id="cnt1"></div></div>${face(1,foeArt(f))}<div class="side r">${who(1,duel?safe(f.n):f.n)}</div>`;
  $('#bar0').innerHTML=`<div class="side l"><div class="cnt" id="cnt0"></div></div>${face(0,h.art)}<button class="pw r${skillRank(me.skill)}" id="pow" style="${skillVars(me.hero,me.skill)}" data-tip="${pw.n}\n${pw.txt} Costs ${powCost(G,0)} mana, once each turn." aria-label="${pw.n}: ${pw.txt} Costs ${powCost(G,0)} mana.">${emblem(me.hero,me.skill)}<b>${powCost(G,0)}</b></button><div class="side r">${who(0,h.n)}</div>`;
  $('#battle').style.setProperty('--tint',TINT[f.sky]);$('#row0').innerHTML=$('#row1').innerHTML=$('#hand').innerHTML='';toks.clear();hc.clear()}
function mkTok(s,x){const e=document.createElement('button');e.className='tok';e.dataset.s=s;e.dataset.t=x.u;e.innerHTML=`<div class="pic" style="${pic(x.id,1)}"></div><div class="frm"></div><div class="stars"></div><div class="tw">${IC.fuse}</div><div class="ic"></div><div class="kw"></div><div class="st at">${IC.aSt}<b></b></div><div class="st df">${IC.hSt}<b></b></div><div class="wd"></div>`;return e}
function updTok(e,x,s){const c=C[x.id],g=has(x,'guard');e.querySelector('.frm').style.backgroundImage=`url(art/tok-${g?'guard':c.f}.webp)`;const A=e.querySelector('.at b'),D=e.querySelector('.df b');A.textContent=x.a;D.textContent=Math.max(0,x.h);A.className=x.a>c.a?'up':x.a<c.a?'dn':'';D.className=x.h<x.m?'dn':x.h>c.d?'up':'';
  const rk=c.rk||1;if(e.dataset.k!=rk){e.dataset.k=rk;e.querySelector('.stars').innerHTML=rk>1?IC.star.repeat(rk):''}e.classList.toggle('twin',s===0&&G.act===0&&!G.over&&twins(G,0,x.u).length>0);e.classList.toggle('stone',!!x.stone);e.classList.toggle('veil',has(x,'veil'));
  e.classList.toggle('ward',has(x,'ward'));e.classList.toggle('ice',!!x.ice);const mine=s===0&&G.act===0&&!busy&&!G.over;e.classList.toggle('can',mine&&ready(x)&&!sel);e.classList.toggle('zz',s===0&&G.act===0&&!ready(x)&&!x.ice);
  e.querySelector('.kw').innerHTML=['venom','frenzy','cleave','drain','arcane','undying','harvest','surge','arc','rage','armored','regrow','chill'].filter(k=>has(x,k)).map(k=>`<i>${IC[k]}</i>`).join('')+(c.last||c.eot?`<i>${IC.last}</i>`:'');e.setAttribute('aria-label',`${s?'Enemy':'Your'} ${c.n}, attack ${x.a}, defense ${x.h}`)}
function syncRow(s){const b=G.p[s].b,keep=new Set(b.map(x=>x.u)),row=$('#row'+s),gap=Math.min(LAY.tw*.14,12);
  for(const[u,e]of toks)if(+e.dataset.s===s&&!keep.has(u)){e.remove();toks.delete(u)}
  b.forEach((x,i)=>{let e=toks.get(x.u);const nu=!e;if(nu){e=mkTok(s,x);toks.set(x.u,e);e.style.transition='none';row.append(e)}e.style.translate=`${(i-(b.length-1)/2)*(LAY.tw+gap)}px 0`;if(nu){e.getBoundingClientRect();e.style.transition=''}updTok(e,x,s)})}
/* where the enlarged card goes: as close to x as it can be without covering anything it can be used on (V).
   No room next to the targets: above your creatures, and if that is taken too, smaller. */
function bigSpot(x,z,ratio,V){const at={x,y:-6,z};if(!V.length)return at;
  const o=$('#hand').getBoundingClientRect(),ox=o.left+o.width/2,row=$('#row0').getBoundingClientRect().top-innerHeight-4;
  const R=V.map(t=>{const e=elOf(t),p=e.parentNode.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,m=w*.1+8,r=isH(t)?e.getBoundingClientRect():{left:p.left+p.width/2+parseFloat(e.style.translate)-w/2,top:p.top+p.height/2-h/2};
    return{l:r.left-ox-m,r:r.left-ox+w+m,t:r.top-o.bottom-m,b:r.top-o.bottom+h+m}});
  for(let q=z;;q=Math.max(1,q-.1)){const half=LAY.cw*q/2,H=LAY.cw*q*ratio,lim=innerWidth/2-half-6;
    const X=[x,...R.flatMap(r=>[r.l-half,r.r+half])].filter(v=>Math.abs(v)<=lim+.5).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x)||a-b);
    for(const y of[-6,row])if(y-H>=4-o.bottom)for(const v of X)if(!R.some(r=>v+half>r.l+.5&&v-half<r.r-.5&&y>r.t&&y-H<r.b))return{x:v,y,z:q};
    if(q===1)return{...at,y:0,z:1}}}
function syncHand(){const h=G.p[0].hand,keep=new Set(h.map(c=>c.u)),n=h.length,w=Math.min(innerWidth-20,LAY.cw*7.4),stp=n>1?Math.min(LAY.cw*.96,(w-LAY.cw)/(n-1)):0,turn=Math.min(2.2,10/n),bow=Math.min(1.3,14/(n*n)),fall=k=>k*k*bow+Math.sin(Math.abs(k)*turn*.01745)*LAY.cw*.5,low=fall((n-1)/2)+LAY.cw*.035;
  for(const[u,e]of hc)if(!keep.has(u)){e.remove();hc.delete(u)}
  h.forEach((c,i)=>{let e=hc.get(c.u);const nu=!e;if(nu){e=document.createElement('button');e.className='hcard';e.dataset.u=c.u;e.innerHTML=cardHTML(c.id,0,1);e.setAttribute('aria-label',`${C[c.id].n}, costs ${C[c.id].c}. ${cardText(c.id).join(' ')}`);hc.set(c.u,e);e.style.transition='none';e.style.translate=`${LAY.W*.5}px -${LAY.cw*1.2}px`;e.style.scale='.4';$('#hand').append(e);e.getBoundingClientRect();e.style.transition=''}
    const k=i-(n-1)/2,big=e.classList.contains('big'),x=k*stp;if(big&&!e.children[1])e.insertAdjacentHTML('beforeend',cardHTML(c.id)+kwHTML(c.id));const z=Math.max(1.2,Math.min(Math.max(248,Math.min(innerHeight*.35,430)),innerWidth*.62,innerHeight*.5)/LAY.cw),lim=innerWidth/2-LAY.cw*z/2-6;
    if(!e.classList.contains('drag')){const b=big&&bigSpot(inp.touch&&innerHeight<520?-lim:Math.max(-lim,Math.min(lim,x)),z,e.offsetHeight/LAY.cw,sel?.k==='card'&&sel.u===c.u?valid():[]);e.style.translate=b?`${b.x}px ${b.y}px`:`${x}px ${k*k*bow-low}px`;e.style.rotate=big?'0deg':`${k*turn}deg`;e.style.scale=b?b.z:1;e.style.setProperty('--z',b?b.z:1);e.classList.toggle('west',!!b&&b.x>0);e.classList.toggle('plain',!!b&&!(sel&&valid().length));e.style.zIndex=big?30:i}
    const ok=G.act===0&&!busy&&!G.over&&canPlay(G,0,c);e.classList.toggle('can',ok&&!(sel&&sel.k==='card'&&sel.u===c.u));e.classList.toggle('no',G.act===0&&!ok&&!busy);e.classList.toggle('picked',sel?.k==='card'&&sel.u===c.u)})}
function valid(){if(!sel||!G)return[];if(sel.k==='unit'){const f=findU(G,sel.u);return f?[...(ready(f.x)?attackable(G,0):[]),...twins(G,0,sel.u)]:[]}if(sel.k==='pow')return targets(G,0,powOf(G,0).tg);const c=G.p[0].hand.find(c=>c.u===sel.u),d=c&&C[c.id];return d&&d.tg&&canPlay(G,0,c)?targets(G,0,d.tg):[]}
function render(){if(!G)return;if(LAY.W<900&&LAY.n!==Math.max(4,G.p[0].b.length,G.p[1].b.length))return layout();syncRow(0);syncRow(1);syncHand();
  for(const s of[0,1]){const p=G.p[s],h=heroEl(s);h.querySelector('.hp b').textContent=Math.max(0,p.hp);h.querySelector('.hp b').className=p.hp<p.max?'dn':'';h.querySelector('.ar b').textContent=p.armor;h.classList.toggle('arm',p.armor>0);
    $('#mana'+s).innerHTML=`${IC.gem.replace('<svg','<svg class="on"')}<span>${p.mana}/${p.cap}</span>${s?'':`<span class="cr">${Array.from({length:p.cap},(_,i)=>IC.gem.replace('<svg',`<svg class="on${i<p.mana?'':' out'}"`)).join('')}</span>`}`;$('#mana'+s).dataset.tip=`Mana\n${s?foeInfo().n+' has':'You have'} ${p.mana} of ${p.cap}. It fills up every turn and grows by one, up to ten.`;
    $('#cnt'+s).innerHTML=`<i></i><b>${p.deck.length}</b>`;$('#cnt'+s).dataset.tip=`${s?'Enemy deck':'Your deck'}\n${p.deck.length} card${p.deck.length===1?'':'s'} left. When it is empty, the cards already used are shuffled back in.`;$('#who'+s).classList.toggle('on',G.act===s&&!G.over)}
  $('#fan').innerHTML='<i></i>'.repeat(G.p[1].hand.length);{const n=G.p[1].hand.length,h=$('#held1');h.lastChild.textContent=n;h.dataset.tip=`Enemy hand\n${foeInfo().n} holds ${n} card${n===1?'':'s'}. Nine are the most.`}$('#battle').dataset.turn=G.over?'':G.act;
  const pw=$('#pow'),cp=G.act===0&&!busy&&!G.over&&canPow(G,0);pw.classList.toggle('can',cp&&sel?.k!=='pow');pw.classList.toggle('used',!canPow(G,0));pw.classList.toggle('picked',sel?.k==='pow');
  const V=valid();$('#stage').classList.toggle('aim',V.length>0);document.querySelectorAll('#stage [data-t]').forEach(e=>{const t=isH(e.dataset.t)?e.dataset.t:+e.dataset.t,on=V.includes(t);e.classList.toggle('tgt',on);e.classList.toggle('mine',on&&sideOf(G,t)===0);e.classList.toggle('picked',sel?.k==='unit'&&sel.u===t)});
  const mine=G.act===0&&!busy&&!G.over,left=mine&&(G.p[0].hand.some(c=>canPlay(G,0,c))||cp||G.p[0].b.some(ready));const b=$('#end');b.disabled=G.act!==0||!!G.over;b.textContent=G.act===0?'End turn':'Enemy turn';b.dataset.tip=G.act===0?left?'You can still do something this turn.':'Nothing is left to do this turn.':'';b.classList.toggle('go',mine&&!left);
  if(mine)hint();tell('render')}
/* the plate over the middle of the bar. It is only there while there is something to say:
   what a selection waits for stays, an answer (t) goes after a while, keep holds it */
let hintT=0;
function hint(t,keep,mark){const h=$('#hint'),put=t=>{if(mark&&t)h.innerHTML=`<span class="lm">${mark}</span><span>${t}</span>`;else if(t)h.textContent=t;h.classList.toggle('on',!!t)};
  if(t!=null){clearTimeout(hintT);hintT=0;put(t);if(t&&!keep)hintT=setTimeout(()=>{hintT=0;put('');if(G&&!busy&&!G.over&&G.act===0)hint()},Math.max(1900,900+t.length*45));return}
  if(sel&&hintT){clearTimeout(hintT);hintT=0}if(hintT)return;
  if(!sel)return put('');put(ask())}
function ask(){
  if(sel.k==='unit'){const t=twins(G,0,sel.u).length,r=ready(findU(G,sel.u).x);return t&&r?'Attack, or choose its twin to fuse.':t?'Choose its twin to fuse them.':G.p[1].b.some(x=>has(x,'guard')&&!has(x,'veil'))?'Attack a Guard first.':'Choose what to attack.'}if(sel.k==='pow')return powOf(G,0).txt;
  const c=G.p[0].hand.find(c=>c.u===sel.u),d=C[c.id],p=G.p[0];return d.c>p.mana?`Needs ${d.c} mana. You have ${p.mana}.`:!canPlay(G,0,c)?(d.f!=='spell'||d.on?.some(o=>o.o==='summon')&&p.b.length>=MAXB?'Your side of the board is full.':'No target for this card right now.'):valid().length?`Choose ${TGT[d.tg]}.`:inp.drag?'Drop it on the board.':'Tap the board to play it.'}

/* ---------- PLAYER INPUT: tap-tap or drag, same result ---------- */
const ptr={x:0,y:0},inp={};
const setSel=s=>{sel=s;document.querySelectorAll('.hcard.big').forEach(e=>e.classList.remove('big'));if(s?.k==='card')hc.get(s.u)?.classList.add('big');peek();render();aimOn()};
async function act(f){busy=true;clearTimeout(ht);const id=runId;sel=null;document.querySelectorAll('.hcard.big').forEach(e=>e.classList.remove('big'));peek();hint('');render();await f();if(id!==runId)return;busy=false;if(G.over)return finish();S.battle=G;save();render()}
const srcOk=s=>s.k==='card'?canPlay(G,0,G.p[0].hand.find(c=>c.u===s.u)):s.k==='unit'?G.p[0].b.some(x=>x.u===s.u&&(ready(x)||twins(G,0,x.u).length)):canPow(G,0);
const doIt=(s,t)=>duel?duelDo({k:s.k==='card'?'play':s.k==='pow'?'power':!isH(t)&&sideOf(G,t)===0?'fuse':'attack',u:s.u,t}):act(()=>s.k==='card'?E.play(0,s.u,t):s.k==='unit'?(!isH(t)&&sideOf(G,t)===0?E.fuse(0,s.u,t):E.attack(0,s.u,t)):E.power(0,t));
const tgtAt=(x,y)=>{const e=document.elementFromPoint(x,y)?.closest('[data-t]');return e?(isH(e.dataset.t)?e.dataset.t:+e.dataset.t):null};
const onBoard=y=>{const r=$('#row1').getBoundingClientRect(),q=$('#bar0').getBoundingClientRect();return y>r.top-30&&y<q.top+q.height*.6};
const bt=$('#battle');
bt.addEventListener('pointerdown',e=>{ptr.x=e.clientX;ptr.y=e.clientY;if(e.button||!G||busy||G.over||G.act!==0||$('#ov').classList.contains('on')||e.target.closest('.ico,.btn'))return;
  const c=e.target.closest('.hcard'),t=e.target.closest('.tok'),p=e.target.closest('#pow');Object.assign(inp,{down:1,drag:0,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse',src:c?{k:'card',u:+c.dataset.u}:t&&t.dataset.s==='0'?{k:'unit',u:+t.dataset.t}:p?{k:'pow'}:null,held:0});
  clearTimeout(inp.lt);if(t&&inp.touch)inp.lt=setTimeout(()=>{inp.held=1;peek(+t.dataset.t)},340)});
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;
  if(inp.down&&inp.src&&!inp.drag&&Math.hypot(ptr.x-inp.x,ptr.y-inp.y)>10){clearTimeout(inp.lt);peek();if(srcOk(inp.src)&&!(inp.src.k==='pow'&&!powOf(G,0).tg)){inp.drag=1;setSel(inp.src);if(sel.k==='card'){const el=hc.get(sel.u);inp.free=!valid().length;if(inp.free){el.classList.remove('big');el.classList.add('drag')}}}else inp.src=null}
  if(inp.drag&&inp.free&&sel){const el=hc.get(sel.u),r=$('#hand').getBoundingClientRect();if(el){el.style.translate=`${ptr.x-r.left-r.width/2}px ${ptr.y-r.bottom+LAY.cw*.7}px`;el.style.rotate='0deg';el.style.scale=1}}
  if(!inp.touch||!inp.down)hover(e)});
addEventListener('pointerup',e=>{clearTimeout(inp.lt);if(!inp.down)return;inp.down=0;if(inp.held){peek();return}const s=sel,x=e.clientX,y=e.clientY;
  if(inp.drag){inp.drag=0;const el=s?.k==='card'&&hc.get(s.u);el&&el.classList.remove('drag');if(!s)return;const t=tgtAt(x,y),V=valid();
    if(V.includes(t))return void doIt(s,t);if(s.k==='card'&&inp.free&&onBoard(y))return void doIt(s,null);if(s.k==='card'&&!inp.free&&onBoard(y)){render();return}inp.free=0;setSel(null);return}
  tap(e.target,x,y)});
addEventListener('pointercancel',()=>{clearTimeout(inp.lt);inp.down=inp.drag=0;if(sel){hc.get(sel.u)?.classList.remove('drag');setSel(null)}});
function tap(el,x,y){if(!G||busy||G.over||G.act!==0||!el.closest)return;if(el.closest('.ico,.btn'))return;const V=valid(),T=el.closest('[data-t]'),t=T?(isH(T.dataset.t)?T.dataset.t:+T.dataset.t):null;
  if(sel&&t!=null&&V.includes(t))return void doIt(sel,t);
  const c=el.closest('.hcard'),p=el.closest('#pow');
  if(c){const u=+c.dataset.u;sfx.card();if(sel?.k==='card'&&sel.u===u){if(srcOk(sel)&&!V.length)return void doIt(sel,null);return setSel(null)}return setSel({k:'card',u})}
  if(p){if(!canPow(G,0))return hint(G.p[0].pow?'You used your power this turn.':G.p[0].mana<powCost(G,0)?`Your power needs ${powCost(G,0)} mana.`:'No target for your power right now.');if(!powOf(G,0).tg)return void doIt({k:'pow'},null);return setSel(sel?.k==='pow'?null:{k:'pow'})}
  if(t!=null&&!isH(t)&&toks.get(t)?.dataset.s==='0'){const q={k:'unit',u:t};if(sel?.k==='unit'&&sel.u===t)return setSel(null);if(srcOk(q)){sfx.click();return setSel(q)}const u=findU(G,t).x;setSel(null);return hint(u.ice?'Frozen. It thaws at the end of your turn.':u.used?'It has already attacked this turn.':u.a<1?'It has no attack.':'It can attack from your next turn.')}
  if(sel?.k==='unit'&&t!=null){hint('A Guard is in the way.');return}
  if(sel?.k==='card'&&srcOk(sel)&&!V.length&&onBoard(y))return void doIt(sel,null);
  if(sel)setSel(null)}
$('#end').onclick=()=>{$('#end').blur();endTurn()};
let hv=null,ht=0;
function hover(e){if(inp.drag||busy&&!G)return;const h=e.target.closest?.('.hcard'),t=e.target.closest?.('.tok');
  if(!sel){document.querySelectorAll('.hcard.big').forEach(x=>{if(x!==h){x.classList.remove('big');syncHand()}});if(h&&!h.classList.contains('big')&&G&&!inp.touch){h.classList.add('big');syncHand()}}
  const k=t?+t.dataset.t:null;if(k!==hv){hv=k;clearTimeout(ht);peek();if(k!=null&&!inp.touch)ht=setTimeout(()=>{if(hv===k&&!inp.down&&!busy)peek(k)},380)}}
function peek(u){const p=$('#peek');const f=u!=null&&G?findU(G,u):null;if(!f){p.classList.remove('on');return}p.innerHTML=cardHTML(f.x.id,f.x)+kwHTML(f.x.id,f.x);p.classList.add('on');const r=toks.get(u).getBoundingClientRect(),H=p.offsetHeight,W=p.offsetWidth;let x=r.right+14;if(x+W+10>innerWidth)x=r.left-W-14;if(x<6)x=Math.max(6,(innerWidth-W)/2);p.style.left=x+'px';p.style.top=Math.max(8,Math.min(innerHeight-H-8,r.top+r.height/2-H/2))+'px'}
/* the aiming arrow */
let aiming=false;function aimOn(){if(aiming||!sel||!valid().length)return;aiming=true;add({max:1e9,draw(k,g){this.t=0;if(!sel||!valid().length||busy){aiming=false;this.max=0;return}if(inp.touch&&!inp.drag)return;
  const s=sel.k==='unit'?toks.get(sel.u):sel.k==='pow'?$('#pow'):hc.get(sel.u);if(!s)return;const r=s.getBoundingClientRect(),a={x:r.left+r.width/2,y:sel.k==='card'?r.top+20:r.top+r.height/2},hot=valid().includes(tgtAt(ptr.x,ptr.y)),c=hot?'#ff4b35':'#ffc24a',mx=(a.x+ptr.x)/2,my=Math.min(a.y,ptr.y)-46;
  g.lineCap='round';for(const[w,q,al]of[[13,'#1a0a08',.6],[7,c,1]]){g.globalAlpha=al;g.strokeStyle=q;g.lineWidth=w;g.setLineDash([16,15]);g.lineDashOffset=-performance.now()/22;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(mx,my,ptr.x,ptr.y);g.stroke()}
  g.setLineDash([]);const n=Math.atan2(ptr.y-my,ptr.x-mx);g.translate(ptr.x,ptr.y);g.rotate(n);g.globalAlpha=1;g.fillStyle=c;g.strokeStyle='#1a0a08';g.lineWidth=4;g.beginPath();g.moveTo(16,0);g.lineTo(-16,-16);g.lineTo(-8,0);g.lineTo(-16,16);g.closePath();g.stroke();g.fill()}})}

/* ---------- WHAT EACH ENGINE EVENT LOOKS LIKE ---------- */
const STAR='<svg viewBox="0 0 88 88"><path d="M44 2l8 17 15-11-1 18 19-1-11 15 13 6-16 7 8 16-18-2-1 18-14-12-12 13-4-18-17 5 5-18L0 49l17-9L6 25l19 1-2-18 15 11z" fill="#b3202a" stroke="#2a0709" stroke-width="3"/></svg>';
function num(t,n,kind){const p=at(t),e=document.createElement('div');e.className='num';e.style.left=p.x+'px';e.style.top=p.y+'px';e.innerHTML=(kind==='hit'?STAR:'')+`<span style="${kind==='heal'?'color:#9dff94':''}">${kind==='hit'?'-':'+'}${n}</span>`;document.body.append(e);
  e.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.25)',opacity:1,offset:.16},{transform:'scale(1)',opacity:1,offset:.7},{transform:`scale(.9) translateY(${kind==='heal'?-34:14}px)`,opacity:0}],{duration:1050}).onfinish=()=>e.remove();setTimeout(()=>e.remove(),1300)}
const jolt=(e,d=7)=>e&&!calm&&e.animate([{transform:'none',filter:'brightness(3)'},{transform:`translate(${d}px,-3px) rotate(2deg)`,filter:'brightness(1.6)'},{transform:`translate(${-d}px,3px) rotate(-2deg)`},{transform:`translate(${d/2}px,0)`},{transform:'none',filter:'none'}],{duration:320});
async function banner(t,ms=900){const b=$('#ban');b.innerHTML=`<div class="t">${t}</div>`;const e=b.firstChild;e.animate([{opacity:0,transform:'scaleX(1.3)'},{opacity:1,transform:'none',offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:calm?ms*.5:ms,fill:'forwards'});await sleep(ms);if(e.parentNode===b)b.innerHTML=''}
async function legend(id){const b=$('#ban');b.innerHTML=`<div class="leg" style="background-image:linear-gradient(90deg,#120809cc,#0000 60%),url(art/${base(id)}.webp);background-position:0 0,50% ${(FOCUS[base(id)]||[0,16])[1]}%"><b>${C[id].n}${C[id].rk?`<span class="stars">${IC.star.repeat(C[id].rk)}</span>`:''}</b></div>`;const e=b.firstChild;C[id].f==='dragon'||/^(chimera|kraken|hydra|bonedragon|cerberus|magma|lavaserpent|wrath|gluttony)/.test(id)?sfx.roar():sfx.horn();e.animate([{clipPath:'inset(50% 0)',opacity:0},{clipPath:'inset(0 0)',opacity:1,offset:.16},{clipPath:'inset(0 0)',backgroundSize:'cover',opacity:1,offset:.82},{clipPath:'inset(50% 0)',opacity:0}],{duration:calm?600:1350,fill:'forwards'});e.lastChild.animate([{transform:'translateX(-60px)',opacity:0},{transform:'none',opacity:1,offset:.3},{transform:'translateX(14px)',opacity:1}],{duration:1350});await sleep(1300);b.innerHTML=''}
function say(t,ms=2300,me){document.querySelector(me?'.say.me':'.say:not(.me)')?.remove();const e=document.createElement('div');e.className=me?'say me':'say';e.textContent=t;$('#battle').append(e);
  /* beside the plate if there is room, else under it: name, mana and hand stay readable */
  if(!me){const r=$('#who1').getBoundingClientRect(),room=document.querySelector('#battle .corner').getBoundingClientRect().left-r.right-26;if(room>170){e.style.left=r.right+14+'px';e.style.maxWidth=Math.min(320,room)+'px';e.style.top=Math.max(8,r.top-4)+'px'}else{e.classList.add('under');e.style.left='auto';e.style.right=Math.max(8,innerWidth-r.right)+'px';e.style.top=r.bottom+12+'px'}}
  e.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:180});setTimeout(()=>e.remove(),ms)}
const FE={order:'steel',goblin:'dust',slime:'goo',beast:'rage',dragon:'fire',spell:'arcane',grave:'soul',storm:'water',dwarf:'steel',elf:'leaf',frost:'frost',heaven:'holy',hell:'hell'};
/* a target on the row: its left and right edge */
const rowBox=s=>{const r=$('#row'+s).getBoundingClientRect();return{x0:Math.max(0,r.left),x1:Math.min(innerWidth,r.right),y:r.top+r.height/2}};
const CAST={
  firebolt:async(a,L)=>{sfx.fire();await shoot(a,at(L[0]),'fire',{size:1.3});boom(L[0],'fire',1.1)},
  frostbind:async(a,L)=>{sfx.ice();await shoot(a,at(L[0]),'frost');boom(L[0],'frost',1.2)},
  sparks:async(a,L)=>{for(const t of L){sfx.zap();lightning(a,at(t));stormHit(at(t),.8);await sleep(130)}},
  hail:async(a,L,s)=>{const b=rowBox(1-s);sfx.ice();shards(b.x0,b.x1,b.y,'frost',44);await sleep(520);splashAll(L.map(at),'frost',.9);for(const t of L)burst(at(t).x,at(t).y,'frost',14);sfx.ice();shake(6)},
  dragonbreath:async(a,L,s)=>{const b=rowBox(1-s);sfx.roar();sfx.fire();const o={x:a.x,y:a.y};for(let i=0;i<=6;i++){breath(o,{x:b.x0+(b.x1-b.x0)*(.12+.76*i/6),y:b.y},'fire',150);await sleep(80)}shake(12);splashAll(L.map(at),'fire',1.1);for(const t of L)burst(at(t).x,at(t).y,'fire',16,1.1);await sleep(160)},
  chainbolt:async(a,L)=>{sfx.thunder();lightning(a,at(L[0]));lightning(a,at(L[0]),'#d8f6ff');stormHit(at(L[0]),1.2);shake(6);await sleep(140)},
  riptide:async(a,L)=>{const p=at(L[0]);sfx.wave();await waveTo(a,p,1.4,460);waterHit(p,1.4);shake(9)},
  maelstrom:async(a,L,s)=>{const b=rowBox(1-s);whirl((b.x0+b.x1)/2,b.y,Math.min(460,(b.x1-b.x0)*.5),1500,undefined,.4,.5);sfx.wave();await sleep(500);CAST.maelstrom.again(a,L,s)}};
Object.assign(CAST,{
  roots:async(a,L)=>{const p=at(L[0]);sfx.whoosh();await coil(p,'root',1.4);leafHit(p,1.3);sfx.hit();shake(8);await sleep(140)},
  blizzard:async(a,L,s)=>{const b=rowBox(1-s);sfx.ice();sfx.wave();fog(b.x0,b.x1,b.y,'#dff2fb',44,1100);shards(b.x0,b.x1,b.y,'frost',60);await sleep(640);sfx.ice();splashAll(L.map(at),'frost',1.2);for(const t of L)burst(at(t).x,at(t).y,'frost',18,1.1);shake(9)},
  judgement:async(a,L)=>{if(!L.length)return;struck=at(L[0]);await lightSwordFall(struck,2);shake(18);await sleep(120)},
  avalanche:async(a,L,s)=>{const b=rowBox(1-s);sfx.heavy();landslide(b.x0,b.x1,b.y);shake(9);await sleep(430);sfx.cannon();shake(18);splashAll(L.map(at),'stone',1.5);for(const t of L)burst(at(t).x,at(t).y,'stone',18,1.2);await sleep(200)},
  hellfire:async(a,L,s)=>{const b=rowBox(1-s);sfx.evil();sfx.fire();for(let i=0;i<7;i++){const x=b.x0+(b.x1-b.x0)*(.07+.86*i/6);setTimeout(()=>{spikes({x,y:b.y+20},4,['#fff0a0','#ff7a1e','#8a1010'],90,170,520);burst(x,b.y+30,'hell',16,1.2)},i*50)}await sleep(480);shake(15);splashAll(L.map(at),'fire',1);for(const t of L)boom(t,'fire',1)},
  runeblast:async(a,L)=>{sfx.hammer();ring(a.x,a.y,'#ffb04a',140,420,12);await sleep(160);await Promise.all(L.map((t,i)=>shoot(a,at(t),'fire',{ms:260+i*50,arc:R(-.3,.3)})));sfx.fire();splashAll(L.map(at),'fire',1);for(const t of L)burst(at(t).x,at(t).y,'stone',14)},
  arrowrain:async(a,L,s)=>{const b=rowBox(1-s);for(let i=0;i<(calm?5:20);i++){const x=R(b.x0,b.x1);setTimeout(()=>{if(i%3===0)sfx.arrow();arrowFly({x:x-90,y:-40},{x,y:b.y+R(-30,40)},{ms:230,glow:'#8cff6a',el:'leaf',s:.9})},i*24)}await sleep(640);splashAll(L.map(at),'leaf',.9);for(const t of L)leafHit(at(t),.75)},
  icespikes:async(a,L)=>{const p=at(L[0]);sfx.ice();shake(5);await iceHit(p,1.5);sfx.heavy();shake(10)},
  portal:async(a,L,s)=>{const b=rowBox(s),x=(b.x0+b.x1)/2;sfx.evil();whirl(x,b.y,270,1300,['#2a0406','#e0321a','#ffc23a'],.5);await sleep(620);sfx.roar();burst(x,b.y,'hell',40,1.4)},
  shadowhands:async(a,L)=>{const p=at(L[0]);sfx.soul();sfx.evil();runeCircle(p.x,p.y+p.h*.5,70*Math.max(.6,p.w/105),'#a04aff',800,.4);await coil(p,'shade',1.6);sfx.heavy();shadowHit(p,1.6);shake(10)}});
/* the crack runs from the card under the sword to the others */
CAST.judgement.again=(a,L)=>{sfx.smite();if(struck)splash(struck,L.map(at),'holy',1.3);for(const t of L){const p=at(t);pillar(p,.8);holyHit(p,.75)}shake(8)};
CAST.maelstrom.again=(a,L)=>{sfx.thunder();splashAll(L.map(at),'storm',.9);for(const t of L){const p=at(t);lightning({x:p.x+R(-60,60),y:-10},p);waterHit(p,.7)}shake(6)};
/* arrivals and effects with a look of their own, by creature */
const ARRIVE={
  banshee:async(a,L)=>{sfx.scream();L.forEach(t=>screamRings(a,at(t)));shake(5);await sleep(380)},siren:async(a,L)=>{sfx.wave();await waveTo(a,at(L[0]),1);waterHit(at(L[0]),1)},
  gorgon:async(a,L)=>{sfx.stone();eyeBeams(a,at(L[0]),520);await sleep(430);burst(at(L[0]).x,at(L[0]).y,'stone',26)},
  seraph:async(a,L)=>{if(!L.length||isH(L[0]))return holyOn(L);await lightSwordFall(at(L[0]),1.5);shake(13);await sleep(120)},
  kraken:async(a,L)=>{sfx.wave();sfx.roar();L.forEach(t=>tentacles(at(t),760));await sleep(420);sfx.heavy();shake(16);splashAll(L.map(at),'stone',1.1);L.forEach(t=>burst(at(t).x,at(t).y,'water',18))},
  stormgiant:async(a,L)=>{for(const t of L){const p=at(t);sfx.thunder();lightning({x:p.x+R(-50,50),y:-10},p);stormHit(p,1);await sleep(110)}shake(9)},
  thunderbird:async(a,L)=>{sfx.thunder();lightning(a,at(L[0]));lightning({x:at(L[0]).x,y:-10},at(L[0]));stormHit(at(L[0]),1);await sleep(160)},
  vampire:async(a,L)=>{if(isH(L[0]))return holyOn(L);sfx.whoosh();batSwarm(a,at(L[0]));await sleep(420);burst(at(L[0]).x,at(L[0]).y,'blood',20)},
  bonedragon:async(a,L)=>{sfx.roar();await Promise.all(L.map(t=>breath(a,at(t),'soul',420)));splashAll(L.map(at),'soul',1);L.forEach(t=>boom(t,'soul',.9))},
  kegger:async(a,L)=>{sfx.heavy();sfx.fire();splashAll(L.map(at),'fire',1.1);L.forEach(t=>boom(t,'fire',1.1));shake(12);await sleep(160)},
  mimic:async(a,L)=>{sfx.soul();lightning(a,at(L[0]),'#c9a0ff');spiral(a.x,a.y,420,120,'shadow');await sleep(380)},
  djinn:async(a)=>{sfx.buff();spiral(a.x,a.y,520,150,'arcane');await sleep(420)},unicorn:async(a,L)=>{sfx.heal();ring(a.x,a.y,'#fff0b4',innerWidth*.4,620,10);L.forEach(t=>motes(at(t).x,at(t).y,'holy',12));await sleep(320)},
  bombardier:async(a,L)=>{for(const t of L){sfx.cannon();flash(a.x,a.y-20,'#ffb03a',80,200);await shoot(a,at(t),'fire',{ms:210,size:.8});boom(t,'fire',.9)}},
  ballista:async(a,L)=>{const p=at(L[0]);sfx.arrow();await arrowFly(a,p,{ms:200,s:2.1});sfx.heavy();pierce(a.x,a.y,p.x,p.y);burst(p.x,p.y,'steel',30,1.3);shake(10)},
  archer:async(a,L)=>{const p=at(L[0]);sfx.arrow();await arrowFly(a,p,{glow:'#8cff6a'});leafHit(p,.8)},lightarcher:async(a,L)=>{if(isH(L[0])&&hs(L[0])===(a.y>innerHeight/2?0:1))return holyOn(L);const p=at(L[0]);sfx.arrow();await lightArrow(a,p,1);holyHit(p,.85)},
  icewitch:async(a,L)=>{const p=at(L[0]);sfx.ice();await shoot(a,p,'frost',{size:1.2});spikes(p,5)},jailer:async(a,L)=>{const p=at(L[0]);sfx.chain();chains(p,800);await sleep(420);shake(5)},
  ophanim:async(a,L)=>{sfx.choir();if(L.length===1&&isH(L[0]))return holyOn(L);for(const t of L){lightning(a,at(t),'#ffd05a')}ring(a.x,a.y,'#ffd76a',innerWidth*.5,700,16);splashAll(L.map(at),'holy',.9);for(const t of L)holyHit(at(t),.8);await sleep(260)},
  scholar:async(a)=>{sfx.buff();motes(a.x,a.y,'holy',24);await sleep(220)},lavaserpent:async(a,L)=>{sfx.roar();await breath(a,at(L[0]),'fire',460);boom(L[0],'fire',1.5)},
  korgan:async(a,L)=>{sfx.hammer();ring(a.x,a.y,'#ffb04a',innerWidth*.4,600,14);L.forEach(t=>motes(at(t).x,at(t).y,'gold',14));shake(9);await sleep(320)},
  elfqueen:async(a,L)=>{sfx.heal();ring(a.x,a.y,'#a8e07a',innerWidth*.42,700,12);L.forEach(t=>motes(at(t).x,at(t).y,'leaf',16));await sleep(340)},
  isgrim:async(a,L,s)=>CAST.blizzard(a,L,s),archangel:async(a,L)=>{const p=at(L[0]);sfx.choir();feathers(p.x,p.y,18,140);await lightSwordFall(p,1.9);shake(16);await sleep(120)},
  sloth:async(a,L)=>{sfx.evil();for(const t of L)fog(at(t).x-80,at(t).x+30,at(t).y,'#4a4668',7,700);await sleep(560)},
  gluttony:async(a,L)=>{const p=at(L[0]);sfx.roar();await jaws(p.x,p.y,1.9,FANGS.hell,1.6);sfx.heavy();burst(p.x,p.y,'blood',36,1.4);shake(14);await shoot(p,a,'blood',{ms:300})},
  greed:async(a)=>{sfx.coin();const h=at('h1');for(let i=0;i<3;i++)shoot(h,a,'gold',{ms:380,arc:R(-.4,.4)});await sleep(420);burst(a.x,a.y,'gold',30,1.1)},
  lust:async(a,L)=>{const p=at(L[0]);sfx.soul();await shoot(a,p,'rose',{ms:360,size:1.3});ring(p.x,p.y,'#ff6a9a',120,560);motes(p.x,p.y,'rose',26);await sleep(240)},
  envy:async(a,L)=>{sfx.stone();eyeBeams(a,at(L[0]),460);spiral(a.x,a.y,460,130,'acid');await sleep(420)},
  pride:async(a,L)=>{sfx.evil();for(const t of L){const p=at(t);beam(p.x,p.y,'#a070ff',90)}splashAll(L.map(at),'shadow',1.2);for(const t of L)shadowHit(at(t),1);shake(10);await sleep(380)},
  treant:async(a,L)=>{const p=at(L[0]);sfx.heal();motes(a.x,a.y,'leaf',14);await shoot(a,p,'leaf',{ms:360,size:.8});motes(p.x,p.y,'leaf',16)}};
const HITS={water:waterHit,leaf:leafHit,shadow:shadowHit,soul:soulHit};
function boom(t,el,pw=1){const p=at(t);if(HITS[el]){HITS[el](p,pw);if(pw>1)shake(5*pw);return}if(el==='fire'||el==='frost'){el==='fire'?fireHit(p,pw):iceHit(p,pw);if(pw>1)shake(5*pw);return}flash(p.x,p.y,EL[el][0],110*pw);burst(p.x,p.y,el,Math.round(26*pw),pw);if(pw>1)shake(5*pw)}
async function holyOn(L){sfx.heal();for(const t of L){const p=at(t);motes(p.x,p.y,'holy',26);flash(p.x,p.y,'#ffe08a',90)}await sleep(280)}
const id0=i=>/^(cerberus|magma|lavaserpent|wrath)/.test(i);
let cast0=null,struck=null;
const on=id=>id===runId;
const FX={
  async sync(){render()},
  async reveal(s,c){const d=C[c.id];cast0=null;if(s===0){const e=hc.get(c.u);hc.delete(c.u);if(d.f==='spell'){sfx.whoosh();if(e){const r=e.getBoundingClientRect(),dx=innerWidth/2-(r.left+r.width/2),dy=innerHeight*.5-(r.top+r.height/2);const b=getComputedStyle(e);e.style.zIndex=50;e.style.transition='none';e.animate([{transform:'none',filter:'none',opacity:1},{transform:`translate(${dx/(+b.scale||1)}px,${dy/(+b.scale||1)}px)`,opacity:1,filter:'brightness(1.3)',offset:.55},{transform:`translate(${dx/(+b.scale||1)}px,${dy/(+b.scale||1)}px) scale(1.12)`,filter:'brightness(4) blur(3px)',opacity:0}],{duration:460,fill:'forwards'});setTimeout(()=>{e.remove();burst(innerWidth/2,innerHeight/2,d.on[0].o==='heal'||d.on[0].o==='ward'?'holy':'arcane',22)},calm?200:400)}await sleep(330)}else{e?.remove();if(d.r===3)await legend(c.id)}render();return}
    render();const r=$('#reveal'),f=$('#fan').getBoundingClientRect(),w=Math.min(250,innerWidth*.5);r.innerHTML=cardHTML(c.id);const k=r.firstChild;k.style.setProperty('--w',w+'px');k.style.margin=`${-w*.7}px 0 0 ${-w/2}px`;sfx.card();
    k.animate([{transform:`translate(${f.left-innerWidth/2+40}px,${f.top-innerHeight/2+20}px) scale(.2) rotateY(180deg)`,opacity:.4},{transform:'none',opacity:1,offset:.3},{transform:'none',opacity:1,offset:.86},{transform:d.f==='spell'?'scale(1.12)':B3.on||calm?'scale(.5)':'none',opacity:d.f==='spell'||B3.on||calm?0:1,filter:d.f==='spell'?'brightness(4)':'none'}],{duration:1150,fill:'forwards'});await sleep(1080);r.innerHTML='';if(d.r===3&&d.f!=='spell')await legend(c.id)},
  async arrive(s,x){syncRow(s);const e=toks.get(x.u),c=C[x.id];if(!e)return;const big=c.c>=6;e.style.zIndex=20;
    const f=c.f==='slime'?[{transform:'translateY(-120%) scale(.8,1.3)',opacity:0},{transform:'translateY(0) scale(1.35,.6)',opacity:1,offset:.5},{transform:'scale(.86,1.18)',offset:.72},{transform:'none'}]:[{transform:'translateY(-46%) scale(1.75) rotate(-5deg)',opacity:0},{transform:'translateY(-30%) scale(1.6)',opacity:1,offset:.45,easing:'cubic-bezier(.7,0,1,.6)'},{transform:'scale(.93)',offset:.72},{transform:'none'}];
    e.animate(f,{duration:calm?160:430});await sleep(c.f==='slime'?215:310);const p=mid(e),el=FE[c.f];
    if(c.f==='slime'){sfx.splat();burst(p.x,p.y+p.h*.35,base(x.id)==='acid'?'acid':'goo',c.c>5?34:14,c.c>5?1.4:.8)}else{big?sfx.heavy():sfx.hit();burst(p.x,p.y+p.h*.4,'dust',big?34:14,big?1.5:.9);if(c.f!=='goblin')burst(p.x,p.y,el,big?30:12,big?1.3:.8)}
    ring(p.x,p.y+p.h*.2,EL[el][0],p.w*(big?1.9:1.2),420);shake(big?14:c.c>=4?7:3);if(c.f==='dragon'||id0(x.id)){sfx.roar();flash(p.x,p.y,EL[c.fx==='frost'?'frost':'fire'][0],240,420)}await sleep(150);e.style.zIndex=''},
  async cast(s,o,x,L){if(await skillCast(s,o,x,L))return;const src=o.me?at(o.me.u):at('h'+s);if(o.spell){const f=CAST[base(o.spell)];const key=o.cid??o;if(cast0===key){if(f?.again){await sleep(220);f.again(src,L,s)}return}cast0=key;if(f)return f(src,L,s)}
    const mine=o.me&&ARRIVE[base(o.me.id)];if(mine&&(L.length||x.o==='gift'||x.o==='steal'))return mine(src,L,s);
    if(o.burn){sfx.fire();const b=rowBox(1-s);for(const t of L)breath({x:at(t).x,y:-20},at(t),'fire',260);await sleep(420);return}
    if(x.o==='dmg'){if(!L.length)return;const me=o.me&&C[o.me.id],el=me?{fire:'fire',frost:'frost',fireball:'fire',bolt:'arcane',soul:'soul',lightning:'arcane'}[me.fx]||(me.f==='dragon'?'fire':'shadow'):{mother:'goo',screech:'rage',threefold:'rage',vharoth:'fire',archmage:'arcane',torch:'dust'}[foeInfo().id]&&s===1?{screech:'rage',threefold:'rage',vharoth:'fire',archmage:'arcane',torch:'dust'}[foeInfo().id]||'fire':s===1&&foeInfo().el||'fire';
      if(me?.f==='dragon'||x.to==='foesAll'){sfx.roar();sfx.fire();await Promise.all(L.map(t=>breath(src,at(t),el,420)))}else{sfx.fire();await Promise.all(L.map((t,i)=>shoot(src,at(t),el,{ms:330+i*40})))}if(L.length>1&&MARK[el])splashAll(L.map(at),el,.9);for(const t of L){boom(t,el,.9);if(MARK[el])crackCard(at(t),el,.9)}return}
    if(x.o==='mirror'&&L.length)return ARRIVE.envy(src,L);if(x.o==='charm'&&L.length)return ARRIVE.lust(src,L);if(x.o==='steal')return ARRIVE.greed(src);
    if(x.o==='heal'&&L.length)return holyOn(L);if(x.o==='freeze'&&L.length){sfx.ice();await Promise.all(L.map(t=>breath(src,at(t),'frost',360)));return}
    if(x.o==='kill'&&L.length){sfx.whoosh();await shoot(src,at(L[0]),'shadow',{ms:300});const p=at(L[0]);await jaws(p.x,p.y,1.3,FANGS.beast,1.3);sfx.heavy();burst(p.x,p.y,'blood',26);await sleep(100);return}
    if(x.o==='buff'&&L.length){sfx.buff();await Promise.all(L.map(t=>shoot(src,at(t),'holy',{ms:260,size:.7})))}if(x.o==='summon'&&o.pow){sfx.horn();await sleep(90)}},
  async hurt(H,src){if(!H.length)return;let top=0;for(const[t,n,k]of H){const e=elOf(t);if(!e)continue;const p=mid(e);if(k==='ward'){e.classList.remove('ward');ring(p.x,p.y,'#ffe9a0',p.w,380);burst(p.x,p.y,'holy',18);sfx.ice();continue}
      num(t,n,'hit');jolt(e,4+Math.min(9,n));burst(p.x,p.y,!isH(t)&&C[findU(G,t)?.x.id]?.f==='slime'?'goo':'blood',Math.min(26,8+n*2),.7);top=Math.max(top,n);if(isH(t)){sfx.heavy();const h=e.querySelector('.hp b');h.textContent=Math.max(0,G.p[hs(t)].hp)}else{const f=findU(G,t);if(f)updTok(e,f.x,f.s)}}
    if(top){sfx.hit();shake(3+top*1.3)}await sleep(170)},
  async heal(t,n){if(n>0){num(t,n,'heal');const p=at(t);motes(p.x,p.y,'holy',12);render();await sleep(200)}},
  async buff(L,x){for(const t of L){const e=elOf(t),f=findU(G,t);if(!e||!f)continue;updTok(e,f.x,f.s);const p=mid(e);motes(p.x,p.y,x.o==='ward'?'holy':'rage',10);e.animate([{transform:'none'},{transform:'scale(1.18)',filter:'brightness(1.5)'},{transform:'none'}],{duration:320})}await sleep(220)},
  async freeze(L){sfx.ice();for(const t of L){const p=at(t);burst(p.x,p.y,'frost',16);elOf(t)?.classList.add('ice')}await sleep(260)},
  async armor(s,n){sfx.blade();num('h'+s,n,'buff');render();await sleep(220)},
  async morph(old,x){const e=toks.get(old.u);if(e){const p=mid(e);burst(p.x,p.y,'goo',40,1.3)}render();toks.get(x.u)?.animate([{transform:'scale(1.5,.4)'},{transform:'scale(.8,1.25)'},{transform:'none'}],{duration:380});await sleep(320)},
  async die(D){for(const d of D){const e=toks.get(d.x.u);if(!e)continue;const p=mid(e),f=C[d.x.id].f;e.style.zIndex=5;e.animate(f==='slime'?[{transform:'none',opacity:1},{transform:'scale(1.3,.5) translateY(30%)',opacity:1},{transform:'scale(1.8,.05) translateY(300%)',opacity:0}]:[{transform:'none',filter:'none',opacity:1},{transform:'rotate(-3deg) scale(1.05)',filter:'grayscale(1) brightness(1.8)',offset:.3},{transform:'rotate(7deg) translateY(26%) scale(.8)',filter:'grayscale(1) brightness(.2)',opacity:0}],{duration:470,fill:'forwards'});
      if(f==='slime')burst(p.x,p.y,base(d.x.id)==='acid'?'acid':'goo',30,1.1);else{burst(p.x,p.y,'dust',14);burst(p.x,p.y,f==='dragon'?'fire':'blood',18)}}sfx.die();if(D.some(d=>C[d.x.id].f==='slime'))sfx.splat();await sleep(420)},
  async draw(s,c){if(s===0){sfx.card();syncHand();await sleep(210)}else{$('#fan').insertAdjacentHTML('beforeend','<i></i>');await sleep(60)}},
  async burnt(s,c){if(s===0){hint(`Your hand is full. ${C[c.id].n} was lost.`);await sleep(500)}},
  async reshuffle(s,n){if(s===0)hint('Your deck was empty. The cards you used are shuffled back in.');sfx.whoosh();const e=s?$('#fan'):$('#cnt0'),p=mid(e);spiral(p.x,p.y,420,90,'gold');render();await sleep(480);sfx.card()},
  async charm(s,x){render();const e=toks.get(x.u);if(e){const p=mid(e);motes(p.x,p.y,'rose',16);e.animate([{transform:`translateY(${s?90:-90}%) scale(.8)`,filter:'brightness(2)'},{transform:'none',filter:'none'}],{duration:420,easing:'ease-out'})}sfx.whoosh();await sleep(420)},
  async steal(s){if(s===1)hint(`${foeInfo().n} steals a card from your hand.`);sfx.coin();render();await sleep(260)},
  async halo(s){const p=at('h'+s);sfx.choir();beam(p.x,p.y,'#fff0b0',150);feathers(p.x,p.y,20);ring(p.x,p.y,'#ffe9a8',220,700,14);hint('The Broken Halo saves you.');render();await sleep(900)},
  async power(s,w){const e=s?heroEl(1):$('#pow');sfx.click();e.animate([{transform:'none'},{transform:'scale(1.22)',filter:'brightness(1.7)'},{transform:'none'}],{duration:320});if(s)hint(`${foeInfo().n} uses ${w.name||w.n}.`);await sleep(220)},
  async turn(s){if(s===0)hint('');render();tell('turn',s);sfx.turn();if(s===0)await banner('Your turn',850);else hint(`${foeInfo().n}’s turn.`)},
  async phase(p){say(p.line,3200);sfx.roar();const h=mid(heroEl(1));flash(h.x,h.y,'#ff4a2a',320,700);ring(h.x,h.y,'#ff6a36',innerWidth*.6,900,18);burst(h.x,h.y,'rage',60,1.6);shake(18);await sleep(900)},
  async over(r){render();music(null,.5);const s=r==='win'?1:0,e=heroEl(s),p=mid(e);sfx.heavy();for(let i=0;i<4;i++){burst(p.x+R(-40,40),p.y+R(-40,40),i%2?'fire':'dust',26,1.3);jolt(e,14);shake(14);sfx.hit();await sleep(190)}flash(p.x,p.y,'#ffcf7a',420,700);ring(p.x,p.y,'#ffcf7a',500,900,20);e.animate([{transform:'none',opacity:1},{transform:'scale(1.3) rotate(8deg)',opacity:0,filter:'brightness(3)'}],{duration:460,fill:'forwards'});await sleep(620)},
  /* the attack itself: wind up, strike in the creature's own style, recoil */
  async attack(x,t,strike){const e=toks.get(x.u);if(!e){await strike();return}const k=C[x.id].fx,a=mid(e),b=at(t),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;e.style.zIndex=30;const go=(f,o)=>e.animate(f,{fill:'forwards',...o});
    const ranged={bolt:'arcane',fireball:'fire',fire:'fire',frost:'frost'}[k];
    const rk=C[x.id].rk||1,pw=might(x),el={lightning:'storm',icicle:'frost',fire:'fire',fireball:'fire',frost:'frost',wave:'water',vine:'leaf',soul:'soul',scythe:'shadow'}[k],special={lightning:async(m)=>{sfx.thunder();if(pw>.95)runeCircle(m.x,m.y,34*pw,'#58c8ff',420,.55,Math.atan2(uy,ux)+1.571);bolt(m,b,'#7fe0ff',2+pw*2);if(pw>1.05){beamTo(m,b,'storm',360,pw*.75);await sleep(170)}else await sleep(70);stormHit(b,pw);if(pw>1.25){const q={x:b.x+R(-50,50),y:Math.max(26,b.y-b.h*1.15)};runeCircle(q.x,q.y,62*pw,'#58c8ff',620,.4);await sleep(130);bolt(q,b,'#bfe8ff',2+pw*1.6);flash(b.x,b.y,'#d8f6ff',170*pw,260)}else await sleep(40);shake(4+5*pw)},
      soul:async m=>{sfx.soul();const q={ms:330,size:.55+pw*.35};shoot(m,b,'soul',{...q,arc:.35});await shoot(m,b,'soul',{...q,arc:-.35});soulHit(b,pw);shake(3+3*pw)},
      soulfire:async m=>{sfx.roar();sfx.soul();await breath(m,b,'soul',500);boom(t,'soul',1.5)},scream:async m=>{sfx.scream();screamRings(m,b);await sleep(390);shadowHit(b,pw*.85);shake(8)},
      wave:async m=>{sfx.wave();if(pw>1.2)beamTo(m,b,'water',420,pw*.8);await waveTo(m,b,pw,400);waterHit(b,pw);shake(4+4*pw)},gaze:async m=>{sfx.stone();eyeBeams(m,b,460);await sleep(330);burst(b.x,b.y,'stone',26);flash(b.x,b.y,'#c8d86a',100)},
      bats:async m=>{sfx.whoosh();batSwarm(m,b);await sleep(410);await jaws(b.x,b.y,.85,FANGS.hell,.8);burst(b.x,b.y,'blood',20)},tentacle:async()=>{sfx.wave();tentacles(b);await sleep(370);sfx.heavy();burst(b.x,b.y,'water',34,1.3);shake(15)},
      vine:async m=>{sfx.whoosh();rootRow(m,{x:b.x-ux*b.w*.4,y:b.y+b.h*.3},pw);await sleep(110);await coil(b,'root',pw);sfx.hit();leafHit(b,pw);shake(4+4*pw)},arrow:async m=>{sfx.arrow();await arrowFly(m,b,{ms:210,lob:14,glow:'#8cff6a'});leafHit(b,pw*.8);burst(b.x,b.y,'steel',10)},lightarrow:async m=>{sfx.arrow();sfx.heal();await lightArrow(m,b,pw);holyHit(b,pw*.9);shake(3+4*pw)},
      cannon:async m=>{sfx.cannon();flash(m.x,m.y,'#ffb03a',110,220);burst(m.x,m.y,'dust',16,.8);shake(5);await shoot(m,b,'fire',{ms:190,size:.9,arc:0});boom(t,'fire',Math.min(1.3,pw));burst(b.x,b.y,'dust',18,1.2);shake(9)},
      hammer:async()=>{sfx.whoosh();bigHammer(b.x,b.y,Math.max(.75,b.w/110));await sleep(225);sfx.hammer();ring(b.x,b.y+18,'#ffcf7a',150,420,14);burst(b.x,b.y,'steel',22,1.2);burst(b.x,b.y,'dust',12);shake(12)},
      whip:async m=>{sfx.whip();whipCrack(m,b);await sleep(170);fireHit(b,pw*.75);slash(b.x,b.y,-.5,150,'#ffe9a8','#ff5a1e',240,.2)},
      icicle:async m=>{sfx.ice();if(pw>1.2){beamTo(m,b,'frost',430,pw*.9);await sleep(130);iceRow(m,{x:b.x-ux*b.w*.4,y:b.y-uy*b.h*.4},pw*.8)}else for(const o of[-18,18,0])shoot({x:m.x+o,y:m.y},{x:b.x+o*.4,y:b.y},'frost',{ms:230,arc:0,size:.5+pw*.25});await sleep(230);await iceHit(b,pw);shake(4+5*pw)},
      holy:async()=>{if(pw<.95){sfx.heal();await pillar(b,pw);sfx.smite();holyHit(b,pw)}else await lightSwordFall(b,pw);shake(4+6*pw)}}[k];
    const spread=async()=>{const q=!isH(t)&&has(x,'cleave')&&findU(G,t);if(q){const r=G.p[q.s].b;await splash(b,[r[q.i-1],r[q.i+1]].filter(Boolean).map(n=>at(n.u)),markOf(x),pw)}else if(k==='slam'||k==='hammer')crackCard(b,markOf(x),pw)};
    const gold=()=>{if(rk<2)return;burst(b.x,b.y,'holy',12*rk,1);ring(b.x,b.y,'#ffd98a',70*rk,420,8*rk);if(rk>2){shake(12);flash(b.x,b.y,'#ffd98a',180,320)}};
    if(k==='shade'){sfx.soul();smokeStep(a,a.w/105);go([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.6)'}],{duration:170});await sleep(230);const to=`translate(${dx-ux*b.w*.2}px,${dy-uy*b.h*.55}px)`;smokeStep({x:a.x+dx-ux*b.w*.2,y:a.y+dy-uy*b.h*.55},b.w/120);go([{opacity:0,transform:to+' scale(1.3)'},{opacity:1,transform:to+' scale(1.05)'}],{duration:90});await sleep(80);if(base(x.id)==='assassin'){shadeClones(b);await sleep(330)}sfx.blade();darkSlash(b,-.8,190*b.w/110,240);await sleep(90);sfx.blade();darkSlash(b,.8,190*b.w/110,240);shadowHit(b,pw*.85);gold();await spread();await strike();if(toks.get(x.u)===e){go([{opacity:1,transform:to},{opacity:0,transform:to+' scale(.7)'}],{duration:120});await sleep(130);go([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:170});await sleep(150)}}
    else if(special||SIGNATURE[base(x.id)]){if(el)charge(a,el,pw);const back=`translate(${-ux*16}px,${-uy*16}px) scale(1.16)`;go([{transform:'none'},{transform:back,filter:'brightness(1.5)'}],{duration:190,easing:'ease-out'});await sleep(190);go([{transform:back},{transform:`translate(${ux*20}px,${uy*20}px) scale(1.16)`}],{duration:110});{const m={x:a.x+ux*a.w*.4,y:a.y+uy*a.h*.4},own=SIGNATURE[base(x.id)];own?await own(m,b,{a,t,pw,d,ang:Math.atan2(uy,ux)}):await special(m)}gold();await spread();await strike();go([{transform:`translate(${ux*20}px,${uy*20}px) scale(1.16)`},{transform:'none'}],{duration:200});await sleep(150)}
    else if(ranged){if(el)charge(a,el,pw);const back=`translate(${-ux*16}px,${-uy*16}px) scale(1.14)`;go([{transform:'none'},{transform:back}],{duration:170,easing:'ease-out'});if(k==='fire'||k==='frost'){(k==='fire'?sfx.roar:sfx.ice)();flash(a.x,a.y,EL[ranged][0],90,300)}await sleep(170);
      go([{transform:back},{transform:`translate(${ux*22}px,${uy*22}px) scale(1.16)`}],{duration:110});const m={x:a.x+ux*a.w*.4,y:a.y+uy*a.h*.4};
      if(k==='fire'||k==='frost'){k==='fire'?sfx.fire():sfx.ice();if(k==='frost')setTimeout(()=>iceRow(m,{x:b.x-ux*b.w*.4,y:b.y-uy*b.h*.4},pw,220),90);beamTo(m,b,ranged,430,pw);await breath(m,b,ranged,480,pw*.8,.3)}else{sfx[k==='fireball'?'fire':'bolt']();await shoot(m,b,ranged,{ms:270,lob:k==='fireball'?60:0,size:k==='fireball'?.45+pw*.6:1.1})}
      if(ranged==='frost'){await iceHit(b,pw);shake(4+5*pw)}else if(ranged==='fire'){fireHit(b,pw);shake(3+5*pw)}else boom(t,ranged,1);gold();await spread();await strike();go([{transform:`translate(${ux*22}px,${uy*22}px) scale(1.16)`},{transform:'none'}],{duration:200});await sleep(150)}
    else{const heaven=C[x.id].f==='heaven',heavy=k==='slam',wind=heavy?210:150,back=`translate(${-ux*26}px,${-uy*26-(heavy?18:0)}px) scale(${heavy?1.28:1.16}) rotate(${dx>0?-6:6}deg)`,reach=Math.max(0,d-(a.h*.5+b.h*.34)),hitT=`translate(${ux*reach}px,${uy*reach}px) scale(1.12) rotate(${dx>0?5:-5}deg)`;
      go([{transform:'none'},{transform:back}],{duration:wind,easing:'ease-out'});await sleep(wind);sfx.whoosh();if(k==='dive'||rk>2)for(let i=0;i<9;i++)setTimeout(()=>trail(a.x+ux*reach*i/8,a.y+uy*reach*i/8,k==='dive'?'fire':'holy',6,1.5),i*12);go([{transform:back},{transform:hitT}],{duration:heavy?130:115,easing:'cubic-bezier(.6,0,1,.7)'});await sleep(heavy?125:108);
      const ang=Math.atan2(uy,ux),s=Math.max(.7,b.w/110);
      if(k==='blade'){sfx.blade();slash(b.x,b.y,-.65,170*s,'#fff','#8fd0ff');burst(b.x,b.y,'steel',14)}
      else if(k==='thrust'){sfx.blade();pierce(b.x-ux*120,b.y-uy*120,b.x+ux*46,b.y+uy*46);burst(b.x,b.y,'steel',16)}
      else if(k==='fireblade'&&heaven){sfx.blade();sfx.smite();slash(b.x,b.y,-.6,200*s,'#fffdf0','#ffc23a',300);slash(b.x,b.y,.7,170*s,'#fffdf0','#ffc23a',300);holyHit(b,pw)}
      else if(k==='fireblade'){sfx.blade();sfx.fire();slash(b.x,b.y,-.6,190*s,'#fff3c0','#ff6a1e',280);fireHit(b,pw*.8);shake(7)}
      else if(k==='scythe'){sfx.blade();sfx.soul();darkSlash(b,-.2,230*s,320);shadowHit(b,pw*.8);shake(7)}
      else if(k==='bone'){sfx.blade();slash(b.x,b.y,.65,165*s,'#fff7e0','#5fd8b8');burst(b.x,b.y,'bone',22)}
      else if(k==='dive'){sfx.fire();sfx.heavy();fireHit(b,pw*1.15);for(const q of[-1,1])slash(b.x+q*42,b.y,q*.9,150*s,'#ffe9a8','#ff8a1e',340,.4);shake(12)}
      else if(k==='claw'){sfx.blade();claws(b.x-20*s,b.y,s);burst(b.x,b.y,'rage',12,.8)}
      else if(k==='bite'){await jaws(b.x,b.y,s*(.8+pw*.3),fangsOf(x),pw);if(C[x.id].f==='hell')fireHit(b,pw*.5);shake(4+5*pw)}
      else if(k==='splat'){sfx.splat();burst(b.x,b.y,base(x.id)==='acid'?'acid':'goo',30,1.1);flash(b.x,b.y,base(x.id)==='acid'?'#e6e23e':'#7fd05a',90)}
      else{sfx.heavy();ring(b.x,b.y,'#ffcf9a',150*s,420,14);burst(b.x,b.y,'dust',26,1.3);shake(12)}
      if(has(x,'chill'))iceHit(b,pw*.7);if(heaven&&k!=='fireblade')holyHit(b,pw*.65);
      gold();await spread();await strike();if(toks.get(x.u)===e){go([{transform:hitT},{transform:`translate(${ux*reach*.4}px,${uy*reach*.4}px) scale(1.06)`,offset:.4},{transform:'none'}],{duration:260,easing:'ease-out'});await sleep(190)}}
    e.getAnimations().forEach(q=>{if(q.effect.getTiming().fill==='forwards'&&!(q instanceof CSSTransition))setTimeout(()=>q.cancel(),90)});e.style.zIndex=''}};
Object.assign(FX,{
  async fuse(s,a,b,r){const A=toks.get(a.u),B=toks.get(b.u);if(!A||!B)return;const p=mid(A),q=mid(B),dx=q.x-p.x,dy=q.y-p.y;A.style.zIndex=B.style.zIndex=30;sfx.fuse();spiral(q.x,q.y,620,170,'holy');spiral(q.x,q.y,620,130,'fire');
    B.animate([{transform:'none',filter:'none'},{transform:'scale(1.12)',filter:'brightness(1.7)'}],{duration:560,fill:'forwards',id:'fz'});A.animate([{transform:'none',filter:'none'},{transform:`translate(${dx*.25}px,${dy-46}px) rotate(-12deg) scale(1.08)`,filter:'brightness(1.5)',offset:.45},{transform:`translate(${dx}px,${dy}px) rotate(200deg) scale(.4)`,filter:'brightness(4)',opacity:.9}],{duration:600,fill:'forwards',easing:'ease-in'});await sleep(600)},
  async fused(s,b,r){const all=[...toks.values()];all.forEach(t=>t.style.transition='none');render();const e=toks.get(b.u);if(!e)return;e.getBoundingClientRect();all.forEach(t=>t.style.transition='');const p=mid(e);sfx.forge();flash(p.x,p.y,'#ffe9a8',230,420);ring(p.x,p.y,'#ffd98a',170,560,14);burst(p.x,p.y,'fire',34,1.3);burst(p.x,p.y,'holy',30,1.2);shake(r>2?16:9);if(!calm)rays(p.x,p.y,'#ffd98a',900,230);e.getAnimations().forEach(q=>q.id==='fz'&&q.cancel());e.animate([{transform:'scale(.6)',filter:'brightness(5)'},{transform:'scale(1.35)',filter:'brightness(1.8)',offset:.4},{transform:'none',filter:'none'}],{duration:480});e.style.zIndex='';await sleep(460);if(r>2)await legend(b.id)},
  async rise(s,x){render();const e=toks.get(x.u);if(!e)return;const p=mid(e);sfx.soul();motes(p.x,p.y+20,'soul',26);ring(p.x,p.y+p.h*.35,'#5fd8b8',p.w,480);e.animate([{transform:'translateY(40%) scale(.7)',opacity:0,filter:'brightness(.2)'},{transform:'none',opacity:1,filter:'none'}],{duration:480,easing:'ease-out'});await sleep(420)},
  async raise(s){const b=rowBox(s),x=(b.x0+b.x1)/2;sfx.soul();beam(x,b.y,'#5fd8b8',120);burst(x,b.y+40,'dust',26,1.2);burst(x,b.y+30,'bone',18);motes(x,b.y+30,'soul',30);shake(6);await sleep(360)},
  async arc(f,t){sfx.zap();lightning(at(f),at(t));stormHit(at(t),.8);await sleep(110)},
  async stone(L){render();for(const t of L){const p=at(t);burst(p.x,p.y,'stone',22);elOf(t)?.animate([{filter:'brightness(2.5)'},{filter:'none'}],{duration:420})}await sleep(280)},
  async bounce(s,x){const e=toks.get(x.u);if(!e)return;e.style.zIndex=30;const p=mid(e),y=s?-p.y-120:innerHeight-p.y+120;e.animate([{transform:'none',opacity:1},{transform:'translateY(14px) scale(1.08)',offset:.2},{transform:`translateY(${y}px) rotate(${s?-24:24}deg) scale(.5)`,opacity:.2}],{duration:420,fill:'forwards',easing:'ease-in'});sfx.whoosh();await sleep(400)}});
/* once a battle is left, its leftover events stop drawing */
const liveFX=id=>new Proxy(FX,{get:(o,k)=>async(...a)=>{if(on(id))return o[k](...a);if(k==='attack')return a[2]()}});

/* ---------- BATTLE FLOW ---------- */
function openBattle(){runId++;sel=null;parts=[];aiming=false;show('battle');buildBars();E=makeEngine(G,liveFX(runId));$('#ban').innerHTML='';$('#reveal').innerHTML='';hint('');layout();tell('battle',G.foe??null)}
async function startBattle(i){closeDlg();if(S.deck.length<MIN||S.deck.length>MAX){dialog(`<h2>Your deck is not ready</h2><p>It needs ${MIN} to ${MAX} cards and has ${S.deck.length}.</p><div class="rowb"><button class="btn" id="y">Change the deck</button><button class="btn alt" id="n">Close</button></div>`);$('#y').onclick=()=>{closeDlg();goDeck()};$('#n').onclick=closeDlg;return}G=newBattle(S.hero,S.deck,S.relics,i,S.skill);busy=true;S.battle=null;openBattle();const id=runId,f=FOES[i];await foeIntro(f);if(!on(id))return;mulligan(id)}
/* a row of cards on the bare dark: as wide as window and number allow, on phones in two or three columns */
function dealFit(){const e=document.querySelector('#ov .deal');if(!e)return;const n=e.children.length,ph=innerWidth<560,per=ph?n>4?3:Math.min(n,2):Math.min(n,n>7?Math.ceil(n/2):7),rows=Math.ceil(n/per);e.style.setProperty('--w',Math.floor(Math.max(ph&&n>6?104:84,Math.min(Math.max(+e.dataset.max,innerWidth*e.dataset.max/1620),(innerWidth-(ph?28:70))/per-(ph?10:18),((innerHeight-(innerHeight<560?168:250))/rows-(e.dataset.cap?44:14))/1.4)))+'px');e.style.setProperty('--per',per)}
addEventListener('resize',dealFit);
const dealIn=()=>{dealFit();if(!calm)[...document.querySelectorAll('#ov .deal>*')].forEach((e,i)=>e.animate([{transform:'translateY(46px) rotate(4deg)',opacity:0},{transform:'none',opacity:1}],{duration:340,delay:i*70,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}))};
function mulligan(id){const h=G.p[0].hand,out=new Set();const d=dialog(`<h2>Your first hand</h2><p>Tap the cards you want to replace. Cheap cards help in the first turns.</p><div class="pickrow deal" data-max="250" data-cap="1">${h.map(c=>`<button data-u="${c.u}" aria-pressed="false" aria-label="${C[c.id].n}, costs ${C[c.id].c}. Replace it">${cardHTML(c.id,null,1)}<span class="cap"></span></button>`).join('')}</div><button class="btn" id="n">Keep this hand</button>`,'bare');dealIn();$('#n').focus({preventScroll:true});
  d.querySelector('.pickrow').onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const u=+b.dataset.u;sfx.card();out.has(u)?out.delete(u):out.add(u);const x=out.has(u);b.classList.toggle('x',x);b.setAttribute('aria-pressed',x);b.querySelector('.cap').textContent=x?'Replace':'';$('#n').textContent=out.size?`Replace ${out.size} and begin`:'Keep this hand'};
  $('#n').onclick=async()=>{closeDlg();if(duel)return duelKeep([...out]);const p=G.p[0];if(out.size){const back=p.hand.filter(c=>out.has(c.u));p.hand=p.hand.filter(c=>!out.has(c.u));for(let i=0;i<back.length;i++)p.hand.push(p.deck.pop());p.deck.push(...back);shuffle(p.deck);render()}await E.begin(0);if(!on(id))return;busy=false;S.battle=G;save();render()}}
function resume(){G=S.battle;busy=false;openBattle()}
async function endTurn(){if(busy||!G||G.over||G.act!==0)return;if(duel){sfx.click();return duelDo({k:'end'})}const id=runId;busy=true;setSel(null);hint('');sfx.click();
  const st=async f=>{if(on(id)&&!G.over)await f()};
  await st(()=>E.end(0));await st(()=>E.begin(1));await st(()=>sleep(350));await st(()=>aiTurn(E,1,FOES[G.foe].slip,()=>on(id)?sleep(420):0));await st(()=>E.end(1));await st(()=>E.begin(0));
  if(!on(id))return;busy=false;if(G.over)return finish();S.battle=G;save();render()}
function leave(){if(G)G.over='left';runId++;busy=false;sel=null;S.battle=null;save();goMap()}
$('#bmenu').onclick=()=>pause();
function pause(){if(!G||G.over)return;sfx.click();if(duel)return duelMenu();
  const d=dialog(`<h2>Paused</h2>${logList()}<div class="rowb stack"><button class="btn" id="n" data-esc>Keep fighting</button><button class="btn alt" id="h">How to play</button><button class="btn alt" id="s">Settings</button><button class="btn alt bad" id="y">Give up</button></div>${KEYS}`,'slim');
  $('#n').onclick=closeDlg;$('#h').onclick=()=>howTo(0,pause);$('#s').onclick=()=>{closeDlg();Settings.open(pause)};$('#y').onclick=()=>giveUp('Give up this battle?','You keep your cards and can try again.',leave);return d}
/* the last step back before a battle is thrown away */
function giveUp(t,p,go){dialog(`<h2>${t}</h2><p>${p}</p><div class="rowb"><button class="btn" id="n" data-esc>Keep fighting</button><button class="btn alt bad" id="y">Give up</button></div>`,'slim');$('#n').onclick=closeDlg;$('#y').onclick=()=>{closeDlg();go()}}
async function finish(){const i=G.foe,f=FOES[i],won=G.over==='win';setTimeout(()=>{if(!MUS.want)music(won?'road':'title')},won?1800:2600);runId++;const id=runId;busy=true;S.battle=null;tell(won?'won':'lost',i);
  /* what was won is saved before anything is shown */
  if(won){if(i===S.node&&!S.done){S.node++;const own=[...S.deck,...S.spare];S.loot={foe:i,gifts:giftOf(i,own),cards:spoils(i,[...own,...giftOf(i,own)],S.hero),relics:f.boss?shuffle(Object.keys(RELIC).filter(r=>!S.relics.includes(r))).slice(0,3):[]};S.scene={9:'act2',19:'act3',27:'end'}[i]||null;if(i===FOES.length-1)S.done=true}else if(i<S.node||S.done)S.loot={foe:i,again:1,cards:spoils(i,[...S.deck,...S.spare],S.hero).slice(0,2),relics:[]}}
  save();const tip=won?'':Guide.tip(G);await battleEnd(won);if(!on(id))return;
  if(won){if(S.loot&&(S.loot.cards.length||S.loot.gifts?.length))return lootStep();S.loot=null;save();return goMap()}
  dialog(`<h2>You have fallen</h2><p>${f.n} holds ${f.place}. Your cards and relics are safe.</p>${tip?`<p class="tipline">${tip}</p>`:''}<div class="rowb"><button class="btn" id="y">Fight again</button><button class="btn alt" id="d">Change my deck</button><button class="btn quiet" id="n" data-esc>Back to the map</button></div>`,'bare');
  const go=f=>()=>{endLook();closeDlg();f()};$('#y').onclick=go(()=>startBattle(i));$('#d').onclick=go(()=>goDeck(i));$('#n').onclick=go(goMap)}
/* the chosen thing flies into the pile at the bottom, the others go dark; go() is the next step */
async function toPile(b,go){Tip.hide();const row=b.parentNode,p=$('#lpile');row.style.pointerEvents='none';$('#n')&&($('#n').disabled=true);const a=mid(b),z=mid(p.querySelector('i'));sfx.whoosh();
  for(const e of row.children)if(e!==b)e.animate([{opacity:1},{opacity:.12}],{duration:calm?120:260,fill:'forwards'});b.style.zIndex=5;
  b.animate(calm?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:'translateY(-18px) scale(1.06)',offset:.3,easing:'cubic-bezier(.6,0,1,.7)'},{transform:`translate(${z.x-a.x}px,${z.y-a.y}px) rotate(14deg) scale(.13)`,opacity:.7}],{duration:calm?120:620,fill:'forwards'});await sleep(calm?260:600);
  sfx.buff();const n=p.querySelector('b');n.textContent=+n.textContent+1;p.classList.add('got');if(!calm){p.animate([{transform:'scale(1.2)'},{transform:'none'}],{duration:260});burst(z.x,z.y,'holy',18,.9)}await sleep(520);if(b.isConnected)go()}
const pile=(t,n,k='')=>`<div id="lpile" class="${k}"><i></i><span>${t}</span><b>${n}</b></div>`;
function lootStep(){const l=S.loot,f=FOES[l.foe];
  if(l.cards?.length){const full=S.deck.length>=MAX,has=c=>[S.deck,S.spare].map(L=>L.filter(x=>base(x)===c).length),pair=c=>[...S.deck,...S.spare].some(x=>base(x)===c&&rankOf(x)<3);
    const d=dialog(`<h2>Choose a card</h2><p>${f.n} has fallen. One of these names will answer you from now on.</p><div class="pickrow deal loot" data-max="250" data-cap="1">${l.cards.map(c=>{const[n,m]=has(c);return`<button data-c="${c}" aria-label="${C[c].n}">${cardHTML(c,null,innerWidth<900||innerHeight<620)}<span class="cap">${n?`In your deck: ${n}`:m?`Set aside: ${m}`:'New to you'}${pair(c)?`<em data-tip="Fuse\nWith the copy you own it can become one stronger card. Do it in the deck screen.">${IC.fuse}Can fuse</em>`:''}</span></button>`}).join('')}</div><div class="lfoot">${full?pile('Set aside',S.spare.length):pile('Your deck',S.deck.length)}<button class="btn quiet" id="n">Take nothing</button></div>`,'bare');dealIn();
    const next=()=>{l.cards=null;save();lootStep()};d.querySelector('.pickrow').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;(full?S.spare:S.deck).push(b.dataset.c);l.cards=null;save();toPile(b,lootStep)};$('#n').onclick=next;return}
  if(l.relics.length){const d=dialog(`<h2>A relic</h2><p>Among the spoils lies something older. Choose one. It lasts the whole campaign.</p><div class="rel">${l.relics.map(r=>`<button data-r="${r}"><i>${IC[r]}</i><h3>${RELIC[r].n}</h3><span>${RELIC[r].t}</span></button>`).join('')}</div><div class="lfoot">${pile('Your relics',S.relics.length,'rl')}</div>`,'bare');d.querySelector('.rel').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;S.relics.push(b.dataset.r);l.relics=[];save();toPile(b,lootStep)};return}
  if(l.gifts?.length){const N=l.gifts,U=[...new Set(N)].sort(order);S.spare.push(...N);S.fresh=[...new Set([...(S.fresh||[]),...U])];l.gifts=null;save();sfx.star();
    dialog(`<h2>New cards</h2><p>These names are yours now. They wait in your collection until you put them into your deck.</p><div class="pickrow deal gifts" data-max="210">${U.map(c=>{const k=N.filter(x=>x===c).length;return`<div>${cardHTML(c,null,1)}${k>1?`<span class="n">×${k}</span>`:''}</div>`}).join('')}</div><div class="rowb"><button class="btn" id="y">Choose cards myself</button><button class="btn alt" id="a">Let the computer improve my deck</button><button class="btn quiet" id="n" data-esc>Keep my deck</button></div>`,'bare');dealIn();$('#y').focus({preventScroll:true});
    const go=()=>{S.loot=null;save();closeDlg()};$('#y').onclick=()=>{go();goDeck()};$('#a').onclick=()=>{go();goDeck();$('#bhelp').click()};$('#n').onclick=()=>{go();goMap()};return}
  S.loot=null;save();closeDlg();
  goMap()}

/* ---------- START ---------- */
const facs=()=>[...new Set(Object.keys(C).filter(live).map(i=>C[i].f))];
/* campaigns from before the acts: hand over the cards of the foes that are already beaten */
function upgrade(){if(!S.hero||S.v===2)return;S.v=2;S.fresh=[];S.done=false;for(let i=0;i<Math.min(S.node,FOES.length);i++){const g=giftOf(i,[...S.deck,...S.spare]);S.spare.push(...g);S.fresh.push(...g)}S.fresh=[...new Set(S.fresh)];S.scene=S.node===10?'act2':null;if(S.battle)S.battle=null;if(S.loot){S.loot.gifts=null}save()}
/* also from the settings, over any screen: that screen waits below and goes on where it was */
async function playFilm(now,film=Film){const V=[...document.querySelectorAll('.view')];V.forEach(v=>v.inert=true);try{await film.play(now)}catch(e){console.error('film',e)}V.forEach(v=>v.inert=false);score()}
async function boot(d){S.v=0;if(d&&d.hero)S={...S,...d};else try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&(!j.hero||HERO[j.hero]))S={...S,...j}}catch{}
  if(!S.hero)S.v=2;upgrade();if(!volKept&&S.snd===false)VOL.music=VOL.fx=0;
  layout();
  /* pictures of the first act come first; the rest follows while you play */
  const near=i=>!C[i].rk&&!C[i].boss&&CARDS.indexOf(i)<CARDS.indexOf('miner')||C[i].tok,A=ACTS[S.hero?actOf(Math.min(S.node,FOES.length-1)):0],L=[...Object.keys(C).filter(i=>!C[i].rk&&near(i)),...Object.values(HERO).map(h=>h.art),...FOES.slice(A.from,A.to+1).map(foeArt),...facs().map(f=>'frame-'+f),'tok-hero','tok-foe','tok-guard',...facs().filter(f=>f!=='spell').map(f=>'tok-'+f),'back','key',A.map,'board'],rest=[...Object.keys(C).filter(i=>!C[i].rk),...FOES.map(foeArt),...ACTS.map(a=>a.map),'board-elf','board-ice','board-heaven','board-hell','quest','ending'];const u=[...new Set(L)];let n=0;
  await Promise.race([Promise.all(u.map(i=>new Promise(r=>{const m=new Image();m.onload=m.onerror=()=>{$('#load i').style.setProperty('--p',(++n/u.length*100)+'%');r()};m.src=`art/${i}.webp`}))),new Promise(r=>setTimeout(r,12000))]);
  /* pictures from the cache can be faster than the scripts after this one */
  if(document.readyState==='loading')await new Promise(r=>addEventListener('DOMContentLoaded',r));
  setTimeout(()=>{for(const i of new Set(rest))if(!u.includes(i))new Image().src=`art/${i}.webp`},1500);goTitle();
  if(window.desktop||navigator.userActivation?.hasBeenActive)wake();$('#load').style.opacity=0;$('#load').style.pointerEvents='none';setTimeout(()=>$('#load').remove(),450);
  setInterval(()=>{if(calm||document.hidden)return;const v=$('#app').dataset.v;if(v==='title'||v==='battle')add({x:R(0,innerWidth),y:innerHeight+10,vx:R(-20,40),vy:R(-120,-50),drag:.05,max:R(4,8),size:R(5,13),a:.8,sp:glowSprite(EL.fire[Math.random()*3|0]),add:1})},v0())}
const v0=()=>innerWidth<600?420:240;
boot();
