import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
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

import { ActivityLog } from "@/components/ActivityLog";
import { ChecklistView } from "@/components/ChecklistView";
import {
  CHECKLIST_LABELS,
  getCompletedCount,
  getCurrentItemIndex,
  useProperties,
} from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";
import { exportReportAsPdf } from "@/utils/exportReport";
import { generatePropertyReportHtml } from "@/utils/generatePropertyReport";

const ACCENT_COLORS = [
  "#1d4ed8",
  "#059669",
  "#d97706",
  "#db2777",
  "#7c3aed",
  "#0891b2",
  "#16a34a",
  "#ca8a04",
  "#603073",
  "#ccff33",
  "#99e6ff",
  "#ccff00",
  "#332d39",
];

type Tab = "checklist" | "activiteit";

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getProperty, toggleItem, addNote, deleteProperty, archiveProperty } = useProperties();
  const property = getProperty(id ?? "");
  const [activeTab, setActiveTab] = useState<Tab>("checklist");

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

  const activityCount = property.activityLog?.length ?? 0;
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExporting(true);
    try {
      const html = generatePropertyReportHtml(property);
      const filename = `Rapport_${property.address.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
      await exportReportAsPdf(html, filename);
    } finally {
      setExporting(false);
    }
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
        <View style={styles.navActions}>
          <Pressable
            onPress={() => router.push(`/edit-property?id=${property.id}`)}
            style={styles.iconBtn}
          >
            <Feather name="edit-2" size={19} color={colors.foreground} />
          </Pressable>
          <Pressable
            onPress={handleExport}
            style={styles.iconBtn}
            disabled={exporting}
          >
            <Feather
              name={exporting ? "loader" : "share"}
              size={20}
              color={exporting ? colors.mutedForeground : accentColor}
            />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.iconBtn}>
            <Feather name="trash-2" size={20} color={colors.destructive} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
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
            €{property.price.toLocaleString("nl-NL")}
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

          <View
            style={[
              styles.currentStep,
              { backgroundColor: accentColor + "18", borderRadius: colors.radius },
            ]}
          >
            <View style={[styles.currentStepDot, { backgroundColor: accentColor }]} />
            <Text
              style={[styles.currentStepText, { color: accentColor }]}
              numberOfLines={1}
            >
              {isFinished ? currentLabel : `Stap ${currentIdx + 1}: ${currentLabel}`}
            </Text>
            {isFinished && <Feather name="check-circle" size={14} color={accentColor} />}
          </View>
        </View>

        {/* Tab bar */}
        <View
          style={[
            styles.tabBar,
            { borderBottomColor: colors.border, backgroundColor: colors.background },
          ]}
        >
          <TabButton
            label="Checklist"
            icon="check-square"
            active={activeTab === "checklist"}
            accentColor={accentColor}
            colors={colors}
            onPress={() => setActiveTab("checklist")}
            badge={`${completed}/${total}`}
          />
          <TabButton
            label="Activiteit"
            icon="clock"
            active={activeTab === "activiteit"}
            accentColor={accentColor}
            colors={colors}
            onPress={() => setActiveTab("activiteit")}
            badge={activityCount > 0 ? `${activityCount}` : undefined}
          />
        </View>

        {/* Tab content */}
        {activeTab === "checklist" ? (
          <View style={styles.tabContent}>
            <Text style={[styles.tabHint, { color: colors.mutedForeground }]}>
              Tik op een stap om te voltooien of een notitie toe te voegen
            </Text>
            <ChecklistView
              checklist={property.checklist}
              onToggle={(index) => toggleItem(property.id, index)}
              onAddNote={(index, text) => addNote(property.id, index, text)}
              accentColor={accentColor}
            />
          </View>
        ) : (
          <View style={styles.tabContent}>
            <Text style={[styles.tabHint, { color: colors.mutedForeground }]}>
              Alle acties op chronologische volgorde
            </Text>
            <ActivityLog
              entries={property.activityLog ?? []}
              accentColor={accentColor}
            />
          </View>
        )}

        {/* Archive card */}
        <Pressable
          style={({ pressed }) => [
            styles.exportCard,
            {
              backgroundColor: colors.card,
              borderColor: property.archived ? colors.primary + "40" : colors.border,
              borderRadius: colors.radius,
              opacity: pressed ? 0.8 : 1,
              marginHorizontal: 16,
              marginTop: 10,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            archiveProperty(property.id, !property.archived);
            if (!property.archived) router.back();
          }}
        >
          <View
            style={[
              styles.exportIconWrap,
              {
                backgroundColor: property.archived
                  ? colors.primary + "18"
                  : colors.muted,
                borderRadius: colors.radius - 4,
              },
            ]}
          >
            <Feather
              name={property.archived ? "refresh-ccw" : "archive"}
              size={20}
              color={property.archived ? colors.primary : colors.mutedForeground}
            />
          </View>
          <View style={styles.exportText}>
            <Text style={[styles.exportTitle, { color: colors.foreground }]}>
              {property.archived ? "Dearchiveer woning" : "Archiveer woning"}
            </Text>
            <Text style={[styles.exportSubtitle, { color: colors.mutedForeground }]}>
              {property.archived
                ? "Zet woning terug in de actieve lijst"
                : "Verberg uit de lijst, behoud alle gegevens"}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        {/* Export card */}
        <Pressable
          style={({ pressed }) => [
            styles.exportCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
              opacity: pressed || exporting ? 0.8 : 1,
              marginHorizontal: 16,
              marginTop: 10,
              marginBottom: 8,
            },
          ]}
          onPress={handleExport}
          disabled={exporting}
        >
          <View
            style={[
              styles.exportIconWrap,
              { backgroundColor: accentColor + "18", borderRadius: colors.radius - 4 },
            ]}
          >
            <Feather name={exporting ? "loader" : "file-text"} size={20} color={accentColor} />
          </View>
          <View style={styles.exportText}>
            <Text style={[styles.exportTitle, { color: colors.foreground }]}>
              {exporting ? "Rapport maken..." : "Exporteer rapport"}
            </Text>
            <Text style={[styles.exportSubtitle, { color: colors.mutedForeground }]}>
              Checklist + activiteitenlog als PDF
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

function TabButton({
  label,
  icon,
  active,
  accentColor,
  colors,
  onPress,
  badge,
}: {
  label: string;
  icon: string;
  active: boolean;
  accentColor: string;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <Pressable
      style={[
        styles.tabBtn,
        {
          borderBottomWidth: active ? 2 : 0,
          borderBottomColor: accentColor,
        },
      ]}
      onPress={onPress}
    >
      <Feather
        name={icon as any}
        size={15}
        color={active ? accentColor : colors.mutedForeground}
      />
      <Text
        style={[
          styles.tabBtnText,
          {
            color: active ? accentColor : colors.mutedForeground,
            fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular",
          },
        ]}
      >
        {label}
      </Text>
      {badge && (
        <View
          style={[
            styles.tabBadge,
            {
              backgroundColor: active ? accentColor + "20" : colors.muted,
            },
          ]}
        >
          <Text
            style={[
              styles.tabBadgeText,
              { color: active ? accentColor : colors.mutedForeground },
            ]}
          >
            {badge}
          </Text>
        </View>
      )}
    </Pressable>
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
  iconBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  navActions: { flexDirection: "row", alignItems: "center" },
  navTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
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
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
  },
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
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
  },
  tabBtnText: {
    fontSize: 14,
  },
  tabBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  tabBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  tabContent: {
    paddingTop: 12,
    gap: 8,
  },
  tabHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  exportCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  exportIconWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  exportText: { flex: 1, gap: 2 },
  exportTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  exportSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
