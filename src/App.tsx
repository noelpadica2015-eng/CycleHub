import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import AdminDashboard from "./components/AdminDashboard";
import NotificationBell, { type AppNotification } from "./components/NotificationBell";
import Deck from "./Deck";
import { isConfigured, supabase } from "./lib/supabase";

const PAGES = ["home", "services", "bookings", "account", "login", "admin", "deck"] as const;
type Page = (typeof PAGES)[number];
const toPage = (v: string | null): Page => ((PAGES as readonly string[]).includes(v ?? "") ? (v as Page) : "home");

type Booking = {
  id: number;
  user_id: string;
  customer_email?: string | null;
  service: string;
  price: number;
  booking_date: string;
  booking_time: string;
  bike_type: string | null;
  status: string;
  created_at: string;
};
type UserRole = "customer" | "admin";
type Notify = (message: string, error?: boolean) => void;

const heroImage =
  "https://images.unsplash.com/photo-1635126039432-1742dbb90506?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1600";
const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const peso = (value: number) => `₱${Number(value).toLocaleString("en-PH")}`;
const fmtDate = (d: string) => new Date(d).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const services = [
  { name: "Basic Tune-Up", price: 500, copy: "Clean, lubricate, and adjust" },
  { name: "Brake Adjustment", price: 250, copy: "Check pads and brake balance" },
  { name: "Tire Replacement", price: 200, copy: "Install and pressure check" },
  { name: "Full Bike Service", price: 1200, copy: "Complete inspection and tune-up" },
] as const;

function readAuthErrorFromUrl(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw);
  const raw =
    searchParams.get("error_description") ||
    hashParams.get("error_description") ||
    searchParams.get("error") ||
    hashParams.get("error");
  return raw ? raw.replace(/\+/g, " ") : null;
}

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3a7.18 7.18 0 0 1-10.7-3.77H1.39v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.38 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.39a12 12 0 0 0 0 10.82l3.99-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.59l3.99 3.09A7.17 7.17 0 0 1 12 4.75z"
      />
    </svg>
  );
}

function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button className={`btn btn-${variant} ${className}`} onClick={onClick} type={type} disabled={disabled}>
      {children}
    </button>
  );
}

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button className="logo" onClick={onClick} aria-label="CycleHub home">
      <span className="logo-mark">CH</span>
      <span>CYCLEHUB</span>
    </button>
  );
}

function Header({
  page,
  navigate,
  session,
  isAdmin,
  notifications,
  onMarkRead,
  onMarkAllRead,
}: {
  page: Page;
  navigate: (p: Page) => void;
  session: Session | null;
  isAdmin: boolean;
  notifications: AppNotification[];
  onMarkRead: (id: number) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const links: [Page, string][] = session
    ? [
        ["home", "Home"],
        ["services", "Services"],
        ["bookings", "Your Bookings"],
      ]
    : [
        ["home", "Home"],
        ["services", "Services"],
      ];

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo onClick={() => navigate("home")} />
        <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          {links.map(([target, label]) => (
            <button
              key={target}
              className={page === target ? "active" : ""}
              onClick={() => {
                navigate(target);
                setOpen(false);
              }}
            >
              {label}
            </button>
          ))}
          {isAdmin && (
            <button
              className={page === "admin" ? "active admin-nav-pill" : "admin-nav-pill"}
              onClick={() => {
                navigate("admin");
                setOpen(false);
              }}
            >
              Admin Dashboard
            </button>
          )}
          <button
            className={`mobile-auth-link ${page === (session ? "account" : "login") ? "active" : ""}`}
            onClick={() => {
              navigate(session ? "account" : "login");
              setOpen(false);
            }}
          >
            {session ? "My Account" : "Sign In"}
          </button>
        </nav>
        <div className="header-right">
          {session && (
            <NotificationBell
              notifications={notifications}
              onMarkRead={onMarkRead}
              onMarkAllRead={onMarkAllRead}
              onOpenBooking={() => navigate("bookings")}
            />
          )}
          <div className="header-actions">
            <button onClick={() => navigate(session ? "account" : "login")} aria-label="Account">
              {session ? "ACCOUNT" : "SIGN IN"}
            </button>
          </div>
          <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
            MENU
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo onClick={() => navigate("home")} />
          <p>Expert repairs, maintenance, and tune-ups for every kind of rider.</p>
        </div>
        <div>
          <strong>Services</strong>
          <button onClick={() => navigate("services")}>Bike Service</button>
        </div>
        <div>
          <strong>Support</strong>
          <button onClick={() => navigate("bookings")}>Your Bookings</button>
          <button onClick={() => navigate("account")}>My Account</button>
        </div>
        <div>
          <strong>Design</strong>
          <button onClick={() => navigate("deck")}>View UI/UX Deck</button>
          <span>Cebu City, Philippines</span>
        </div>
      </div>
      <div className="container footer-bottom">© 2026 CycleHub. Built for better rides.</div>
    </footer>
  );
}

function HomePage({ navigate, pickService }: { navigate: (p: Page) => void; pickService: (name: string) => void }) {
  return (
    <>
      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(3,28,18,.92),rgba(3,28,18,.25)),url(${heroImage})`,
        }}
      >
        <div className="container hero-copy">
          <span className="eyebrow">THE TRAIL STARTS HERE</span>
          <h1>
            RIDE MORE.
            <br />
            <em>RIDE BETTER.</em>
          </h1>
          <p>Expert repairs, maintenance, and tune-ups for every kind of cyclist.</p>
          <div className="button-row">
            <Button onClick={() => navigate("services")}>Book a Service</Button>
            <Button variant="secondary" onClick={() => navigate("bookings")}>
              Your Bookings
            </Button>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPERT CARE</span>
            <h2>Our services</h2>
          </div>
        </div>
        <div className="category-grid">
          {services.map((s) => (
            <button key={s.name} className="category-card" onClick={() => pickService(s.name)}>
              <span>
                {s.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <strong>{s.name}</strong>
              <small>{peso(s.price)}</small>
            </button>
          ))}
        </div>
      </section>
      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>Service made simple</h2>
            </div>
            <Button variant="ghost" onClick={() => navigate("services")}>
              View all services
            </Button>
          </div>
          <div className="spec-grid">
            <span>
              <strong>1. Choose</strong>Pick the service your bike needs
            </span>
            <span>
              <strong>2. Schedule</strong>Select a date and time
            </span>
            <span>
              <strong>3. Drop off</strong>Bring your bike to our shop in Cebu
            </span>
            <span>
              <strong>4. Ride</strong>Pick up a bike that rides like new
            </span>
          </div>
        </div>
      </section>
      <section className="benefits">
        <div className="container benefit-grid">
          {[
            ["01", "Expert Mechanics", "Real cycling specialists"],
            ["02", "Quality Workmanship", "Careful, thorough service"],
            ["03", "Fast Turnaround", "Back on the road quickly"],
            ["04", "Easy Booking", "Pick a date and time online"],
          ].map(([n, t, c]) => (
            <div key={t}>
              <span>{n}</span>
              <div>
                <strong>{t}</strong>
                <p>{c}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function ServicesPage({
  notify,
  session,
  navigate,
  preselect,
  onBooked,
}: {
  notify: Notify;
  session: Session | null;
  navigate: (p: Page) => void;
  preselect: string;
  onBooked: () => Promise<void>;
}) {
  const [selected, setSelected] = useState<(typeof services)[number]>(
    services.find((s) => s.name === preselect) ?? services[0]
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00 AM");
  const [bike, setBike] = useState("");
  const [busy, setBusy] = useState(false);

  const book = async () => {
    if (!session) {
      notify("Please sign in with Google to book a service", true);
      navigate("login");
      return;
    }
    if (!date || date < new Date().toISOString().slice(0, 10)) {
      notify("Choose a date from today onward", true);
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("service_bookings").insert({
      user_id: session.user.id,
      customer_email: session.user.email ?? null,
      service: selected.name,
      price: selected.price,
      booking_date: date,
      booking_time: time,
      bike_type: bike.trim() || null,
      status: "pending",
    });
    setBusy(false);
    if (error) {
      notify(error.message, true);
      return;
    }
    await onBooked();
    notify(`${selected.name} booked for ${date}, ${time}`);
    navigate("bookings");
  };

  return (
    <>
      <section className="page-banner service-banner">
        <div className="container">
          <span className="eyebrow">EXPERT CARE</span>
          <h1>Bike service</h1>
          <p>Keep your bike safe, smooth, and ready for the next ride.</p>
        </div>
      </section>
      <main className="section container service-layout">
        <section>
          <span className="eyebrow">CHOOSE A SERVICE</span>
          <h2>What does your bike need?</h2>
          <div className="service-list">
            {services.map((s) => (
              <button
                className={selected.name === s.name ? "selected" : ""}
                onClick={() => setSelected(s)}
                key={s.name}
              >
                <span />
                <div>
                  <strong>{s.name}</strong>
                  <small>{s.copy}</small>
                </div>
                <b>{peso(s.price)}</b>
              </button>
            ))}
          </div>
        </section>
        <section className="schedule-card">
          <span className="eyebrow">SCHEDULE</span>
          <h2>Choose a time</h2>
          <label>
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Time
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option>9:00 AM</option>
              <option>10:00 AM</option>
              <option>1:30 PM</option>
              <option>3:00 PM</option>
            </select>
          </label>
          <label>
            Bike type
            <input value={bike} onChange={(e) => setBike(e.target.value)} placeholder="e.g. Mountain bike" />
          </label>
          <div className="service-total">
            <span>Total price</span>
            <strong>{peso(selected.price)}</strong>
          </div>
          <Button className="full" disabled={busy} onClick={book}>
            {busy ? "Booking…" : session ? "Book Service" : "Sign in with Google to Book"}
          </Button>
        </section>
      </main>
    </>
  );
}

function LoginPage({
  notify,
  authError,
  onClearError,
}: {
  notify: Notify;
  authError: string | null;
  onClearError: () => void;
}) {
  const [busy, setBusy] = useState(false);

  const signInWithGoogle = async () => {
    onClearError();
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: "select_account",
        },
      },
    });
    if (error) {
      notify(error.message, true);
      setBusy(false);
    }
  };

  return (
    <main className="section container narrow">
      <div className="auth-card">
        <span className="eyebrow">GOOGLE SIGN-IN</span>
        <h1>Sign in to CycleHub</h1>
        <p className="lead">
          Continue with your Google account to book bike services, manage your profile, and track appointments.
        </p>

        {authError && (
          <div className="auth-alert" role="alert">
            <strong>Sign-in blocked:</strong> {authError}
          </div>
        )}

        <button className="btn btn-google full" type="button" disabled={busy} onClick={signInWithGoogle}>
          <GoogleMark />
          <span>{busy ? "Redirecting to Google…" : "Continue with Google"}</span>
        </button>

        <p className="auth-note">
          Google authentication only. New accounts strictly require a <strong>@gmail.com</strong> address.
        </p>
      </div>
    </main>
  );
}

function BookingsPage({
  bookings,
  navigate,
  session,
  onCancelBooking,
}: {
  bookings: Booking[];
  navigate: (p: Page) => void;
  session: Session | null;
  onCancelBooking: (booking: Booking) => Promise<void>;
}) {
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!cancelTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !cancelling) setCancelTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelTarget, cancelling]);

  if (!session) {
    return (
      <main className="section container empty-state">
        <h2>Sign in to see your bookings</h2>
        <p>Use your Google (@gmail.com) account to view and manage your service appointments.</p>
        <Button onClick={() => navigate("login")}>Sign in with Google</Button>
      </main>
    );
  }

  if (!bookings.length) {
    return (
      <main className="section container empty-state">
        <span className="empty-mark">BOOK</span>
        <h2>No bookings yet</h2>
        <p>Book a service and track its live confirmation status here.</p>
        <Button onClick={() => navigate("services")}>Book a service</Button>
      </main>
    );
  }

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    await onCancelBooking(cancelTarget);
    setCancelling(false);
    setCancelTarget(null);
  };

  return (
    <main className="section container narrow">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SERVICE BOOKINGS</span>
          <h1>Your Bookings</h1>
        </div>
        <Button onClick={() => navigate("services")}>+ Book Another Service</Button>
      </div>

      {bookings.map((b) => {
        const canCancel = b.status === "pending" || b.status === "confirmed";
        return (
          <div key={b.id} className="tracking-card" style={{ marginBlock: 20 }}>
            <div className="tracking-head">
              <div>
                <small>
                  BOOKING #{b.id} · {b.booking_date} · {b.booking_time}
                </small>
                <h2>{b.service}</h2>
              </div>
              <span className={`status status-badge-${b.status}`}>{statusLabel(b.status)}</span>
            </div>
            <div className="order-products">
              <div>
                <span>
                  <strong>{b.bike_type || "Standard Bike"}</strong>
                  <small>Booked {fmtDate(b.created_at)}</small>
                </span>
                <strong>{peso(b.price)}</strong>
              </div>
            </div>
            <div className="booking-card-foot">
              <small className="booking-status-hint">
                {b.status === "pending" && "Awaiting confirmation from CycleHub."}
                {b.status === "confirmed" && "Confirmed! Bring your bike at your scheduled slot."}
                {b.status === "completed" && "Service completed. Enjoy your ride!"}
                {b.status === "cancelled" && "This booking has been cancelled."}
              </small>
              {canCancel && (
                <button
                  type="button"
                  className="btn btn-cancel-outline"
                  onClick={() => setCancelTarget(b)}
                >
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        );
      })}

      {cancelTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-booking-title"
          onClick={() => !cancelling && setCancelTarget(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <span className="eyebrow">CONFIRM CANCELLATION</span>
            <h2 id="cancel-booking-title">Cancel Booking #{cancelTarget.id}?</h2>
            <p>
              Are you sure you want to cancel your <strong>{cancelTarget.service}</strong> scheduled for{" "}
              <strong>
                {cancelTarget.booking_date} at {cancelTarget.booking_time}
              </strong>
              ?
            </p>
            <div className="button-row" style={{ justifyContent: "flex-end", marginTop: 22 }}>
              <Button variant="secondary" disabled={cancelling} onClick={() => setCancelTarget(null)}>
                Keep Booking
              </Button>
              <Button variant="danger" disabled={cancelling} onClick={confirmCancel}>
                {cancelling ? "Cancelling…" : "Yes, Cancel Booking"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function AccountPage({
  session,
  bookings,
  isAdmin,
  navigate,
  notify,
  onLogout,
}: {
  session: Session | null;
  bookings: Booking[];
  isAdmin: boolean;
  navigate: (p: Page) => void;
  notify: Notify;
  onLogout: () => void;
}) {
  const [tab, setTab] = useState("Profile");
  const meta = (session?.user.user_metadata ?? {}) as Record<string, string | undefined>;
  const fallbackName = meta.full_name || meta.name || "";
  const fallbackAvatar = meta.avatar_url || meta.picture || "";

  const [profile, setProfile] = useState({ full_name: fallbackName, phone: "", avatar_url: fallbackAvatar });
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const uid = session?.user.id;

  useEffect(() => {
    if (!uid) return;
    supabase
      .from("profiles")
      .select("full_name, phone, avatar_url")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setProfile({
            full_name: data.full_name || fallbackName,
            phone: data.phone ?? "",
            avatar_url: data.avatar_url || fallbackAvatar,
          });
        }
      });
  }, [uid, fallbackName, fallbackAvatar]);

  if (!session) {
    return (
      <main className="section container empty-state">
        <h2>Please sign in</h2>
        <Button onClick={() => navigate("login")}>Sign in with Google</Button>
      </main>
    );
  }

  const save = async () => {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: profile.full_name, phone: profile.phone, updated_at: new Date().toISOString() })
      .eq("id", session.user.id);
    if (error) notify(error.message, true);
    else {
      notify("Profile updated");
      setEditing(false);
    }
  };

  const displayName = profile.full_name || fallbackName || "Customer";
  const initials = (displayName || session.user.email || "U")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="section container account-layout">
      <aside className="account-nav">
        <div className="avatar">
          {profile.avatar_url && !avatarFailed ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            initials
          )}
        </div>
        <h3>{displayName}</h3>
        <p>{session.user.email}</p>
        {["Profile", "Your Bookings"].map((item) => (
          <button className={tab === item ? "selected" : ""} key={item} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
        {isAdmin && <button onClick={() => navigate("admin")}>Admin Dashboard</button>}
        <button onClick={onLogout}>Sign Out</button>
      </aside>
      <section className="account-content">
        <span className="eyebrow">MY ACCOUNT</span>
        <h1>{tab}</h1>
        {tab === "Profile" && (
          <div className="profile-card">
            <div>
              <strong>Full name</strong>
              {editing ? (
                <input
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                />
              ) : (
                <p>{profile.full_name || "—"}</p>
              )}
            </div>
            <div>
              <strong>Email address</strong>
              <p>{session.user.email}</p>
              <span className="google-pill">Verified via Google</span>
            </div>
            <div>
              <strong>Phone number</strong>
              {editing ? (
                <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              ) : (
                <p>{profile.phone || "—"}</p>
              )}
            </div>
            {editing ? (
              <div className="button-row">
                <Button onClick={save}>Save</Button>
                <Button variant="secondary" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>
        )}
        {tab === "Your Bookings" &&
          (bookings.length ? (
            bookings.map((b) => (
              <div key={b.id} className="order-row" style={{ marginBottom: 10 }}>
                <span>
                  <strong>{b.service}</strong>
                  <small>
                    {b.booking_date} · {b.booking_time}
                  </small>
                </span>
                <span className={`status status-badge-${b.status}`}>{statusLabel(b.status)}</span>
                <strong>{peso(b.price)}</strong>
                <Button variant="secondary" onClick={() => navigate("bookings")}>
                  Manage
                </Button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <h2>No bookings yet</h2>
              <Button onClick={() => navigate("services")}>Book a service</Button>
            </div>
          ))}
      </section>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(() =>
    readAuthErrorFromUrl() ? "login" : toPage(new URLSearchParams(window.location.search).get("page"))
  );
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(() => readAuthErrorFromUrl());
  const [role, setRole] = useState<UserRole | null>(null);
  const [roleReady, setRoleReady] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [preselect, setPreselect] = useState("");
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  const uid = session?.user.id;
  const isAdmin = role === "admin";

  const notify: Notify = useCallback((message, error) => {
    setToast({ message, error });
    window.setTimeout(() => setToast(null), 4800);
  }, []);

  const navigate = useCallback((target: Page, replace = false) => {
    setPage(target);
    const nextUrl = target === "home" ? window.location.pathname : `${window.location.pathname}?page=${target}`;
    if (replace) window.history.replaceState({}, "", nextUrl);
    else window.history.pushState({}, "", nextUrl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const urlError = readAuthErrorFromUrl();
    if (urlError) {
      setAuthError(urlError);
      setPage("login");
      notify(urlError, true);
      window.history.replaceState({}, "", `${window.location.pathname}?page=login`);
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" && s) {
        setAuthError(null);
        const params = new URLSearchParams(window.location.search);
        if (params.has("code") || window.location.hash.includes("access_token")) {
          const targetPage = toPage(params.get("page"));
          const cleanUrl =
            targetPage === "home" || targetPage === "login"
              ? window.location.pathname
              : `${window.location.pathname}?page=${targetPage}`;
          window.history.replaceState({}, "", cleanUrl);
          if (targetPage === "login") setPage("home");
          notify("Signed in with Google!");
        }
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [notify]);

  useEffect(() => {
    if (session && page === "login") {
      navigate("home", true);
    }
  }, [session, page, navigate]);

  // Protect admin route: redirect non-admins back to the main site
  useEffect(() => {
    if (!authReady || !roleReady) return;
    if (page === "admin" && (!session || !isAdmin)) {
      notify("Admin access required", true);
      navigate("home", true);
    }
  }, [authReady, roleReady, page, session, isAdmin, navigate, notify]);

  useEffect(() => {
    const onPop = () => setPage(toPage(new URLSearchParams(window.location.search).get("page")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const reloadBookings = useCallback(async () => {
    if (!uid) return setBookings([]);
    // RLS: customers receive only their own rows, admins receive all rows
    const { data } = await supabase.from("service_bookings").select("*").order("created_at", { ascending: false });
    setBookings((data ?? []).map((b: Booking) => ({ ...b, price: Number(b.price) })));
  }, [uid]);

  const reloadNotifications = useCallback(async () => {
    if (!uid) return setNotifications([]);
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(30);
    if (!error) {
      setNotifications((data ?? []) as AppNotification[]);
    }
  }, [uid]);

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setRole(null);
      setRoleReady(true);
      setBookings([]);
      setNotifications([]);
      return;
    }

    let active = true;
    setRoleReady(false);

    supabase
      .from("profiles")
      .select("role")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setRole(data?.role === "admin" ? "admin" : "customer");
        setRoleReady(true);
      });

    reloadBookings();
    reloadNotifications();

    const bookingsChannel = supabase
      .channel(`bookings-${uid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "service_bookings" }, () => {
        reloadBookings();
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") reloadBookings();
      });

    const notificationsChannel = supabase
      .channel(`notifications-${uid}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${uid}` },
        (payload) => {
          const incoming = payload.new as AppNotification;
          setNotifications((prev) => (prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev]));
          notify(`${incoming.title}: ${incoming.message}`);
          reloadBookings();
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${uid}` },
        (payload) => {
          const updated = payload.new as AppNotification;
          setNotifications((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") reloadNotifications();
      });

    return () => {
      active = false;
      supabase.removeChannel(bookingsChannel);
      supabase.removeChannel(notificationsChannel);
    };
  }, [authReady, uid, reloadBookings, reloadNotifications, notify]);

  const cancelBooking = useCallback(
    async (booking: Booking) => {
      if (!uid) return;
      const { error } = await supabase
        .from("service_bookings")
        .update({ status: "cancelled" })
        .eq("id", booking.id)
        .eq("user_id", uid);
      if (error) {
        notify(error.message, true);
        return;
      }
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status: "cancelled" } : b)));
      notify(`Booking #${booking.id} cancelled`);
      await reloadBookings();
    },
    [uid, notify, reloadBookings]
  );

  const markNotificationRead = useCallback(
    async (id: number) => {
      if (!uid) return;
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id)
        .eq("user_id", uid);
      if (error) reloadNotifications();
    },
    [uid, reloadNotifications]
  );

  const markAllNotificationsRead = useCallback(async () => {
    if (!uid) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", uid)
      .eq("is_read", false);
    if (error) reloadNotifications();
  }, [uid, reloadNotifications]);

  const logout = async () => {
    await supabase.auth.signOut();
    setRole(null);
    setNotifications([]);
    notify("Signed out");
    navigate("home");
  };
  const pickService = (name: string) => {
    setPreselect(name);
    navigate("services");
  };

  if (page === "deck") return <Deck />;
  if (!isConfigured) {
    return (
      <main className="section container narrow">
        <h1>Supabase not configured</h1>
        <p className="lead">
          Copy <code>.env.example</code> to <code>.env</code>, set <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_ANON_KEY</code>, then restart <code>pnpm dev</code>.
        </p>
      </main>
    );
  }
  if (!authReady || (page === "admin" && !roleReady)) {
    return (
      <main className="section container">
        <p>Loading…</p>
      </main>
    );
  }

  const mine = bookings.filter((b) => b.user_id === uid);
  let content: React.ReactNode;
  if (page === "home") content = <HomePage navigate={navigate} pickService={pickService} />;
  else if (page === "services")
    content = (
      <ServicesPage
        key={preselect}
        notify={notify}
        session={session}
        navigate={navigate}
        preselect={preselect}
        onBooked={reloadBookings}
      />
    );
  else if (page === "bookings")
    content = (
      <BookingsPage
        bookings={mine}
        navigate={navigate}
        session={session}
        onCancelBooking={cancelBooking}
      />
    );
  else if (page === "login")
    content = <LoginPage notify={notify} authError={authError} onClearError={() => setAuthError(null)} />;
  else if (page === "account")
    content = session ? (
      <AccountPage
        session={session}
        bookings={mine}
        isAdmin={isAdmin}
        navigate={navigate}
        notify={notify}
        onLogout={logout}
      />
    ) : (
      <LoginPage notify={notify} authError={authError} onClearError={() => setAuthError(null)} />
    );
  else if (page === "admin" && session && isAdmin)
    content = (
      <AdminDashboard
        session={session}
        bookings={bookings}
        services={services}
        onReloadBookings={reloadBookings}
        onBackToSite={() => navigate("home")}
        onLogout={logout}
        notify={notify}
      />
    );
  else content = <HomePage navigate={navigate} pickService={pickService} />;

  const showChrome = !(page === "admin" && session && isAdmin);

  return (
    <div className="app-shell">
      {showChrome && (
        <Header
          page={page}
          navigate={navigate}
          session={session}
          isAdmin={isAdmin}
          notifications={notifications}
          onMarkRead={markNotificationRead}
          onMarkAllRead={markAllNotificationsRead}
        />
      )}
      {content}
      {showChrome && <Footer navigate={navigate} />}
      {toast && (
        <div className={toast.error ? "toast toast-error" : "toast"} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
