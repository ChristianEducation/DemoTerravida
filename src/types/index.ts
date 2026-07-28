export type ReservationMode = "diario" | "semanal" | "mensual" | "manual";
export type CutoffMode = "automatico" | "abierto" | "cerrado";

export interface Student {
  id: string;
  name: string;
  course: string;
  guardianName: string;
}

export interface MenuDay {
  date: string;
  dayName: string;
  main: string;
  vegetarian: string;
  sides: string[];
  dessert: string;
}

export interface MenuWeek {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  days: MenuDay[];
}

export interface Order {
  id: string;
  studentId: string;
  purchasedAt: string;
  mode: ReservationMode;
  dates: string[];
  unitPrice: number;
  total: number;
}

export interface Reservation {
  id: string;
  orderId: string;
  studentId: string;
  date: string;
  source: "online" | "manual";
  deliveredAt?: string;
}

export interface DemoConfig {
  dailyPrice: number;
  bookingCutoff: string;
  cutoffMode: CutoffMode;
}
