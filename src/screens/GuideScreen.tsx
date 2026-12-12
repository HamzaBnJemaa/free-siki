import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { SPRITES } from "../assets/sprites";
import { ALLIES, EFFECTS, ITEMS, ITEM_KINDS, STATIONS } from "../game/config";
import { HEROES, HERO_ORDER } from "../game/heroes";
import type { HeroId } from "../game/heroes";
import type { AllyId, ItemKind } from "../game/config";
import { BOLD_FONT, BODY_FONT, COLORS, DISPLAY_FONT, HERO_PALETTES, PALETTES, Palette } from "../ui/theme";
import { Card, HAIRLINE, ScreenHeader, SectionHeader, Stat, SURFACE_ALT, Tag } from "../ui/components";

const DISPLAY = DISPLAY_FONT;
const ALLY_ORDER: AllyId[] = [
  "boz", "bozza", "susie", "sandy", "khazzar", "damz", "azpi", "krid", "rettila", "tamsouh", "namoussa", "oldman", "bedis", "5anfous",
];
const ALLY_ICON: Record<AllyId, string> = {
  boz: "allyBoz", bozza: "allyBozza", susie: "allySusie", sandy: "allySandy",
  khazzar: "allyKhazzar", damz: "allyDamz", azpi: "allyAzpi", krid: "krid", rettila: "rettila",
  tamsouh: "tamsouh", namoussa: "namoussa", oldman: "oldman", bedis: "bedis", "5anfous": "ally5anfous",
};

interface GuideEntry {
  id: string;
  name: string;
  tag: string;
  img: string;
  palette: Palette;
  leftStat: { val: string; label: string };
  rightStat: { val: string; label: string };
  traits: { text: string; color: string }[];
  badges: string[];
  desc: string;
}
interface Section { title: string; sub: string; accent: string; hero?: boolean; wide?: boolean; items: GuideEntry[] }

function allyEntry(id: AllyId): GuideEntry {
  const a = ALLIES[id];
  const fx = id === "5anfous" ? "ENERGY · 15¢ · JOUJOU"
    : a.gamble ? "50/50 DEAL" : a.rareDrugs ? "RARE DRUGS" : a.effect ? EFFECTS[a.effect].label : a.randomEffect ? "RANDOM DRUG" : a.distract ? "DISTRACT" : a.stun ? "COP HOLD" : a.heal ? "SOUSOU" : "POINTS";
  return {
    id: `ally-${id}`, name: a.label, tag: "FRIEND", img: ALLY_ICON[id], palette: PALETTES.allies,
    leftStat: { val: `+${a.points}`, label: "points" }, rightStat: { val: fx, label: "effect" },
    traits: [
      { text: `+${a.points} pts`, color: "#047857" },
      { text: id === "5anfous" ? "+25 energy" : a.stun ? `hold cop ${a.stun}s` : a.distract ? `distract ${a.distract}s` : a.heal ? "sousou heal" : fx, color: "#0F766E" },
      { text: "anti-cop", color: "#B45309" },
      { text: "rare drop", color: "#6D28D9" },
    ],
    badges: ["FRIEND", `+${a.points}`, fx],
    desc: id === "5anfous"
      ? "5anfous gives you +25 energy, 15¢, a Joujou recovery bonus, and 1.4 seconds of speed boost."
      : `${a.label} joins the run — ${fx.toLowerCase()} and helps you escape the chaser.`,
  };
}

// Rarity mirrors spawner.ts ITEM_WEIGHTS tiers + the distance gates in
// itemAllowed() — kept in sync so the guide tells the truth about drops.
const ITEM_RARITY: Record<ItemKind, { label: string; color: string }> = {
  celtia: { label: "COMMON", color: "#6B7280" }, gzez: { label: "COMMON", color: "#6B7280" },
  joujou: { label: "COMMON", color: "#6B7280" }, felsa: { label: "COMMON", color: "#6B7280" },
  express: { label: "COMMON", color: "#6B7280" },
  sousou: { label: "UNCOMMON", color: "#0EA5E9" }, lyrica: { label: "UNCOMMON", color: "#0EA5E9" },
  chafra: { label: "RARE", color: "#F59E0B" }, lsd: { label: "RARE", color: "#F59E0B" },
  cocaine: { label: "RARE", color: "#F59E0B" }, exta: { label: "RARE", color: "#F59E0B" },
  skate: { label: "RAREST", color: "#EF4444" }, fourza: { label: "RAREST", color: "#EF4444" },
  shrooms: { label: "RAREST", color: "#EF4444" },
};
const ITEM_UNLOCK: Partial<Record<ItemKind, number>> = {
  cocaine: 150, exta: 150, lsd: 150, chafra: 150,
  skate: 150, fourza: 150, shrooms: 450,
};

function itemText(id: ItemKind) {
  const it = ITEMS[id];
  const fx = it.effect ? (it.effect === "heal" ? "heals" : EFFECTS[it.effect].label.toLowerCase()) : null;
  return `${it.label} +${it.points}${fx ? ` · ${fx}` : ""}${it.energy ? ` · +${it.energy} energy` : ""}`;
}

function heroEntry(id: HeroId): GuideEntry {
  const h = HEROES[id];
  const statBits = [
    h.speedMul ? `${Math.round((h.speedMul - 1) * 100)}% SPD` : null,
    h.jumpMul ? `${Math.round((h.jumpMul - 1) * 100)}% JMP` : null,
    h.hpBonus ? `+${h.hpBonus} HP` : null,
    h.energyMul ? "THIRSTY" : null,
  ].filter(Boolean).join(" · ") || "BALANCED";
  return {
    id: `hero-${id}`, name: h.label, tag: h.title, img: h.img, palette: HERO_PALETTES[id],
    leftStat: { val: h.cost.lvl === 1 && h.cost.coins === 0 ? "FREE" : `${h.cost.coins}¢`, label: h.cost.lvl === 1 ? "starter" : `lvl ${h.cost.lvl}` },
    rightStat: { val: statBits.split(" ")[0], label: "kit" },
    traits: [
      { text: h.perk, color: "#B45309" },
      { text: h.startEffect ? `starts with ${EFFECTS[h.startEffect.kind].label}` : "no start boost", color: "#0EA5E9" },
      { text: h.pity ? `pity @ ${h.pity} picks` : "standard loot", color: "#6D28D9" },
      { text: "buy in SHOP", color: "#047857" },
    ],
    badges: ["HERO", h.title, statBits],
    desc: `${h.desc} Unlock: ${h.cost.lvl === 1 ? "free — the starter" : `runner level ${h.cost.lvl} + ${h.cost.coins} coins`}.`,
  };
}

const SECTIONS: Section[] = [
  {
    title: "SIKI — HERO", sub: "The runner, the combo and the way out", accent: "#DB2777", hero: true,
    items: [
      {
        id: "siki", name: "SIKI", tag: "YOU", img: "guideSiki", palette: PALETTES.siki,
        leftStat: { val: "100%", label: "blood" }, rightStat: { val: "100%", label: "energy" },
        traits: [
          { text: "blood bar", color: "#EF4444" }, { text: "energy bar", color: "#F59E0B" },
          { text: "◀ ▶ move", color: "#3B82F6" }, { text: "loot restores", color: "#10B981" },
        ],
        badges: ["RUNNER", "HERO", "TIER S"],
        desc: "Siki runs Siki City — hold ◀ or ▶ to move left or right, tap ↑ to jump, ride TN pads, grab loot and stay ahead of the chaser. Watch your BLOOD bar (hits drain it — empty = bled out) and ENERGY bar (drains while running — empty = exhausted, weaker and slower until it recovers).",
      },
    ],
  },
  {
    title: "HERO ROSTER", sub: "Unlock runners in the SHOP with coins + level", accent: "#F97316",
    items: HERO_ORDER.map(heroEntry),
  },
  {
    title: "COPS — THREAT", sub: "The pursuers hunting Siki", accent: "#DC2626",
    items: [
      {
        id: "sari3a", name: "SARI3A", tag: "COP", img: "guideSari", palette: PALETTES.threat,
        leftStat: { val: "1.1x", label: "pace" }, rightStat: { val: "30%", label: "of hunts" },
        traits: [
          { text: "fast cop", color: "#EF4444" }, { text: "siren bursts", color: "#F59E0B" },
          { text: "no resist", color: "#3B82F6" }, { text: "hit KO", color: "#6366F1" },
        ],
        badges: ["COP", "FAST", "BUST"],
        desc: "Sari3a is the faster pursuer — allies, stuns and distracts hit him at full strength. Rolls on ~30% of hunts.",
      },
      {
        id: "chaser", name: "LO9LO9", tag: "CHASER", img: "guideCop", palette: PALETTES.threat,
        leftStat: { val: "14s", label: "hunt" }, rightStat: { val: "40%", label: "of hunts" },
        traits: [
          { text: "2s alarm", color: "#EF4444" }, { text: "JAYYEK alert", color: "#F59E0B" },
          { text: "tough — half resist", color: "#3B82F6" }, { text: "hit KO", color: "#6366F1" },
        ],
        badges: ["CHASER", "HUNT", "BUST"],
        desc: "Lo9Lo9 is the toughest pursuer — slower than Sari3a but shrugs off half of ally pressure. The most common hunter (~40% of hunts, ~14s each).",
      },
      {
        id: "faj3a", name: "FAJ3A", tag: "UNDERCOVER", img: "faj3a", palette: PALETTES.threat,
        leftStat: { val: "1.0x", label: "pace" }, rightStat: { val: "30%", label: "of hunts" },
        traits: [
          { text: "plain clothes, no uniform", color: "#EF4444" }, { text: "no incoming alarm", color: "#F59E0B" },
          { text: "reveals under ~160", color: "#3B82F6" }, { text: "hit KO", color: "#6366F1" },
        ],
        badges: ["UNDERCOVER", "STEALTH", "BUST"],
        desc: "Faj3a is the undercover cop — no siren, no alarm, no warning. He runs right behind you in plain clothes the whole hunt, marked only by a small ? bubble. He reveals himself once the gap closes (~160) — keep moving clean or he'll be on you.",
      },
    ],
  },
  {
    title: "ALLIES — FRIENDS", sub: "Pickups that help you shake the chaser", accent: "#047857",
    items: ALLY_ORDER.map(allyEntry),
  },
  {
    title: "LOOT & DRUGS", sub: "Score pickups and street drugs", accent: "#B45309",
    items: [
      {
        id: "coin", name: "5DT", tag: "COIN", img: "coin", palette: PALETTES.loot,
        leftStat: { val: "+10", label: "pts" }, rightStat: { val: "combo", label: "chain" },
        traits: [
          { text: "+10 pts", color: "#B45309" }, { text: "combo chain", color: "#F59E0B" },
          { text: "+energy", color: "#3B82F6" }, { text: "score fuel", color: "#6D28D9" },
        ],
        badges: ["5DT", "COMBO", "SCORE"],
        desc: "Coins chain your combo — every 10 pickups adds +0.5x, up to 4x. Each coin sips a little energy.",
      },
      ...ITEM_KINDS.map((id): GuideEntry => {
        const rarity = ITEM_RARITY[id];
        const unlock = ITEM_UNLOCK[id];
        return {
        id: `item-${id}`, name: ITEMS[id].label, tag: rarity.label, img: id, palette: PALETTES.loot,
        leftStat: { val: `+${ITEMS[id].points}`, label: "points" }, rightStat: { val: ITEMS[id].effect ? (ITEMS[id].effect === "heal" ? "HEAL" : EFFECTS[ITEMS[id].effect].label) : "SCORE", label: "effect" },
        traits: [
          { text: `+${ITEMS[id].points} pts`, color: "#B45309" },
          { text: rarity.label.toLowerCase(), color: rarity.color },
          { text: unlock ? `unlocks ${unlock}m` : "from start", color: "#3B82F6" },
          { text: ITEMS[id].effect === "heal" ? "patch-up" : ITEMS[id].effect ? EFFECTS[ITEMS[id].effect].label.toLowerCase() : "score", color: "#6D28D9" },
        ],
        badges: ["DROP", rarity.label, `+${ITEMS[id].points}`],
        desc: `${itemText(id)} — ${rarity.label.toLowerCase()} street loot${unlock ? `, starts dropping at ${unlock}m` : ""}.`,
        };
      }),
    ],
  },
  {
    title: "TN TRAMPOLINES", sub: "Spring pads on rooftop blocks", accent: "#1D4ED8",
    items: [
      { id: "tn", name: "TN", tag: "SPRING", img: "tn", palette: PALETTES.tn, leftStat: { val: "1.75x", label: "bounce" }, rightStat: { val: "+5", label: "pts" }, traits: [{ text: "big bounce", color: "#1D4ED8" }, { text: "+5 pts", color: "#0EA5E9" }, { text: "safe pad", color: "#3B82F6" }, { text: "combo", color: "#6D28D9" }], badges: ["TN", "BOUNCE", "+5"], desc: "The classic big bounce." },
      { id: "tn2", name: "TN II", tag: "SPRING", img: "tn2", palette: PALETTES.tn, leftStat: { val: "1.95x", label: "bounce" }, rightStat: { val: "+20", label: "combo" }, traits: [{ text: "higher bounce", color: "#1D4ED8" }, { text: "+20 combo", color: "#0EA5E9" }, { text: "chain", color: "#3B82F6" }, { text: "score", color: "#6D28D9" }], badges: ["TN II", "COMBO", "+20"], desc: "Higher & further bounce + combo boost!" },
      { id: "tn3", name: "RARE TN", tag: "SPRING", img: "tn3", palette: PALETTES.tn, leftStat: { val: "1.85x", label: "bounce" }, rightStat: { val: "6s", label: "phase" }, traits: [{ text: "big bounce", color: "#1D4ED8" }, { text: "phase 6s", color: "#0EA5E9" }, { text: "rare", color: "#3B82F6" }, { text: "no hits", color: "#6D28D9" }], badges: ["RARE", "PHASE", "6s"], desc: "Rare — bounce + 6s obstacle immunity!" },
      { id: "tn4", name: "TN IV", tag: "SPRING", img: "tn4", palette: PALETTES.tn, leftStat: { val: "1.75x", label: "bounce" }, rightStat: { val: "12s", label: "shield" }, traits: [{ text: "big bounce", color: "#1D4ED8" }, { text: "shield 12s", color: "#0EA5E9" }, { text: "rare", color: "#3B82F6" }, { text: "save", color: "#6D28D9" }], badges: ["TN IV", "SHIELD", "12s"], desc: "Rare — bounce + a shield that absorbs the next hit!" },
      { id: "tn5", name: "TN V", tag: "SPRING", img: "tn5", palette: PALETTES.tn, leftStat: { val: "1.75x", label: "bounce" }, rightStat: { val: "10s", label: "boost" }, traits: [{ text: "big bounce", color: "#1D4ED8" }, { text: "speed boost", color: "#0EA5E9" }, { text: "10s", color: "#3B82F6" }, { text: "chase", color: "#6D28D9" }], badges: ["TN V", "BOOST", "10s"], desc: "Rare — bounce + 10s SUPER SPEED!" },
      { id: "tn6", name: "TN6", tag: "SPRING", img: "tn6", palette: PALETTES.tn, leftStat: { val: "1.75x", label: "bounce" }, rightStat: { val: "8s", label: "magnet" }, traits: [{ text: "big bounce", color: "#1D4ED8" }, { text: "magnet 8s", color: "#0EA5E9" }, { text: "rare", color: "#3B82F6" }, { text: "TN6 fit", color: "#6D28D9" }], badges: ["TN6", "MAGNET", "8s"], desc: "Rarest — bounce + loot magnet, every pickup comes to you!" },
    ],
  },
  {
    title: "ROOFTOP BLOCKS", sub: "What you can land on — and what you can't", accent: "#6D28D9", wide: true,
    items: [
      { id: "block", name: "NORMAL", tag: "BLOCK", img: "block", palette: PALETTES.blocks, leftStat: { val: "SAFE", label: "land" }, rightStat: { val: "DUST", label: "fx" }, traits: [{ text: "safe land", color: "#6D28D9" }, { text: "dust puff", color: "#8B5CF6" }, { text: "combo", color: "#3B82F6" }, { text: "base", color: "#F59E0B" }], badges: ["BLOCK", "SAFE", "DUST"], desc: "Standard rooftop — safe to land. Puffs dust on first touch!" },
      { id: "block3", name: "NORMAL II", tag: "BLOCK", img: "block3", palette: PALETTES.blocks, leftStat: { val: "SAFE", label: "land" }, rightStat: { val: "DUST", label: "fx" }, traits: [{ text: "safe land", color: "#6D28D9" }, { text: "alt skin", color: "#8B5CF6" }, { text: "combo", color: "#3B82F6" }, { text: "base", color: "#F59E0B" }], badges: ["BLOCK II", "SAFE", "DUST"], desc: "Standard rooftop — safe to land." },
      { id: "block4", name: "NORMAL III", tag: "BLOCK", img: "block4", palette: PALETTES.blocks, leftStat: { val: "SAFE", label: "land" }, rightStat: { val: "DUST", label: "fx" }, traits: [{ text: "safe land", color: "#6D28D9" }, { text: "alt skin", color: "#8B5CF6" }, { text: "combo", color: "#3B82F6" }, { text: "base", color: "#F59E0B" }], badges: ["BLOCK III", "SAFE", "DUST"], desc: "Standard rooftop — safe to land." },
      { id: "roof", name: "ROOFTOP", tag: "BLOCK", img: "roof", palette: PALETTES.blocks, leftStat: { val: "WIDE", label: "top" }, rightStat: { val: "RUN", label: "across" }, traits: [{ text: "big top", color: "#059669" }, { text: "run across", color: "#0EA5E9" }, { text: "coin line", color: "#F59E0B" }, { text: "breather", color: "#3B82F6" }], badges: ["ROOF", "SAFE", "WIDE"], desc: "A wide flat rooftop — jump on and run the whole length. The safe breather between hazards!" },
      { id: "fragile", name: "FRAGILE", tag: "BLOCK", img: "fragile", palette: PALETTES.blocks, leftStat: { val: "1x", label: "bounce" }, rightStat: { val: "BREAK", label: "after" }, traits: [{ text: "one bounce", color: "#6D28D9" }, { text: "then breaks", color: "#EF4444" }, { text: "keep moving", color: "#F59E0B" }, { text: "trap", color: "#3B82F6" }], badges: ["FRAGILE", "BREAK", "1x"], desc: "Shatters after one bounce — keep moving!" },
      { id: "deadly", name: "DEADLY", tag: "BLOCK", img: "deadly", palette: PALETTES.blocks, leftStat: { val: "-HP", label: "touch" }, rightStat: { val: "JUMP", label: "over" }, traits: [{ text: "blood drain", color: "#EF4444" }, { text: "never land", color: "#F59E0B" }, { text: "side hit", color: "#3B82F6" }, { text: "hazard", color: "#6D28D9" }], badges: ["DEADLY", "HAZARD", "-HP"], desc: "Red hazard block — touching it drains blood. Jump over it!" },
    ],
  },
  {
    title: "SIKI CITY — STATIONS", sub: "Distance milestones — reach them for the arm-of-honor pose", accent: "#0EA5E9",
    items: STATIONS.map((st): GuideEntry => ({
      id: `st-${st.m}`, name: st.name, tag: "STATION", img: st.img ?? "guideSiki", palette: PALETTES.tn,
      leftStat: { val: `${st.m}m`, label: "distance" }, rightStat: { val: "1.6s", label: "pose" },
      traits: [
        { text: `${st.m}m mark`, color: "#1D4ED8" },
        { text: "arm pose", color: "#0EA5E9" },
        { text: "city stop", color: "#3B82F6" },
        { text: "keep running", color: "#6D28D9" },
      ],
      badges: ["STATION", `${st.m}m`, "POSE"],
      desc: `${st.name} — a stop on the Siki City line. Reach ${st.m}m and Siki strikes his arm-of-honor pose.`,
    })),
  },
];

const GUIDE_FLAT = SECTIONS.flatMap((s) => s.items);

function GuideCard({ it, onPress }: { it: GuideEntry; onPress: () => void }) {
  const accent = it.palette.accent;
  const source = SPRITES[it.img];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.agentCard, pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] }]}>
      <View style={[styles.agentAccent, { backgroundColor: accent }]} />
      <View style={styles.agentTopLine}>
        <Text style={styles.agentIndex}>{it.badges[0]}</Text>
        <Text style={[styles.agentTag, { color: accent }]} numberOfLines={1}>{it.tag}</Text>
      </View>
      <View style={styles.agentPortrait}>
        {source ? <Image source={source} style={styles.agentImage} contentFit="contain" /> : <View style={[styles.agentFallback, { backgroundColor: accent }]} />}
      </View>
      <LinearGradient colors={["rgba(8,18,43,0.1)", "rgba(8,18,43,0.96)", "#091124"]} style={styles.agentShade} />
      <View style={styles.agentCopy}>
        <Text style={styles.agentName} numberOfLines={1}>{it.name}</Text>
        <View style={styles.agentStatsLine}>
          <Text style={[styles.agentStat, { color: accent }]}>{it.leftStat.val}</Text>
          <View style={styles.agentStatDivider} />
          <Text style={styles.agentStatMuted} numberOfLines={1}>{it.rightStat.val}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function FeatureCard({ it, onPress }: { it: GuideEntry; onPress: () => void }) {
  const accent = it.palette.accent;
  const source = SPRITES[it.img];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.feature, pressed && { opacity: 0.9 }]}>
      <View style={[styles.featureRed, { backgroundColor: accent }]} />
      <View style={styles.featurePortrait}>{source ? <Image source={source} style={styles.featureImage} contentFit="contain" /> : null}</View>
      <View style={styles.featureCopy}>
        <Text style={[styles.featureKicker, { color: accent }]}>FEATURED RUNNER</Text>
        <Text style={styles.featureName} numberOfLines={1}>{it.name}</Text>
        <Text style={styles.featureDesc} numberOfLines={2}>{it.desc}</Text>
      </View>
      <View style={styles.featureStats}>
        <Stat value={it.leftStat.val} label={it.leftStat.label} />
        <View style={{ width: 16 }} />
        <Stat value={it.rightStat.val} label={it.rightStat.label} />
      </View>
    </Pressable>
  );
}

function GuideModal({ entry, index, total, onClose, onPrev, onNext }: { entry: GuideEntry | null; index: number; total: number; onClose: () => void; onPrev: () => void; onNext: () => void }) {
  if (!entry) return null;
  const accent = entry.palette.accent;
  const source = SPRITES[entry.img];
  return (
    <Pressable style={styles.modalOverlay} onPress={onClose}>
      <Pressable onPress={() => {}} style={styles.modalPress}>
        <Card style={styles.modalCard}>
          <View style={styles.modalTop}>
            <Pressable onPress={onPrev} style={styles.modalBtn}><Text style={styles.modalBtnText}>‹</Text></Pressable>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.modalTitle}>OVERVIEW</Text>
              <Text style={styles.modalSection}>FIELD GUIDE · {index}/{total}</Text>
            </View>
            <Pressable onPress={onNext} style={styles.modalBtn}><Text style={styles.modalBtnText}>›</Text></Pressable>
          </View>
          <View style={styles.modalBody}>
            <View style={styles.modalPortrait}>
              <LinearGradient colors={["rgba(20,42,78,0.2)", "rgba(20,42,78,0.96)"]} style={styles.modalPortraitShade} />
              {source ? <Image source={source} style={styles.modalImage} contentFit="contain" /> : null}
              <Text style={styles.modalName} numberOfLines={1}>{entry.name}</Text>
              <View style={styles.modalCenter}>
                <View style={styles.modalStatBox}><Stat value={entry.leftStat.val} label={entry.leftStat.label} /></View>
                <View style={{ width: 14 }} />
                <View style={styles.modalStatBox}><Stat value={entry.rightStat.val} label={entry.rightStat.label} /></View>
              </View>
            </View>
            <View style={styles.modalCopy}>
              <View style={styles.traitGrid}>
                {entry.traits.map((t, i) => (
                  <View key={i} style={styles.traitItem}>
                    <View style={[styles.traitDot, { backgroundColor: t.color }]} />
                    <Text style={styles.traitText} numberOfLines={1}>{t.text}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.descBox}>
                <Text style={styles.descText}>{entry.desc}</Text>
              </View>
              <View style={styles.modalBadges}>
                {entry.badges.map((b) => <Tag key={b} label={b} color={accent} style={{ marginRight: 6, marginBottom: 6 }} />)}
              </View>
            </View>
          </View>
          <Text style={styles.modalHint}>‹ › browse  ·  tap outside to close</Text>
        </Card>
      </Pressable>
    </Pressable>
  );
}

const NAV = ["SIKI", "ROSTER", "COPS", "ALLIES", "LOOT", "PADS", "BLOCKS", "STATIONS"];

export const GUIDE_TOTAL = GUIDE_FLAT.length;

export function GuideBrowser() {
  const { width } = useWindowDimensions();
  const compact = width < 720;
  const columns = width >= 980 ? 4 : width >= 720 ? 3 : width >= 520 ? 2 : 1;
  const [section, setSection] = useState(0);
  const [detail, setDetail] = useState<GuideEntry | null>(null);
  const sec = SECTIONS[section];
  const detailIndex = detail ? GUIDE_FLAT.findIndex((e) => e.id === detail.id) : -1;
  const step = (dir: number) => {
    if (detailIndex < 0) return;
    const next = GUIDE_FLAT[(detailIndex + dir + GUIDE_FLAT.length) % GUIDE_FLAT.length];
    setDetail(next);
  };
  return (
    <>
      <View style={[styles.body, compact && { flexDirection: "column", gap: 6 }]}>
        <ScrollView
          style={[styles.nav, compact && { width: "100%", height: 48 }]}
          horizontal={compact}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.navContent, compact && { flexDirection: "row", paddingBottom: 6 }]}
        >
          {SECTIONS.map((item, i) => {
            const on = i === section;
            return (
              <Pressable key={item.title} onPress={() => setSection(i)} style={[styles.navItem, compact && { width: 86, justifyContent: "center", paddingHorizontal: 6 }, on && styles.navItemOn]}>
                <View style={[styles.accentBar, { backgroundColor: item.accent, opacity: on ? 1 : 0.35 }]} />
                <Text style={[styles.navLabel, compact && { textAlign: "center" }, on && { color: "#fff" }]} numberOfLines={1}>{NAV[i]}</Text>
                {!compact && <Text style={[styles.navCount, { color: item.accent }]}>{item.items.length}</Text>}
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <SectionHeader title={sec.title} sub={sec.sub} accent={sec.accent} />
          {sec.hero && sec.items[0] ? <FeatureCard it={sec.items[0]} onPress={() => setDetail(sec.items[0])} /> : null}
          <View style={styles.grid}>
            {(sec.hero ? sec.items.slice(1) : sec.items).map((it) => (
              <View key={it.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
                <GuideCard it={it} onPress={() => setDetail(it)} />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <GuideModal
        entry={detail}
        index={detailIndex + 1}
        total={GUIDE_FLAT.length}
        onClose={() => setDetail(null)}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
      />
    </>
  );
}

export function GuideScreen({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["rgba(5,13,34,0.98)", "rgba(12,38,70,0.96)", "rgba(7,17,38,1)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.headerWrap}>
        <ScreenHeader
          title="FIELD GUIDE"
          sub="PICK A CHAPTER · TAP A CARD"
          onBack={onBack}
          right={<Tag label={String(GUIDE_TOTAL)} color={COLORS.accent} />}
        />
      </View>
      <GuideBrowser />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#071020", paddingTop: 10, paddingHorizontal: 14, paddingBottom: 10 },
  headerWrap: { zIndex: 2, marginBottom: 8 },
  body: { zIndex: 2, flex: 1, flexDirection: "row", gap: 10 },
  nav: { width: 160, backgroundColor: "rgba(7,18,42,0.96)", borderRadius: 8, borderWidth: 1, borderColor: "rgba(126,188,255,0.22)", padding: 6 },
  navContent: { gap: 6, paddingBottom: 8 },
  navItem: { height: 42, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 5, borderWidth: 1, borderColor: "transparent", paddingRight: 8, backgroundColor: "rgba(27,48,82,0.72)" },
  navItemOn: { backgroundColor: "rgba(36,70,112,0.92)", borderColor: "rgba(164,211,255,0.34)" },
  accentBar: { width: 4, height: 20, borderRadius: 1 },
  navLabel: { flex: 1, color: "rgba(238,244,255,0.72)", fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1 },
  navCount: { fontSize: 11, fontFamily: BOLD_FONT },
  scroll: { paddingBottom: 18 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -5 },
  cell: { padding: 5 },
  agentCard: { height: 236, borderRadius: 6, overflow: "hidden", backgroundColor: "#101B38", borderWidth: 1, borderColor: "rgba(159,205,255,0.24)" },
  agentAccent: { position: "absolute", left: 0, top: 0, bottom: 0, width: 5, zIndex: 3 },
  agentTopLine: { position: "absolute", left: 14, right: 10, top: 10, zIndex: 4, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  agentIndex: { color: "rgba(255,255,255,0.46)", fontSize: 8, fontFamily: BOLD_FONT, letterSpacing: 1 },
  agentTag: { fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 1.2 },
  agentPortrait: { position: "absolute", left: 0, right: 0, top: 18, bottom: 48, alignItems: "center", justifyContent: "center" },
  agentImage: { width: "92%", height: "100%" },
  agentFallback: { width: 64, height: 64, borderRadius: 32, opacity: 0.8 },
  agentShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 78 },
  agentCopy: { position: "absolute", left: 14, right: 10, bottom: 10, zIndex: 5 },
  agentName: { color: "#fff", fontFamily: DISPLAY, fontSize: 21, lineHeight: 22, letterSpacing: 1, textTransform: "uppercase" },
  agentStatsLine: { marginTop: 6, flexDirection: "row", alignItems: "center", gap: 8 },
  agentStat: { fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 0.8 },
  agentStatDivider: { width: 18, height: 2, backgroundColor: "rgba(255,255,255,0.3)" },
  agentStatMuted: { flex: 1, color: "rgba(255,255,255,0.68)", fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 0.6 },
  feature: { height: 112, paddingHorizontal: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "rgba(12,31,67,0.92)", borderRadius: 8, borderWidth: 1, borderColor: "rgba(151,204,255,0.18)", overflow: "hidden" },
  featureRed: { position: "absolute", left: 0, top: 0, bottom: 0, width: 8, zIndex: 3 },
  featurePortrait: { width: 96, height: 96, borderRadius: 48, overflow: "hidden", borderWidth: 2, borderColor: "rgba(255,255,255,0.12)", backgroundColor: "rgba(255,255,255,0.04)", zIndex: 4 },
  featureImage: {
    width: "100%",
    height: "100%",
  },
  featureCopy: { flex: 1, justifyContent: "center" },
  featureKicker: { color: "#fff", fontSize: 10, fontFamily: BOLD_FONT, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 4 },
  featureName: { color: "#fff", fontFamily: DISPLAY, fontSize: 24, lineHeight: 26, letterSpacing: 0.6, marginTop: 4 },
  featureDesc: { color: COLORS.textSoft, fontSize: 11, lineHeight: 15, fontFamily: BODY_FONT, marginTop: 3 },
  featureStats: { alignItems: "center" },
  modalOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(5,8,20,0.8)", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 10 },
  modalPress: { width: "92%", maxWidth: 860, maxHeight: "92%" },
  modalCard: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: "#0B1731", borderWidth: 1, borderColor: "rgba(159,205,255,0.22)" },
  modalTop: { height: 40, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: SURFACE_ALT, borderWidth: 1, borderColor: HAIRLINE, alignItems: "center", justifyContent: "center" },
  modalBtnText: { color: "#fff", fontSize: 20, fontFamily: BOLD_FONT },
  modalTitle: { color: "#fff", fontSize: 13, fontFamily: BOLD_FONT, letterSpacing: 1 },
  modalSection: { color: COLORS.textMuted, fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 0.8, marginTop: 1 },
  modalBody: { flexDirection: "row", alignItems: "center", gap: 16, paddingBottom: 4 },
  modalPortrait: { width: 260, height: 280, alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: 8, borderWidth: 1, borderColor: "rgba(159,205,255,0.18)", backgroundColor: "#101E3A", gap: 6 },
  modalPortraitShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 120 },
  modalImage: { position: "absolute", left: 8, right: 8, top: 8, bottom: 38, width: 244, height: 234 },
  modalName: { position: "absolute", left: 10, right: 10, bottom: 54, color: "#fff", fontFamily: DISPLAY, fontSize: 24, lineHeight: 26, textAlign: "center", letterSpacing: 1, textTransform: "uppercase" },
  modalCenter: { position: "absolute", left: 10, right: 10, bottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  modalStatBox: { width: 100, alignItems: "center" },
  modalCopy: { flex: 1, gap: 10 },
  traitGrid: { gap: 7 },
  traitItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  traitDot: { width: 8, height: 8, borderRadius: 4 },
  traitText: { color: COLORS.textSoft, fontSize: 12, fontFamily: BOLD_FONT, flexShrink: 1 },
  descBox: { backgroundColor: SURFACE_ALT, borderRadius: 12, borderWidth: 1, borderColor: HAIRLINE, paddingHorizontal: 12, paddingVertical: 10 },
  descText: { color: COLORS.textSoft, fontSize: 12, lineHeight: 17, fontFamily: BODY_FONT },
  modalBadges: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  modalHint: { color: COLORS.textMuted, fontSize: 9, fontFamily: BODY_FONT, textAlign: "center", marginTop: 6 },
});
