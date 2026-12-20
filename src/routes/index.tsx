import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bike,
  CarFront,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Compass,
  LogOut,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Sun,
  TicketCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNebeng } from "@/lib/nebengkampus-context";
import {
  calculateGrabShare,
  canBookRide,
  formatRupiah,
  getAvailableSeats,
  getRideBookedSeats,
  getRideCapacity,
  getRideKindLabel,
  LOCATIONS,
  type Booking,
  type DemoUser,
  type Ride,
  type RideKind,
} from "@/lib/nebengkampus";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NebengKampus — Teman perjalanan kampus" },
      {
        name: "description",
        content: "Cari tebengan motor, mobil, atau patungan Grab bersama mahasiswa Makassar.",
      },
      { property: "og:title", content: "NebengKampus — Teman perjalanan kampus" },
      {
        property: "og:description",
        content: "Cari tebengan motor, mobil, atau patungan Grab bersama mahasiswa Makassar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type StudentPage = "search" | "post" | "trips";
type AdminPage = "dashboard" | "verification" | "rides";
type RideFilter = "semua" | RideKind | "menuju" | "dari";

const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function displayDate(value: string): string {
  const [year = "", month = "", day = ""] = value.split("-");
  const monthIndex = Number(month) - 1;
  return `${day.replace(/^0/, "")} ${monthNames[monthIndex] ?? ""} ${year}`;
}

function Index() {
  const { currentUser, login, logout } = useNebeng();
  const [loginRole, setLoginRole] = useState<"student" | "admin">("student");
  const [username, setUsername] = useState("nadia");
  const [password, setPassword] = useState("nadia123");
  const [loginError, setLoginError] = useState("");
  const [studentPage, setStudentPage] = useState<StudentPage>("search");
  const [adminPage, setAdminPage] = useState<AdminPage>("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  function chooseLoginRole(role: "student" | "admin") {
    setLoginRole(role);
    setUsername(role === "admin" ? "admin" : "nadia");
    setPassword(role === "admin" ? "admin123" : "nadia123");
    setLoginError("");
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!login(username.trim(), password, loginRole)) {
      setLoginError("Nama pengguna atau kata sandi tidak cocok.");
      return;
    }
    setLoginError("");
  }

  return (
    <div className={`min-h-screen bg-background text-foreground ${darkMode ? "dark" : ""}`}>
      <div className="mx-auto min-h-screen max-w-[520px] border-x border-border/70 bg-background">
        {currentUser ? (
          <>
            <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-border/70 bg-background/95 px-4 backdrop-blur-md">
              <Brand />
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground">
                  {currentUser.role === "admin" ? <ShieldCheck size={14} /> : <Users size={14} />}
                  {currentUser.role === "admin" ? "Admin" : "Mahasiswa"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full"
                  aria-label={darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
                  onClick={() => setDarkMode((value) => !value)}
                >
                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full text-muted-foreground"
                  aria-label="Keluar"
                  onClick={() => {
                    logout();
                    setStudentPage("search");
                    setAdminPage("dashboard");
                  }}
                >
                  <LogOut size={18} />
                </Button>
              </div>
            </header>

            <main className="min-h-[calc(100vh-7rem)] px-4 pb-28 pt-5">
              {currentUser.role === "admin" ? (
                <AdminContent page={adminPage} onNotify={toast.success} />
              ) : (
                <StudentContent page={studentPage} onNotify={toast.success} />
              )}
            </main>

            <BottomNavigation
              role={currentUser.role}
              studentPage={studentPage}
              adminPage={adminPage}
              onStudentPage={setStudentPage}
              onAdminPage={setAdminPage}
            />
          </>
        ) : (
          <LoginScreen
            role={loginRole}
            username={username}
            password={password}
            error={loginError}
            darkMode={darkMode}
            onRole={chooseLoginRole}
            onUsername={setUsername}
            onPassword={setPassword}
            onDarkMode={() => setDarkMode((value) => !value)}
            onSubmit={handleLogin}
          />
        )}
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Compass size={19} strokeWidth={2.2} />
      </span>
      <span className="font-display text-[19px] font-bold tracking-[-0.04em]">NebengKampus</span>
    </div>
  );
}

function LoginScreen({
  role,
  username,
  password,
  error,
  darkMode,
  onRole,
  onUsername,
  onPassword,
  onDarkMode,
  onSubmit,
}: {
  role: "student" | "admin";
  username: string;
  password: string;
  error: string;
  darkMode: boolean;
  onRole: (role: "student" | "admin") => void;
  onUsername: (value: string) => void;
  onPassword: (value: string) => void;
  onDarkMode: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="flex min-h-screen flex-col px-5 pb-10 pt-5">
      <div className="flex items-center justify-between">
        <Brand />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 rounded-full"
          aria-label={darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
          onClick={onDarkMode}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </Button>
      </div>

      <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
        <div className="mb-7">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-xs font-bold tracking-wide text-accent-foreground">
            <span className="size-1.5 rounded-full bg-coral" />
            PERJALANAN KAMPUS, BARENGAN
          </div>
          <h1 className="font-display text-[40px] font-bold leading-[1.05] tracking-[-0.055em]">
            Berangkat bareng,<br />
            <span className="text-primary">lebih ringan.</span>
          </h1>
          <p className="mt-3 max-w-[330px] text-sm leading-6 text-muted-foreground">
            Temukan teman perjalanan ke kampus, dari motor sampai patungan Grab.
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5">
          <div className="mb-5 grid grid-cols-2 rounded-full bg-secondary p-1" aria-label="Jenis akun">
            <button
              type="button"
              className={`min-h-11 rounded-full px-3 text-sm font-semibold transition-colors ${role === "student" ? "bg-card text-foreground" : "text-muted-foreground"}`}
              aria-pressed={role === "student"}
              onClick={() => onRole("student")}
            >
              Mahasiswa
            </button>
            <button
              type="button"
              className={`min-h-11 rounded-full px-3 text-sm font-semibold transition-colors ${role === "admin" ? "bg-card text-foreground" : "text-muted-foreground"}`}
              aria-pressed={role === "admin"}
              onClick={() => onRole("admin")}
            >
              Admin
            </button>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="login-username">Nama pengguna</Label>
              <Input
                id="login-username"
                autoComplete="username"
                value={username}
                onChange={(event) => onUsername(event.target.value)}
                className="h-12 rounded-xl bg-background"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Kata sandi</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => onPassword(event.target.value)}
                className="h-12 rounded-xl bg-background"
                required
              />
            </div>
            {error ? (
              <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="h-12 w-full rounded-full text-sm font-bold">
              Masuk <ArrowRight className="ml-1" size={17} />
            </Button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Akun demo {role === "admin" ? "admin / admin123" : "nadia / nadia123"}
          </p>
        </div>
        <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
          Ruang aman untuk mahasiswa saling bantu perjalanan di Makassar.
        </p>
      </div>
    </div>
  );
}

function BottomNavigation({
  role,
  studentPage,
  adminPage,
  onStudentPage,
  onAdminPage,
}: {
  role: "student" | "admin";
  studentPage: StudentPage;
  adminPage: AdminPage;
  onStudentPage: (page: StudentPage) => void;
  onAdminPage: (page: AdminPage) => void;
}) {
  const studentItems: { id: StudentPage; label: string; icon: typeof Search }[] = [
    { id: "search", label: "Cari", icon: Search },
    { id: "post", label: "Posting", icon: Plus },
    { id: "trips", label: "Perjalanan", icon: TicketCheck },
  ];
  const adminItems: { id: AdminPage; label: string; icon: typeof Search }[] = [
    { id: "dashboard", label: "Dashboard", icon: Compass },
    { id: "verification", label: "Verifikasi", icon: ShieldCheck },
    { id: "rides", label: "Tebengan", icon: CarFront },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-40 grid w-full max-w-[520px] -translate-x-1/2 grid-cols-3 border-t border-border/80 bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-lg"
    >
      {role === "admin"
        ? adminItems.map(({ id, label, icon: Icon }) => {
            const active = adminPage === id;
            return (
              <button
                type="button"
                key={id}
                aria-current={active ? "page" : undefined}
                onClick={() => onAdminPage(id)}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors ${active ? "text-primary" : "text-muted-foreground"}`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </button>
            );
          })
        : studentItems.map(({ id, label, icon: Icon }) => {
            const active = studentPage === id;
            return (
              <button
                type="button"
                key={id}
                aria-current={active ? "page" : undefined}
                onClick={() => onStudentPage(id)}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition-colors ${active ? "text-primary" : "text-muted-foreground"}`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </button>
            );
          })}
    </nav>
  );
}

function StudentContent({ page, onNotify }: { page: StudentPage; onNotify: (message: string) => void }) {
  const { currentUser, users, rides, bookings, bookRide, cancelBooking, createRide, applyForDriver, finishRide, cancelRide, rateBooking } = useNebeng();
  if (!currentUser) return null;

  if (page === "post") {
    return (
      <StudentPost
        user={currentUser}
        onCreate={createRide}
        onApply={applyForDriver}
        onNotify={onNotify}
      />
    );
  }
  if (page === "trips") {
    return (
      <StudentTrips
        user={currentUser}
        users={users}
        rides={rides}
        bookings={bookings}
        onCancelBooking={cancelBooking}
        onFinishRide={finishRide}
        onCancelRide={cancelRide}
        onRate={rateBooking}
        onNotify={onNotify}
      />
    );
  }

  return (
    <RideSearch
      user={currentUser}
      users={users}
      rides={rides}
      bookings={bookings}
      onBook={bookRide}
      onNotify={onNotify}
    />
  );
}

function RideSearch({
  user,
  users,
  rides,
  bookings,
  onBook,
  onNotify,
}: {
  user: DemoUser;
  users: DemoUser[];
  rides: Ride[];
  bookings: Booking[];
  onBook: (rideId: string) => boolean;
  onNotify: (message: string) => void;
}) {
  const [filter, setFilter] = useState<RideFilter>("semua");
  const filters: { id: RideFilter; label: string }[] = [
    { id: "semua", label: "Semua" },
    { id: "motor", label: "Motor" },
    { id: "mobil", label: "Mobil" },
    { id: "grab", label: "Grab" },
    { id: "menuju", label: "Menuju kampus" },
    { id: "dari", label: "Dari kampus" },
  ];
  const openRides = rides
    .filter((ride) => ride.status === "open")
    .filter((ride) => {
      if (filter === "semua") return true;
      if (filter === "menuju") return ride.destination === "Kampus Unismuh";
      if (filter === "dari") return ride.origin === "Kampus Unismuh";
      return ride.kind === filter;
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  function handleBook(rideId: string) {
    if (onBook(rideId)) onNotify("Kursi berhasil diambil. Perjalananmu ada di menu Perjalanan.");
    else toast.error("Kursi tidak bisa diambil. Cek kembali ketersediaan tebengan.");
  }

  return (
    <>
      <section className="mb-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="mb-1 text-sm text-muted-foreground">Senang melihatmu,</p>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.045em]">
              {user.name}<span className="text-coral">.</span>
            </h1>
          </div>
          <div className="grid size-12 place-items-center rounded-2xl bg-accent text-coral">
            <Compass size={22} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-primary px-4 py-3.5 text-primary-foreground">
          <div>
            <p className="text-xs font-medium text-primary-foreground/75">Tujuan hari ini</p>
            <p className="mt-0.5 text-sm font-bold">Kampus Unismuh</p>
          </div>
          <ArrowRight size={19} />
        </div>
      </section>

      <section aria-labelledby="search-heading">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 id="search-heading" className="font-display text-xl font-bold tracking-[-0.03em]">
              Tebengan dekatmu
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">{openRides.length} perjalanan terbuka</p>
          </div>
          <div className="mb-0.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <SlidersHorizontal size={14} /> Filter
          </div>
        </div>

        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filter tebengan">
          {filters.map(({ id, label }) => (
            <button
              type="button"
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors ${filter === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {openRides.length ? (
            openRides.map((ride) => (
              <RideCard
                key={ride.id}
                ride={ride}
                users={users}
                bookings={bookings}
                currentUserId={user.id}
                onBook={() => handleBook(ride.id)}
              />
            ))
          ) : (
            <EmptyState title="Belum ada tebengan" detail="Coba pilih filter lain untuk melihat perjalanan." />
          )}
        </div>
      </section>
    </>
  );
}

function RideCard({
  ride,
  users,
  bookings,
  currentUserId,
  onBook,
  adminAction,
}: {
  ride: Ride;
  users: DemoUser[];
  bookings: Booking[];
  currentUserId?: string;
  onBook?: () => void;
  adminAction?: () => void;
}) {
  const owner = users.find((user) => user.id === ride.ownerId);
  const taken = getRideBookedSeats(ride, bookings);
  const capacity = getRideCapacity(ride);
  const available = getAvailableSeats(ride, bookings);
  const ownRide = currentUserId === ride.ownerId;
  const alreadyBooked = currentUserId
    ? bookings.some(
        (booking) =>
          booking.rideId === ride.id &&
          booking.userId === currentUserId &&
          booking.status !== "cancelled",
      )
    : false;
  const canBook = currentUserId ? canBookRide(ride, bookings, currentUserId) : false;
  const bookingLabel = ownRide ? "Tebengan Anda" : alreadyBooked ? "Sudah diambil" : available === 0 ? "Penuh" : "Ambil kursi";

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-[27px] font-bold leading-none tracking-[-0.05em]">
              {ride.time}
            </span>
            <span className="mt-0.5 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-secondary-foreground">
              {getRideKindLabel(ride.kind)}
            </span>
          </div>
          <div className="text-right">
            {ride.kind === "grab" ? (
              <>
                <p className="font-display text-lg font-bold leading-5">{formatRupiah(ride.totalFare ?? 0)}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">total ongkos</p>
              </>
            ) : (
              <>
                <p className="font-display text-lg font-bold leading-5">{formatRupiah(ride.price)}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">per kursi</p>
              </>
            )}
          </div>
        </div>

        <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 size={13} /> {displayDate(ride.date)}
          {ride.kind === "grab" ? (
            <span className="ml-auto font-semibold text-foreground">
              {ride.friendsCount ?? 0} teman · {formatRupiah(ride.price)}/orang
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-[12px_minmax(0,1fr)] gap-x-2.5">
          <div className="flex flex-col items-center py-1">
            <span className="size-2.5 rounded-full border-2 border-primary bg-card" />
            <span className="my-1 min-h-7 w-px grow border-l border-dashed border-primary/40" />
            <span className="size-2.5 rounded-[3px] bg-coral" />
          </div>
          <div className="flex min-h-[50px] flex-col justify-between pb-1">
            <p className="text-sm font-semibold leading-4">{ride.origin}</p>
            <p className="text-sm font-semibold leading-4">{ride.destination}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
              {ride.kind === "motor" ? <Bike size={16} /> : ride.kind === "mobil" ? <CarFront size={16} /> : <Users size={16} />}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">
                {ride.kind === "grab" ? `Pemesan · ${owner?.name ?? "Mahasiswa"}` : owner?.name ?? "Pengemudi"}
              </p>
              {ride.kind !== "grab" ? (
                <p className="truncate text-[10px] text-muted-foreground">
                  {[owner?.vehicle, owner?.plate].filter(Boolean).join(" · ") || "Pengemudi terverifikasi"}
                </p>
              ) : (
                <p className="text-[10px] text-muted-foreground">Bayar ke pemesan setelah tiba</p>
              )}
            </div>
          </div>
          {ride.kind !== "grab" && owner?.rating !== undefined ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <Star size={13} className="fill-coral text-coral" /> {owner.rating.toFixed(1)}
              <span className="font-normal text-muted-foreground">({owner.rideCount ?? 0})</span>
            </span>
          ) : null}
        </div>

        {ride.kind === "motor" ? (
          <div className="mt-3 inline-flex min-h-7 items-center gap-1.5 rounded-full bg-accent px-2.5 text-[10px] font-semibold text-accent-foreground">
            <CheckCircle2 size={12} /> {ride.helmet ? "Helm cadangan tersedia" : "Bawa helm sendiri"}
          </div>
        ) : null}

        <div className="mt-3 flex items-center justify-between gap-3">
          <div>
            <div className="flex gap-1.5" aria-label={`${taken} dari ${capacity} kursi terisi`}>
              {Array.from({ length: capacity }, (_, index) => (
                <span
                  key={`${ride.id}-seat-${index}`}
                  className={`grid size-5 place-items-center rounded-[5px] border text-[9px] ${index < taken ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-transparent"}`}
                >
                  {index < taken ? <Check size={11} /> : "·"}
                </span>
              ))}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {ride.kind === "grab" ? `${available} slot teman tersisa` : `${available} dari ${capacity} kursi tersedia`}
            </p>
          </div>
          {adminAction ? (
            <Button type="button" variant="outline" className="min-h-11 rounded-full px-4 text-xs font-bold text-destructive" onClick={adminAction}>
              Turunkan tebengan
            </Button>
          ) : (
            <Button
              type="button"
              disabled={!canBook}
              onClick={onBook}
              className="min-h-11 rounded-full px-4 text-xs font-bold"
            >
              {bookingLabel}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function StudentPost({
  user,
  onCreate,
  onApply,
  onNotify,
}: {
  user: DemoUser;
  onCreate: (ride: Omit<Ride, "id" | "ownerId" | "status">) => boolean;
  onApply: (kind: Exclude<RideKind, "grab">, vehicle: string, plate: string) => void;
  onNotify: (message: string) => void;
}) {
  const [postType, setPostType] = useState<"private" | "grab">("private");
  const [driverKind, setDriverKind] = useState<Exclude<RideKind, "grab">>(user.vehicleKind ?? "motor");
  const [vehicle, setVehicle] = useState("");
  const [plate, setPlate] = useState("");
  const [origin, setOrigin] = useState<string>(LOCATIONS[0]);
  const [destination, setDestination] = useState<string>(LOCATIONS[5]);
  const [date, setDate] = useState("2026-12-22");
  const [time, setTime] = useState("07:30");
  const [seatCount, setSeatCount] = useState("2");
  const [price, setPrice] = useState("6000");
  const [helmet, setHelmet] = useState(true);
  const [friendsCount, setFriendsCount] = useState("2");
  const [totalFare, setTotalFare] = useState("30000");

  function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(driverKind, vehicle.trim(), plate.trim());
    onNotify("Pengajuan pengemudi dikirim dan menunggu verifikasi admin.");
  }

  function submitPrivateRide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (origin === destination) {
      toast.error("Asal dan tujuan tidak boleh sama.");
      return;
    }
    if (Number(price) < 1000) {
      toast.error("Harga minimal Rp1.000 per kursi.");
      return;
    }
    const success = onCreate({
      kind: driverKind,
      origin,
      destination,
      date,
      time,
      seats: driverKind === "motor" ? 1 : Number(seatCount),
      price: Number(price),
      ...(driverKind === "motor" ? { helmet } : {}),
    });
    if (success) onNotify("Tebengan pribadi berhasil diposting.");
  }

  function submitGrab(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (origin === destination) {
      toast.error("Asal dan tujuan tidak boleh sama.");
      return;
    }
    if (Number(totalFare) < 5000) {
      toast.error("Total ongkos Grab minimal Rp5.000.");
      return;
    }
    const friends = Number(friendsCount);
    const fare = Number(totalFare);
    const success = onCreate({
      kind: "grab",
      origin,
      destination,
      date,
      time,
      seats: friends,
      friendsCount: friends,
      totalFare: fare,
      price: calculateGrabShare(fare, friends),
    });
    if (success) onNotify("Patungan Grab berhasil diposting.");
  }

  return (
    <>
      <PageIntro eyebrow="BAGIKAN PERJALANAN" title="Posting tebengan" detail="Ajak teman kampus ikut satu perjalanan." />
      <div className="mb-5 grid grid-cols-2 rounded-full bg-secondary p-1" aria-label="Jenis postingan">
        <button
          type="button"
          className={`min-h-11 rounded-full px-3 text-xs font-bold transition-colors ${postType === "private" ? "bg-card text-foreground" : "text-muted-foreground"}`}
          aria-pressed={postType === "private"}
          onClick={() => setPostType("private")}
        >
          Tebengan pribadi
        </button>
        <button
          type="button"
          className={`min-h-11 rounded-full px-3 text-xs font-bold transition-colors ${postType === "grab" ? "bg-card text-foreground" : "text-muted-foreground"}`}
          aria-pressed={postType === "grab"}
          onClick={() => setPostType("grab")}
        >
          Patungan Grab
        </button>
      </div>

      {postType === "grab" ? (
        <form onSubmit={submitGrab} className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-start gap-3 rounded-xl bg-accent p-3 text-accent-foreground">
            <Wallet className="mt-0.5 shrink-0" size={17} />
            <p className="text-xs leading-5">
              Pemesan sudah atau akan memesan Grab. Pembayaran dilakukan ke pemesan setelah tiba, di luar aplikasi.
            </p>
          </div>
          <LocationFields origin={origin} destination={destination} onOrigin={setOrigin} onDestination={setDestination} />
          <div className="grid grid-cols-2 gap-3">
            <FormInput id="grab-date" label="Tanggal" type="date" value={date} onChange={setDate} required />
            <FormInput id="grab-time" label="Jam" type="time" value={time} onChange={setTime} required />
          </div>
          <FormSelect
            id="friends-count"
            label="Jumlah teman yang diajak"
            value={friendsCount}
            onChange={setFriendsCount}
            options={["1", "2", "3"].map((value) => ({ value, label: `${value} ${value === "1" ? "teman" : "teman"}` }))}
          />
          <FormInput
            id="grab-total"
            label="Total ongkos Grab"
            type="number"
            min={5000}
            step={500}
            value={totalFare}
            onChange={setTotalFare}
            required
          />
          <div className="rounded-xl border border-primary/15 bg-primary/5 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">Preview patungan</p>
            <p className="mt-1 font-display text-xl font-bold text-primary">
              Per orang: {formatRupiah(calculateGrabShare(Number(totalFare), Number(friendsCount)))}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Dibagi {Number(friendsCount) + 1} orang termasuk Anda · bayar setelah tiba
            </p>
          </div>
          <Button type="submit" className="min-h-12 w-full rounded-full font-bold">
            Posting patungan Grab <ArrowRight className="ml-1" size={17} />
          </Button>
        </form>
      ) : user.driverStatus === "pending" ? (
        <StatusPanel
          icon={<Clock3 size={21} />}
          tone="accent"
          title="Pengajuan sedang diperiksa"
          detail="Admin akan memeriksa jenis kendaraan dan informasimu. Setelah disetujui, kamu bisa membuka tebengan pribadi."
        />
      ) : user.driverStatus === "verified" ? (
        <form onSubmit={submitPrivateRide} className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2.5 text-xs font-semibold text-secondary-foreground">
            <ShieldCheck size={16} /> Pengemudi terverifikasi · {user.vehicle} {user.plate}
          </div>
          <LocationFields origin={origin} destination={destination} onOrigin={setOrigin} onDestination={setDestination} />
          <div className="grid grid-cols-2 gap-3">
            <FormInput id="private-date" label="Tanggal" type="date" value={date} onChange={setDate} required />
            <FormInput id="private-time" label="Jam" type="time" value={time} onChange={setTime} required />
          </div>
          {user.vehicleKind === "mobil" ? (
            <FormSelect
              id="private-seats"
              label="Jumlah kursi tersedia"
              value={seatCount}
              onChange={setSeatCount}
              options={["1", "2", "3"].map((value) => ({ value, label: `${value} kursi` }))}
            />
          ) : (
            <div className="space-y-2">
              <Label htmlFor="private-one-seat">Jumlah kursi</Label>
              <Input id="private-one-seat" value="1 kursi (khusus motor)" readOnly className="h-11 rounded-xl bg-secondary" />
            </div>
          )}
          <FormInput
            id="private-price"
            label="Harga per kursi"
            type="number"
            min={1000}
            step={500}
            value={price}
            onChange={setPrice}
            required
          />
          {user.vehicleKind === "motor" ? (
            <div className="space-y-2">
              <Label>Informasi helm</Label>
              <div className="grid grid-cols-2 gap-2">
                <ChoiceButton selected={helmet} onClick={() => setHelmet(true)}>Helm cadangan tersedia</ChoiceButton>
                <ChoiceButton selected={!helmet} onClick={() => setHelmet(false)}>Bawa helm sendiri</ChoiceButton>
              </div>
            </div>
          ) : null}
          <Button type="submit" className="min-h-12 w-full rounded-full font-bold">
            Posting tebengan <ArrowRight className="ml-1" size={17} />
          </Button>
        </form>
      ) : (
        <form onSubmit={submitApplication} className="space-y-4 rounded-2xl border border-border bg-card p-4">
          {user.driverStatus === "rejected" ? (
            <p className="rounded-xl bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
              Pengajuan sebelumnya belum disetujui. Periksa kembali detail kendaraan lalu ajukan lagi.
            </p>
          ) : null}
          <div>
            <h2 className="font-display text-lg font-bold">Jadi pengemudi tebengan</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Ajukan kendaraanmu. Tebengan pribadi baru bisa diposting setelah admin memverifikasi.
            </p>
          </div>
          <FormSelect
            id="driver-kind"
            label="Jenis kendaraan"
            value={driverKind}
            onChange={(value) => setDriverKind(value as Exclude<RideKind, "grab">)}
            options={[
              { value: "motor", label: "Motor" },
              { value: "mobil", label: "Mobil" },
            ]}
          />
          <FormInput id="driver-vehicle" label="Merek dan tipe kendaraan" value={vehicle} onChange={setVehicle} placeholder="Contoh: Honda Vario" required />
          <FormInput id="driver-plate" label="Nomor plat" value={plate} onChange={setPlate} placeholder="Contoh: DD 1234 AB" required />
          <Button type="submit" className="min-h-12 w-full rounded-full font-bold">
            Ajukan verifikasi <ArrowRight className="ml-1" size={17} />
          </Button>
        </form>
      )}
    </>
  );
}

function StudentTrips({
  user,
  users,
  rides,
  bookings,
  onCancelBooking,
  onFinishRide,
  onCancelRide,
  onRate,
  onNotify,
}: {
  user: DemoUser;
  users: DemoUser[];
  rides: Ride[];
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onFinishRide: (rideId: string) => void;
  onCancelRide: (rideId: string) => void;
  onRate: (bookingId: string, rating: number) => boolean;
  onNotify: (message: string) => void;
}) {
  const myBookings = bookings.filter((booking) => booking.userId === user.id);
  const myRides = rides.filter((ride) => ride.ownerId === user.id);
  const canManageRides = user.driverStatus === "verified" || myRides.length > 0;

  return (
    <>
      <PageIntro eyebrow="RINGKASANMU" title="Perjalanan" detail="Tiket yang kamu ambil dan perjalanan yang kamu buka." />
      <section aria-labelledby="booking-list-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="booking-list-heading" className="font-display text-lg font-bold">Sebagai penumpang</h2>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{myBookings.filter((item) => item.status !== "cancelled").length}</span>
        </div>
        {myBookings.length ? (
          <div className="space-y-3">
            {myBookings.map((booking) => {
              const ride = rides.find((item) => item.id === booking.rideId);
              if (!ride) return null;
              const owner = users.find((item) => item.id === ride.ownerId);
              return (
                <article key={booking.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-muted-foreground">{displayDate(ride.date)} · {ride.time} · {getRideKindLabel(ride.kind)}</p>
                      <h3 className="mt-1 truncate font-display text-base font-bold">{ride.origin} <ArrowRight className="inline" size={14} /> {ride.destination}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {ride.kind === "grab" ? `Pemesan ${owner?.name ?? "Grab"} · ${formatRupiah(ride.price)} per orang` : `${owner?.name ?? "Pengemudi"} · ${formatRupiah(ride.price)} per kursi`}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                  {booking.status === "confirmed" ? (
                    <Button type="button" variant="outline" className="mt-4 min-h-11 w-full rounded-full text-xs font-bold" onClick={() => { onCancelBooking(booking.id); onNotify("Kursi berhasil dibatalkan."); }}>
                      Batalkan kursi
                    </Button>
                  ) : booking.status === "completed" && booking.rating === undefined ? (
                    <div className="mt-4 border-t border-border pt-3">
                      <p className="mb-2 text-xs font-semibold">Bagaimana perjalananmu dengan {owner?.name ?? "pengemudi"}?</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            type="button"
                            key={rating}
                            aria-label={`Beri nilai ${rating} bintang`}
                            className="grid size-10 place-items-center rounded-xl bg-secondary text-coral transition-transform active:scale-95"
                            onClick={() => {
                              if (onRate(booking.id, rating)) onNotify("Terima kasih, nilaimu sudah dicatat.");
                            }}
                          >
                            <Star size={17} className="fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : booking.rating !== undefined ? (
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                      <Star size={14} className="fill-coral text-coral" /> Kamu memberi nilai {booking.rating}/5
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState title="Belum ada kursi yang diambil" detail="Tebengan yang kamu pesan akan muncul di sini." />
        )}
      </section>

      {canManageRides ? (
        <section className="mt-7" aria-labelledby="my-rides-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="my-rides-heading" className="font-display text-lg font-bold">Sebagai pengemudi / pemesan</h2>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{myRides.length}</span>
          </div>
          {myRides.length ? (
            <div className="space-y-3">
              {myRides.map((ride) => {
                const passengers = bookings
                  .filter((booking) => booking.rideId === ride.id && booking.status !== "cancelled")
                  .map((booking) => users.find((item) => item.id === booking.userId)?.name ?? "Mahasiswa");
                return (
                  <article key={ride.id} className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground">{displayDate(ride.date)} · {ride.time} · {getRideKindLabel(ride.kind)}</p>
                        <h3 className="mt-1 font-display text-base font-bold">{ride.origin} <ArrowRight className="inline" size={14} /> {ride.destination}</h3>
                      </div>
                      <StatusBadge status={ride.status} />
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {ride.kind === "grab" ? "Teman yang ikut" : "Penumpang"}: {passengers.length ? passengers.join(", ") : "Belum ada"}
                    </p>
                    {ride.status === "open" ? (
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Button type="button" variant="outline" className="min-h-11 rounded-full text-xs font-bold" onClick={() => { onCancelRide(ride.id); onNotify("Tebengan berhasil dibatalkan."); }}>
                          Batalkan
                        </Button>
                        <Button type="button" className="min-h-11 rounded-full text-xs font-bold" onClick={() => { onFinishRide(ride.id); onNotify("Perjalanan ditandai selesai."); }}>
                          Selesaikan
                        </Button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState title="Belum ada tebenganmu" detail="Posting tebengan pribadi atau patungan Grab untuk mulai." />
          )}
        </section>
      ) : null}
    </>
  );
}

function AdminContent({ page, onNotify }: { page: AdminPage; onNotify: (message: string) => void }) {
  const { users, rides, bookings, setDriverStatus, cancelRide } = useNebeng();
  if (page === "verification") {
    const pending = users.filter((user) => user.driverStatus === "pending");
    const verified = users.filter((user) => user.driverStatus === "verified");
    return (
      <>
        <PageIntro eyebrow="PENGELOLAAN AKUN" title="Verifikasi" detail="Pastikan pengemudi dan kendaraannya siap di jalan." />
        <section className="mb-7" aria-labelledby="pending-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="pending-heading" className="font-display text-lg font-bold">Menunggu persetujuan</h2>
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">{pending.length}</span>
          </div>
          {pending.length ? pending.map((user) => (
            <article key={user.id} className="mb-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-bold">{user.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{user.vehicleKind === "motor" ? "Motor" : "Mobil"} · {user.vehicle}</p>
                  <p className="mt-1 text-xs font-semibold">Plat {user.plate}</p>
                </div>
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                  {user.vehicleKind === "motor" ? <Bike size={19} /> : <CarFront size={19} />}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" className="min-h-11 rounded-full text-xs font-bold text-destructive" onClick={() => { setDriverStatus(user.id, "rejected"); onNotify(`Pengajuan ${user.name} ditolak.`); }}>
                  <X className="mr-1" size={15} /> Tolak
                </Button>
                <Button type="button" className="min-h-11 rounded-full text-xs font-bold" onClick={() => { setDriverStatus(user.id, "verified"); onNotify(`${user.name} berhasil diverifikasi.`); }}>
                  <Check className="mr-1" size={15} /> Setujui
                </Button>
              </div>
            </article>
          )) : <EmptyState title="Semua pengajuan sudah ditinjau" detail="Pengajuan baru akan muncul di sini." />}
        </section>
        <section aria-labelledby="verified-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="verified-heading" className="font-display text-lg font-bold">Pengemudi terverifikasi</h2>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{verified.length}</span>
          </div>
          <div className="space-y-2">
            {verified.map((user) => (
              <article key={user.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                    {user.vehicleKind === "motor" ? <Bike size={18} /> : <CarFront size={18} />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.vehicle} · {user.plate}</p>
                  </div>
                </div>
                <Button type="button" variant="outline" className="min-h-10 shrink-0 rounded-full px-3 text-[11px] font-bold text-destructive" onClick={() => { setDriverStatus(user.id, "none"); onNotify(`Verifikasi ${user.name} dicabut.`); }}>
                  Cabut
                </Button>
              </article>
            ))}
          </div>
        </section>
      </>
    );
  }

  if (page === "rides") {
    return (
      <>
        <PageIntro eyebrow="MODERASI PERJALANAN" title="Semua tebengan" detail="Tinjau status dan kursi setiap perjalanan." />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Daftar tebengan</h2>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{rides.length}</span>
        </div>
        <div className="space-y-3">
          {rides.map((ride) => (
            <div key={ride.id}>
              <RideCard ride={ride} users={users} bookings={bookings} />
              <div className="-mt-1 flex items-center justify-between rounded-b-2xl border-x border-b border-border bg-secondary/60 px-4 pb-3 pt-2">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  {ride.kind === "grab" ? <Users size={13} /> : <CarFront size={13} />}
                  {ride.kind === "grab" ? "Pemesan Grab" : "Pengemudi"} · <StatusBadge status={ride.status} />
                </div>
                {ride.status === "open" ? (
                  <Button type="button" variant="ghost" className="min-h-9 rounded-full px-3 text-[10px] font-bold text-destructive" onClick={() => { cancelRide(ride.id); onNotify("Tebengan berhasil diturunkan."); }}>
                    Turunkan
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const openRides = rides.filter((ride) => ride.status === "open");
  const activeDrivers = users.filter((user) => user.driverStatus === "verified").length;
  const pendingCount = users.filter((user) => user.driverStatus === "pending").length;
  const totalSeats = openRides.reduce((total, ride) => total + getRideCapacity(ride), 0);
  const takenSeats = openRides.reduce((total, ride) => total + getRideBookedSeats(ride, bookings), 0);

  return (
    <>
      <PageIntro eyebrow="RINGKASAN PLATFORM" title="Dashboard" detail="Pantau perjalanan dan komunitas kampus." />
      <div className="mb-5 grid grid-cols-2 gap-3">
        <StatCard label="Tebengan dibuka" value={String(openRides.length)} icon={<Compass size={17} />} tone="primary" />
        <StatCard label="Kursi diambil" value={String(takenSeats)} icon={<TicketCheck size={17} />} tone="coral" />
        <StatCard label="Pengemudi aktif" value={String(activeDrivers)} icon={<ShieldCheck size={17} />} tone="soft" />
        <StatCard label="Menunggu verifikasi" value={String(pendingCount)} icon={<Clock3 size={17} />} tone="soft" />
      </div>

      <section aria-labelledby="occupancy-heading">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 id="occupancy-heading" className="font-display text-lg font-bold">Keterisian kursi</h2>
            <p className="mt-1 text-xs text-muted-foreground">{takenSeats} dari {totalSeats} kursi sudah diambil</p>
          </div>
          <span className="font-display text-lg font-bold text-primary">
            {totalSeats ? Math.round((takenSeats / totalSeats) * 100) : 0}%
          </span>
        </div>
        <div className="space-y-2.5">
          {openRides.map((ride) => {
            const capacity = getRideCapacity(ride);
            const taken = getRideBookedSeats(ride, bookings);
            const owner = users.find((user) => user.id === ride.ownerId);
            return (
              <div key={ride.id} className="rounded-xl border border-border bg-card p-3.5">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-semibold">{owner?.name ?? "Mahasiswa"} · {ride.origin} → {ride.destination}</span>
                  <span className="shrink-0 text-muted-foreground">{taken}/{capacity}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${capacity ? (taken / capacity) * 100 : 0}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function PageIntro({ eyebrow, title, detail }: { eyebrow: string; title: string; detail: string }) {
  return (
    <div className="mb-5">
      <p className="mb-1.5 text-[10px] font-bold tracking-[0.16em] text-primary">{eyebrow}</p>
      <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.045em]">{title}</h1>
      <p className="mt-1.5 text-sm leading-5 text-muted-foreground">{detail}</p>
    </div>
  );
}

function StatCard({ label, value, icon, tone }: { label: string; value: string; icon: React.ReactNode; tone: "primary" | "coral" | "soft" }) {
  const toneClass = tone === "primary" ? "bg-primary text-primary-foreground" : tone === "coral" ? "bg-accent text-coral" : "bg-secondary text-secondary-foreground";
  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <span className={`grid size-9 place-items-center rounded-xl ${toneClass}`}>{icon}</span>
      <p className="mt-4 font-display text-[28px] font-bold leading-none tracking-[-0.05em]">{value}</p>
      <p className="mt-1.5 text-xs leading-4 text-muted-foreground">{label}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: "open" | "completed" | "cancelled" | "confirmed" }) {
  const labels = { open: "Dibuka", completed: "Selesai", cancelled: "Dibatalkan", confirmed: "Terkonfirmasi" };
  const className = status === "open" || status === "confirmed"
    ? "bg-primary/10 text-primary"
    : status === "completed"
      ? "bg-secondary text-secondary-foreground"
      : "bg-destructive/10 text-destructive";
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${className}`}>{labels[status]}</span>;
}

function LocationFields({
  origin,
  destination,
  onOrigin,
  onDestination,
}: {
  origin: string;
  destination: string;
  onOrigin: (value: string) => void;
  onDestination: (value: string) => void;
}) {
  const options = LOCATIONS.map((location) => ({ value: location, label: location }));
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormSelect id="ride-origin" label="Asal" value={origin} onChange={onOrigin} options={options} />
      <FormSelect id="ride-destination" label="Tujuan" value={destination} onChange={onDestination} options={options} />
    </div>
  );
}

function FormInput({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  step,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  min?: number;
  step?: number;
  required?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        min={min}
        step={step}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl bg-background text-sm"
      />
    </div>
  );
}

function FormSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="h-11 w-full rounded-xl bg-background text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ChoiceButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${selected ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground"}`}
    >
      {children}
    </button>
  );
}

function StatusPanel({ icon, tone, title, detail }: { icon: React.ReactNode; tone: "accent"; title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">{icon}</span>
      <h2 className="mt-4 font-display text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-[320px] text-sm leading-6 text-muted-foreground">{detail}</p>
      {tone === "accent" ? <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"><Clock3 size={13} /> Menunggu admin</p> : null}
    </div>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-secondary text-secondary-foreground"><Compass size={20} /></span>
      <p className="mt-3 font-display font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-[280px] text-xs leading-5 text-muted-foreground">{detail}</p>
    </div>
  );
}