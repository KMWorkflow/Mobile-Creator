import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Property, STAGES, SaleStage } from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

const STAGE_COLORS: Record<SaleStage, string> = {
  Inquiry: "#6366f1",
  Viewing: "#8b5cf6",
  Offer: "#f59e0b",
  Survey: "#0ea5e9",
  Conveyancing: "#06b6d4",
  Exchange: "#10b981",
  Completion: "#22c55e",
};

const PROPERTY_BG_COLORS = [
  "#dbeafe",
  "#d1fae5",
  "#fef3c7",
  "#fce7f3",
  "#ede9fe",
  "#cffafe",
  "#f0fdf4",
  "#fef9c3",
];

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const colors = useColors();
  const stageColor = STAGE_COLORS[property.currentStage];
  const stageIndex = STAGES.indexOf(property.currentStage);
  const progress = (stageIndex + 1) / STAGES.length;
  const bgColor = PROPERTY_BG_COLORS[property.imageIndex % PROPERTY_BG_COLORS.length];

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
      <View style={[styles.imageArea, { backgroundColor: bgColor, borderRadius: colors.radius - 2 }]}>
        <Feather name="home" size={32} color={stageColor} />
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text
            style={[styles.address, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {property.address}
          </Text>
          <View style={[styles.stageBadge, { backgroundColor: stageColor + "22" }]}>
            <Text style={[styles.stageText, { color: stageColor }]}>
              {property.currentStage}
            </Text>
          </View>
        </View>

        <Text style={[styles.price, { color: colors.primary }]}>
          £{property.price.toLocaleString()}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="briefcase" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {property.bedrooms} bed
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="droplet" size={12} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {property.bathrooms} bath
            </Text>
          </View>
          {property.agentName ? (
            <View style={styles.metaItem}>
              <Feather name="user" size={12} color={colors.mutedForeground} />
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
          <View
            style={[
              styles.progressBar,
              { backgroundColor: colors.muted },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%` as any,
                  backgroundColor: stageColor,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
            {stageIndex + 1}/{STAGES.length}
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
    width: 76,
    alignItems: "center",
    justifyContent: "center",
    margin: 12,
  },
  content: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 14,
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  address: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  stageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  stageText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  price: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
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
    fontSize: 12,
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
    minWidth: 24,
    textAlign: "right",
  },
});
