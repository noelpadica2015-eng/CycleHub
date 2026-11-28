import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  BIKE_TYPES,
  HOME_SERVICE_FEE,
  SERVICE_OPTIONS,
  normalizeSelectedServices,
  type PaymentMethod,
  type SelectedService,
  type ServiceMode,
} from "../lib/bookingCatalog";
import { supabase } from "../lib/supabase";

export type { PaymentMethod, SelectedService, ServiceMode };

export type AdminBooking = {
  id: number;
  user_id: string;
  customer_name?: string | null;
  customer_email?: string | null;
  service: string;
  selected_services?: SelectedService[] | null;
  price: number;
  total_price?: number | null;
  booking_date: string;
  booking_time: string;
  service_mode?: ServiceMode | string | null;
  bike_type: string | null;
  bike_brand?: string | null;
  phone_number?: string | null;
  address?: string | null;
  landmark?: string | null;
  notes?: string | null;
  payment_method?: PaymentMethod | string | null;
  status: string;
  created_at: string;
};

export type AdminProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "customer" | "admin";
  created_at: string;
};

type AdminTab = "Overview" | "Bookings" | "Users";

type BookingFormState = {
  id: number | null;
  user_id: string;
  customer_name: string;
  selected_service_ids: string[];
  service_mode: ServiceMode;
  booking_date: string;
  booking_time: string;
  bike_type: string;
  bike_brand: string;
  phone_number: string;
  address: string;
  landmark: string;
  notes: string;
  payment_method: PaymentMethod;
  status: string;
};

const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;
const TIME_SLOTS = ["9:00 AM", "10:00 AM", "1:30 PM", "3:00 PM"] as const;

const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const serviceModeLabel = (m?: string | null) =>
  m === "home_service" ? "Home Service / Pick-up" : "Shop Drop-off";
const paymentMethodLabel = (m?: string | null) =>
  m === "gcash_bank" ? "GCash / Bank Transfer" : "Cash on Service";
const peso = (value: number) => `₱${Number(value).toLocaleString("en-PH")}`;
const fmtDate = (d: string) =>
  new Date(d).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const finalPriceOf = (b: Pick<AdminBooking, "price" | "total_price">) =>
  Number(b.total_price ?? b.price);

function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function UserAvatar({ profile }: { profile: Pick<AdminProfile, "full_name" | "email" | "avatar_url"> }) {
  const [failed, setFailed] = useState(false);
  const label = profile.full_name || profile.email || "U";
  const initials = label
    .split(" ")
    .filter(Boolean)
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin-avatar" aria-hidden="true">
      {profile.avatar_url && !failed ? (
        <img
          src={profile.avatar_url}
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}

export default function AdminDashboard({
  session,
  bookings,
  onReloadBookings,
  onBackToSite,
  onLogout,
  notify,
}: {
  session: Session;
  bookings: AdminBooking[];
  onReloadBookings: () => Promise<void>;
  onBackToSite: () => void;
  onLogout: () => void;
  notify: (message: string, error?: boolean) => void;
}) {
  const [tab, setTab] = useState<AdminTab>("Overview");
  const [users, setUsers] = useState<AdminProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Filters
  const [bookingSearch, setBookingSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // Booking add/edit form & delete confirm
  const [formOpen, setFormOpen] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<BookingFormState>(() => ({
    id: null,
    user_id: session.user.id,
    customer_name: "",
    selected_service_ids: [SERVICE_OPTIONS[0].id],
    service_mode: "drop_off",
    booking_date: getTodayLocalIso(),
    booking_time: TIME_SLOTS[1],
    bike_type: BIKE_TYPES[0],
    bike_brand: "",
    phone_number: "",
    address: "",
    landmark: "",
    notes: "",
    payment_method: "cash",
    status: "pending",
  }));

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, phone, avatar_url, role, created_at")
      .order("created_at", { ascending: false });
    setLoadingUsers(false);
    if (error) {
      notify(error.message, true);
      return;
    }
    setUsers(
      ((data ?? []) as AdminProfile[]).map((u) => ({
        ...u,
        role: u.role === "admin" ? "admin" : "customer",
      }))
    );
  }, [notify]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const usersById = useMemo(() => {
    const map = new Map<string, AdminProfile>();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const sendConfirmationEmail = useCallback(
    async (booking: {
      user_id: string;
      customer_name?: string | null;
      customer_email?: string | null;
      service: string;
      price: number;
      total_price?: number | null;
      booking_date: string;
      booking_time: string;
      bike_type?: string | null;
      bike_brand?: string | null;
      status: string;
    }) => {
      const owner = usersById.get(booking.user_id);
      const email = owner?.email || booking.customer_email || "";
      if (!email) return false;

      const bikeLabel = [booking.bike_type, booking.bike_brand].filter(Boolean).join(" — ");
      try {
        const { error } = await supabase.functions.invoke("send-booking-email", {
          body: {
            email,
            customerName: booking.customer_name || owner?.full_name || "Rider",
            serviceName: booking.service,
            bookingDate: booking.booking_date,
            bookingTime: booking.booking_time,
            bikeType: bikeLabel || "Standard bike",
            price: Number(booking.total_price ?? booking.price),
            status: booking.status,
          },
        });
        return !error;
      } catch {
        return false;
      }
    },
    [usersById]
  );

  const stats = useMemo(() => {
    const completedRevenue = bookings
      .filter((b) => b.status === "completed")
      .reduce((sum, b) => sum + finalPriceOf(b), 0);
    const pending = bookings.filter((b) => b.status === "pending").length;
    const confirmed = bookings.filter((b) => b.status === "confirmed").length;
    const completed = bookings.filter((b) => b.status === "completed").length;
    const cancelled = bookings.filter((b) => b.status === "cancelled").length;
    const admins = users.filter((u) => u.role === "admin").length;
    return {
      totalUsers: users.length,
      admins,
      customers: users.length - admins,
      totalBookings: bookings.length,
      pending,
      confirmed,
      completed,
      cancelled,
      completedRevenue,
    };
  }, [bookings, users]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      const owner = usersById.get(b.user_id);
      const itemNames = normalizeSelectedServices(b.selected_services, b.service, b.price)
        .map((s) => s.name)
        .join(" ");
      const haystack = [
        String(b.id),
        b.service,
        itemNames,
        b.bike_type ?? "",
        b.bike_brand ?? "",
        b.phone_number ?? "",
        b.address ?? "",
        b.landmark ?? "",
        b.notes ?? "",
        serviceModeLabel(b.service_mode),
        paymentMethodLabel(b.payment_method),
        b.booking_date,
        b.booking_time,
        b.status,
        b.customer_name ?? "",
        owner?.full_name ?? "",
        owner?.email ?? "",
        b.customer_email ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [bookings, bookingSearch, statusFilter, usersById]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      const haystack = [u.full_name ?? "", u.email ?? "", u.phone ?? "", u.role].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [users, userSearch, roleFilter]);

  const openAddBooking = () => {
    const defaultUser = users[0];
    setForm({
      id: null,
      user_id: defaultUser?.id ?? session.user.id,
      customer_name: defaultUser?.full_name ?? "",
      selected_service_ids: [SERVICE_OPTIONS[0].id],
      service_mode: "drop_off",
      booking_date: getTodayLocalIso(),
      booking_time: TIME_SLOTS[1],
      bike_type: BIKE_TYPES[0],
      bike_brand: "",
      phone_number: defaultUser?.phone ?? "",
      address: "",
      landmark: "",
      notes: "",
      payment_method: "cash",
      status: "pending",
    });
    setFormOpen(true);
    setTab("Bookings");
  };

  const openEditBooking = (b: AdminBooking) => {
    const items = normalizeSelectedServices(b.selected_services, b.service, b.price);
    const matchedIds = SERVICE_OPTIONS.filter((opt) =>
      items.some((s) => s.id === opt.id || s.name.toLowerCase() === opt.name.toLowerCase())
    ).map((opt) => opt.id);
    const owner = usersById.get(b.user_id);

    setForm({
      id: b.id,
      user_id: b.user_id,
      customer_name: b.customer_name || owner?.full_name || "",
      selected_service_ids: matchedIds.length > 0 ? matchedIds : [SERVICE_OPTIONS[0].id],
      service_mode: b.service_mode === "home_service" ? "home_service" : "drop_off",
      booking_date: b.booking_date,
      booking_time: b.booking_time,
      bike_type: b.bike_type ?? BIKE_TYPES[0],
      bike_brand: b.bike_brand ?? "",
      phone_number: b.phone_number ?? owner?.phone ?? "",
      address: b.address ?? "",
      landmark: b.landmark ?? "",
      notes: b.notes ?? "",
      payment_method: b.payment_method === "gcash_bank" ? "gcash_bank" : "cash",
      status: b.status,
    });
    setFormOpen(true);
    setTab("Bookings");
  };

  const toggleFormService = (serviceId: string) => {
    setForm((prev) => ({
      ...prev,
      selected_service_ids: prev.selected_service_ids.includes(serviceId)
        ? prev.selected_service_ids.filter((id) => id !== serviceId)
        : [...prev.selected_service_ids, serviceId],
    }));
  };

  const formSelectedServices: SelectedService[] = useMemo(
    () =>
      SERVICE_OPTIONS.filter((s) => form.selected_service_ids.includes(s.id)).map(({ id, name, price }) => ({
        id,
        name,
        price,
      })),
    [form.selected_service_ids]
  );

  const formSubtotal = useMemo(
    () => formSelectedServices.reduce((sum, s) => sum + s.price, 0),
    [formSelectedServices]
  );

  const computedFormTotal = formSubtotal + (form.service_mode === "home_service" ? HOME_SERVICE_FEE : 0);

  const saveBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.user_id) return notify("Select a registered customer", true);
    if (formSelectedServices.length === 0) return notify("Select at least one service", true);
    if (!form.booking_date) return notify("Choose a booking date", true);
    if (form.service_mode === "home_service" && !form.address.trim()) {
      return notify("Enter an address for Home Service / Pick-up", true);
    }

    const existingBooking = form.id !== null ? bookings.find((b) => b.id === form.id) : null;
    const owner = usersById.get(form.user_id);
    const serviceSummary = formSelectedServices.map((s) => s.name).join(", ");

    setSavingForm(true);
    const payload = {
      user_id: form.user_id,
      customer_name: form.customer_name.trim() || owner?.full_name || null,
      customer_email: owner?.email ?? existingBooking?.customer_email ?? null,
      service: serviceSummary,
      selected_services: formSelectedServices,
      price: formSubtotal,
      total_price: computedFormTotal,
      booking_date: form.booking_date,
      booking_time: form.booking_time,
      service_mode: form.service_mode,
      bike_type: form.bike_type.trim() || null,
      bike_brand: form.bike_brand.trim() || null,
      phone_number: form.phone_number.trim() || null,
      address: form.service_mode === "home_service" ? form.address.trim() || null : null,
      landmark: form.service_mode === "home_service" ? form.landmark.trim() || null : null,
      notes: form.notes.trim() || null,
      payment_method: form.payment_method,
      status: form.status,
    };

    const { error } =
      form.id === null
        ? await supabase.from("service_bookings").insert(payload)
        : await supabase.from("service_bookings").update(payload).eq("id", form.id);

    setSavingForm(false);
    if (error) {
      notify(error.message, true);
      return;
    }

    const becameConfirmed = form.status === "confirmed" && existingBooking?.status !== "confirmed";
    if (becameConfirmed) {
      const emailSent = await sendConfirmationEmail(payload);
      notify(
        emailSent
          ? `Booking confirmed — customer notified in-app & by email!`
          : `Booking confirmed — customer notified in-app!`
      );
    } else {
      notify(form.id === null ? "Booking created" : `Booking #${form.id} updated`);
    }

    setFormOpen(false);
    await onReloadBookings();
  };

  const updateBookingStatus = async (b: AdminBooking, status: string) => {
    setBusyId(`booking-${b.id}`);
    const { error } = await supabase.from("service_bookings").update({ status }).eq("id", b.id);
    setBusyId(null);
    if (error) {
      notify(error.message, true);
      return;
    }

    if (status === "confirmed" && b.status !== "confirmed") {
      const emailSent = await sendConfirmationEmail({ ...b, status: "confirmed" });
      notify(
        emailSent
          ? `Booking #${b.id} confirmed — customer notified in-app & by email!`
          : `Booking #${b.id} confirmed — customer notified in-app!`
      );
    } else {
      notify(`Booking #${b.id} → ${statusLabel(status)}`);
    }

    await onReloadBookings();
  };

  const deleteBooking = async (id: number) => {
    setBusyId(`delete-${id}`);
    const { error } = await supabase.from("service_bookings").delete().eq("id", id);
    setBusyId(null);
    setConfirmDeleteId(null);
    if (error) notify(error.message, true);
    else {
      notify(`Booking #${id} deleted`);
      await onReloadBookings();
    }
  };

  const toggleUserRole = async (user: AdminProfile) => {
    if (user.id === session.user.id) {
      notify("You cannot remove your own admin access", true);
      return;
    }
    const nextRole = user.role === "admin" ? "customer" : "admin";
    setBusyId(`user-${user.id}`);
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    setBusyId(null);
    if (error) {
      notify(error.message, true);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));
    notify(`${user.full_name || user.email || "User"} is now ${nextRole}`);
  };

  const renderBookingsRows = (rows: AdminBooking[], compact = false) => (
    <section className="admin-table">
      <div className={compact ? "admin-grid-row admin-grid-head compact" : "admin-grid-row admin-grid-head"}>
        <span>Services & Bike</span>
        <span>Customer & Contact</span>
        <span>Schedule & Notes</span>
        <span>Status</span>
        <span>Actions</span>
      </div>
      {rows.map((b) => {
        const owner = usersById.get(b.user_id);
        const isBusy = busyId === `booking-${b.id}`;
        const isHome = b.service_mode === "home_service";
        const displayPrice = finalPriceOf(b);
        const contactPhone = b.phone_number || owner?.phone || "";
        const selectedItems = normalizeSelectedServices(b.selected_services, b.service, b.price);
        return (
          <div className={compact ? "admin-grid-row compact" : "admin-grid-row"} key={b.id}>
            <div className="admin-cell-stack">
              <strong>
                #{b.id} · {peso(displayPrice)}
              </strong>
              <ul className="booking-services-list compact">
                {selectedItems.map((s) => (
                  <li key={`${b.id}-${s.id}`}>
                    <span>{s.name}</span>
                    <span>{peso(s.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="admin-pill-row">
                <span className={isHome ? "mode-badge mode-home" : "mode-badge mode-dropoff"}>
                  {isHome ? "Home Service (+₱150)" : "Shop Drop-off"}
                </span>
                <span className="payment-badge">{paymentMethodLabel(b.payment_method)}</span>
              </div>
              <small className="admin-sub">
                {b.bike_type || "Bike"}
                {b.bike_brand ? ` (${b.bike_brand})` : ""}
              </small>
            </div>
            <div className="admin-cell-stack">
              <strong>{b.customer_name || owner?.full_name || "Customer"}</strong>
              <small className="admin-sub">{owner?.email || b.customer_email || b.user_id.slice(0, 8)}</small>
              <small className="admin-contact-line">
                <strong>Tel:</strong> {contactPhone || "Not provided"}
              </small>
              {isHome && (
                <small className="admin-address-line">
                  <strong>Addr:</strong> {b.address || "—"}
                  {b.landmark ? ` (${b.landmark})` : ""}
                </small>
              )}
            </div>
            <div className="admin-cell-stack">
              <strong>{b.booking_date}</strong>
              <small className="admin-sub">{b.booking_time}</small>
              {b.notes && <small className="admin-notes-chip">Note: {b.notes}</small>}
            </div>
            <div>
              <select
                aria-label={`Status for booking #${b.id}`}
                value={b.status}
                disabled={isBusy}
                onChange={(e) => updateBookingStatus(b, e.target.value)}
                className={`status-select status-${b.status}`}
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-row-actions">
              {b.status === "pending" && (
                <button
                  className="btn-inline btn-inline-confirm"
                  type="button"
                  disabled={isBusy}
                  onClick={() => updateBookingStatus(b, "confirmed")}
                >
                  {isBusy ? "Confirming…" : "Confirm Booking"}
                </button>
              )}
              {b.status === "confirmed" && (
                <button
                  className="btn-inline btn-inline-confirm"
                  type="button"
                  disabled={isBusy}
                  onClick={() => updateBookingStatus(b, "completed")}
                >
                  Complete
                </button>
              )}
              {(b.status === "pending" || b.status === "confirmed") && (
                <button
                  className="btn-inline"
                  type="button"
                  disabled={isBusy}
                  onClick={() => updateBookingStatus(b, "cancelled")}
                >
                  Cancel
                </button>
              )}
              {!compact && (
                <>
                  <button className="btn-inline" type="button" onClick={() => openEditBooking(b)}>
                    Edit
                  </button>
                  {confirmDeleteId === b.id ? (
                    <>
                      <button
                        className="btn-inline btn-inline-danger"
                        type="button"
                        disabled={busyId === `delete-${b.id}`}
                        onClick={() => deleteBooking(b.id)}
                      >
                        {busyId === `delete-${b.id}` ? "Deleting…" : "Confirm"}
                      </button>
                      <button className="btn-inline" type="button" onClick={() => setConfirmDeleteId(null)}>
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn-inline btn-inline-danger"
                      type="button"
                      onClick={() => setConfirmDeleteId(b.id)}
                    >
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
      {!rows.length && <p className="admin-empty">No matching bookings found.</p>}
    </section>
  );

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <button className="logo" onClick={onBackToSite} aria-label="CycleHub home">
          <span className="logo-mark">CH</span>
          <span>CYCLEHUB</span>
        </button>
        <small>ADMIN DASHBOARD</small>
        <div className="admin-nav-list">
          {(["Overview", "Bookings", "Users"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={item === tab ? "selected" : ""}
              onClick={() => setTab(item)}
            >
              <span>{item}</span>
              {item === "Bookings" && <span className="nav-count">{stats.totalBookings}</span>}
              {item === "Users" && <span className="nav-count">{stats.totalUsers}</span>}
            </button>
          ))}
        </div>
        <div className="admin-sidebar-foot">
          <p className="admin-signed-in">{session.user.email}</p>
          <button className="btn btn-secondary full" type="button" onClick={onBackToSite}>
            Back to Site
          </button>
          <button className="btn btn-ghost admin-signout full" type="button" onClick={onLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-mobile-bar">
          {(["Overview", "Bookings", "Users"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={item === tab ? "selected" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
          <button type="button" onClick={onBackToSite}>
            Site
          </button>
        </div>

        <div className="admin-top">
          <div>
            <span className="eyebrow">PROTECTED ADMIN PANEL</span>
            <h1>{tab}</h1>
          </div>
          <div className="button-row">
            <button className="btn btn-primary" type="button" onClick={openAddBooking}>
              + Add Booking
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                onReloadBookings();
                loadUsers();
                notify("Dashboard refreshed");
              }}
            >
              Refresh
            </button>
          </div>
        </div>

        {tab === "Overview" && (
          <>
            <div className="kpi-grid">
              <article>
                <small>Registered Users</small>
                <strong>{stats.totalUsers}</strong>
                <span>
                  {stats.admins} admin{stats.admins === 1 ? "" : "s"} · {stats.customers} customer
                  {stats.customers === 1 ? "" : "s"}
                </span>
              </article>
              <article>
                <small>Total Bookings</small>
                <strong>{stats.totalBookings}</strong>
                <span>{stats.confirmed} confirmed</span>
              </article>
              <article>
                <small>Pending Approval</small>
                <strong>{stats.pending}</strong>
                <span>{stats.completed} completed</span>
              </article>
              <article>
                <small>Completed Revenue</small>
                <strong>{peso(stats.completedRevenue)}</strong>
                <span>{stats.cancelled} cancelled</span>
              </article>
            </div>

            <div className="admin-section-head">
              <h2>Recent bookings</h2>
              <button className="btn btn-ghost" type="button" onClick={() => setTab("Bookings")}>
                Manage all bookings →
              </button>
            </div>
            {renderBookingsRows(bookings.slice(0, 5), true)}

            <div className="admin-section-head" style={{ marginTop: 28 }}>
              <h2>Newest Google users</h2>
              <button className="btn btn-ghost" type="button" onClick={() => setTab("Users")}>
                Manage all users →
              </button>
            </div>
            <section className="admin-table">
              <div className="admin-users-row admin-grid-head">
                <span>User</span>
                <span>Email</span>
                <span>Role</span>
                <span>Joined</span>
              </div>
              {users.slice(0, 5).map((u) => (
                <div className="admin-users-row" key={u.id}>
                  <div className="admin-user-cell">
                    <UserAvatar profile={u} />
                    <div>
                      <strong>{u.full_name || "—"}</strong>
                      <small className="admin-sub">{u.phone || "No phone"}</small>
                    </div>
                  </div>
                  <span>{u.email || "—"}</span>
                  <span>
                    <span className={`role-badge role-${u.role}`}>{statusLabel(u.role)}</span>
                  </span>
                  <span>{fmtDate(u.created_at)}</span>
                </div>
              ))}
              {!loadingUsers && !users.length && <p className="admin-empty">No users registered yet.</p>}
            </section>
          </>
        )}

        {tab === "Bookings" && (
          <>
            {formOpen && (
              <form className="admin-form-card" onSubmit={saveBooking}>
                <div className="admin-section-head" style={{ marginBottom: 16 }}>
                  <h2>{form.id === null ? "Add Booking" : `Edit Booking #${form.id}`}</h2>
                  <button className="btn btn-ghost" type="button" onClick={() => setFormOpen(false)}>
                    Close
                  </button>
                </div>
                <div className="admin-form-grid">
                  <label>
                    Account
                    <select
                      value={form.user_id}
                      onChange={(e) => {
                        const u = usersById.get(e.target.value);
                        setForm((prev) => ({
                          ...prev,
                          user_id: e.target.value,
                          customer_name: u?.full_name || prev.customer_name,
                          phone_number: prev.phone_number || u?.phone || "",
                        }));
                      }}
                      required
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.full_name || u.email || u.id} {u.email ? `(${u.email})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Customer Name
                    <input
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      placeholder="Juan Dela Cruz"
                    />
                  </label>

                  <div className="wide">
                    <span className="admin-services-legend">
                      Select Services ({formSelectedServices.length} selected · Final Total:{" "}
                      <strong>{peso(computedFormTotal)}</strong>)
                    </span>
                    <div className="admin-service-checks">
                      {SERVICE_OPTIONS.map((service) => {
                        const checked = form.selected_service_ids.includes(service.id);
                        return (
                          <label
                            key={service.id}
                            className={checked ? "admin-service-check selected" : "admin-service-check"}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFormService(service.id)}
                            />
                            <span>{service.name}</span>
                            <strong>{peso(service.price)}</strong>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <label>
                    Service Option
                    <select
                      value={form.service_mode}
                      onChange={(e) =>
                        setForm({ ...form, service_mode: e.target.value as ServiceMode })
                      }
                    >
                      <option value="drop_off">Shop Drop-off (Free / +₱0)</option>
                      <option value="home_service">Home Service / Pick-up (+₱150)</option>
                    </select>
                  </label>
                  <label>
                    Payment Method
                    <select
                      value={form.payment_method}
                      onChange={(e) =>
                        setForm({ ...form, payment_method: e.target.value as PaymentMethod })
                      }
                    >
                      <option value="cash">Cash on Service</option>
                      <option value="gcash_bank">GCash / Bank Transfer</option>
                    </select>
                  </label>
                  <label>
                    Date
                    <input
                      type="date"
                      value={form.booking_date}
                      onChange={(e) => setForm({ ...form, booking_date: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Time Slot
                    <select
                      value={form.booking_time}
                      onChange={(e) => setForm({ ...form, booking_time: e.target.value })}
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Bike Type
                    <select
                      value={form.bike_type}
                      onChange={(e) => setForm({ ...form, bike_type: e.target.value })}
                    >
                      {BIKE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Bike Brand & Model
                    <input
                      value={form.bike_brand}
                      onChange={(e) => setForm({ ...form, bike_brand: e.target.value })}
                      placeholder="e.g. Giant Talon, Trinx"
                    />
                  </label>
                  <label>
                    Contact Number
                    <input
                      type="tel"
                      value={form.phone_number}
                      onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                      placeholder="09XX XXX XXXX"
                    />
                  </label>
                  <label>
                    Status
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {statusLabel(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {form.service_mode === "home_service" && (
                    <>
                      <label className="wide">
                        Street / Barangay / City Address
                        <input
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          placeholder="Street, Barangay, City"
                          required
                        />
                      </label>
                      <label className="wide">
                        Landmark / Delivery Notes
                        <input
                          value={form.landmark}
                          onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                          placeholder="e.g. Near blue gate, call on arrival"
                        />
                      </label>
                    </>
                  )}
                  <label className="wide">
                    Issue / Mechanic Notes
                    <textarea
                      rows={2}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="e.g. Brake tuning, noisy chain, flat rear tire"
                    />
                  </label>
                </div>
                <div className="button-row" style={{ marginTop: 18 }}>
                  <button className="btn btn-primary" type="submit" disabled={savingForm}>
                    {savingForm ? "Saving…" : form.id === null ? "Create Booking" : "Save Changes"}
                  </button>
                  <button className="btn btn-secondary" type="button" onClick={() => setFormOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="admin-toolbar">
              <input
                type="search"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search by booking #, customer, phone, address, service, or bike…"
                aria-label="Search bookings"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter bookings by status"
              >
                <option value="all">All statuses ({bookings.length})</option>
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusLabel(s)} ({bookings.filter((b) => b.status === s).length})
                  </option>
                ))}
              </select>
            </div>

            {renderBookingsRows(filteredBookings)}
          </>
        )}

        {tab === "Users" && (
          <>
            <div className="admin-toolbar">
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name, email, or phone…"
                aria-label="Search users"
              />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter users by role"
              >
                <option value="all">All roles ({users.length})</option>
                <option value="admin">Admins ({stats.admins})</option>
                <option value="customer">Customers ({stats.customers})</option>
              </select>
            </div>

            <section className="admin-table">
              <div className="admin-users-row admin-users-manage admin-grid-head">
                <span>User</span>
                <span>Email</span>
                <span>Role</span>
                <span>Joined</span>
                <span>Access</span>
              </div>
              {filteredUsers.map((u) => {
                const isSelf = u.id === session.user.id;
                return (
                  <div className="admin-users-row admin-users-manage" key={u.id}>
                    <div className="admin-user-cell">
                      <UserAvatar profile={u} />
                      <div>
                        <strong>{u.full_name || "—"}</strong>
                        <small className="admin-sub">{u.phone || "No phone"}</small>
                      </div>
                    </div>
                    <span>{u.email || "—"}</span>
                    <span>
                      <span className={`role-badge role-${u.role}`}>{statusLabel(u.role)}</span>
                    </span>
                    <span>{fmtDate(u.created_at)}</span>
                    <div>
                      {isSelf ? (
                        <span className="admin-sub">Current admin</span>
                      ) : (
                        <button
                          className="btn-inline"
                          type="button"
                          disabled={busyId === `user-${u.id}`}
                          onClick={() => toggleUserRole(u)}
                        >
                          {busyId === `user-${u.id}`
                            ? "Updating…"
                            : u.role === "admin"
                              ? "Set Customer"
                              : "Make Admin"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {loadingUsers && <p className="admin-empty">Loading users…</p>}
              {!loadingUsers && !filteredUsers.length && <p className="admin-empty">No matching users found.</p>}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
