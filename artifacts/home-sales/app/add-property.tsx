import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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

import { SaleStage, STAGES, useProperties } from "@/context/PropertiesContext";
import { useColors } from "@/hooks/useColors";

export default function AddPropertyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addProperty } = useProperties();

  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("1");
  const [agentName, setAgentName] = useState("");
  const [agentPhone, setAgentPhone] = useState("");
  const [currentStage, setCurrentStage] = useState<SaleStage>("Inquiry");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!address.trim()) e.address = "Address is required";
    if (!price.trim() || isNaN(Number(price.replace(/,/g, "")))) {
      e.price = "Valid price is required";
    }
    if (!bedrooms || isNaN(Number(bedrooms)) || Number(bedrooms) < 1) {
      e.bedrooms = "Enter valid bedrooms";
    }
    if (!bathrooms || isNaN(Number(bathrooms)) || Number(bathrooms) < 1) {
      e.bathrooms = "Enter valid bathrooms";
    }
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addProperty({
      address: address.trim(),
      price: Number(price.replace(/,/g, "")),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      agentName: agentName.trim(),
      agentPhone: agentPhone.trim(),
      currentStage,
    });
    router.back();
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;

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
          Add Property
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
        <Section label="Property Details">
          <Field
            label="Address"
            value={address}
            onChangeText={(v) => {
              setAddress(v);
              setErrors((e) => ({ ...e, address: "" }));
            }}
            placeholder="e.g. 14 Oak Lane, Bristol"
            error={errors.address}
            colors={colors}
          />
          <Field
            label="Asking Price (£)"
            value={price}
            onChangeText={(v) => {
              setPrice(v);
              setErrors((e) => ({ ...e, price: "" }));
            }}
            placeholder="e.g. 350000"
            keyboardType="numeric"
            error={errors.price}
            colors={colors}
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field
                label="Bedrooms"
                value={bedrooms}
                onChangeText={(v) => {
                  setBedrooms(v);
                  setErrors((e) => ({ ...e, bedrooms: "" }));
                }}
                placeholder="3"
                keyboardType="numeric"
                error={errors.bedrooms}
                colors={colors}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Bathrooms"
                value={bathrooms}
                onChangeText={(v) => {
                  setBathrooms(v);
                  setErrors((e) => ({ ...e, bathrooms: "" }));
                }}
                placeholder="1"
                keyboardType="numeric"
                error={errors.bathrooms}
                colors={colors}
              />
            </View>
          </View>
        </Section>

        <Section label="Agent Info (optional)">
          <Field
            label="Agent Name"
            value={agentName}
            onChangeText={setAgentName}
            placeholder="e.g. Sarah Jones"
            colors={colors}
          />
          <Field
            label="Agent Phone"
            value={agentPhone}
            onChangeText={setAgentPhone}
            placeholder="e.g. 07700 900123"
            keyboardType="phone-pad"
            colors={colors}
          />
        </Section>

        <Section label="Current Stage">
          <View style={styles.stageGrid}>
            {STAGES.map((stage) => {
              const active = currentStage === stage;
              return (
                <Pressable
                  key={stage}
                  style={[
                    styles.stageChip,
                    {
                      backgroundColor: active ? colors.primary : colors.muted,
                      borderColor: active ? colors.primary : colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                  onPress={() => {
                    setCurrentStage(stage);
                    Haptics.selectionAsync();
                  }}
                >
                  <Text
                    style={[
                      styles.stageChipText,
                      {
                        color: active
                          ? colors.primaryForeground
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    {stage}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
          onPress={handleSubmit}
        >
          <Feather name="plus-circle" size={18} color="#fff" />
          <Text style={styles.submitText}>Add Property</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        {label.toUpperCase()}
      </Text>
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius,
          },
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
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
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
        <Text style={[styles.errorText, { color: colors.destructive }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  form: {
    padding: 16,
    gap: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  section: { gap: 8 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginLeft: 4,
  },
  sectionCard: {
    borderWidth: 1,
    paddingHorizontal: 14,
    overflow: "hidden",
  },
  field: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 2,
  },
  fieldLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  fieldInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    paddingVertical: 2,
  },
  errorText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  stageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
  },
  stageChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  stageChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    marginTop: 4,
  },
  submitText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
