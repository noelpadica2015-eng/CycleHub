import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import Deck from "./Deck";
import { isConfigured, supabase } from "./lib/supabase";

const PAGES = ["home", "services", "bookings", "account", "login", "admin", "deck"] as const;
type Page = (typeof PAGES)[number];
const toPage = (v: string | null): Page => ((PAGES as readonly string[]).includes(v ?? "") ? (v as Page) : "home");

type Booking = { id: number; user_id: string; service: string; price: number; booking_date: string; booking_time: string; bike_type: string | null; status: string; created_at: string };
type Notify = (message: string, error?: boolean) => void;

const heroImage = "https://images.unsplash.com/photo-1635126039432-1742dbb90506?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1600";
const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"];
const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const peso = (value: number) => `₱${Number(value).toLocaleString("en-PH")}`;
const fmtDate = (d: string) => new Date(d).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const services = [{ name: "Basic Tune-Up", price: 500, copy: "Clean, lubricate, and adjust" }, { name: "Brake Adjustment", price: 250, copy: "Check pads and brake balance" }, { name: "Tire Replacement", price: 200, copy: "Install and pressure check" }, { name: "Full Bike Service", price: 1200, copy: "Complete inspection and tune-up" }];

function Button({ children, onClick, variant = "primary", type = "button", disabled = false, className = "" }: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit"; disabled?: boolean; className?: string;
}) {
  return <button className={`btn btn-${variant} ${className}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>;
}

function Logo({ onClick }: { onClick: () => void }) {
  return <button className="logo" onClick={onClick} aria-label="CycleHub home"><span className="logo-mark">CH</span><span>CYCLEHUB</span></button>;
}


function Header({ page, navigate, session, isAdmin }: { page: Page; navigate: (p: Page) => void; session: Session | null; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const links: [Page, string][] = [["home", "Home"], ["services", "Services"], ["bookings", "Bookings"]];
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo onClick={() => navigate("home")} />
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">MENU</button>
        <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          {links.map(([target, label]) => <button key={target} className={page === target ? "active" : ""} onClick={() => { navigate(target); setOpen(false); }}>{label}</button>)}
          {isAdmin && <button onClick={() => { navigate("admin"); setOpen(false); }}>Admin</button>}
        </nav>
        <div className="header-actions">
          <button onClick={() => navigate(session ? "account" : "login")} aria-label="Account">{session ? "ACCOUNT" : "LOG IN"}</button>
        </div>
      </div>
    </header>
  );
}

function Footer({ navigate }: { navigate: (p: Page) => void }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><Logo onClick={() => navigate("home")} /><p>Expert repairs, maintenance, and tune-ups for every kind of rider.</p></div>
        <div><strong>Services</strong><button onClick={() => navigate("services")}>Bike Service</button></div>
        <div><strong>Support</strong><button onClick={() => navigate("bookings")}>My Bookings</button><button onClick={() => navigate("account")}>My Account</button></div>
        <div><strong>Design</strong><button onClick={() => navigate("deck")}>View UI/UX Deck</button><span>Cebu City, Philippines</span></div>
      </div>
      <div className="container footer-bottom">© 2026 CycleHub. Built for better rides.</div>
    </footer>
  );
}

function HomePage({ navigate, pickService }: { navigate: (p: Page) => void; pickService: (name: string) => void }) {
  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(3,28,18,.92),rgba(3,28,18,.25)),url(${heroImage})` }}>
        <div className="container hero-copy">
          <span className="eyebrow">THE TRAIL STARTS HERE</span>
          <h1>RIDE MORE.<br /><em>RIDE BETTER.</em></h1>
          <p>Expert repairs, maintenance, and tune-ups for every kind of cyclist.</p>
          <div className="button-row"><Button onClick={() => navigate("services")}>Book a Service</Button><Button variant="secondary" onClick={() => navigate("bookings")}>My Bookings</Button></div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading"><div><span className="eyebrow">EXPERT CARE</span><h2>Our services</h2></div></div>
        <div className="category-grid">
          {services.map((s) => <button key={s.name} className="category-card" onClick={() => pickService(s.name)}><span>{s.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><strong>{s.name}</strong><small>{peso(s.price)}</small></button>)}
        </div>
      </section>
      <section className="section section-muted">
        <div className="container">
          <div className="section-heading"><div><span className="eyebrow">HOW IT WORKS</span><h2>Service made simple</h2></div><Button variant="ghost" onClick={() => navigate("services")}>View all services</Button></div>
          <div className="spec-grid">
            <span><strong>1. Choose</strong>Pick the service your bike needs</span>
            <span><strong>2. Schedule</strong>Select a date and time</span>
            <span><strong>3. Drop off</strong>Bring your bike to our shop in Cebu</span>
            <span><strong>4. Ride</strong>Pick up a bike that rides like new</span>
          </div>
        </div>
      </section>
      <section className="benefits">
        <div className="container benefit-grid">
          {[["01", "Expert Mechanics", "Real cycling specialists"], ["02", "Quality Workmanship", "Careful, thorough service"], ["03", "Fast Turnaround", "Back on the road quickly"], ["04", "Easy Booking", "Pick a date and time online"]].map(([n, t, c]) => <div key={t}><span>{n}</span><div><strong>{t}</strong><p>{c}</p></div></div>)}
        </div>
      </section>
    </>
  );
}

function ServicesPage({ notify, session, navigate, preselect, onBooked }: { notify: Notify; session: Session | null; navigate: (p: Page) => void; preselect: string; onBooked: () => void }) {
  const [selected, setSelected] = useState(services.find((s) => s.name === preselect) ?? services[0]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00 AM");
  const [bike, setBike] = useState("");
  const [busy, setBusy] = useState(false);
  const book = async () => {
    if (!session) { notify("Please log in to book a service", true); navigate("login"); return; }
    if (!date || date < new Date().toISOString().slice(0, 10)) { notify("Choose a date from today onward", true); return; }
    setBusy(true);
    const { error } = await supabase.from("service_bookings").insert({ user_id: session.user.id, service: selected.name, price: selected.price, booking_date: date, booking_time: time, bike_type: bike });
    setBusy(false);
    if (error) notify(error.message, true); else { notify(`${selected.name} booked for ${date}, ${time}`); onBooked(); }
  };
  return (
    <>
      <section className="page-banner service-banner"><div className="container"><span className="eyebrow">EXPERT CARE</span><h1>Bike service</h1><p>Keep your bike safe, smooth, and ready for the next ride.</p></div></section>
      <main className="section container service-layout">
        <section><span className="eyebrow">CHOOSE A SERVICE</span><h2>What does your bike need?</h2><div className="service-list">{services.map((s) => <button className={selected.name === s.name ? "selected" : ""} onClick={() => setSelected(s)} key={s.name}><span /><div><strong>{s.name}</strong><small>{s.copy}</small></div><b>{peso(s.price)}</b></button>)}</div></section>
        <section className="schedule-card"><span className="eyebrow">SCHEDULE</span><h2>Choose a time</h2>
          <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Time<select value={time} onChange={(e) => setTime(e.target.value)}><option>9:00 AM</option><option>10:00 AM</option><option>1:30 PM</option><option>3:00 PM</option></select></label>
          <label>Bike type<input value={bike} onChange={(e) => setBike(e.target.value)} placeholder="e.g. Mountain bike" /></label>
          <div className="service-total"><span>Total price</span><strong>{peso(selected.price)}</strong></div>
          <Button className="full" disabled={busy} onClick={book}>{busy ? "Booking…" : "Book Service"}</Button>
        </section>
      </main>
    </>
  );
}


function LoginPage({ notify, navigate, recovery }: { notify: Notify; navigate: (p: Page) => void; recovery: boolean }) {
  const [mode, setMode] = useState<"login" | "register" | "forgot" | "reset">(recovery ? "reset" : "login");
  const [f, setF] = useState({ email: "", password: "", name: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (recovery) setMode("reset"); }, [recovery]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode !== "reset" && !/^\S+@\S+\.\S+$/.test(f.email)) return notify("Enter a valid email", true);
    if ((mode === "register" || mode === "reset") && f.password.length < 8) return notify("Password must be at least 8 characters", true);
    if (mode === "register" && f.name.trim().length < 2) return notify("Enter your name", true);
    setBusy(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email: f.email, password: f.password });
      if (error) notify(error.message, true); else { notify("Welcome back!"); navigate("home"); }
    } else if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name } } });
      if (error) notify(error.message, true);
      else if (data.session) { notify("Account created"); navigate("home"); }
      else notify("Check your email to confirm your account, then log in.");
    } else if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(f.email, { redirectTo: window.location.origin });
      if (error) notify(error.message, true); else notify("Password reset email sent");
    } else {
      const { error } = await supabase.auth.updateUser({ password: f.password });
      if (error) notify(error.message, true); else { notify("Password updated"); navigate("home"); }
    }
    setBusy(false);
  };
  const titles = { login: "Log in", register: "Create account", forgot: "Reset password", reset: "Choose a new password" };
  return (
    <main className="section container narrow">
      <span className="eyebrow">ACCOUNT</span><h1>{titles[mode]}</h1>
      <form className="auth-form" onSubmit={submit}>
        {mode === "register" && <label>Full name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>}
        {mode !== "reset" && <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>}
        {mode !== "forgot" && <label>{mode === "reset" ? "New password" : "Password"}<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
        <Button type="submit" disabled={busy}>{busy ? "Please wait…" : titles[mode]}</Button>
      </form>
      <div className="button-row" style={{ marginTop: 16 }}>
        {mode !== "login" && mode !== "reset" && <Button variant="ghost" onClick={() => setMode("login")}>Have an account? Log in</Button>}
        {mode === "login" && <><Button variant="ghost" onClick={() => setMode("register")}>Create an account</Button><Button variant="ghost" onClick={() => setMode("forgot")}>Forgot password?</Button></>}
      </div>
    </main>
  );
}


function BookingsPage({ bookings, navigate, session }: { bookings: Booking[]; navigate: (p: Page) => void; session: Session | null }) {
  if (!session) return <main className="section container empty-state"><h2>Log in to see your bookings</h2><Button onClick={() => navigate("login")}>Log in</Button></main>;
  if (!bookings.length) return <main className="section container empty-state"><span className="empty-mark">BOOK</span><h2>No bookings yet</h2><p>Book a service and track it here.</p><Button onClick={() => navigate("services")}>Book a service</Button></main>;
  return (
    <main className="section container narrow">
      <span className="eyebrow">SERVICE BOOKINGS</span><h1>Your bookings</h1>
      {bookings.map((b) => (
        <div key={b.id} className="tracking-card" style={{ marginBlock: 24 }}>
          <div className="tracking-head"><div><small>BOOKING #{b.id} · {b.booking_date} · {b.booking_time}</small><h2>{b.service}</h2></div><span className="status">{statusLabel(b.status)}</span></div>
          <div className="order-products"><div><span><strong>{b.bike_type || "Bike"}</strong><small>Booked {fmtDate(b.created_at)}</small></span><strong>{peso(b.price)}</strong></div></div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => navigate("services")}>Book Another Service</Button>
    </main>
  );
}

function AccountPage({ session, bookings, navigate, notify, onLogout }: { session: Session | null; bookings: Booking[]; navigate: (p: Page) => void; notify: Notify; onLogout: () => void }) {
  const [tab, setTab] = useState("Profile");
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [editing, setEditing] = useState(false);
  const uid = session?.user.id;
  useEffect(() => {
    if (!uid) return;
    supabase.from("profiles").select("full_name, phone").eq("id", uid).single().then(({ data }) => data && setProfile({ full_name: data.full_name ?? "", phone: data.phone ?? "" }));
  }, [uid]);
  if (!session) return <main className="section container empty-state"><h2>Please log in</h2><Button onClick={() => navigate("login")}>Log in</Button></main>;
  const save = async () => {
    const { error } = await supabase.from("profiles").update({ full_name: profile.full_name, phone: profile.phone }).eq("id", session.user.id);
    if (error) notify(error.message, true); else { notify("Profile updated"); setEditing(false); }
  };
  const initials = (profile.full_name || session.user.email || "U").split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  return (
    <main className="section container account-layout">
      <aside className="account-nav"><div className="avatar">{initials}</div><h3>{profile.full_name || "Customer"}</h3><p>{session.user.email}</p>
        {["Profile", "My Bookings"].map((item) => <button className={tab === item ? "selected" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}
        <button onClick={onLogout}>Log Out</button></aside>
      <section className="account-content"><span className="eyebrow">MY ACCOUNT</span><h1>{tab}</h1>
        {tab === "Profile" && <div className="profile-card">
          <div><strong>Full name</strong>{editing ? <input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} /> : <p>{profile.full_name || "—"}</p>}</div>
          <div><strong>Email address</strong><p>{session.user.email}</p></div>
          <div><strong>Phone number</strong>{editing ? <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /> : <p>{profile.phone || "—"}</p>}</div>
          {editing ? <div className="button-row"><Button onClick={save}>Save</Button><Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button></div> : <Button variant="secondary" onClick={() => setEditing(true)}>Edit Profile</Button>}
        </div>}
        {tab === "My Bookings" && (bookings.length ? bookings.map((b) => <div key={b.id} className="order-row" style={{ marginBottom: 10 }}><span><strong>{b.service}</strong><small>{b.booking_date} · {b.booking_time}</small></span><span className="status">{statusLabel(b.status)}</span><strong>{peso(b.price)}</strong><Button variant="secondary" onClick={() => navigate("bookings")}>View</Button></div>) : <div className="empty-state"><h2>No bookings yet</h2><Button onClick={() => navigate("services")}>Book a service</Button></div>)}
      </section>
    </main>
  );
}

function AdminPage({ navigate, notify, bookings }: { navigate: (p: Page) => void; notify: Notify; bookings: Booking[] }) {
  const [tab, setTab] = useState("Dashboard");
  const [customers, setCustomers] = useState<any[]>([]);
  useEffect(() => {
    supabase.from("profiles").select("id, full_name, phone, created_at").order("created_at", { ascending: false }).then(({ data }) => setCustomers(data ?? []));
  }, [tab]);
  const revenue = bookings.filter((b) => b.status === "completed").reduce((s, b) => s + Number(b.price), 0);
  const pending = bookings.filter((b) => b.status === "pending").length;
  const setStatus = async (b: Booking, status: string) => {
    const { error } = await supabase.from("service_bookings").update({ status }).eq("id", b.id);
    if (error) notify(error.message, true); else notify(`Booking #${b.id} → ${statusLabel(status)}`);
  };
  const BookingsTable = ({ rows }: { rows: Booking[] }) => (
    <section className="admin-table">
      <div className="table-head"><span>Service</span><span>Schedule</span><span>Bike</span><span>Status</span></div>
      {rows.map((b) => <div className="table-row" key={b.id}><span>{b.service} · {peso(b.price)}</span><span>{b.booking_date} {b.booking_time}</span><span>{b.bike_type || "—"}</span>
        <select value={b.status} onChange={(e) => setStatus(b, e.target.value)}>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></div>)}
      {!rows.length && <p>No bookings yet.</p>}
    </section>
  );
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar"><Logo onClick={() => navigate("home")} /><small>MANAGEMENT</small>
        {["Dashboard", "Bookings", "Customers"].map((i) => <button className={i === tab ? "selected" : ""} key={i} onClick={() => setTab(i)}>{i}</button>)}
        <Button variant="secondary" onClick={() => navigate("home")}>Back to Site</Button></aside>
      <main className="admin-main"><div className="admin-top"><div><span className="eyebrow">ADMIN</span><h1>{tab}</h1></div></div>
        {tab === "Dashboard" && <>
          <div className="kpi-grid">{[["Completed Revenue", peso(revenue)], ["Bookings", String(bookings.length)], ["Pending", String(pending)], ["Customers", String(customers.length)]].map(([l, v]) => <article key={l}><small>{l}</small><strong>{v}</strong></article>)}</div>
          <h2>Recent bookings</h2><BookingsTable rows={bookings.slice(0, 5)} /></>}
        {tab === "Bookings" && <BookingsTable rows={bookings} />}
        {tab === "Customers" && <section className="admin-table"><div className="table-head"><span>Name</span><span>Phone</span><span>Joined</span></div>{customers.map((c) => <div className="table-row" key={c.id}><span>{c.full_name || "—"}</span><span>{c.phone || "—"}</span><span>{fmtDate(c.created_at)}</span></div>)}</section>}
      </main>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(toPage(new URLSearchParams(window.location.search).get("page")));
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [preselect, setPreselect] = useState("");
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  const uid = session?.user.id;

  const notify: Notify = (message, error) => { setToast({ message, error }); window.setTimeout(() => setToast(null), 3200); };
  const navigate = (target: Page) => {
    setPage(target);
    window.history.pushState({}, "", target === "home" ? window.location.pathname : `${window.location.pathname}?page=${target}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") { setRecovery(true); setPage("login"); }
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const onPop = () => setPage(toPage(new URLSearchParams(window.location.search).get("page")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const reloadBookings = useCallback(async () => {
    if (!uid) return setBookings([]);
    // RLS: customers receive only their own rows, admins receive all rows
    const { data } = await supabase.from("service_bookings").select("*").order("created_at", { ascending: false });
    setBookings((data ?? []).map((b: any) => ({ ...b, price: Number(b.price) })));
  }, [uid]);

  useEffect(() => {
    if (!uid) { setIsAdmin(false); setBookings([]); return; }
    supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle().then(({ data }) => setIsAdmin(data?.role === "admin"));
    reloadBookings();
    const ch = supabase.channel(`bookings-${uid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "service_bookings" }, () => reloadBookings())
      .subscribe((status) => { if (status === "SUBSCRIBED") reloadBookings(); });
    return () => { supabase.removeChannel(ch); };
  }, [uid, reloadBookings]);

  const logout = async () => { await supabase.auth.signOut(); notify("Logged out"); navigate("home"); };
  const pickService = (name: string) => { setPreselect(name); navigate("services"); };

  if (page === "deck") return <Deck />;
  if (!isConfigured) return <main className="section container narrow"><h1>Supabase not configured</h1><p className="lead">Copy <code>.env.example</code> to <code>.env</code>, fill in your project URL and publishable key, then restart <code>npm run dev</code>.</p></main>;
  if (!authReady) return <main className="section container"><p>Loading…</p></main>;

  const mine = bookings.filter((b) => b.user_id === uid);
  let content: React.ReactNode;
  if (page === "home") content = <HomePage navigate={navigate} pickService={pickService} />;
  else if (page === "services") content = <ServicesPage key={preselect} notify={notify} session={session} navigate={navigate} preselect={preselect} onBooked={reloadBookings} />;
  else if (page === "bookings") content = <BookingsPage bookings={mine} navigate={navigate} session={session} />;
  else if (page === "login") content = <LoginPage notify={notify} navigate={navigate} recovery={recovery} />;
  else if (page === "account") content = session ? <AccountPage session={session} bookings={mine} navigate={navigate} notify={notify} onLogout={logout} /> : <LoginPage notify={notify} navigate={navigate} recovery={false} />;
  else if (page === "admin") content = isAdmin ? <AdminPage navigate={navigate} notify={notify} bookings={bookings} /> : <main className="section container empty-state"><h2>Admins only</h2><p>Your account does not have administrator access.</p><Button onClick={() => navigate("home")}>Back to site</Button></main>;
  else content = <HomePage navigate={navigate} pickService={pickService} />;

  return (
    <div className="app-shell">
      {page !== "admin" && <Header page={page} navigate={navigate} session={session} isAdmin={isAdmin} />}
      {content}
      {page !== "admin" && <Footer navigate={navigate} />}
      {toast && <div className={toast.error ? "toast toast-error" : "toast"} role="status">{toast.message}</div>}
    </div>
  );
}
