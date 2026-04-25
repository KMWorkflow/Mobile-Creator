import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { SaleStage, STAGES, StageHistory } from "@/context/PropertiesContext";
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

const STAGE_ICONS: Record<SaleStage, string> = {
  Inquiry: "search",
  Viewing: "eye",
  Offer: "tag",
  Survey: "clipboard",
  Conveyancing: "file-text",
  Exchange: "repeat",
  Completion: "check-circle",
};

interface StageTimelineProps {
  currentStage: SaleStage;
  stageHistory: StageHistory[];
  onSelectStage?: (stage: SaleStage) => void;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StageTimeline({
  currentStage,
  stageHistory,
  onSelectStage,
}: StageTimelineProps) {
  const colors = useColors();
  const currentIndex = STAGES.indexOf(currentStage);

  return (
    <View style={styles.container}>
      {STAGES.map((stage, idx) => {
        const isCompleted = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const isFuture = idx > currentIndex;
        const historyEntry = stageHistory.find((h) => h.stage === stage);
        const stageColor = STAGE_COLORS[stage];
        const iconName = STAGE_ICONS[stage] as any;

        return (
          <View key={stage} style={styles.row}>
            <View style={styles.timelineLeft}>
              <View
                style={[
                  styles.circle,
                  {
                    backgroundColor: isCompleted || isCurrent ? stageColor : colors.muted,
                    borderColor: isCurrent ? stageColor : isCompleted ? stageColor : colors.border,
                    borderWidth: isCurrent ? 2 : 1,
                  },
                ]}
              >
                {isCompleted ? (
                  <Feather name="check" size={12} color="#fff" />
                ) : isCurrent ? (
                  <Feather name={iconName} size={12} color="#fff" />
                ) : (
                  <Feather name={iconName} size={12} color={colors.mutedForeground} />
                )}
              </View>
              {idx < STAGES.length - 1 && (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor: isCompleted ? stageColor : colors.border,
                    },
                  ]}
                />
              )}
            </View>

            <View
              style={[
                styles.content,
                {
                  backgroundColor: isCurrent
                    ? stageColor + "12"
                    : isCompleted
                    ? colors.muted
                    : "transparent",
                  borderColor: isCurrent ? stageColor + "40" : colors.border,
                  borderRadius: colors.radius,
                  borderWidth: isCurrent ? 1 : 0,
                  opacity: isFuture ? 0.45 : 1,
                  marginBottom: idx < STAGES.length - 1 ? 0 : 0,
                },
              ]}
            >
              <View style={styles.stageHeader}>
                <Text
                  style={[
                    styles.stageName,
                    {
                      color: isCurrent
                        ? stageColor
                        : isCompleted
                        ? colors.foreground
                        : colors.mutedForeground,
                      fontFamily: isCurrent
                        ? "Inter_700Bold"
                        : "Inter_500Medium",
                    },
                  ]}
                >
                  {stage}
                </Text>
                {historyEntry && (
                  <Text style={[styles.stageDate, { color: colors.mutedForeground }]}>
                    {formatDate(historyEntry.enteredAt)}
                  </Text>
                )}
                {isCurrent && (
                  <View
                    style={[
                      styles.activeDot,
                      { backgroundColor: stageColor },
                    ]}
                  />
                )}
              </View>

              {historyEntry && historyEntry.notes.length > 0 && (
                <View style={styles.notes}>
                  {historyEntry.notes.map((note) => (
                    <View key={note.id} style={styles.noteItem}>
                      <View
                        style={[
                          styles.noteBullet,
                          { backgroundColor: stageColor },
                        ]}
                      />
                      <Text
                        style={[
                          styles.noteText,
                          { color: colors.foreground },
                        ]}
                      >
                        {note.text}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  timelineLeft: {
    alignItems: "center",
    width: 28,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 16,
    marginVertical: 2,
  },
  content: {
    flex: 1,
    padding: 10,
    marginBottom: 4,
  },
  stageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stageName: {
    fontSize: 14,
    flex: 1,
  },
  stageDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  notes: {
    marginTop: 6,
    gap: 4,
  },
  noteItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingLeft: 4,
  },
  noteBullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 5,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
});
