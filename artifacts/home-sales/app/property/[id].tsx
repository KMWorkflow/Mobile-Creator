import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChecklistView } from "@/components/ChecklistView";
import {
  CHECKLIST_LABELS,
  getCompletedCount,
  getCurrentItemIndex,
  useProperties,
} from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

const ACCENT_COLORS = [
  "#1d4ed8",
  "#059669",
  "#d97706",
  "#db2777",
  "#7c3aed",
  "#0891b2",
  "#16a34a",
  "#ca8a04",
];

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getProperty, toggleItem, addNote, deleteProperty } = useProperties();
  const property = getProperty(id ?? "");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!property) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background, paddingTop: topPad + 20 }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Woning niet gevonden</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>Terug</Text>
        </Pressable>
      </View>
    );
  }

  const total = CHECKLIST_LABELS.length;
  const completed = getCompletedCount(property.checklist);
  const currentIdx = getCurrentItemIndex(property.checklist);
  const isFinished = completed === total;
  const progress = completed / total;
  const accentColor = isFinished
    ? "#22c55e"
    : ACCENT_COLORS[property.imageIndex % ACCENT_COLORS.length];
  const currentLabel = isFinished ? "Volledig voltooid" : CHECKLIST_LABELS[currentIdx];

  function handleDelete() {
    Alert.alert(
      "Woning verwijderen",
      `Wil je ${property.address} verwijderen?`,
      [
        { text: "Annuleer", style: "cancel" },
        {
          text: "Verwijder",
          style: "destructive",
          onPress: () => {
            deleteProperty(property.id);
            router.back();
          },
        },
      ]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.navBar,
          {
            paddingTop: topPad + 4,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.foreground }]} numberOfLines={1}>
          {property.address}
        </Text>
        <Pressable onPress={handleDelete} style={styles.iconBtn}>
          <Feather name="trash-2" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: accentColor + "0f", borderBottomColor: colors.border },
          ]}
        >
          <View style={[styles.heroIcon, { backgroundColor: accentColor + "22" }]}>
            <Feather name={isFinished ? "check-circle" : "home"} size={28} color={accentColor} />
          </View>

          <Text style={[styles.address, { color: colors.foreground }]}>{property.address}</Text>
          <Text style={[styles.price, { color: colors.primary }]}>
            £{property.price.toLocaleString()}
          </Text>

          <View style={styles.metaRow}>
            <MetaBadge icon="briefcase" label={`${property.bedrooms} bed`} colors={colors} />
            <MetaBadge icon="droplet" label={`${property.bathrooms} bath`} colors={colors} />
            {property.agentName ? (
              <MetaBadge icon="user" label={property.agentName} colors={colors} />
            ) : null}
            {property.agentPhone ? (
              <MetaBadge icon="phone" label={property.agentPhone} colors={colors} />
            ) : null}
          </View>

          <View style={styles.progressWrapper}>
            <View style={[styles.progressBar, { backgroundColor: accentColor + "28" }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%` as any, backgroundColor: accentColor },
                ]}
              />
            </View>
            <Text style={[styles.progressLabel, { color: accentColor }]}>
              {completed} / {total} stappen voltooid
            </Text>
          </View>

          <View style={[styles.currentStep, { backgroundColor: accentColor + "18", borderRadius: colors.radius }]}>
            <View style={[styles.currentStepDot, { backgroundColor: accentColor }]} />
            <Text style={[styles.currentStepText, { color: accentColor }]} numberOfLines={1}>
              {isFinished ? currentLabel : `Stap ${currentIdx + 1}: ${currentLabel}`}
            </Text>
            {isFinished && (
              <Feather name="check-circle" size={14} color={accentColor} />
            )}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Verkoopchecklist
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
            Tik op een stap om te voltooien of een notitie toe te voegen
          </Text>
        </View>

        <ChecklistView
          checklist={property.checklist}
          onToggle={(index) => toggleItem(property.id, index)}
          onAddNote={(index, text) => addNote(property.id, index, text)}
          accentColor={accentColor}
        />
      </ScrollView>
    </View>
  );
}

function MetaBadge({
  icon,
  label,
  colors,
}: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={[styles.metaBadge, { backgroundColor: colors.muted, borderRadius: 20 }]}>
      <Feather name={icon as any} size={12} color={colors.mutedForeground} />
      <Text style={[styles.metaBadgeText, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_500Medium" },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  navTitle: { flex: 1, textAlign: "center", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  scroll: { paddingTop: 0 },
  hero: {
    padding: 20,
    paddingBottom: 18,
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  address: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  price: { fontSize: 20, fontFamily: "Inter_700Bold" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "center" },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metaBadgeText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  progressWrapper: { width: "100%", gap: 6, alignItems: "center" },
  progressBar: { width: "100%", height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  currentStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
    alignSelf: "stretch",
  },
  currentStepDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  currentStepText: { flex: 1, fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10, gap: 2 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  sectionSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
