import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type SaleStage =
  | "Inquiry"
  | "Viewing"
  | "Offer"
  | "Survey"
  | "Conveyancing"
  | "Exchange"
  | "Completion";

export const STAGES: SaleStage[] = [
  "Inquiry",
  "Viewing",
  "Offer",
  "Survey",
  "Conveyancing",
  "Exchange",
  "Completion",
];

export interface StageNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface StageHistory {
  stage: SaleStage;
  enteredAt: string;
  notes: StageNote[];
}

export interface Property {
  id: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  agentName: string;
  agentPhone: string;
  currentStage: SaleStage;
  stageHistory: StageHistory[];
  createdAt: string;
  updatedAt: string;
  imageIndex: number;
}

interface PropertiesContextType {
  properties: Property[];
  addProperty: (
    data: Omit<
      Property,
      "id" | "createdAt" | "updatedAt" | "stageHistory" | "imageIndex"
    >
  ) => void;
  updateStage: (id: string, stage: SaleStage) => void;
  addNote: (id: string, stage: SaleStage, text: string) => void;
  deleteProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
}

const PropertiesContext = createContext<PropertiesContextType | null>(null);

const STORAGE_KEY = "@home_sales_properties";

export function PropertiesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setProperties(JSON.parse(raw));
        } catch {}
      }
    });
  }, []);

  const persist = useCallback((data: Property[]) => {
    setProperties(data);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, []);

  const addProperty = useCallback(
    (
      data: Omit<
        Property,
        "id" | "createdAt" | "updatedAt" | "stageHistory" | "imageIndex"
      >
    ) => {
      const now = new Date().toISOString();
      const newProp: Property = {
        ...data,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        imageIndex: Math.floor(Math.random() * 8),
        stageHistory: [
          {
            stage: data.currentStage,
            enteredAt: now,
            notes: [],
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      persist([newProp, ...properties]);
    },
    [properties, persist]
  );

  const updateStage = useCallback(
    (id: string, stage: SaleStage) => {
      const now = new Date().toISOString();
      const updated = properties.map((p) => {
        if (p.id !== id) return p;
        const alreadyExists = p.stageHistory.some((h) => h.stage === stage);
        return {
          ...p,
          currentStage: stage,
          stageHistory: alreadyExists
            ? p.stageHistory
            : [...p.stageHistory, { stage, enteredAt: now, notes: [] }],
          updatedAt: now,
        };
      });
      persist(updated);
    },
    [properties, persist]
  );

  const addNote = useCallback(
    (id: string, stage: SaleStage, text: string) => {
      const now = new Date().toISOString();
      const updated = properties.map((p) => {
        if (p.id !== id) return p;
        const stageHistory = p.stageHistory.map((h) => {
          if (h.stage !== stage) return h;
          return {
            ...h,
            notes: [
              ...h.notes,
              {
                id:
                  Date.now().toString() +
                  Math.random().toString(36).substr(2, 5),
                text,
                createdAt: now,
              },
            ],
          };
        });
        return { ...p, stageHistory, updatedAt: now };
      });
      persist(updated);
    },
    [properties, persist]
  );

  const deleteProperty = useCallback(
    (id: string) => {
      persist(properties.filter((p) => p.id !== id));
    },
    [properties, persist]
  );

  const getProperty = useCallback(
    (id: string) => properties.find((p) => p.id === id),
    [properties]
  );

  return (
    <PropertiesContext.Provider
      value={{
        properties,
        addProperty,
        updateStage,
        addNote,
        deleteProperty,
        getProperty,
      }}
    >
      {children}
    </PropertiesContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertiesContext);
  if (!ctx) throw new Error("useProperties must be used within PropertiesProvider");
  return ctx;
}
