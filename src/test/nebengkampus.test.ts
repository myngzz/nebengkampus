import { describe, expect, it } from "vitest";

import {
  calculateGrabShare,
  canBookRide,
  getAvailableSeats,
  INITIAL_BOOKINGS,
  INITIAL_RIDES,
} from "@/lib/nebengkampus";

describe("aturan NebengKampus", () => {
  it("membagi ongkos Grab lalu membulatkan ke atas per Rp500", () => {
    expect(calculateGrabShare(30000, 2)).toBe(10000);
    expect(calculateGrabShare(31001, 1)).toBe(16000);
    expect(calculateGrabShare(0, 2)).toBe(0);
  });

  it("menghitung kursi aktif dan menolak kursi sendiri, duplikat, atau penuh", () => {
    const firstRide = INITIAL_RIDES.find((ride) => ride.id === "ride-1");
    const fullRide = INITIAL_RIDES.find((ride) => ride.id === "ride-5");
    expect(firstRide).toBeDefined();
    expect(fullRide).toBeDefined();
    if (!firstRide || !fullRide) return;

    expect(getAvailableSeats(firstRide, INITIAL_BOOKINGS)).toBe(1);
    expect(canBookRide(firstRide, INITIAL_BOOKINGS, "nadia")).toBe(false);
    expect(canBookRide(firstRide, INITIAL_BOOKINGS, "fikri")).toBe(false);
    expect(canBookRide(firstRide, INITIAL_BOOKINGS, "ardi")).toBe(true);
    expect(getAvailableSeats(fullRide, INITIAL_BOOKINGS)).toBe(0);
    expect(canBookRide(fullRide, INITIAL_BOOKINGS, "nadia")).toBe(false);
  });
});