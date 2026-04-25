import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StageTimeline } from "@/components/StageTimeline";
import { SaleStage, STAGES, useProperties } from "@/context/PropertiesContext";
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

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getProperty, updateStage, addNote, deleteProperty } = useProperties();
  const property = getProperty(id ?? "");

  const [noteText, setNoteText] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [showStageSheet, setShowStageSheet] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!property) {
    return (
      <View
        style={[
          styles.notFound,
          { backgroundColor: colors.background, paddingTop: topPad + 20 },
        ]}
      >
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>
          Property not found
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  const stageColor = STAGE_COLORS[property.currentStage];
  const stageIndex = STAGES.indexOf(property.currentStage);
  const progress = (stageIndex + 1) / STAGES.length;

  function handleAdvanceStage() {
    if (stageIndex < STAGES.length - 1) {
      const next = STAGES[stageIndex + 1];
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      updateStage(property.id, next);
    }
  }

  function handleAddNote() {
    if (!noteText.trim()) return;
    addNote(property.id, property.currentStage, noteText.trim());
    setNoteText("");
    setShowNoteInput(false);
    Haptics.selectionAsync();
  }

  function handleDelete() {
    Alert.alert(
      "Delete Property",
      `Remove ${property.address} from your list?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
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
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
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
        <Text
          style={[styles.navTitle, { color: colors.foreground }]}
          numberOfLines={1}
        >
          Property Details
        </Text>
        <Pressable onPress={handleDelete} style={styles.iconBtn}>
          <Feather name="trash-2" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingBottom:
              insets.bottom + (Platform.OS === "web" ? 34 : 100),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: stageColor + "18", borderBottomColor: colors.border },
          ]}
        >
          <View style={[styles.stageIcon, { backgroundColor: stageColor + "25" }]}>
            <Feather name="home" size={28} color={stageColor} />
          </View>
          <Text style={[styles.address, { color: colors.foreground }]}>
            {property.address}
          </Text>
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

          <View style={styles.progressRow}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: stageColor + "30" },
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
            <Text style={[styles.progressLabel, { color: stageColor }]}>
              Stage {stageIndex + 1} of {STAGES.length}
            </Text>
          </View>

          <View style={styles.currentStageRow}>
            <View
              style={[
                styles.stageBadgeLarge,
                { backgroundColor: stageColor + "22" },
              ]}
            >
              <View
                style={[styles.stageDot, { backgroundColor: stageColor }]}
              />
              <Text
                style={[styles.stageBadgeText, { color: stageColor }]}
              >
                {property.currentStage}
              </Text>
            </View>

            {stageIndex < STAGES.length - 1 && (
              <Pressable
                style={({ pressed }) => [
                  styles.advanceBtn,
                  {
                    backgroundColor: stageColor,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                onPress={handleAdvanceStage}
              >
                <Feather name="arrow-right" size={14} color="#fff" />
                <Text style={styles.advanceBtnText}>
                  Move to {STAGES[stageIndex + 1]}
                </Text>
              </Pressable>
            )}
            {stageIndex === STAGES.length - 1 && (
              <View
                style={[
                  styles.completedBadge,
                  {
                    backgroundColor: "#22c55e22",
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather name="check-circle" size={14} color="#22c55e" />
                <Text style={[styles.advanceBtnText, { color: "#22c55e" }]}>
                  Sale Complete
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Progress Timeline
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.noteToggleBtn,
              {
                backgroundColor: showNoteInput ? colors.muted : colors.primary + "18",
                borderRadius: 20,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            onPress={() => {
              setShowNoteInput(!showNoteInput);
              Haptics.selectionAsync();
            }}
          >
            <Feather
              name={showNoteInput ? "x" : "edit-3"}
              size={14}
              color={showNoteInput ? colors.mutedForeground : colors.primary}
            />
            <Text
              style={[
                styles.noteToggleText,
                {
                  color: showNoteInput
                    ? colors.mutedForeground
                    : colors.primary,
                },
              ]}
            >
              {showNoteInput ? "Cancel" : "Add Note"}
            </Text>
          </Pressable>
        </View>

        {showNoteInput && (
          <View
            style={[
              styles.noteInputBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
                marginHorizontal: 16,
                marginBottom: 12,
              },
            ]}
          >
            <TextInput
              style={[styles.noteInput, { color: colors.foreground }]}
              placeholder={`Note for ${property.currentStage} stage...`}
              placeholderTextColor={colors.mutedForeground}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              autoFocus
            />
            <Pressable
              style={({ pressed }) => [
                styles.noteSubmitBtn,
                {
                  backgroundColor: noteText.trim()
                    ? stageColor
                    : colors.muted,
                  borderRadius: colors.radius - 4,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              onPress={handleAddNote}
              disabled={!noteText.trim()}
            >
              <Feather
                name="check"
                size={16}
                color={noteText.trim() ? "#fff" : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.noteSubmitText,
                  {
                    color: noteText.trim() ? "#fff" : colors.mutedForeground,
                  },
                ]}
              >
                Save Note
              </Text>
            </Pressable>
          </View>
        )}

        <StageTimeline
          currentStage={property.currentStage}
          stageHistory={property.stageHistory}
        />

        <Pressable
          style={({ pressed }) => [
            styles.changeStageBtn,
            {
              borderColor: colors.border,
              borderRadius: colors.radius,
              opacity: pressed ? 0.8 : 1,
              marginHorizontal: 16,
              marginTop: 20,
            },
          ]}
          onPress={() => setShowStageSheet(true)}
        >
          <Feather name="sliders" size={16} color={colors.mutedForeground} />
          <Text style={[styles.changeStageText, { color: colors.mutedForeground }]}>
            Change Stage Manually
          </Text>
        </Pressable>
      </ScrollView>

      {showStageSheet && (
        <Pressable
          style={styles.overlay}
          onPress={() => setShowStageSheet(false)}
        >
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
              },
            ]}
          >
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
              Select Stage
            </Text>
            {STAGES.map((stage) => {
              const active = property.currentStage === stage;
              const sc = STAGE_COLORS[stage];
              return (
                <Pressable
                  key={stage}
                  style={[
                    styles.sheetStageRow,
                    {
                      backgroundColor: active ? sc + "15" : "transparent",
                      borderRadius: colors.radius,
                    },
                  ]}
                  onPress={() => {
                    updateStage(property.id, stage);
                    Haptics.selectionAsync();
                    setShowStageSheet(false);
                  }}
                >
                  <View style={[styles.sheetDot, { backgroundColor: sc }]} />
                  <Text
                    style={[
                      styles.sheetStageText,
                      {
                        color: active ? sc : colors.foreground,
                        fontFamily: active
                          ? "Inter_700Bold"
                          : "Inter_400Regular",
                      },
                    ]}
                  >
                    {stage}
                  </Text>
                  {active && (
                    <Feather name="check" size={16} color={sc} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      )}
    </KeyboardAvoidingView>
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
    <View
      style={[
        styles.metaBadge,
        { backgroundColor: colors.muted, borderRadius: 20 },
      ]}
    >
      <Feather name={icon as any} size={12} color={colors.mutedForeground} />
      <Text style={[styles.metaBadgeText, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_500Medium",
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  scroll: {
    paddingTop: 0,
  },
  hero: {
    padding: 20,
    paddingBottom: 18,
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
  },
  stageIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  address: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  price: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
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
  metaBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  progressRow: {
    width: "100%",
    gap: 6,
    alignItems: "center",
  },
  progressBar: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  currentStageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  stageBadgeLarge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stageBadgeText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  advanceBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  advanceBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  completedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  noteToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  noteToggleText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  noteInputBox: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  noteInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 56,
  },
  noteSubmitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
  },
  noteSubmitText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  changeStageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    borderWidth: 1,
    justifyContent: "center",
  },
  changeStageText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    padding: 16,
    paddingTop: 10,
    gap: 2,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e2e8f0",
    alignSelf: "center",
    marginBottom: 10,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
    paddingLeft: 4,
  },
  sheetStageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  sheetDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sheetStageText: {
    flex: 1,
    fontSize: 15,
  },
});
