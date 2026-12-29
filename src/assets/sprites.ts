// FREESIKI art wired in from the Doodle Jump game (assets/ at project root).
// Anything left as `null` is drawn as a coloured placeholder box.
type Src = number | null;

export const SPRITES: Record<string, Src> = {
  parcelupLogo: require('../../assets/freesiki.png'), // studio splash
  cover: require('../../assets/cover.png'), // loading cover art
  cover2: require('../../assets/cover2.png'), // alternate cinematic Siki/police cover art
  gameLogo: require('../../assets/freesikilogo1.png'), // "FREESIKI" title
  cover7: require('../../assets/cover7.png'), // loading screen key art (fallback)
  cover11: require('../../assets/cover11.png'), // loading screen key art
  menuBg: require('../../assets/cover9.png'), // menu page background art
  wallet: require('../../assets/stouch.png'), // wallet icon
  // Animated GIFs were baked to PNG frame sequences — Fresco's animated
  // drawable was decoding every frame and causing hitches. GameView cycles
  // these by s.time instead.
  sikiRun0: require('../../assets/sikirun_0.png'),
  sikiRun1: require('../../assets/sikirun_1.png'),
  sikiRun2: require('../../assets/sikirun_2.png'),
  sikiRun3: require('../../assets/sikirun_3.png'),
  sikiRun4: require('../../assets/sikirun_4.png'),
  sikiRun5: require('../../assets/sikirun_5.png'),
  sikiSkate0: require('../../assets/sikiskate_0.png'), // Siki on skates — loot run cycle
  sikiSkate1: require('../../assets/sikiskate_1.png'),
  sikiSkate2: require('../../assets/sikiskate_2.png'),
  sikiSkate3: require('../../assets/sikiskate_3.png'),
  sikiSkate4: require('../../assets/sikiskate_4.png'),
  sikiSkate5: require('../../assets/sikiskate_5.png'),
  sikiSkate6: require('../../assets/sikiskate_6.png'),
  sikiSkate7: require('../../assets/sikiskate_7.png'),
  sikiSkate8: require('../../assets/sikiskate_8.png'),
  kridRun0: require('../../assets/kridrun_0.png'), // Krid's own run cycle
  kridRun1: require('../../assets/kridrun_1.png'),
  kridRun2: require('../../assets/kridrun_2.png'),
  kridRun3: require('../../assets/kridrun_3.png'),
  kridRun4: require('../../assets/kridrun_4.png'),
  kridRun5: require('../../assets/kridrun_5.png'),
  kridRun6: require('../../assets/kridrun_6.png'),
  kridRun7: require('../../assets/kridrun_7.png'),
  kridRun8: require('../../assets/kridrun_8.png'),
  bedis: require('../../assets/bedis.png'), // skater boy ally — bestows the SKATE effect
  sikiIdle: require('../../assets/siki.png'), // standing still pose
  sikiLeft: require('../../assets/sikileft.png'), // standing still, facing left
  sikiPose0: require('../../assets/sikifagoussa_0.png'),
  sikiPose1: require('../../assets/sikifagoussa_1.png'),
  sikiPose2: require('../../assets/sikifagoussa_2.png'),
  sikiPose3: require('../../assets/sikifagoussa_3.png'),
  sikiPose4: require('../../assets/sikifagoussa_4.png'),
  sikiPose5: require('../../assets/sikifagoussa_5.png'),
  sikiPose6: require('../../assets/sikifagoussa_6.png'),
  sikiPose7: require('../../assets/sikifagoussa_7.png'),
  stRiadh: require('../../assets/riadh.png'),
  stBorjCedria: require('../../assets/borjcedria.png'),
  stBirBay: require('../../assets/birbay.png'),
  stHamamChott: require('../../assets/hamamchott.png'),
  stTaherSfar: require('../../assets/tahersfar.png'),
  stArretStade: require('../../assets/cha3bia.png'),
  stHlif: require('../../assets/hlif.png'),
  stBouguarnine: require('../../assets/bouguarnine.png'),
  stEzzahraLycee: require('../../assets/ezzahralycee.png'),
  stEzzahra: require('../../assets/ezzahra.png'),
  stRadesMeliane: require('../../assets/radesmeliane.png'),
  stRades: require('../../assets/rades.png'),
  stLyceeRades: require('../../assets/lyceerades.png'),
  stMegrine: require('../../assets/megrine.png'),
  stMegrineRiadh: require('../../assets/megrineriadh.png'),
  stSidiRzig: require('../../assets/sidirzig.png'),
  stJbelJloud: require('../../assets/jbeljloud.png'),
  stCentreVille: require('../../assets/tunisville.png'),
  stop: require('../../assets/stop.png'), // decorative stop sign
  sikiFly: require('../../assets/sikihigh.png'), // jetpack flight pose
  sikiHurt: require('../../assets/sikifalling.png'),
  guideSiki: require('../../assets/siki.png'), // guide portrait for Siki
  chaser0: require('../../assets/lo9lo9_0.png'), // the lo9lo9 pursuer behind Siki
  chaser1: require('../../assets/lo9lo9_1.png'),
  chaser2: require('../../assets/lo9lo9_2.png'),
  chaser3: require('../../assets/lo9lo9_3.png'),
  chaser4: require('../../assets/lo9lo9_4.png'),
  chaser5: require('../../assets/lo9lo9_5.png'),
  chaser6: require('../../assets/lo9lo9_6.png'),
  chaser7: require('../../assets/lo9lo9_7.png'),
  chaser8: require('../../assets/lo9lo9_8.png'),
  sari3aRun0: require('../../assets/sari3a1_0.png'), // fast sari3a chase animation
  sari3aRun1: require('../../assets/sari3a1_1.png'),
  sari3aRun2: require('../../assets/sari3a1_2.png'),
  sari3aRun3: require('../../assets/sari3a1_3.png'),
  sari3aRun4: require('../../assets/sari3a1_4.png'),
  sari3aRun5: require('../../assets/sari3a1_5.png'),
  sari3aRun6: require('../../assets/sari3a1_6.png'),
  sari3aRun7: require('../../assets/sari3a1_7.png'),
  sari3aRun8: require('../../assets/sari3a1_8.png'),
  faj3a: require('../../assets/faj3a.png'), // undercover cop — guide icon
  faj3aRun0: require('../../assets/faj3a1_0.png'),
  faj3aRun1: require('../../assets/faj3a1_1.png'),
  faj3aRun2: require('../../assets/faj3a1_2.png'),
  faj3aRun3: require('../../assets/faj3a1_3.png'),
  faj3aRun4: require('../../assets/faj3a1_4.png'),
  faj3aRun5: require('../../assets/faj3a1_5.png'),
  faj3aRun6: require('../../assets/faj3a1_6.png'),
  faj3aRun7: require('../../assets/faj3a1_7.png'),
  faj3aRun8: require('../../assets/faj3a1_8.png'),
  guideSari: require('../../assets/sari3a.png'), // guide portrait for sari3a
  guideCop: require('../../assets/police.png'), // guide portrait for the chaser
  copLightRed: require('../../assets/red1.png'), // Sari3a alarm light
  copLightBlue: require('../../assets/blue1.png'), // Sari3a alarm light
  block6: require('../../assets/block6.png'), // floating platform island — the normal rooftop
  block: require('../../assets/block.png'), // normal jumpable block
  block3: require('../../assets/block3.png'),
  block4: require('../../assets/block4.png'),
  roof: require('../../assets/block3.png'), // wide rooftop placeholder
  fragile: require('../../assets/block2.png'), // breaks when landed on
  deadly: require('../../assets/block5.png'), // drains blood on touch
  coin: require('../../assets/5dt.png'), // street coin pickup
  loot: require('../../assets/sousou.png'), // SOUSOU – biggest loot
  lootLsd: require('../../assets/lsd.png'),
  lootShrooms: require('../../assets/shroms.png'),
  lootCocaine: require('../../assets/cocaine.png'),
  lootExta: require('../../assets/exta.png'),
  lootLyrica: require('../../assets/lyrica.png'),
  allyBoz: require('../../assets/boz.png'),
  allyBozza: require('../../assets/bozza.png'),
  allySusie: require('../../assets/techa.png'),
  allySandy: require('../../assets/chen3a.png'),
  allyKhazzar: require('../../assets/khazzar.png'),
  allyDamz: require('../../assets/damz.png'),
  allyAzpi: require('../../assets/azpi.png'),
  ally5anfous: require('../../assets/5anfous.png'), // 5anfous energy / money / joujou ally
  krid: require('../../assets/krid.png'),
  tn: require('../../assets/tn.png'),
  tn2: require('../../assets/tn2.png'),
  tn3: require('../../assets/tn3.png'),
  tn4: require('../../assets/tn4.png'),
  tn5: require('../../assets/tn5.png'),
  tn6: require('../../assets/tn6.png'),
  celtia: require('../../assets/celtia.png'),
  felsa: require('../../assets/felsa.png'),
  chafra: require('../../assets/chafra.png'),
  lyrica: require('../../assets/lyrica.png'),
  sousou: require('../../assets/sousou.png'),
  lsd: require('../../assets/lsd.png'),
  shrooms: require('../../assets/shroms.png'),
  cocaine: require('../../assets/cocaine.png'),
  exta: require('../../assets/exta.png'),
  gzez: require('../../assets/beer.png'),
  joujou: require('../../assets/join.png'),
  express: require('../../assets/express.png'),
  skate: require('../../assets/skate.png'),
  fourza: require('../../assets/fourza.png'),
  rettila: require('../../assets/rettila.png'),
  tamsouh: require('../../assets/tamsouh.png'),
  namoussa: require('../../assets/namoussa.png'),
  oldman: require('../../assets/habla.png'),
  street1: require('../../assets/kayes4.png'), // original Siki City street tile
  gelta: require('../../assets/gelta.png'), // water flooding the pit gaps
  gelta1: require('../../assets/gelta1.png'), // alt water texture for pit gaps
  zebla: require('../../assets/zebla.png'), // fragile one-bounce trash can
  trino: require('../../assets/trino.png'), // background train
  bgSky: require('../../assets/south.png'), // city gameplay backdrop
  sikiFourza0: require('../../assets/sikifourza_0.png'), // Siki riding Fourza — baked gif frames
  sikiFourza1: require('../../assets/sikifourza_1.png'),
  sikiFourza2: require('../../assets/sikifourza_2.png'),
  sikiFourza3: require('../../assets/sikifourza_3.png'),
  sikiFourza4: require('../../assets/sikifourza_4.png'),
  sikiFourza5: require('../../assets/sikifourza_5.png'),
  sikiFourza6: require('../../assets/sikifourza_6.png'),
  sikiFourza7: require('../../assets/sikifourza_7.png'),
  sikiFourza8: require('../../assets/sikifourza_8.png'),
};

export const COLORS = {
  sky: "#BFE3FF",
  ground: "#5B6472",
  groundTop: "#8E97A6",
  crate: "#B45309",
  glass: "#BAE6FD",
  coin: "#FBBF24",
  loot: "#16A34A",
  siki: "#F97316",
  cop: "#DC2626",
  platform: "#0EA5A4",
  hud: "#FFFFFF",
  blood: "#E0263C",
  accent: "#F59E0B",
};
