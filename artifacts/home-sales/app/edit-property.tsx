import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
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

import { useProperties } from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

export default function EditPropertyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProperty, updateProperty } = useProperties();

  const property = getProperty(id ?? "");

  const [address, setAddress] = useState(property?.address ?? "");
  const [price, setPrice] = useState(property?.price?.toString() ?? "");
  const [bedrooms, setBedrooms] = useState(property?.bedrooms?.toString() ?? "");
  const [bathrooms, setBathrooms] = useState(property?.bathrooms?.toString() ?? "");
  const [agentName, setAgentName] = useState(property?.agentName ?? "");
  const [agentPhone, setAgentPhone] = useState(property?.agentPhone ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!property) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>
          Woning niet gevonden
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>
            Terug
          </Text>
        </Pressable>
      </View>
    );
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!address.trim()) e.address = "Adres is verplicht";
    if (!price.trim() || isNaN(Number(price.replace(/[.,]/g, "")))) {
      e.price = "Geldige prijs is verplicht";
    }
    if (!bedrooms || isNaN(Number(bedrooms)) || Number(bedrooms) < 1) {
      e.bedrooms = "Vul een geldig aantal slaapkamers in";
    }
    if (!bathrooms || isNaN(Number(bathrooms)) || Number(bathrooms) < 1) {
      e.bathrooms = "Vul een geldig aantal badkamers in";
    }
    return e;
  }

  function handleSave() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProperty(id!, {
      address: address.trim(),
      price: Number(price.replace(/[.,]/g, "")),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      agentName: agentName.trim(),
      agentPhone: agentPhone.trim(),
    });
    router.back();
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
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>
          Woning bewerken
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.form,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Section label="Woninggegevens">
          <Field
            label="Adres"
            value={address}
            onChangeText={(v) => { setAddress(v); setErrors((e) => ({ ...e, address: "" })); }}
            placeholder="bijv. Eikenlaan 14, Utrecht"
            error={errors.address}
            colors={colors}
          />
          <Field
            label="Vraagprijs (€)"
            value={price}
            onChangeText={(v) => { setPrice(v); setErrors((e) => ({ ...e, price: "" })); }}
            placeholder="bijv. 350000"
            keyboardType="numeric"
            error={errors.price}
            colors={colors}
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field
                label="Slaapkamers"
                value={bedrooms}
                onChangeText={(v) => { setBedrooms(v); setErrors((e) => ({ ...e, bedrooms: "" })); }}
                placeholder="3"
                keyboardType="numeric"
                error={errors.bedrooms}
                colors={colors}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Badkamers"
                value={bathrooms}
                onChangeText={(v) => { setBathrooms(v); setErrors((e) => ({ ...e, bathrooms: "" })); }}
                placeholder="1"
                keyboardType="numeric"
                error={errors.bathrooms}
                colors={colors}
              />
            </View>
          </View>
        </Section>

        <Section label="Makelaarsgegevens (optioneel)">
          <Field
            label="Naam makelaar"
            value={agentName}
            onChangeText={setAgentName}
            placeholder="bijv. Sarah de Jong"
            colors={colors}
          />
          <Field
            label="Telefoon makelaar"
            value={agentPhone}
            onChangeText={setAgentPhone}
            placeholder="bijv. 06 1234 5678"
            keyboardType="phone-pad"
            colors={colors}
          />
        </Section>

        <Pressable
          style={({ pressed }) => [
            styles.submitBtn,
            {
              backgroundColor: colors.primary,
              borderRadius: colors.radius,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
          onPress={handleSave}
        >
          <Feather name="save" size={18} color="#fff" />
          <Text style={styles.submitText}>Wijzigingen opslaan</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        {label.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  error,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "phone-pad";
  error?: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        style={[
          styles.fieldInput,
          {
            color: colors.foreground,
            borderBottomColor: error ? colors.destructive : colors.border,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType ?? "default"}
      />
      {error ? (
        <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_500Medium" },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  navTitle: { flex: 1, textAlign: "center", fontSize: 17, fontFamily: "Inter_600SemiBold" },
  form: { padding: 16, gap: 16 },
  row: { flexDirection: "row", gap: 12 },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginLeft: 4,
  },
  sectionCard: { borderWidth: 1, paddingHorizontal: 14, overflow: "hidden" },
  field: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 2,
  },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  fieldInput: { fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 2 },
  errorText: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    marginTop: 4,
  },
  submitText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
