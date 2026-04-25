import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ChecklistItem } from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

interface ChecklistViewProps {
  checklist: ChecklistItem[];
  onToggle: (index: number) => void;
  onAddNote: (index: number, text: string) => void;
  accentColor: string;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ChecklistView({
  checklist,
  onToggle,
  onAddNote,
  accentColor,
}: ChecklistViewProps) {
  const colors = useColors();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [noteInputIndex, setNoteInputIndex] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");

  function handleToggle(index: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(index);
  }

  function handleAddNote(index: number) {
    if (!noteText.trim()) return;
    onAddNote(index, noteText.trim());
    setNoteText("");
    setNoteInputIndex(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  return (
    <View style={styles.container}>
      {checklist.map((item, idx) => {
        const isExpanded = expandedIndex === idx;
        const isAddingNote = noteInputIndex === idx;
        const hasNotes = item.notes.length > 0;

        return (
          <View
            key={item.index}
            style={[
              styles.row,
              {
                backgroundColor: item.completed
                  ? accentColor + "0a"
                  : colors.card,
                borderColor: item.completed
                  ? accentColor + "30"
                  : colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <Pressable
              style={styles.mainRow}
              onPress={() => {
                setExpandedIndex(isExpanded ? null : idx);
              }}
            >
              <Pressable
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: item.completed ? accentColor : "transparent",
                    borderColor: item.completed ? accentColor : colors.border,
                    borderRadius: 6,
                  },
                ]}
                onPress={() => handleToggle(item.index)}
                hitSlop={8}
              >
                {item.completed && (
                  <Feather name="check" size={13} color="#fff" />
                )}
              </Pressable>

              <View style={styles.labelArea}>
                <View style={styles.labelRow}>
                  <Text
                    style={[
                      styles.stepNumber,
                      { color: item.completed ? accentColor : colors.mutedForeground },
                    ]}
                  >
                    {item.index + 1}.
                  </Text>
                  <Text
                    style={[
                      styles.label,
                      {
                        color: item.completed
                          ? colors.mutedForeground
                          : colors.foreground,
                        textDecorationLine: item.completed
                          ? "line-through"
                          : "none",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
                {item.completed && item.completedAt ? (
                  <Text style={[styles.completedDate, { color: accentColor }]}>
                    {formatDate(item.completedAt)}
                  </Text>
                ) : null}
              </View>

              <View style={styles.rowActions}>
                {hasNotes && (
                  <View style={[styles.noteCount, { backgroundColor: accentColor + "20" }]}>
                    <Text style={[styles.noteCountText, { color: accentColor }]}>
                      {item.notes.length}
                    </Text>
                  </View>
                )}
                <Feather
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={14}
                  color={colors.mutedForeground}
                />
              </View>
            </Pressable>

            {isExpanded && (
              <View
                style={[
                  styles.expanded,
                  { borderTopColor: colors.border },
                ]}
              >
                {item.notes.map((note) => (
                  <View key={note.id} style={styles.noteItem}>
                    <View
                      style={[styles.noteBullet, { backgroundColor: accentColor }]}
                    />
                    <View style={styles.noteContent}>
                      <Text style={[styles.noteText, { color: colors.foreground }]}>
                        {note.text}
                      </Text>
                      <Text style={[styles.noteDate, { color: colors.mutedForeground }]}>
                        {formatDate(note.createdAt)}
                      </Text>
                    </View>
                  </View>
                ))}

                {isAddingNote ? (
                  <View style={styles.noteInputRow}>
                    <TextInput
                      style={[
                        styles.noteInput,
                        {
                          color: colors.foreground,
                          borderColor: accentColor,
                          borderRadius: colors.radius - 4,
                        },
                      ]}
                      placeholder="Voeg een notitie toe..."
                      placeholderTextColor={colors.mutedForeground}
                      value={noteText}
                      onChangeText={setNoteText}
                      autoFocus
                      multiline
                    />
                    <View style={styles.noteInputActions}>
                      <Pressable
                        onPress={() => {
                          setNoteInputIndex(null);
                          setNoteText("");
                        }}
                        style={styles.cancelBtn}
                      >
                        <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
                          Annuleer
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => handleAddNote(idx)}
                        style={[
                          styles.saveBtn,
                          {
                            backgroundColor: noteText.trim()
                              ? accentColor
                              : colors.muted,
                            borderRadius: colors.radius - 4,
                          },
                        ]}
                        disabled={!noteText.trim()}
                      >
                        <Text
                          style={[
                            styles.saveBtnText,
                            {
                              color: noteText.trim()
                                ? "#fff"
                                : colors.mutedForeground,
                            },
                          ]}
                        >
                          Opslaan
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    style={styles.addNoteBtn}
                    onPress={() => {
                      setNoteInputIndex(idx);
                      setNoteText("");
                    }}
                  >
                    <Feather name="plus" size={13} color={accentColor} />
                    <Text style={[styles.addNoteText, { color: accentColor }]}>
                      Notitie toevoegen
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 6,
  },
  row: {
    borderWidth: 1,
    overflow: "hidden",
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  labelArea: {
    flex: 1,
    gap: 2,
  },
  labelRow: {
    flexDirection: "row",
    gap: 4,
    alignItems: "flex-start",
  },
  stepNumber: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    marginTop: 1,
    minWidth: 20,
  },
  label: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  completedDate: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginLeft: 24,
  },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  noteCount: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  noteCountText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  expanded: {
    borderTopWidth: 1,
    padding: 12,
    gap: 8,
  },
  noteItem: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
  },
  noteBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 5,
    flexShrink: 0,
  },
  noteContent: {
    flex: 1,
    gap: 2,
  },
  noteText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  noteDate: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
  noteInputRow: {
    gap: 8,
  },
  noteInput: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    padding: 10,
    minHeight: 60,
  },
  noteInputActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  cancelText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  saveBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  addNoteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
  },
  addNoteText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
