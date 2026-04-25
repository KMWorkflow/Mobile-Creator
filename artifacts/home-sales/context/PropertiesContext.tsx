import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface ChecklistNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface ChecklistItem {
  index: number;
  label: string;
  completed: boolean;
  completedAt?: string;
  notes: ChecklistNote[];
}

export interface ActivityEntry {
  id: string;
  type: "step_completed" | "step_uncompleted" | "note_added";
  itemIndex: number;
  itemLabel: string;
  text?: string;
  createdAt: string;
}

export const CHECKLIST_LABELS: string[] = [
  "Verkoopgesprek",
  "Verkoopofferte",
  "Opdracht tot dienstverlening",
  "Inschakelen Verkoopstyliste",
  "Afspraak Fotograaf",
  "Afspraak Bouwkundige keuring",
  "Afspraak Energielabel",
  "Move account opdrachtgever starten",
  "Move account verkopers compleet",
  "Foto's ontvangen van de fotograaf",
  "Verkoopomschrijving gemaakt",
  "Energielabel ontvangen",
  "Bouwkundige keuring ontvangen",
  "Woning klaarzetten in Realworks",
  "Aanmelding woning op Funda",
  "Bezichtigingsafspraken met verkoper plannen",
  "Te koop bord(en) geplaatst",
  "Sluitingsdatum biedingsprocedure vastgesteld",
  "Personalia kopers opgevraagd",
  "Koopakte gemaakt",
  "Concept koopakte naar verkopers verstuurd",
  "Concept koopakte naar kopers verstuurd",
  "Koopakte ondertekend",
  "Biedlogboek bijgewerkt",
  "Koopakte aan de notaris verstuurd",
  "Bankgarantie-waarborgsom in de agenda",
  "Transportdatum in de agenda",
  "Eindinspectie in de agenda",
  "Factuur naar de notaris",
  "Verkochtstickers op het bord",
  "Waarborgsom ontvangen",
  "Woning afmelden van Funda",
  "Borden opgehaald",
];

export function makeDefaultChecklist(): ChecklistItem[] {
  return CHECKLIST_LABELS.map((label, index) => ({
    index,
    label,
    completed: false,
    notes: [],
  }));
}

export function getCurrentItemIndex(checklist: ChecklistItem[]): number {
  const first = checklist.findIndex((item) => !item.completed);
  return first === -1 ? checklist.length - 1 : first;
}

export function getCompletedCount(checklist: ChecklistItem[]): number {
  return checklist.filter((item) => item.completed).length;
}

function makeId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export interface Property {
  id: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  agentName: string;
  agentPhone: string;
  checklist: ChecklistItem[];
  activityLog: ActivityEntry[];
  createdAt: string;
  updatedAt: string;
  imageIndex: number;
  archived?: boolean;
}

interface PropertiesContextType {
  properties: Property[];
  addProperty: (
    data: Omit<Property, "id" | "createdAt" | "updatedAt" | "checklist" | "activityLog" | "imageIndex">
  ) => void;
  updateProperty: (
    id: string,
    data: Pick<Property, "address" | "price" | "bedrooms" | "bathrooms" | "agentName" | "agentPhone">
  ) => void;
  archiveProperty: (id: string, archived: boolean) => void;
  toggleItem: (propertyId: string, itemIndex: number) => void;
  addNote: (propertyId: string, itemIndex: number, text: string) => void;
  deleteProperty: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
}

const PropertiesContext = createContext<PropertiesContextType | null>(null);

const STORAGE_KEY = "@home_sales_properties_v3";

export function PropertiesProvider({ children }: { children: React.ReactNode }) {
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
    (data: Omit<Property, "id" | "createdAt" | "updatedAt" | "checklist" | "activityLog" | "imageIndex">) => {
      const now = new Date().toISOString();
      const newProp: Property = {
        ...data,
        id: makeId(),
        imageIndex: Math.floor(Math.random() * 8),
        checklist: makeDefaultChecklist(),
        activityLog: [],
        createdAt: now,
        updatedAt: now,
      };
      persist([newProp, ...properties]);
    },
    [properties, persist]
  );

  const toggleItem = useCallback(
    (propertyId: string, itemIndex: number) => {
      const now = new Date().toISOString();
      const updated = properties.map((p) => {
        if (p.id !== propertyId) return p;
        const item = p.checklist[itemIndex];
        const wasCompleted = item.completed;
        const checklist = p.checklist.map((ci) => {
          if (ci.index !== itemIndex) return ci;
          return {
            ...ci,
            completed: !ci.completed,
            completedAt: !ci.completed ? now : undefined,
          };
        });
        const entry: ActivityEntry = {
          id: makeId(),
          type: wasCompleted ? "step_uncompleted" : "step_completed",
          itemIndex,
          itemLabel: item.label,
          createdAt: now,
        };
        return {
          ...p,
          checklist,
          activityLog: [...p.activityLog, entry],
          updatedAt: now,
        };
      });
      persist(updated);
    },
    [properties, persist]
  );

  const addNote = useCallback(
    (propertyId: string, itemIndex: number, text: string) => {
      const now = new Date().toISOString();
      const updated = properties.map((p) => {
        if (p.id !== propertyId) return p;
        const item = p.checklist[itemIndex];
        const checklist = p.checklist.map((ci) => {
          if (ci.index !== itemIndex) return ci;
          return {
            ...ci,
            notes: [
              ...ci.notes,
              { id: makeId(), text, createdAt: now },
            ],
          };
        });
        const entry: ActivityEntry = {
          id: makeId(),
          type: "note_added",
          itemIndex,
          itemLabel: item.label,
          text,
          createdAt: now,
        };
        return {
          ...p,
          checklist,
          activityLog: [...p.activityLog, entry],
          updatedAt: now,
        };
      });
      persist(updated);
    },
    [properties, persist]
  );

  const updateProperty = useCallback(
    (
      id: string,
      data: Pick<Property, "address" | "price" | "bedrooms" | "bathrooms" | "agentName" | "agentPhone">
    ) => {
      const now = new Date().toISOString();
      persist(
        properties.map((p) =>
          p.id === id ? { ...p, ...data, updatedAt: now } : p
        )
      );
    },
    [properties, persist]
  );

  const archiveProperty = useCallback(
    (id: string, archived: boolean) => {
      const now = new Date().toISOString();
      persist(
        properties.map((p) =>
          p.id === id ? { ...p, archived, updatedAt: now } : p
        )
      );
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
      value={{ properties, addProperty, updateProperty, archiveProperty, toggleItem, addNote, deleteProperty, getProperty }}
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
