import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  canBookRide,
  INITIAL_BOOKINGS,
  INITIAL_RIDES,
  INITIAL_USERS,
  type Booking,
  type DemoUser,
  type DriverStatus,
  type Ride,
  type RideKind,
} from "./nebengkampus";

type NewRide = Omit<Ride, "id" | "ownerId" | "status">;

type NebengContextValue = {
  users: DemoUser[];
  rides: Ride[];
  bookings: Booking[];
  currentUser: DemoUser | null;
  login: (username: string, password: string, role: "student" | "admin") => boolean;
  logout: () => void;
  bookRide: (rideId: string) => boolean;
  cancelBooking: (bookingId: string) => void;
  createRide: (ride: NewRide) => boolean;
  applyForDriver: (kind: Exclude<RideKind, "grab">, vehicle: string, plate: string) => void;
  setDriverStatus: (userId: string, status: DriverStatus) => void;
  finishRide: (rideId: string) => void;
  cancelRide: (rideId: string) => void;
  rateBooking: (bookingId: string, rating: number) => boolean;
};

const NebengContext = createContext<NebengContextValue | null>(null);

export function NebengProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<DemoUser[]>(() => INITIAL_USERS.map((user) => ({ ...user })));
  const [rides, setRides] = useState<Ride[]>(() => INITIAL_RIDES.map((ride) => ({ ...ride })));
  const [bookings, setBookings] = useState<Booking[]>(() =>
    INITIAL_BOOKINGS.map((booking) => ({ ...booking })),
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const currentUser = users.find((user) => user.id === currentUserId) ?? null;

  const value = useMemo<NebengContextValue>(
    () => ({
      users,
      rides,
      bookings,
      currentUser,
      login: (username, password, role) => {
        const found = users.find(
          (user) =>
            user.username === username && user.password === password && user.role === role,
        );
        if (!found) return false;
        setCurrentUserId(found.id);
        return true;
      },
      logout: () => setCurrentUserId(null),
      bookRide: (rideId) => {
        if (!currentUser) return false;
        const ride = rides.find((item) => item.id === rideId);
        if (!ride || !canBookRide(ride, bookings, currentUser.id)) return false;
        setBookings((items) => [
          ...items,
          {
            id: `booking-${Date.now()}`,
            rideId,
            userId: currentUser.id,
            status: "confirmed",
          },
        ]);
        return true;
      },
      cancelBooking: (bookingId) => {
        if (!currentUser) return;
        setBookings((items) =>
          items.map((booking) =>
            booking.id === bookingId &&
            booking.userId === currentUser.id &&
            booking.status === "confirmed"
              ? { ...booking, status: "cancelled" }
              : booking,
          ),
        );
      },
      createRide: (newRide) => {
        if (!currentUser || currentUser.role !== "student") return false;
        if (newRide.kind !== "grab" && currentUser.driverStatus !== "verified") return false;
        setRides((items) => [
          {
            ...newRide,
            id: `ride-${Date.now()}`,
            ownerId: currentUser.id,
            status: "open",
          },
          ...items,
        ]);
        return true;
      },
      applyForDriver: (kind, vehicle, plate) => {
        if (!currentUser || currentUser.role !== "student") return;
        setUsers((items) =>
          items.map((user) =>
            user.id === currentUser.id
              ? { ...user, driverStatus: "pending", vehicleKind: kind, vehicle, plate }
              : user,
          ),
        );
      },
      setDriverStatus: (userId, status) => {
        if (currentUser?.role !== "admin") return;
        setUsers((items) =>
          items.map((user) => (user.id === userId ? { ...user, driverStatus: status } : user)),
        );
      },
      finishRide: (rideId) => {
        if (!currentUser) return;
        const ownedRide = rides.find(
          (ride) => ride.id === rideId && ride.ownerId === currentUser.id && ride.status === "open",
        );
        if (!ownedRide) return;
        setRides((items) =>
          items.map((ride) => (ride.id === rideId ? { ...ride, status: "completed" } : ride)),
        );
        setBookings((items) =>
          items.map((booking) =>
            booking.rideId === rideId && booking.status === "confirmed"
              ? { ...booking, status: "completed" }
              : booking,
          ),
        );
      },
      cancelRide: (rideId) => {
        if (!currentUser) return;
        const ride = rides.find((item) => item.id === rideId);
        if (!ride || (currentUser.role !== "admin" && ride.ownerId !== currentUser.id)) return;
        if (ride.status !== "open") return;
        setRides((items) =>
          items.map((item) => (item.id === rideId ? { ...item, status: "cancelled" } : item)),
        );
        setBookings((items) =>
          items.map((booking) =>
            booking.rideId === rideId && booking.status === "confirmed"
              ? { ...booking, status: "cancelled" }
              : booking,
          ),
        );
      },
      rateBooking: (bookingId, rating) => {
        if (!currentUser || rating < 1 || rating > 5) return false;
        const booking = bookings.find(
          (item) =>
            item.id === bookingId &&
            item.userId === currentUser.id &&
            item.status === "completed" &&
            item.rating === undefined,
        );
        if (!booking) return false;
        const ride = rides.find((item) => item.id === booking.rideId);
        const driver = ride ? users.find((user) => user.id === ride.ownerId) : undefined;
        if (!ride || !driver) return false;
        const oldCount = driver.rideCount ?? 0;
        const oldRating = driver.rating ?? 0;
        const updatedRating = Math.round(((oldRating * oldCount + rating) / (oldCount + 1)) * 10) / 10;
        setBookings((items) =>
          items.map((item) => (item.id === bookingId ? { ...item, rating } : item)),
        );
        setUsers((items) =>
          items.map((user) =>
            user.id === driver.id
              ? { ...user, rating: updatedRating, rideCount: oldCount + 1 }
              : user,
          ),
        );
        return true;
      },
    }),
    [bookings, currentUser, rides, users],
  );

  return <NebengContext.Provider value={value}>{children}</NebengContext.Provider>;
}

export function useNebeng(): NebengContextValue {
  const value = useContext(NebengContext);
  if (!value) throw new Error("useNebeng harus digunakan di dalam NebengProvider.");
  return value;
}