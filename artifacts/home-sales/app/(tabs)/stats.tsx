import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CHECKLIST_LABELS,
  getCompletedCount,
  useProperties,
} from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

const TOTAL_STEPS = CHECKLIST_LABELS.length;

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { properties } = useProperties();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const active = properties.filter((p) => !p.archived);
  const archived = properties.filter((p) => p.archived);
  const completed = active.filter((p) => getCompletedCount(p.checklist) === TOTAL_STEPS);
  const inProgress = active.filter((p) => {
    const c = getCompletedCount(p.checklist);
    return c > 0 && c < TOTAL_STEPS;
  });
  const notStarted = active.filter((p) => getCompletedCount(p.checklist) === 0);

  const avgCompletion =
    active.length === 0
      ? 0
      : Math.round(
          active.reduce((sum, p) => sum + getCompletedCount(p.checklist), 0) /
            (active.length * TOTAL_STEPS) *
            100
        );

  const totalStepsCompleted = properties.reduce(
    (sum, p) => sum + getCompletedCount(p.checklist),
    0
  );
  const totalActivities = properties.reduce(
    (sum, p) => sum + (p.activityLog?.length ?? 0),
    0
  );

  const stepCompletionCounts = CHECKLIST_LABELS.map((label, i) => ({
    label,
    index: i,
    count: properties.filter((p) => p.checklist[i]?.completed).length,
  }));

  const topCompleted = [...stepCompletionCounts]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .filter((s) => s.count > 0);

  const topPending = [...stepCompletionCounts]
    .filter((s) => s.count < properties.length && properties.length > 0)
    .sort((a, b) => a.count - b.count)
    .slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Statistieken</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Overzicht van alle woningen
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 100 : 120) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {properties.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="bar-chart-2" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Nog geen data
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Voeg woningen toe om statistieken te zien
            </Text>
          </View>
        ) : (
          <>
            <SectionLabel label="Woningen" colors={colors} />
            <View style={styles.statGrid}>
              <StatCard
                value={active.length}
                label="Actief"
                icon="home"
                color={colors.primary}
                colors={colors}
              />
              <StatCard
                value={inProgress.length}
                label="Bezig"
                icon="loader"
                color="#f59e0b"
                colors={colors}
              />
              <StatCard
                value={completed.length}
                label="Voltooid"
                icon="check-circle"
                color="#10b981"
                colors={colors}
              />
              <StatCard
                value={archived.length}
                label="Archief"
                icon="archive"
                color={colors.mutedForeground}
                colors={colors}
              />
            </View>

            <SectionLabel label="Voortgang" colors={colors} />
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <View style={styles.progressRow}>
                <Text style={[styles.progressLabel, { color: colors.foreground }]}>
                  Gemiddelde voltooiing
                </Text>
                <Text style={[styles.progressValue, { color: colors.primary }]}>
                  {avgCompletion}%
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${avgCompletion}%` as any,
                      backgroundColor: avgCompletion === 100 ? "#10b981" : colors.primary,
                    },
                  ]}
                />
              </View>
              <View style={styles.progressMeta}>
                <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                  {totalStepsCompleted} stappen voltooid
                </Text>
                <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                  {totalActivities} activiteiten
                </Text>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={styles.breakdownRow}>
                <BreakdownItem
                  label="Niet gestart"
                  count={notStarted.length}
                  total={active.length}
                  color={colors.mutedForeground}
                  colors={colors}
                />
                <BreakdownItem
                  label="Bezig"
                  count={inProgress.length}
                  total={active.length}
                  color="#f59e0b"
                  colors={colors}
                />
                <BreakdownItem
                  label="Voltooid"
                  count={completed.length}
                  total={active.length}
                  color="#10b981"
                  colors={colors}
                />
              </View>
            </View>

            {topCompleted.length > 0 && (
              <>
                <SectionLabel label="Meest voltooide stappen" colors={colors} />
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  {topCompleted.map((step, i) => (
                    <StepRow
                      key={step.index}
                      step={step}
                      total={properties.length}
                      color="#10b981"
                      colors={colors}
                      last={i === topCompleted.length - 1}
                    />
                  ))}
                </View>
              </>
            )}

            {topPending.length > 0 && properties.length > 0 && (
              <>
                <SectionLabel label="Minst voltooide stappen" colors={colors} />
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                >
                  {topPending.map((step, i) => (
                    <StepRow
                      key={step.index}
                      step={step}
                      total={properties.length}
                      color="#f59e0b"
                      colors={colors}
                      last={i === topPending.length - 1}
                    />
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function SectionLabel({ label, colors }: { label: string; colors: ReturnType<typeof useColors> }) {
  return (
    <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
      {label.toUpperCase()}
    </Text>
  );
}

function StatCard({
  value,
  label,
  icon,
  color,
  colors,
}: {
  value: number;
  label: string;
  icon: string;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={[styles.statIconWrap, { backgroundColor: color + "18" }]}>
        <Feather name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function BreakdownItem({
  label,
  count,
  total,
  color,
  colors,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <View style={styles.breakdownItem}>
      <View style={[styles.breakdownDot, { backgroundColor: color }]} />
      <Text style={[styles.breakdownCount, { color: colors.foreground }]}>{count}</Text>
      <Text style={[styles.breakdownLabel, { color: colors.mutedForeground }]}>
        {label} ({pct}%)
      </Text>
    </View>
  );
}

function StepRow({
  step,
  total,
  color,
  colors,
  last,
}: {
  step: { label: string; index: number; count: number };
  total: number;
  color: string;
  colors: ReturnType<typeof useColors>;
  last: boolean;
}) {
  const pct = total === 0 ? 0 : Math.round((step.count / total) * 100);
  return (
    <View style={[styles.stepRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <Text style={[styles.stepIndex, { color: colors.mutedForeground }]}>
        {step.index + 1}.
      </Text>
      <View style={styles.stepContent}>
        <Text style={[styles.stepLabel, { color: colors.foreground }]} numberOfLines={1}>
          {step.label}
        </Text>
        <View style={[styles.stepTrack, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.stepFill,
              { width: `${pct}%` as any, backgroundColor: color },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.stepCount, { color }]}>
        {step.count}/{total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 2,
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  scroll: { padding: 16, gap: 8 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginTop: 8,
    marginBottom: 4,
    marginLeft: 2,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: "44%",
    borderWidth: 1,
    padding: 14,
    gap: 6,
    alignItems: "flex-start",
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 26, fontFamily: "Inter_700Bold", lineHeight: 30 },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  progressValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 4 },
  progressMeta: { flexDirection: "row", justifyContent: "space-between" },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  divider: { height: 1 },
  breakdownRow: { flexDirection: "row", justifyContent: "space-around", flexWrap: "wrap", gap: 8 },
  breakdownItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  breakdownDot: { width: 8, height: 8, borderRadius: 4 },
  breakdownCount: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  breakdownLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 8,
  },
  stepIndex: { fontSize: 12, fontFamily: "Inter_500Medium", width: 24, textAlign: "right" },
  stepContent: { flex: 1, gap: 4 },
  stepLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  stepTrack: { height: 4, borderRadius: 2, overflow: "hidden" },
  stepFill: { height: "100%", borderRadius: 2 },
  stepCount: { fontSize: 12, fontFamily: "Inter_600SemiBold", width: 36, textAlign: "right" },
});
