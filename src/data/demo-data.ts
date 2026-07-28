import type { DemoConfig, MenuDay, MenuWeek, Order, Reservation, Student } from "@/types";

// Fecha de referencia "hoy" para esta demostración. Es ficticia y solo sirve
// para que el recorrido (corte de reservas, listado del día) sea coherente.
export const DEMO_TODAY = "2026-10-06";

export const courses: string[] = [
  "5° Básico",
  "6° Básico",
  "7° Básico",
  "8° Básico",
  "I° Medio",
  "II° Medio",
  "III° Medio",
  "IV° Medio",
];

const firstNames = [
  "Amanda", "Baltazar", "Colomba", "Domingo", "Esperanza",
  "Fabián", "Genoveva", "Horacio", "Ignacia", "Jerónimo",
  "Karen", "Leonor", "Maximiliano", "Nicole", "Osvaldo",
  "Paulina", "Quintín", "Rocío", "Segundo", "Tamara",
  "Ulises", "Valeska", "Wladimir", "Ximena", "Yolanda",
  "Zacarías", "Abigail", "Bernardo", "Carola", "Diego",
  "Estefanía", "Franco", "Graciela", "Hernán", "Iris",
  "Jocelyn", "Kevin", "Loreto", "Mauricio", "Natalia",
];

const surnames = [
  "Aguayo Rivas", "Barrientos Soto", "Contreras Muñoz", "Duarte León", "Escobar Pino",
  "Figueroa Ramos", "Guzmán Cortés", "Henríquez Bravo", "Iturra Campos", "Jofré Vega",
];

export const demoStudentId = "student-16";

export const students: Student[] = courses.flatMap((course, courseIndex) =>
  Array.from({ length: 5 }, (_, studentIndex) => {
    const globalIndex = courseIndex * 5 + studentIndex;
    const id = `student-${globalIndex + 1}`;
    const isDemoStudent = id === demoStudentId;
    return {
      id,
      name: isDemoStudent
        ? "Martina Rojas Fuentes"
        : `${firstNames[globalIndex]} ${surnames[globalIndex % surnames.length]}`,
      course,
      guardianName: isDemoStudent
        ? "Daniela Fuentes Soto"
        : `${firstNames[(globalIndex + 13) % firstNames.length]} ${surnames[(globalIndex + 4) % surnames.length]}`,
    };
  }),
);

const createDay = (
  date: string,
  dayName: string,
  main: string,
  vegetarian: string,
  sides: string[],
  dessert: string,
): MenuDay => ({ date, dayName, main, vegetarian, sides, dessert });

export const initialMenus: MenuWeek[] = [
  {
    id: "week-2026-10-05",
    label: "Semana del 5 al 9 de octubre",
    startDate: "2026-10-05",
    endDate: "2026-10-09",
    days: [
      createDay("2026-10-05", "Lunes", "Pollo al jugo con arroz", "Guiso de lentejas", ["Ensalada surtida", "Puré de papas"], "Fruta de estación"),
      createDay("2026-10-06", "Martes", "Carne a la cacerola", "Tortilla de acelga", ["Arroz primavera", "Ensalada chilena"], "Yogur"),
      createDay("2026-10-07", "Miércoles", "Pescado al horno", "Porotos verdes salteados", ["Puré rústico", "Ensalada verde"], "Fruta de estación"),
      createDay("2026-10-08", "Jueves", "Pollo al horno", "Cazuela de verduras", ["Arroz", "Papas cocidas"], "Postre de la casa"),
      createDay("2026-10-09", "Viernes", "Charquicán con carne", "Charquicán vegetariano", ["Ensalada surtida"], "Fruta de estación"),
    ],
  },
  {
    id: "week-2026-10-12",
    label: "Semana del 12 al 16 de octubre",
    startDate: "2026-10-12",
    endDate: "2026-10-16",
    days: [
      createDay("2026-10-12", "Lunes", "Pavo al jugo", "Lasaña de verduras", ["Puré de zapallo", "Ensalada chilena"], "Fruta de estación"),
      createDay("2026-10-13", "Martes", "Vacuno a la plancha", "Guiso de garbanzos", ["Arroz", "Ensalada verde"], "Postre de la casa"),
      createDay("2026-10-14", "Miércoles", "Pollo arvejado", "Porotos granados", ["Puré rústico"], "Fruta de estación"),
      createDay("2026-10-15", "Jueves", "Merluza al horno", "Tortilla de zapallo italiano", ["Arroz primavera", "Ensalada surtida"], "Yogur"),
      createDay("2026-10-16", "Viernes", "Pastel de choclo", "Pastel de choclo vegetariano", ["Ensalada chilena"], "Fruta de estación"),
    ],
  },
];

// Valor demo del almuerzo. No corresponde a una tarifa vigente de Terravida.
export const initialConfig: DemoConfig = {
  dailyPrice: 5200,
  bookingCutoff: "10:30",
  cutoffMode: "automatico",
};

const patterns: { dates: string[]; mode: Order["mode"] }[] = [
  { dates: ["2026-10-06"], mode: "diario" },
  { dates: ["2026-10-05", "2026-10-06", "2026-10-07"], mode: "semanal" },
  { dates: ["2026-10-06", "2026-10-09"], mode: "semanal" },
  { dates: ["2026-10-06", "2026-10-12", "2026-10-13"], mode: "mensual" },
];

const seedStudents = students.filter((student) => student.id !== demoStudentId).slice(0, 22);

const seedOrders: Order[] = seedStudents.map((student, index) => {
  const pattern = patterns[index % patterns.length];
  return {
    id: `order-seed-${index + 1}`,
    studentId: student.id,
    purchasedAt: new Date(Date.UTC(2026, 9, 1 + (index % 4), 13 + (index % 6), 15)).toISOString(),
    mode: pattern.mode,
    dates: pattern.dates,
    unitPrice: initialConfig.dailyPrice,
    total: pattern.dates.length * initialConfig.dailyPrice,
  };
});

export const initialOrders: Order[] = seedOrders;

export const initialReservations: Reservation[] = seedOrders.flatMap((order, orderIndex) =>
  order.dates.map((date, dateIndex) => {
    const delivered = date < DEMO_TODAY || (date === DEMO_TODAY && orderIndex % 2 === 0);
    return {
      id: `reservation-seed-${orderIndex + 1}-${dateIndex + 1}`,
      orderId: order.id,
      studentId: order.studentId,
      date,
      source: "online" as const,
      deliveredAt: delivered
        ? new Date(Date.UTC(2026, 9, 6, 12, 30 + orderIndex)).toISOString()
        : undefined,
    };
  }),
);
