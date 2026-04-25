import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ActivityEntry } from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

interface ActivityLogProps {
  entries: ActivityEntry[];
  accentColor: string;
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("nl-NL", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date} om ${time}`;
}

function groupByDate(entries: ActivityEntry[]): { date: string; items: ActivityEntry[] }[] {
  const map = new Map<string, ActivityEntry[]>();
  for (const entry of entries) {
    const d = new Date(entry.createdAt).toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    if (!map.has(d)) map.set(d, []);
    map.get(d)!.push(entry);
  }
  return Array.from(map.entries()).map(([date, items]) => ({ date, items }));
}

const ENTRY_CONFIG: Record<
  ActivityEntry["type"],
  { icon: string; color: (accent: string) => string; label: (e: ActivityEntry) => string }
> = {
  step_completed: {
    icon: "check-circle",
    color: (accent) => "#10b981",
    label: (e) => `Stap ${e.itemIndex + 1} afgerond`,
  },
  step_uncompleted: {
    icon: "circle",
    color: () => "#94a3b8",
    label: (e) => `Stap ${e.itemIndex + 1} als onvoltooid gemarkeerd`,
  },
  note_added: {
    icon: "edit-3",
    color: (accent) => accent,
    label: (e) => `Notitie toegevoegd bij stap ${e.itemIndex + 1}`,
  },
};

export function ActivityLog({ entries, accentColor }: ActivityLogProps) {
  const colors = useColors();

  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Feather name="clock" size={40} color={colors.mutedForeground} />
        <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
          Nog geen activiteit
        </Text>
        <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
          Activiteit verschijnt hier zodra je stappen voltooit of notities toevoegt
        </Text>
      </View>
    );
  }

  const reversed = [...entries].reverse();
  const groups = groupByDate(reversed);

  return (
    <View style={styles.container}>
      {groups.map((group) => (
        <View key={group.date} style={styles.group}>
          <Text style={[styles.dateHeader, { color: colors.mutedForeground }]}>
            {group.date}
          </Text>
          <View style={styles.groupEntries}>
            {group.items.map((entry, idx) => {
              const cfg = ENTRY_CONFIG[entry.type];
              const iconColor = cfg.color(accentColor);
              const isLast = idx === group.items.length - 1;

              return (
                <View key={entry.id} style={styles.entryRow}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: iconColor + "18" },
                      ]}
                    >
                      <Feather name={cfg.icon as any} size={13} color={iconColor} />
                    </View>
                    {!isLast && (
                      <View style={[styles.connector, { backgroundColor: colors.border }]} />
                    )}
                  </View>

                  <View
                    style={[
                      styles.entryCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        borderRadius: colors.radius - 2,
                        marginBottom: isLast ? 0 : 6,
                      },
                    ]}
                  >
                    <View style={styles.entryTop}>
                      <Text style={[styles.entryLabel, { color: colors.foreground }]}>
                        {cfg.label(entry)}
                      </Text>
                      <Text style={[styles.entryTime, { color: colors.mutedForeground }]}>
                        {new Date(entry.createdAt).toLocaleTimeString("nl-NL", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>

                    <Text
                      style={[styles.entryStepName, { color: colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {entry.itemLabel}
                    </Text>

                    {entry.type === "note_added" && entry.text && (
                      <View
                        style={[
                          styles.noteBox,
                          {
                            backgroundColor: accentColor + "10",
                            borderLeftColor: accentColor,
                            borderRadius: 4,
                          },
                        ]}
                      >
                        <Text style={[styles.noteText, { color: colors.foreground }]}>
                          {entry.text}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 20,
    paddingBottom: 8,
  },
  empty: {
    alignItems: "center",
    paddingTop: 56,
    paddingHorizontal: 40,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 19,
  },
  group: {
    gap: 10,
  },
  dateHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginLeft: 36,
  },
  groupEntries: {
    gap: 0,
  },
  entryRow: {
    flexDirection: "row",
    gap: 10,
  },
  timelineLeft: {
    alignItems: "center",
    width: 26,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 8,
    marginVertical: 2,
  },
  entryCard: {
    flex: 1,
    borderWidth: 1,
    padding: 10,
    gap: 3,
    marginBottom: 6,
  },
  entryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  entryLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  entryTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    flexShrink: 0,
  },
  entryStepName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  noteBox: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderLeftWidth: 2,
  },
  noteText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
});
