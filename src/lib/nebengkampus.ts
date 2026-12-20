export type AppRole = "student" | "admin";
export type RideKind = "mobil" | "motor" | "grab";
export type DriverStatus = "none" | "pending" | "verified" | "rejected";
export type RideStatus = "open" | "completed" | "cancelled";
export type BookingStatus = "confirmed" | "completed" | "cancelled";

export type DemoUser = {
  id: string;
  name: string;
  username: string;
  password: string;
  role: AppRole;
  driverStatus: DriverStatus;
  vehicleKind?: Exclude<RideKind, "grab">;
  vehicle?: string;
  plate?: string;
  rating?: number;
  rideCount?: number;
};

export type Ride = {
  id: string;
  ownerId: string;
  kind: RideKind;
  origin: string;
  destination: string;
  date: string;
  time: string;
  seats: number;
  price: number;
  status: RideStatus;
  helmet?: boolean;
  friendsCount?: number;
  totalFare?: number;
};

export type Booking = {
  id: string;
  rideId: string;
  userId: string;
  status: BookingStatus;
  rating?: number;
};

export const LOCATIONS = [
  "Panakkukang",
  "BTP",
  "Gowa",
  "Antang",
  "Daya",
  "Kampus Unismuh",
] as const;

export const INITIAL_USERS: DemoUser[] = [
  {
    id: "admin",
    name: "Admin NebengKampus",
    username: "admin",
    password: "admin123",
    role: "admin",
    driverStatus: "none",
  },
  {
    id: "fikri",
    name: "Fikri",
    username: "fikri",
    password: "fikri123",
    role: "student",
    driverStatus: "verified",
    vehicleKind: "mobil",
    vehicle: "Daihatsu Xenia",
    plate: "DD 4521 XY",
    rating: 4.8,
    rideCount: 24,
  },
  {
    id: "dewi",
    name: "Dewi",
    username: "dewi",
    password: "dewi123",
    role: "student",
    driverStatus: "verified",
    vehicleKind: "motor",
    vehicle: "Honda Vario",
    plate: "DD 1290 KL",
    rating: 4.6,
    rideCount: 11,
  },
  {
    id: "ardi",
    name: "Ardi",
    username: "ardi",
    password: "ardi123",
    role: "student",
    driverStatus: "pending",
    vehicleKind: "motor",
    vehicle: "Yamaha NMAX",
    plate: "DD 7788 QW",
  },
  {
    id: "nadia",
    name: "Nadia",
    username: "nadia",
    password: "nadia123",
    role: "student",
    driverStatus: "none",
  },
  {
    id: "salsa",
    name: "Salsa",
    username: "salsa",
    password: "salsa123",
    role: "student",
    driverStatus: "none",
  },
];

export const INITIAL_RIDES: Ride[] = [
  {
    id: "ride-1",
    ownerId: "fikri",
    kind: "mobil",
    origin: "Panakkukang",
    destination: "Kampus Unismuh",
    date: "2026-12-21",
    time: "07:00",
    seats: 3,
    price: 6000,
    status: "open",
  },
  {
    id: "ride-2",
    ownerId: "fikri",
    kind: "mobil",
    origin: "BTP",
    destination: "Kampus Unismuh",
    date: "2026-12-21",
    time: "06:45",
    seats: 2,
    price: 8000,
    status: "open",
  },
  {
    id: "ride-3",
    ownerId: "dewi",
    kind: "motor",
    origin: "Gowa",
    destination: "Kampus Unismuh",
    date: "2026-12-21",
    time: "07:15",
    seats: 1,
    price: 5000,
    helmet: true,
    status: "open",
  },
  {
    id: "ride-4",
    ownerId: "fikri",
    kind: "mobil",
    origin: "Kampus Unismuh",
    destination: "Panakkukang",
    date: "2026-12-21",
    time: "16:00",
    seats: 3,
    price: 6000,
    status: "open",
  },
  {
    id: "ride-5",
    ownerId: "dewi",
    kind: "motor",
    origin: "Antang",
    destination: "Kampus Unismuh",
    date: "2026-12-22",
    time: "07:00",
    seats: 1,
    price: 7000,
    helmet: false,
    status: "open",
  },
  {
    id: "ride-6",
    ownerId: "fikri",
    kind: "mobil",
    origin: "Kampus Unismuh",
    destination: "BTP",
    date: "2026-12-19",
    time: "16:30",
    seats: 2,
    price: 8000,
    status: "completed",
  },
  {
    id: "ride-7",
    ownerId: "dewi",
    kind: "motor",
    origin: "Panakkukang",
    destination: "Kampus Unismuh",
    date: "2026-12-22",
    time: "06:50",
    seats: 1,
    price: 4000,
    helmet: true,
    status: "open",
  },
  {
    id: "ride-8",
    ownerId: "salsa",
    kind: "grab",
    origin: "Daya",
    destination: "Kampus Unismuh",
    date: "2026-12-22",
    time: "07:30",
    seats: 2,
    friendsCount: 2,
    totalFare: 30000,
    price: 10000,
    status: "open",
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  { id: "booking-1", rideId: "ride-1", userId: "nadia", status: "confirmed" },
  { id: "booking-2", rideId: "ride-1", userId: "salsa", status: "confirmed" },
  { id: "booking-3", rideId: "ride-4", userId: "ardi", status: "confirmed" },
  { id: "booking-4", rideId: "ride-5", userId: "salsa", status: "confirmed" },
  { id: "booking-5", rideId: "ride-6", userId: "nadia", status: "completed" },
];

export function calculateGrabShare(totalFare: number, friendsCount: number): number {
  if (!Number.isFinite(totalFare) || totalFare <= 0 || friendsCount < 1) return 0;
  return Math.ceil(totalFare / (friendsCount + 1) / 500) * 500;
}

export function getRideCapacity(ride: Ride): number {
  return ride.kind === "grab" ? (ride.friendsCount ?? 0) : ride.seats;
}

export function getRideBookedSeats(ride: Ride, bookings: Booking[]): number {
  return bookings.filter(
    (booking) => booking.rideId === ride.id && booking.status === "confirmed",
  ).length;
}

export function getAvailableSeats(ride: Ride, bookings: Booking[]): number {
  return Math.max(0, getRideCapacity(ride) - getRideBookedSeats(ride, bookings));
}

export function canBookRide(ride: Ride, bookings: Booking[], userId: string): boolean {
  if (ride.status !== "open" || ride.ownerId === userId) return false;
  if (
    bookings.some(
      (booking) =>
        booking.rideId === ride.id &&
        booking.userId === userId &&
        booking.status !== "cancelled",
    )
  ) {
    return false;
  }
  return getAvailableSeats(ride, bookings) > 0;
}

export function formatRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function getRideKindLabel(kind: RideKind): string {
  if (kind === "mobil") return "Mobil";
  if (kind === "motor") return "Motor";
  return "Patungan Grab";
}