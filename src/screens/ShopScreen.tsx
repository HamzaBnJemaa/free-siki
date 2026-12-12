import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { levelFromXp } from "../game/engine";
import { HEROES, HERO_ORDER, heroAffordable } from "../game/heroes";
import type { HeroId } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, COLORS, DISPLAY_FONT } from "../ui/theme";
import { Avatar, Card, ScreenHeader, Tag, HAIRLINE, SURFACE_ALT } from "../ui/components";

interface Props {
  save: SaveData;
  onBuy: (id: HeroId) => void;
  onBack: () => void;
}

export function ShopScreen({ save, onBuy, onBack }: Props) {
  const lvl = levelFromXp(save.xp).level;
  const featuredId = save.activeHero;
  const rest = HERO_ORDER.filter((id) => id !== featuredId);
  const featured = HEROES[featuredId];

  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <ScreenHeader
          title="HERO SHOP"
          sub="BUY WITH COINS · LEVEL GATES THE ROSTER"
          onBack={onBack}
          right={
            <View style={styles.chips}>
              <Tag label={`LVL ${lvl}`} color={COLORS.accent} />
              <Tag label={`${save.coins}¢`} color={COLORS.gold} />
            </View>
          }
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FeaturedHero id={featuredId} lvl={lvl} perk={featured.perk} />
        <Text style={styles.section}>ROSTER</Text>
        <Text style={styles.sectionSub}>tap a card to buy</Text>
        <View style={styles.grid}>
          {rest.map((id) => {
            const h = HEROES[id];
            const owned = save.unlockedHeroes.includes(id);
            const lvlOk = lvl >= h.cost.lvl;
            const affordable = heroAffordable(save, id, lvl);
            const canBuy = !owned && affordable;
            const price = owned ? "IN GARAGE" : !lvlOk ? `LVL ${h.cost.lvl}` : affordable ? `${h.cost.coins} COINS` : `NEED ${h.cost.coins - save.coins}¢`;
            const status = owned ? "OWNED" : lvlOk ? "FOR SALE" : "LOCKED";
            return (
              <HeroShopCard key={id} id={id} canBuy={canBuy} price={price} status={status} onBuy={() => onBuy(id)} />
            );
          })}
        </View>
        <Text style={styles.hint}>Run coins land in this wallet when the run ends. Buying a hero equips them.</Text>
      </ScrollView>
    </View>
  );
}

function FeaturedHero({ id, lvl, perk }: { id: HeroId; lvl: number; perk: string }) {
  const h = HEROES[id];
  return (
    <Card style={styles.feature} accent={h.color}>
      <View style={[styles.featureStripe, { backgroundColor: h.color }]} />
      <Avatar img={h.img} color={h.color} size={84} />
      <View style={{ flex: 1 }}>
        <Tag label="ON THE STREET" color={h.color} />
        <Text style={styles.featureName} numberOfLines={1}>{h.label}</Text>
        <Text style={styles.featureTitle} numberOfLines={1}>{h.title}</Text>
        <Text style={styles.featurePerk} numberOfLines={2}>{perk}</Text>
      </View>
      <View style={styles.featureMeta}>
        <Text style={[styles.featureState, { color: h.color }]}>EQUIPPED</Text>
        <Text style={styles.featureSub}>your lvl {lvl}</Text>
      </View>
    </Card>
  );
}

function HeroShopCard({ id, canBuy, price, status, onBuy }: { id: HeroId; canBuy: boolean; price: string; status: string; onBuy: () => void }) {
  const h = HEROES[id];
  const owned = status === "OWNED";
  const locked = status === "LOCKED";
  return (
    <View style={styles.cell}>
      <Card style={[styles.card, owned && { borderColor: "rgba(34,197,94,0.5)" }]} onPress={canBuy ? onBuy : undefined} accent={canBuy ? h.color : undefined}>
        <View style={styles.cardTop}>
          <Tag label={status} color={owned ? COLORS.success : locked ? COLORS.textMuted : h.color} />
        </View>
        <Avatar img={h.img} color={h.color} size={76} dim={locked} />
        <Text style={styles.name} numberOfLines={1}>{h.label}</Text>
        <Text style={[styles.title, { color: h.color }]} numberOfLines={1}>{h.title}</Text>
        <Text style={styles.perk} numberOfLines={2}>{h.perk}</Text>
        <View style={{ flex: 1 }} />
        <View style={[styles.price, canBuy && { backgroundColor: h.color }]}>
          <Text style={[styles.priceText, canBuy && { color: "#0B0E1A" }]}>{price}</Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F24", paddingTop: 10, paddingHorizontal: 16, paddingBottom: 14 },
  headerWrap: { marginBottom: 8 },
  chips: { flexDirection: "row", gap: 6 },
  scroll: { paddingBottom: 20 },
  feature: { flexDirection: "row", alignItems: "center", padding: 14, gap: 14, minHeight: 108, marginBottom: 14, overflow: "hidden" },
  featureStripe: { position: "absolute", left: 0, top: 0, bottom: 0, width: 5 },
  featureName: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 26, letterSpacing: 1, marginTop: 5 },
  featureTitle: { color: COLORS.textMuted, fontFamily: BOLD_FONT, fontSize: 9, letterSpacing: 1.4, marginTop: 1 },
  featurePerk: { color: COLORS.textSoft, fontFamily: BODY_FONT, fontSize: 12, lineHeight: 16, marginTop: 4 },
  featureMeta: { alignItems: "flex-end" },
  featureState: { fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1 },
  featureSub: { color: COLORS.textMuted, fontSize: 11, fontFamily: BODY_FONT, marginTop: 3 },
  section: { color: COLORS.accent, fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1.6, marginTop: 4 },
  sectionSub: { color: COLORS.textMuted, fontSize: 10, fontFamily: BODY_FONT, marginBottom: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 },
  cell: { width: "50%", padding: 6 },
  card: { minHeight: 208, padding: 12, alignItems: "center", backgroundColor: SURFACE_ALT },
  cardTop: { alignSelf: "flex-start" },
  name: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 18, letterSpacing: 0.8, marginTop: 8 },
  title: { fontFamily: BOLD_FONT, fontSize: 9, letterSpacing: 1, marginTop: 1 },
  perk: { color: COLORS.textSoft, fontFamily: BODY_FONT, fontSize: 10, lineHeight: 13, textAlign: "center", marginTop: 3, minHeight: 26 },
  price: { alignSelf: "stretch", borderRadius: 10, borderWidth: 1, borderColor: HAIRLINE, paddingVertical: 8, alignItems: "center" },
  priceText: { color: COLORS.textMuted, fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 0.5, textAlign: "center" },
  hint: { color: COLORS.textMuted, fontSize: 11, fontFamily: BODY_FONT, textAlign: "center", marginTop: 12 },
});
