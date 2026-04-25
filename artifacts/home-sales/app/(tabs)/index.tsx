import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PropertyCard } from "@/components/PropertyCard";
import {
  getCompletedCount,
  CHECKLIST_LABELS,
  useProperties,
} from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

type Filter = "Alle" | "Bezig" | "Voltooid" | "Archief";
const FILTERS: Filter[] = ["Alle", "Bezig", "Voltooid", "Archief"];

export default function PropertiesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { properties } = useProperties();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("Alle");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const total = CHECKLIST_LABELS.length;

  const activeProperties = properties.filter((p) => !p.archived);
  const archivedProperties = properties.filter((p) => p.archived);

  const filtered = (filter === "Archief" ? archivedProperties : activeProperties).filter((p) => {
    const completed = getCompletedCount(p.checklist);
    const matchSearch =
      search.length === 0 ||
      p.address.toLowerCase().includes(search.toLowerCase()) ||
      p.agentName.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "Alle" ||
      filter === "Archief" ||
      (filter === "Voltooid" && completed === total) ||
      (filter === "Bezig" && completed < total);
    return matchSearch && matchFilter;
  });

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
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Woningen</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {activeProperties.length} {activeProperties.length === 1 ? "woning" : "woningen"}
              {archivedProperties.length > 0 ? ` · ${archivedProperties.length} gearchiveerd` : ""}
            </Text>
          </View>
          <Pressable
            style={[
              styles.addButton,
              { backgroundColor: colors.primary, borderRadius: colors.radius },
            ]}
            onPress={() => router.push("/add-property")}
          >
            <Feather name="plus" size={20} color="#fff" />
          </Pressable>
        </View>

        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.muted,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Zoek op adres of makelaar..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.muted,
                    borderRadius: 20,
                    borderColor: active ? colors.primary : colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setFilter(f)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 100),
          },
        ]}
        scrollEnabled={!!filtered.length}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <PropertyCard property={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather
              name={filter === "Archief" ? "archive" : "home"}
              size={48}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {filter === "Archief"
                ? "Geen gearchiveerde woningen"
                : activeProperties.length === 0
                ? "Nog geen woningen"
                : "Geen resultaten"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              {filter === "Archief"
                ? "Gearchiveerde woningen verschijnen hier"
                : activeProperties.length === 0
                ? "Tik op + om een woning toe te voegen"
                : "Pas je zoekopdracht of filter aan"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 1 },
  addButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  filterRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  list: { paddingTop: 10 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
