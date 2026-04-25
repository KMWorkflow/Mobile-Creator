import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Property,
  getCompletedCount,
  getCurrentItemIndex,
  CHECKLIST_LABELS,
} from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

const PROPERTY_BG_COLORS = [
  "#dbeafe",
  "#d1fae5",
  "#fef3c7",
  "#fce7f3",
  "#ede9fe",
  "#cffafe",
  "#f0fdf4",
  "#fef9c3",
  "#edddf5",
  "#f3ffd6",
  "#dff4ff",
  "#f3ffcc",
  "#e8e7ea",
];

const PROPERTY_ICON_COLORS = [
  "#1d4ed8",
  "#059669",
  "#d97706",
  "#db2777",
  "#7c3aed",
  "#0891b2",
  "#16a34a",
  "#ca8a04",
  "#603073",
  "#99bb00",
  "#4ab8d4",
  "#99bb00",
  "#332d39",
];

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const colors = useColors();
  const total = CHECKLIST_LABELS.length;
  const completed = getCompletedCount(property.checklist);
  const currentIdx = getCurrentItemIndex(property.checklist);
  const progress = completed / total;
  const isFinished = completed === total;
  const bgColor = PROPERTY_BG_COLORS[property.imageIndex % PROPERTY_BG_COLORS.length];
  const iconColor = PROPERTY_ICON_COLORS[property.imageIndex % PROPERTY_ICON_COLORS.length];

  const currentLabel = isFinished
    ? "Voltooid"
    : CHECKLIST_LABELS[currentIdx];

  const statusColor = isFinished ? "#22c55e" : iconColor;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
      onPress={() => router.push(`/property/${property.id}`)}
    >
      <View
        style={[
          styles.imageArea,
          { backgroundColor: bgColor, borderRadius: colors.radius - 2 },
        ]}
      >
        <Feather name={isFinished ? "check-circle" : "home"} size={28} color={statusColor} />
        <Text style={[styles.stepCount, { color: statusColor }]}>
          {completed}/{total}
        </Text>
      </View>

      <View style={styles.content}>
        <Text
          style={[styles.address, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {property.address}
        </Text>

        <Text style={[styles.price, { color: colors.primary }]}>
          €{property.price.toLocaleString("nl-NL")}
        </Text>

        <View
          style={[
            styles.stepBadge,
            { backgroundColor: statusColor + "18", borderRadius: 6 },
          ]}
        >
          <View style={[styles.stepDot, { backgroundColor: statusColor }]} />
          <Text
            style={[styles.stepLabel, { color: statusColor }]}
            numberOfLines={1}
          >
            {currentLabel}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="briefcase" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {property.bedrooms} bed
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="droplet" size={11} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {property.bathrooms} bath
            </Text>
          </View>
          {property.agentName ? (
            <View style={styles.metaItem}>
              <Feather name="user" size={11} color={colors.mutedForeground} />
              <Text
                style={[styles.metaText, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {property.agentName}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%` as any,
                  backgroundColor: statusColor,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  imageArea: {
    width: 72,
    alignItems: "center",
    justifyContent: "center",
    margin: 12,
    gap: 4,
  },
  stepCount: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 14,
    gap: 4,
  },
  address: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  price: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  stepBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  stepLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    maxWidth: 200,
  },
  metaRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    minWidth: 30,
    textAlign: "right",
  },
});
