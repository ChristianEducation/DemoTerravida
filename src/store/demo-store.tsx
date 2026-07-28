"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import {
  initialConfig,
  initialMenus,
  initialOrders,
  initialReservations,
} from "@/data/demo-data";
import type { CutoffMode, DemoConfig, MenuWeek, Order, Reservation, ReservationMode } from "@/types";

interface DemoState {
  selectedStudentId: string | null;
  selectedMode: ReservationMode;
  selectedWeekIndex: number;
  selectedDates: string[];
  lastOrderId: string | null;
  orders: Order[];
  reservations: Reservation[];
  menus: MenuWeek[];
  config: DemoConfig;
}

type Action =
  | { type: "hydrate"; payload: DemoState }
  | { type: "select-student"; studentId: string }
  | { type: "select-mode"; mode: ReservationMode }
  | { type: "select-week"; index: number }
  | { type: "toggle-date"; date: string }
  | { type: "purchase"; order: Order; reservations: Reservation[] }
  | { type: "add-manual-reservation"; order: Order; reservation: Reservation }
  | { type: "deliver"; reservationId: string; deliveredAt: string }
  | { type: "update-cutoff-mode"; mode: CutoffMode }
  | { type: "reset" };

const createInitialState = (): DemoState => ({
  selectedStudentId: null,
  selectedMode: "diario",
  selectedWeekIndex: 0,
  selectedDates: [],
  lastOrderId: null,
  orders: initialOrders,
  reservations: initialReservations,
  menus: initialMenus,
  config: initialConfig,
});

function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "select-student":
      return { ...state, selectedStudentId: action.studentId, selectedDates: [], lastOrderId: null };
    case "select-mode":
      return { ...state, selectedMode: action.mode, selectedDates: [] };
    case "select-week":
      return { ...state, selectedWeekIndex: action.index, selectedDates: [] };
    case "toggle-date":
      return {
        ...state,
        selectedDates: state.selectedDates.includes(action.date)
          ? state.selectedDates.filter((date) => date !== action.date)
          : state.selectedMode === "diario"
            ? [action.date]
            : [...state.selectedDates, action.date].sort(),
      };
    case "purchase":
      return {
        ...state,
        orders: [action.order, ...state.orders],
        reservations: [...action.reservations, ...state.reservations],
        lastOrderId: action.order.id,
      };
    case "add-manual-reservation":
      return {
        ...state,
        orders: [action.order, ...state.orders],
        reservations: [action.reservation, ...state.reservations],
      };
    case "deliver":
      return {
        ...state,
        reservations: state.reservations.map((reservation) =>
          reservation.id === action.reservationId
            ? { ...reservation, deliveredAt: action.deliveredAt }
            : reservation,
        ),
      };
    case "update-cutoff-mode":
      return { ...state, config: { ...state.config, cutoffMode: action.mode } };
    case "reset":
      return createInitialState();
  }
}

interface DemoContextValue extends DemoState {
  hydrated: boolean;
  selectStudent: (studentId: string) => void;
  selectMode: (mode: ReservationMode) => void;
  selectWeek: (index: number) => void;
  toggleDate: (date: string) => void;
  confirmPurchase: (studentId: string, unitPrice: number) => Order;
  addManualReservation: (studentId: string, date: string) => Reservation | null;
  confirmDelivery: (reservationId: string) => void;
  updateCutoffMode: (mode: CutoffMode) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);
const STORAGE_KEY = "terravida-demo-state-v1";

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) dispatch({ type: "hydrate", payload: JSON.parse(saved) as DemoState });
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  const confirmPurchase = useCallback(
    (studentId: string, unitPrice: number) => {
      const id = `order-${Date.now()}`;
      const dates = state.selectedDates
        .filter(
          (date) =>
            !state.reservations.some(
              (reservation) => reservation.studentId === studentId && reservation.date === date,
            ),
        )
        .sort();
      const order: Order = {
        id,
        studentId,
        purchasedAt: new Date().toISOString(),
        mode: state.selectedMode,
        dates,
        unitPrice,
        total: dates.length * unitPrice,
      };
      const reservations: Reservation[] = dates.map((date, index) => ({
        id: `${id}-reservation-${index + 1}`,
        orderId: id,
        studentId,
        date,
        source: "online",
      }));
      dispatch({ type: "purchase", order, reservations });
      return order;
    },
    [state.reservations, state.selectedDates, state.selectedMode],
  );

  const addManualReservation = useCallback(
    (studentId: string, date: string) => {
      const duplicate = state.reservations.some(
        (reservation) => reservation.studentId === studentId && reservation.date === date,
      );
      if (duplicate) return null;
      const id = `order-manual-${Date.now()}`;
      const order: Order = {
        id,
        studentId,
        purchasedAt: new Date().toISOString(),
        mode: "manual",
        dates: [date],
        unitPrice: state.config.dailyPrice,
        total: state.config.dailyPrice,
      };
      const reservation: Reservation = {
        id: `${id}-reservation-1`,
        orderId: id,
        studentId,
        date,
        source: "manual",
      };
      dispatch({ type: "add-manual-reservation", order, reservation });
      return reservation;
    },
    [state.config.dailyPrice, state.reservations],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      ...state,
      hydrated,
      selectStudent: (studentId) => dispatch({ type: "select-student", studentId }),
      selectMode: (mode) => dispatch({ type: "select-mode", mode }),
      selectWeek: (index) => dispatch({ type: "select-week", index }),
      toggleDate: (date) => dispatch({ type: "toggle-date", date }),
      confirmPurchase,
      addManualReservation,
      confirmDelivery: (reservationId) =>
        dispatch({ type: "deliver", reservationId, deliveredAt: new Date().toISOString() }),
      updateCutoffMode: (mode) => dispatch({ type: "update-cutoff-mode", mode }),
      resetDemo: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "reset" });
      },
    }),
    [addManualReservation, confirmPurchase, hydrated, state],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used within DemoProvider");
  return value;
}
