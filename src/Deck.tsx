import { useEffect, useState } from "react";

/* ── Shared mobile frame (for finance app screens) ───────────────── */
function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto" style={{ width: 180, height: 360 }}>
      <div
        className="absolute inset-0 rounded-[22px] shadow-2xl overflow-hidden border-2 border-gray-700"
        style={{ background: "#f4f1e8" }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Saving Goals Mockup ─────────────────────────────────────────── */
function SavingGoalsMockup() {
  return (
    <MobileFrame>
      <div className="w-full h-full overflow-hidden" style={{ fontFamily: "sans-serif" }}>
        {/* Header */}
        <div className="px-3 pt-3 pb-1">
          <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700 }}>{"< Expense Goal"}</p>
          <p style={{ fontSize: 13, color: "#26382b", fontWeight: 900, marginTop: 4 }}>Saving Goals</p>
        </div>
        {/* Goal card 1 */}
        <div className="mx-2 mb-2 rounded-xl overflow-hidden" style={{ background: "#05543e" }}>
          <div className="px-3 pt-2 pb-1 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center" style={{ fontSize: 9 }}>📱</div>
            <p style={{ fontSize: 8, color: "white", fontWeight: 700, letterSpacing: 0.5 }}>NEW PHONE</p>
          </div>
          <div className="mx-2 mb-1 rounded-lg px-2 py-1" style={{ background: "#f4f1e8" }}>
            <p style={{ fontSize: 6, color: "#26382b" }}>Target: ₱15,000</p>
            <p style={{ fontSize: 6, color: "#26382b" }}>Deadline: Aug 20, 2027</p>
          </div>
          <div className="mx-2 mb-1 flex items-center gap-1">
            <div className="flex-1 h-1.5 rounded-full bg-white/20">
              <div className="h-1.5 rounded-full bg-green-400" style={{ width: "60%" }} />
            </div>
            <p style={{ fontSize: 6, color: "white" }}>60%</p>
          </div>
          <p className="px-3 pb-2" style={{ fontSize: 6, color: "white" }}>Saved: 9,000 / 15,000</p>
        </div>
        {/* Goal card 2 */}
        <div className="mx-2 mb-3 rounded-xl overflow-hidden" style={{ background: "#05543e" }}>
          <div className="px-3 pt-2 pb-1 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center" style={{ fontSize: 9 }}>🧳</div>
            <p style={{ fontSize: 8, color: "white", fontWeight: 700, letterSpacing: 0.5 }}>TRAVEL</p>
          </div>
          <div className="mx-2 mb-1 rounded-lg px-2 py-1" style={{ background: "#f4f1e8" }}>
            <p style={{ fontSize: 6, color: "#26382b" }}>Target: ₱10,000</p>
            <p style={{ fontSize: 6, color: "#26382b" }}>Deadline: Jan 1, 2027</p>
          </div>
          <div className="mx-2 mb-1 flex items-center gap-1">
            <div className="flex-1 h-1.5 rounded-full bg-white/20">
              <div className="h-1.5 rounded-full bg-green-400" style={{ width: "100%" }} />
            </div>
            <p style={{ fontSize: 6, color: "white" }}>100%</p>
          </div>
          <p className="px-3 pb-2" style={{ fontSize: 6, color: "white" }}>Saved: 10,000 / 10,000</p>
        </div>
        {/* Add button */}
        <div className="flex justify-center">
          <div className="rounded-2xl px-5 py-2 shadow" style={{ background: "#05543e" }}>
            <p style={{ fontSize: 7, color: "white", fontWeight: 700 }}>Add New Savings</p>
          </div>
        </div>
        {/* Bottom nav */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-around py-1.5 border-t border-gray-200" style={{ background: "#faf8f3" }}>
          {["🏠 Home","⏱ Time","💰 Money","👤 Profile"].map(l => (
            <div key={l} className="flex flex-col items-center">
              <p style={{ fontSize: 5, color: "#7a7268" }}>{l}</p>
            </div>
          ))}
        </div>
      </div>
    </MobileFrame>
  );
}

/* ── Add New Savings Form Mockup ─────────────────────────────────── */
function AddNewSavingsMockup() {
  return (
    <MobileFrame>
      <div className="w-full h-full overflow-hidden" style={{ fontFamily: "sans-serif", background: "#f4f1e8" }}>
        <div className="px-3 pt-3 pb-2">
          <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700 }}>{"< Back"}</p>
          <p style={{ fontSize: 12, color: "#26382b", fontWeight: 900, marginTop: 4 }}>Add New Savings</p>
        </div>
        {/* Form fields */}
        <div className="px-3 space-y-2">
          {[
            { label: "Goal Name", placeholder: "e.g. New Phone" },
            { label: "Target Amount (₱)", placeholder: "15,000" },
            { label: "Deadline", placeholder: "Aug 20, 2027" },
            { label: "Initial Savings (₱)", placeholder: "0" },
          ].map(({ label, placeholder }) => (
            <div key={label}>
              <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 2 }}>{label}</p>
              <div className="w-full rounded-lg px-2 py-1.5 border border-gray-300" style={{ background: "white" }}>
                <p style={{ fontSize: 6, color: "#aaa" }}>{placeholder}</p>
              </div>
            </div>
          ))}
          {/* Category picker */}
          <div>
            <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 2 }}>Category</p>
            <div className="flex gap-1 flex-wrap">
              {["📱 Tech","✈️ Travel","🏠 Home","📚 Education","🎉 Other"].map((c, i) => (
                <div key={c} className="rounded-full px-2 py-0.5" style={{ background: i === 0 ? "#05543e" : "#e0ddd5", fontSize: 5, color: i === 0 ? "white" : "#26382b" }}>
                  {c}
                </div>
              ))}
            </div>
          </div>
          {/* Progress note */}
          <div className="rounded-lg px-2 py-1.5" style={{ background: "#e8f5e0", border: "1px solid #c8e6c0" }}>
            <p style={{ fontSize: 5.5, color: "#26382b" }}>💡 Tip: Set a realistic deadline and break down monthly targets to stay on track.</p>
          </div>
        </div>
        {/* Save button */}
        <div className="absolute bottom-6 left-4 right-4">
          <div className="w-full rounded-2xl py-2 flex items-center justify-center shadow" style={{ background: "#05543e" }}>
            <p style={{ fontSize: 7, color: "white", fontWeight: 700 }}>Save Goal</p>
          </div>
        </div>
      </div>
    </MobileFrame>
  );
}

/* ── Income Tracking Mockup ──────────────────────────────────────── */
function IncomeTrackingMockup() {
  return (
    <MobileFrame>
      <div className="w-full h-full overflow-hidden" style={{ fontFamily: "sans-serif", background: "#f4f1e8" }}>
        <div className="px-3 pt-3 pb-1">
          <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700 }}>{"< Income Tracking"}</p>
          <p style={{ fontSize: 11, color: "#26382b", fontWeight: 900, marginTop: 3 }}>Total Income</p>
          <p style={{ fontSize: 5.5, color: "#26382b" }}>As of August 28, 2026</p>
        </div>
        {/* Summary card */}
        <div className="mx-2 mb-2 rounded-xl py-2 text-center" style={{ background: "#05543e" }}>
          <p style={{ fontSize: 6, color: "#dce8d8", letterSpacing: 1 }}>TOTAL INCOME</p>
          <p style={{ fontSize: 18, color: "white", fontWeight: 900 }}>₱8,000</p>
          <p style={{ fontSize: 6, color: "#eaf2e7" }}>This Month</p>
        </div>
        {/* Income sources */}
        <div className="px-2 mb-1">
          <p style={{ fontSize: 7, color: "#26382b", fontWeight: 900 }}>INCOME SOURCES</p>
        </div>
        {[["💰","Allowance","₱4,000"],["💰","Salary","₱3,000"],["💼","Freelance","₱1,000"]].map(([ic,l,v]) => (
          <div key={l} className="mx-2 mb-1 flex items-center justify-between rounded-lg px-2 py-1.5 border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-1">
              <span style={{ fontSize: 8 }}>{ic}</span>
              <p style={{ fontSize: 7, color: "#26382b", fontWeight: 700 }}>{l}</p>
            </div>
            <div className="rounded-full px-2 py-0.5" style={{ background: "#05543e" }}>
              <p style={{ fontSize: 6, color: "white", fontWeight: 700 }}>{v}</p>
            </div>
          </div>
        ))}
        {/* Add button */}
        <div className="absolute bottom-6 left-3">
          <div className="rounded-2xl px-3 py-1.5 shadow" style={{ background: "#05543e" }}>
            <p style={{ fontSize: 6, color: "white", fontWeight: 700 }}>+ ADD CATEGORY</p>
          </div>
        </div>
      </div>
    </MobileFrame>
  );
}

/* ── Add Income Category Form Mockup ─────────────────────────────── */
function AddIncomeCategoryMockup() {
  return (
    <MobileFrame>
      <div className="w-full h-full overflow-hidden" style={{ fontFamily: "sans-serif", background: "#f4f1e8" }}>
        <div className="px-3 pt-3 pb-2">
          <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700 }}>{"< Back"}</p>
          <p style={{ fontSize: 12, color: "#26382b", fontWeight: 900, marginTop: 4 }}>Add Income Category</p>
        </div>
        <div className="px-3 space-y-2">
          {[
            { label: "Category Name", placeholder: "e.g. Freelance" },
            { label: "Expected Monthly (₱)", placeholder: "0" },
          ].map(({ label, placeholder }) => (
            <div key={label}>
              <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 2 }}>{label}</p>
              <div className="w-full rounded-lg px-2 py-1.5 border border-gray-300" style={{ background: "white" }}>
                <p style={{ fontSize: 6, color: "#aaa" }}>{placeholder}</p>
              </div>
            </div>
          ))}
          {/* Icon picker */}
          <div>
            <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 3 }}>Choose Icon</p>
            <div className="grid grid-cols-5 gap-1">
              {["💰","💼","📈","🏦","🎁","🛠","🎓","🏠","✈️","⭐"].map((ic, i) => (
                <div key={ic} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: i === 0 ? "#05543e" : "#e0ddd5", fontSize: 12 }}>
                  {ic}
                </div>
              ))}
            </div>
          </div>
          {/* Color picker */}
          <div>
            <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 3 }}>Color Label</p>
            <div className="flex gap-1">
              {["#05543e","#1d6a3e","#2e7d32","#1565c0","#6a1b9a","#b71c1c"].map((c, i) => (
                <div key={c} className="w-5 h-5 rounded-full border-2" style={{ background: c, borderColor: i === 0 ? "#fff" : "transparent" }} />
              ))}
            </div>
          </div>
          {/* Frequency */}
          <div>
            <p style={{ fontSize: 6, color: "#26382b", fontWeight: 700, marginBottom: 3 }}>Frequency</p>
            <div className="flex gap-1">
              {["Weekly","Monthly","One-time"].map((f, i) => (
                <div key={f} className="rounded-full px-2 py-0.5" style={{ background: i === 1 ? "#05543e" : "#e0ddd5", fontSize: 5.5, color: i === 1 ? "white" : "#26382b" }}>
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-4 right-4">
          <div className="w-full rounded-2xl py-2 flex items-center justify-center shadow" style={{ background: "#05543e" }}>
            <p style={{ fontSize: 7, color: "white", fontWeight: 700 }}>Add Category</p>
          </div>
        </div>
      </div>
    </MobileFrame>
  );
}

/* ── Botanical expense tracker mockups ───────────────────────────── */
const expenseCategories = [
  ["♜", "Food"],
  ["◆", "Transportation"],
  ["▤", "Bills"],
  ["◒", "Shopping"],
  ["✦", "Entertainment"],
  ["+", "Health"],
  ["•••", "Others"],
];

function BotanicalMark({ children, large = false }: { children: React.ReactNode; large?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full ${large ? "h-14 w-14 text-3xl" : "h-6 w-6 text-xs"}`}
      style={{ background: "#dcebd7", color: "#07543d", fontWeight: 900 }}
    >
      {children}
    </div>
  );
}

function BotanicalNav({ active }: { active: "Home" | "Goals" | "Expenses" | "Profile" }) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 grid grid-cols-4 border-t px-1 py-1.5"
      style={{ background: "rgba(252,250,239,.96)", borderColor: "#dce6d4" }}
    >
      {[
        ["⌂", "Home"],
        ["◎", "Goals"],
        ["▣", "Expenses"],
        ["♙", "Profile"],
      ].map(([icon, label]) => (
        <div
          key={label}
          className="mx-auto flex min-w-9 flex-col items-center rounded-xl px-1 py-0.5"
          style={{ background: active === label ? "#e5f0dc" : "transparent", color: "#07543d" }}
        >
          <span style={{ fontSize: 9, lineHeight: 1 }}>{icon}</span>
          <span style={{ fontSize: 4.5, marginTop: 2 }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function BotanicalPhone({
  children,
  active = "Expenses",
  nav = true,
}: {
  children: React.ReactNode;
  active?: "Home" | "Goals" | "Expenses" | "Profile";
  nav?: boolean;
}) {
  return (
    <div className="relative mx-auto" style={{ width: 202, height: 360 }}>
      <div
        className="absolute inset-0 overflow-hidden border-2 shadow-2xl"
        style={{
          background: "linear-gradient(155deg, #fbfaed 0%, #f8f7e9 72%, #e5f0dc 100%)",
          borderColor: "#d6dfcf",
          borderRadius: 22,
          color: "#123d2c",
          fontFamily: "Georgia, serif",
        }}
      >
        <div className="absolute -right-7 top-10 h-16 w-24 rotate-[-18deg] rounded-[100%]" style={{ background: "#edf3e5" }} />
        <div className="absolute -left-6 bottom-6 h-14 w-24 rotate-[25deg] rounded-[100%]" style={{ background: "#e4efdc" }} />
        <div className="relative h-full px-3 pb-10 pt-4">{children}</div>
        {nav && <BotanicalNav active={active} />}
      </div>
    </div>
  );
}

function BotanicalHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        <span style={{ color: "#13714e", fontSize: 14 }}>❧</span>
        <p style={{ fontSize: 10, fontWeight: 800 }}>{title}</p>
      </div>
      {action && (
        <div className="rounded-full px-2 py-1" style={{ background: "#e0edd9", fontSize: 5.5, fontWeight: 700 }}>
          + &nbsp;{action}
        </div>
      )}
    </div>
  );
}

function PrimaryAction({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex w-full items-center justify-center rounded-full py-2 shadow-sm"
      style={{ background: "linear-gradient(90deg,#32885e,#177548)", color: "white", fontSize: 6.5, fontWeight: 800 }}
    >
      {children}
    </div>
  );
}

function BotanicalField({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="mb-2">
      <p className="mb-1" style={{ fontSize: 5.5, fontWeight: 800 }}>{label}</p>
      <div className="flex items-center gap-2 rounded-lg border px-2 py-2 shadow-sm" style={{ background: "#fffef7", borderColor: "#e3e5d9" }}>
        <span style={{ color: "#14704d", fontSize: 8, fontWeight: 900 }}>{icon}</span>
        <span style={{ color: "#a1a39d", fontFamily: "sans-serif", fontSize: 5.5 }}>{value}</span>
        {(label.includes("Date") || label === "Category") && <span className="ml-auto" style={{ fontSize: 8 }}>›</span>}
      </div>
    </div>
  );
}

function ExpenseHomeMockup() {
  return (
    <BotanicalPhone active="Home">
      <BotanicalHeader title="All Expense Goal" />
      <p style={{ fontSize: 10, fontWeight: 900 }}>Hello!</p>
      <p style={{ color: "#587062", fontFamily: "sans-serif", fontSize: 5.5 }}>Track your expenses, achieve your goals!</p>
      <div className="my-2 rounded-xl p-3 shadow-lg" style={{ background: "linear-gradient(145deg,#459566,#0b6444)", color: "white" }}>
        <p style={{ fontFamily: "sans-serif", fontSize: 6 }}>Total Saved</p>
        <p style={{ fontSize: 20, fontWeight: 900 }}>₱0.00</p>
        <div className="mt-2 flex justify-between" style={{ fontFamily: "sans-serif", fontSize: 5 }}>
          <span>Goal Progress</span><span>0%</span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-white/25" />
      </div>
      <BotanicalHeader title="My Goals" action="Add Goal" />
      {[["⌂", "Emergency Fund", "₱5,000"], ["✈", "Travel Fund", "₱10,000"]].map(([icon, title, amount]) => (
        <div key={title} className="mb-1.5 flex items-center gap-2 rounded-xl border p-2 shadow-sm" style={{ background: "#fffef7", borderColor: "#e4e8dd" }}>
          <BotanicalMark>{icon}</BotanicalMark>
          <div className="flex-1">
            <p style={{ fontSize: 5.5, fontWeight: 800 }}>{title}</p>
            <p style={{ fontSize: 7, fontWeight: 900 }}>{amount}</p>
          </div>
          <span style={{ fontSize: 9 }}>›</span>
        </div>
      ))}
      <div className="mt-2"><PrimaryAction>＋ &nbsp; Add Expense</PrimaryAction></div>
    </BotanicalPhone>
  );
}

function SelectExpenseCategoryMockup() {
  return (
    <BotanicalPhone active="Expenses">
      <p className="mb-5" style={{ fontSize: 8, fontWeight: 800 }}>‹ &nbsp; Add Expense</p>
      <p style={{ color: "#12603f", fontSize: 11, fontWeight: 900 }}>SELECT CATEGORY</p>
      <p className="mb-2" style={{ color: "#64776b", fontFamily: "sans-serif", fontSize: 5.5 }}>Choose a category for your expense.</p>
      {expenseCategories.map(([icon, label]) => (
        <div key={label} className="mb-1 flex items-center gap-2 rounded-xl border px-2 py-1 shadow-sm" style={{ background: "#fffef8", borderColor: "#e1e7dd" }}>
          <BotanicalMark>{icon}</BotanicalMark>
          <span className="flex-1" style={{ fontSize: 6.5 }}>{label}</span>
          <span style={{ fontSize: 9 }}>›</span>
        </div>
      ))}
    </BotanicalPhone>
  );
}

function AddExpenseMockup() {
  return (
    <BotanicalPhone active="Expenses">
      <p className="mb-4" style={{ fontSize: 8, fontWeight: 800 }}>‹ &nbsp; Add Expense</p>
      <div className="mb-1 flex items-center gap-2">
        <BotanicalMark large>▤</BotanicalMark>
        <p style={{ color: "#12603f", fontSize: 12, fontWeight: 900 }}>ADD EXPENSE</p>
      </div>
      <p className="mb-3" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5.5 }}>Fill in the details of your expense.</p>
      <BotanicalField label="Category" value="Choose category" icon="◆" />
      <BotanicalField label="Amount" value="e.g. 500" icon="₱" />
      <BotanicalField label="Date" value="Select date" icon="□" />
      <BotanicalField label="Note (Optional)" value="e.g. Lunch, groceries, etc." icon="⌕" />
      <div className="mt-3"><PrimaryAction>Save</PrimaryAction></div>
    </BotanicalPhone>
  );
}

function ChooseGoalTypeMockup() {
  return (
    <BotanicalPhone active="Goals">
      <p style={{ fontSize: 8, fontWeight: 800 }}>‹ &nbsp; Add Goal</p>
      <div className="my-2 flex justify-end"><BotanicalMark large>◎</BotanicalMark></div>
      <p style={{ color: "#12603f", fontSize: 11, fontWeight: 900 }}>CHOOSE GOAL TYPE</p>
      <p className="mb-3" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5.5 }}>Select the type of goal you want to create.</p>
      {[["♟", "Savings Goal", "Save for your future needs."], ["◷", "Time Goal", "Save within a specific time."], ["▦", "Amount Goal", "Reach a certain amount."]].map(([icon, title, copy]) => (
        <div key={title} className="mb-2 flex items-center gap-2 rounded-xl border p-2 shadow-sm" style={{ background: "#fffef7", borderColor: "#e1e7dd" }}>
          <BotanicalMark>{icon}</BotanicalMark>
          <div className="flex-1">
            <p style={{ fontSize: 6, fontWeight: 900 }}>{title}</p>
            <p style={{ color: "#63756a", fontFamily: "sans-serif", fontSize: 4.5 }}>{copy}</p>
          </div>
          <span>›</span>
        </div>
      ))}
      <div className="mt-4"><PrimaryAction>Next</PrimaryAction></div>
    </BotanicalPhone>
  );
}

function NewGoalMockup() {
  return (
    <BotanicalPhone active="Goals">
      <p style={{ fontSize: 8, fontWeight: 800 }}>‹ &nbsp; Add Goal</p>
      <div className="my-2 flex justify-center"><BotanicalMark large>◎</BotanicalMark></div>
      <p className="text-center" style={{ color: "#12603f", fontSize: 11, fontWeight: 900 }}>NEW GOAL</p>
      <p className="mb-3 text-center" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5 }}>Set your goal and start saving!</p>
      <BotanicalField label="Goal Name" value="e.g. Vacation Fund" icon="◇" />
      <BotanicalField label="Target Amount" value="e.g. 10,000" icon="₱" />
      <BotanicalField label="Target Date" value="Select date" icon="□" />
      <div className="mt-4"><PrimaryAction>Create Goal</PrimaryAction></div>
    </BotanicalPhone>
  );
}

function GoalsOverviewMockup() {
  return (
    <BotanicalPhone active="Goals">
      <BotanicalHeader title="My Goals" action="Add Goal" />
      <p className="mb-3" style={{ color: "#61756a", fontFamily: "sans-serif", fontSize: 5 }}>Small steps make big dreams happen.</p>
      {[["✈", "Travel Fund", "₱2,500 / ₱10,000", "25%"], ["⌂", "Emergency Fund", "₱1,000 / ₱5,000", "20%"], ["◆", "Car Fund", "₱0 / ₱50,000", "0%"]].map(([icon, title, amount, progress]) => (
        <div key={title} className="mb-2 rounded-xl border p-2 shadow-sm" style={{ background: "#fffef7", borderColor: "#e2e7dc" }}>
          <div className="flex items-center gap-2">
            <BotanicalMark>{icon}</BotanicalMark>
            <div className="flex-1">
              <p style={{ fontSize: 6, fontWeight: 900 }}>{title}</p>
              <p style={{ fontSize: 5.5, fontWeight: 800 }}>{amount}</p>
              <div className="mt-1 h-1 rounded-full" style={{ background: "#e4eadf" }}>
                <div className="h-1 rounded-full" style={{ background: "#258258", width: progress }} />
              </div>
            </div>
            <span style={{ fontFamily: "sans-serif", fontSize: 5 }}>{progress}</span>
          </div>
          <p className="mt-1 pl-8" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 4.5 }}>▣ Target Date: Dec 31, 2025</p>
        </div>
      ))}
    </BotanicalPhone>
  );
}

function ExpensesListMockup() {
  return (
    <BotanicalPhone active="Expenses">
      <BotanicalHeader title="My Expenses" action="Add Expense" />
      <p style={{ color: "#61756a", fontFamily: "sans-serif", fontSize: 5 }}>See where your money goes.</p>
      <div className="my-3 flex justify-between">
        <p style={{ fontSize: 6, fontWeight: 900 }}>This Month⌄</p>
      </div>
      {[
        ["♜", "Food", "Sep 27, 2025", "₱150"],
        ["◆", "Transportation", "Sep 26, 2025", "₱80"],
        ["▤", "Bills", "Sep 25, 2025", "₱1,000"],
        ["◒", "Shopping", "Sep 24, 2025", "₱450"],
        ["✦", "Entertainment", "Sep 22, 2025", "₱300"],
      ].map(([icon, label, date, amount]) => (
        <div key={label} className="mb-1 flex items-center gap-2 rounded-xl border px-2 py-1.5 shadow-sm" style={{ background: "#fffef7", borderColor: "#e1e7dd" }}>
          <BotanicalMark>{icon}</BotanicalMark>
          <div className="flex-1">
            <p style={{ fontSize: 5.5, fontWeight: 900 }}>{label}</p>
            <p style={{ color: "#6a7d71", fontFamily: "sans-serif", fontSize: 4.5 }}>{date}</p>
          </div>
          <p style={{ color: "#07543d", fontSize: 6, fontWeight: 900 }}>{amount} &nbsp;›</p>
        </div>
      ))}
    </BotanicalPhone>
  );
}

function ExpenseDetailsMockup() {
  return (
    <BotanicalPhone active="Expenses">
      <p className="mb-4" style={{ fontSize: 8, fontWeight: 800 }}>‹ &nbsp; Expense Details</p>
      <div className="rounded-xl border p-3 shadow-sm" style={{ background: "#fffef7", borderColor: "#e1e7dd" }}>
        <div className="flex items-center gap-2">
          <BotanicalMark large>♜</BotanicalMark>
          <div className="flex-1">
            <p style={{ fontSize: 7, fontWeight: 900 }}>Food</p>
            <p style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5 }}>Sep 27, 2025</p>
          </div>
          <span style={{ color: "#07543d" }}>⌕</span>
        </div>
        <p className="my-4" style={{ color: "#07543d", fontSize: 16, fontWeight: 900 }}>₱150</p>
        <div className="rounded-lg p-2" style={{ background: "#eef4e8" }}>
          <p style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5 }}>Note</p>
          <p style={{ fontFamily: "sans-serif", fontSize: 5.5 }}>Lunch with friends</p>
        </div>
      </div>
      <div className="mt-2 rounded-full border py-2 text-center" style={{ borderColor: "#cad6c8", fontFamily: "sans-serif", fontSize: 5.5 }}>⌫ &nbsp; Delete</div>
    </BotanicalPhone>
  );
}

function ProfileSettingsMockup() {
  return (
    <BotanicalPhone active="Profile">
      <div className="flex justify-center"><BotanicalMark large>♣</BotanicalMark></div>
      <p className="mt-2 text-center" style={{ fontSize: 11, fontWeight: 900 }}>My Profile</p>
      <p className="mt-1 text-center" style={{ fontSize: 6.5, fontWeight: 800 }}>Marichu Nebril Padica</p>
      <p className="mb-4 text-center" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 5 }}>Budgeting for a better tomorrow.</p>
      {["⚙  Settings", "♧  Notifications", "ⓘ  About App", "?  Help & Support"].map((item) => (
        <div key={item} className="flex justify-between border-b px-2 py-2" style={{ background: "#fffef7", borderColor: "#e4e9df", fontFamily: "sans-serif", fontSize: 5.5 }}>
          <span>{item}</span><span>›</span>
        </div>
      ))}
      <div className="mt-4"><PrimaryAction>Log Out</PrimaryAction></div>
    </BotanicalPhone>
  );
}

function ExpenseSavedMockup() {
  return (
    <BotanicalPhone nav={false}>
      <div className="flex h-full flex-col items-center justify-center text-center">
        <BotanicalMark large>✓</BotanicalMark>
        <p className="mt-6" style={{ color: "#12603f", fontSize: 11, fontWeight: 900 }}>EXPENSE SAVED!</p>
        <p className="mt-2" style={{ color: "#62766a", fontFamily: "sans-serif", fontSize: 6, lineHeight: 1.5 }}>Your expense has been<br />successfully saved.</p>
        <div className="mt-10 w-full"><PrimaryAction>Done</PrimaryAction></div>
      </div>
    </BotanicalPhone>
  );
}

/* ── Shared desktop frame ────────────────────────────────────────── */
function DesktopFrame({ children, bg = "#f8f9fa" }: { children: React.ReactNode; bg?: string }) {
  return (
    <div
      className="relative mx-auto w-[340px] h-[220px] lg:w-[460px] lg:h-[298px]"
      aria-label="CycleHub screen preview"
    >
      <div
        className="absolute left-0 top-0 rounded-xl shadow-2xl overflow-hidden border-2 border-gray-700 origin-top-left lg:scale-[1.353]"
        style={{ background: bg, width: 340, height: 220 }}
      >
        {/* Browser chrome */}
        <div className="flex items-center gap-1 px-2 py-1.5 border-b border-gray-200" style={{ background: "#1f2937" }}>
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <div className="w-2 h-2 rounded-full bg-yellow-400" />
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <div className="flex-1 mx-2 bg-gray-600 rounded text-gray-300 text-center" style={{ fontSize: 6, padding: "1px 4px" }}>
            cyclehub.ph
          </div>
        </div>
        <div className="overflow-hidden" style={{ height: "calc(100% - 22px)" }}>{children}</div>
      </div>
    </div>
  );
}

/* ── Nav bar used across screens ─────────────────────────────────── */
function NavBar() {
  return (
    <div className="flex items-center px-3 py-1.5 gap-3" style={{ background: "#14532d" }}>
      <span className="text-green-400 font-black text-xs">🚲 CYCLEHUB</span>
      <div className="flex gap-2 flex-1">
        {["Home","Bikes","Parts","Gear","Orders"].map(l => (
          <span key={l} className="text-green-200 text-xs" style={{ fontSize: 7 }}>{l}</span>
        ))}
      </div>
      <div className="flex gap-1">
        <span className="text-white" style={{ fontSize: 9 }}>🔍</span>
        <span className="text-white" style={{ fontSize: 9 }}>👤</span>
      </div>
    </div>
  );
}

/* ── Mockup components ───────────────────────────────────────────── */
function HomeMockup() {
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        {/* Hero */}
        <div className="relative px-4 py-4" style={{ background: "linear-gradient(135deg,#14532d,#166534)", minHeight: 60 }}>
          <div className="text-green-300 font-black leading-tight" style={{ fontSize: 11 }}>
            RIDE MORE.<br /><span className="text-white">RIDE BETTER.</span>
          </div>
          <p className="text-green-200 mt-1" style={{ fontSize: 6 }}>Premium bikes, quality gear, and more for every kind of cyclist.</p>
          <div className="mt-2 inline-block bg-green-500 text-white rounded px-2 py-0.5" style={{ fontSize: 6 }}>Shop Now →</div>
        </div>
        {/* Categories */}
        <div className="px-3 py-2">
          <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 7 }}>Shop by Category</p>
          <div className="flex gap-2">
            {[["🚲","Bikes"],["⚙️","Parts"],["👕","Gear"],["🪖","Helmets"],["🔧","Service"]].map(([i,l]) => (
              <div key={l} className="flex flex-col items-center">
                <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-sm">{i}</div>
                <span className="text-gray-600 mt-0.5" style={{ fontSize: 6 }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Featured */}
        <div className="px-3 pb-3">
          <div className="flex justify-between mb-1">
            <p className="font-bold text-gray-700" style={{ fontSize: 7 }}>Featured Products</p>
            <span className="text-green-600" style={{ fontSize: 6 }}>View All ›</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[
              ["Mountain Bike Pro","₱18,500","4.8"],
              ["Road Bike Elite","₱25,000","4.9"],
              ["Cycling Helmet","₱1,200","4.7"],
              ["Cycling Jersey","₱1,500","4.6"],
            ].map(([n,p,r]) => (
              <div key={n} className="bg-white rounded border border-gray-100 p-1">
                <div className="bg-gray-100 rounded w-full mb-1 flex items-center justify-center" style={{ height: 24 }}>
                  <span style={{ fontSize: 14 }}>🚲</span>
                </div>
                <p className="text-gray-800 leading-tight" style={{ fontSize: 5.5 }}>{n}</p>
                <p className="text-green-700 font-bold" style={{ fontSize: 6.5 }}>{p}</p>
                <p className="text-yellow-500" style={{ fontSize: 5 }}>★ {r}</p>
                <div className="bg-green-600 text-white text-center rounded mt-0.5" style={{ fontSize: 5.5, padding: "1px 0" }}>Add to Cart</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function ProductListingMockup() {
  const bikes = [
    ["Mountain Bike Pro","₱18,500","4.8","120"],
    ["Road Bike Elite","₱25,000","4.9","98"],
    ["Folding Bike","₱12,500","4.7","72"],
    ["City Bike Classic","₱10,000","4.5","60"],
  ];
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="relative px-4 py-3" style={{ background: "#1a3c2a", minHeight: 36 }}>
          <p className="text-white font-black" style={{ fontSize: 12 }}>Bikes</p>
          <p className="text-green-300" style={{ fontSize: 7 }}>Find the perfect ride for your next adventure.</p>
        </div>
        <div className="flex gap-2 px-2 py-2">
          {/* Sidebar */}
          <div className="w-16 flex-shrink-0">
            <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 6 }}>Filters</p>
            <div className="mb-1">
              <p className="text-gray-500 mb-0.5" style={{ fontSize: 5.5 }}>Price Range</p>
              <div className="h-1 bg-green-200 rounded relative"><div className="absolute left-1 right-1 h-1 bg-green-600 rounded" /></div>
            </div>
            <div className="mb-1">
              <p className="text-gray-500 mb-0.5" style={{ fontSize: 5.5 }}>Brand</p>
              {["Trek","Giant","Specialized"].map(b => (
                <div key={b} className="flex items-center gap-0.5">
                  <div className="w-1.5 h-1.5 border border-gray-400 rounded-sm" />
                  <span style={{ fontSize: 5.5 }} className="text-gray-600">{b}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-gray-500 mb-0.5" style={{ fontSize: 5.5 }}>Condition</p>
              {["New","Pre-owned"].map(b => (
                <div key={b} className="flex items-center gap-0.5">
                  <div className="w-1.5 h-1.5 border border-gray-400 rounded-sm" />
                  <span style={{ fontSize: 5.5 }} className="text-gray-600">{b}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Grid */}
          <div className="flex-1">
            <div className="flex gap-1 mb-1.5">
              {["All","Mountain","Road","Folding","City"].map(t => (
                <div key={t} className={`rounded px-1.5 py-0.5 ${t==="All"?"bg-green-600 text-white":"bg-gray-100 text-gray-600"}`} style={{ fontSize: 5.5 }}>{t}</div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {bikes.map(([n,p,r,c]) => (
                <div key={n} className="bg-white rounded border border-gray-100 p-1.5">
                  <div className="bg-gray-100 rounded flex items-center justify-center mb-1" style={{ height: 30 }}>
                    <span style={{ fontSize: 18 }}>🚲</span>
                  </div>
                  <p className="text-gray-800 font-bold" style={{ fontSize: 6 }}>{n}</p>
                  <p className="text-green-700 font-bold" style={{ fontSize: 7 }}>{p}</p>
                  <p className="text-yellow-500" style={{ fontSize: 5.5 }}>★ {r} ({c})</p>
                  <div className="bg-green-600 text-white text-center rounded mt-1" style={{ fontSize: 5.5, padding: "1.5px 0" }}>Add to Cart</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function ProductDetailMockup() {
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="px-3 py-2">
          <p className="text-gray-400 mb-1" style={{ fontSize: 5.5 }}>Home › Bikes › Mountain Bike Pro</p>
          <div className="flex gap-3">
            <div className="w-24 flex-shrink-0">
              <div className="bg-gray-100 rounded-lg flex items-center justify-center mb-1" style={{ height: 60 }}>
                <span style={{ fontSize: 32 }}>🚲</span>
              </div>
              <div className="flex gap-1">
                {[0,1,2,3].map(i => (
                  <div key={i} className="bg-gray-100 rounded flex items-center justify-center" style={{ width: 18, height: 14 }}>
                    <span style={{ fontSize: 8 }}>🚲</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1">
              <h2 className="font-black text-gray-900" style={{ fontSize: 10 }}>Mountain Bike Pro</h2>
              <p className="text-yellow-500 mb-0.5" style={{ fontSize: 6 }}>★★★★★ 4.8 (129 reviews)</p>
              <p className="text-green-700 font-black mb-1" style={{ fontSize: 13 }}>₱18,500</p>
              <p className="text-gray-600 mb-1.5" style={{ fontSize: 5.5 }}>Built for adventure. Combines durability, performance, and comfort for all terrains.</p>
              <div className="mb-1">
                <p className="font-bold text-gray-700 mb-0.5" style={{ fontSize: 6 }}>Size</p>
                <div className="flex gap-1">
                  {["S","M","L","XL"].map(s => (
                    <div key={s} className={`border rounded px-1 py-0.5 ${s==="M"?"border-green-600 text-green-700":"border-gray-300 text-gray-600"}`} style={{ fontSize: 5.5 }}>{s}</div>
                  ))}
                </div>
              </div>
              <div className="mb-1">
                <p className="font-bold text-gray-700 mb-0.5" style={{ fontSize: 6 }}>Color</p>
                <div className="flex gap-1">
                  {["#1f2937","#1d4ed8","#15803d","#d1d5db"].map(c => (
                    <div key={c} className="w-3.5 h-3.5 rounded-full border border-gray-300" style={{ background: c }} />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <p className="font-bold text-gray-700" style={{ fontSize: 6 }}>Qty</p>
                <div className="flex items-center border border-gray-300 rounded">
                  <span className="px-1 text-gray-600" style={{ fontSize: 7 }}>−</span>
                  <span className="px-1.5 text-gray-800 font-bold" style={{ fontSize: 7 }}>1</span>
                  <span className="px-1 text-gray-600" style={{ fontSize: 7 }}>+</span>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-green-600 font-bold" style={{ fontSize: 6 }}>In Stock</span>
              </div>
              <div className="flex gap-1">
                <div className="flex-1 bg-green-600 text-white text-center rounded py-1" style={{ fontSize: 6 }}>Add to Cart</div>
                <div className="flex-1 border border-green-600 text-green-700 text-center rounded py-1" style={{ fontSize: 6 }}>Buy Now</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function CartMockup() {
  const items = [
    ["Mountain Bike Pro","₱18,500"],
    ["Cycling Helmet","₱1,200"],
    ["Bike Repair Kit","₱850"],
  ];
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="px-3 py-2">
          <h2 className="font-black text-gray-900 mb-2" style={{ fontSize: 10 }}>My Cart</h2>
          <div className="space-y-1.5 mb-2">
            {items.map(([n,p]) => (
              <div key={n} className="bg-white rounded border border-gray-100 px-2 py-1.5 flex items-center gap-2">
                <div className="bg-gray-100 rounded flex items-center justify-center" style={{ width: 24, height: 20 }}>
                  <span style={{ fontSize: 12 }}>🚲</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-800" style={{ fontSize: 6 }}>{n}</p>
                  <p className="text-green-700 font-bold" style={{ fontSize: 7 }}>{p}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <div className="flex items-center border border-gray-200 rounded">
                      <span className="px-0.5" style={{ fontSize: 7 }}>−</span>
                      <span className="px-1 font-bold" style={{ fontSize: 7 }}>1</span>
                      <span className="px-0.5" style={{ fontSize: 7 }}>+</span>
                    </div>
                  </div>
                </div>
                <span className="text-green-700 font-bold" style={{ fontSize: 7 }}>{p}</span>
                <span className="text-gray-400" style={{ fontSize: 7 }}>🗑</span>
              </div>
            ))}
          </div>
          <div className="bg-white rounded border border-gray-100 p-2">
            <div className="flex justify-between mb-0.5">
              <span className="text-gray-600" style={{ fontSize: 6 }}>Subtotal</span>
              <span className="font-bold text-gray-800" style={{ fontSize: 6 }}>₱20,550</span>
            </div>
            <div className="flex justify-between mb-1">
              <span className="text-gray-600" style={{ fontSize: 6 }}>Delivery Fee</span>
              <span className="font-bold text-gray-800" style={{ fontSize: 6 }}>₱150</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-1 mb-1.5">
              <span className="font-bold text-gray-900" style={{ fontSize: 7 }}>Total</span>
              <span className="font-black text-green-700" style={{ fontSize: 8 }}>₱20,700</span>
            </div>
            <div className="bg-green-600 text-white text-center rounded py-1.5" style={{ fontSize: 6.5 }}>Proceed to Checkout →</div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function CheckoutMockup() {
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="px-3 py-2">
          {/* Steps */}
          <div className="flex items-center gap-1 mb-2">
            {[["1","Shipping",true],["2","Payment",false],["3","Confirm",false]].map(([n,l,a]) => (
              <div key={l as string} className="flex items-center gap-1">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center text-white font-bold ${a?"bg-green-600":"bg-gray-300"}`} style={{ fontSize: 6 }}>{n}</div>
                <span className={`${a?"text-green-700 font-bold":"text-gray-400"}`} style={{ fontSize: 6 }}>{l}</span>
                {n !== "3" && <span className="text-gray-300" style={{ fontSize: 6 }}>—</span>}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 7 }}>Shipping Information</p>
              {[["Full Name","Juan Dela Cruz"],["Phone Number","0917 123 4567"],["Delivery Address","Blk 12 Lot 5, Green Meadows..."]].map(([l,v]) => (
                <div key={l as string} className="mb-1">
                  <p className="text-gray-500" style={{ fontSize: 5.5 }}>{l}</p>
                  <div className="bg-white border border-gray-200 rounded px-1.5 py-0.5" style={{ fontSize: 6 }}>{v}</div>
                </div>
              ))}
              <p className="font-bold text-gray-700 mb-1 mt-1.5" style={{ fontSize: 7 }}>Payment Method</p>
              {[
                ["Cash on Delivery",true,"💵"],
                ["GCash",false,"📱"],
                ["Bank Transfer",false,"🏦"],
                ["Credit / Debit Card",false,"💳"],
              ].map(([l,sel,ic]) => (
                <div key={l as string} className={`flex items-center gap-1 rounded px-1.5 py-1 mb-0.5 border ${sel?"border-green-500 bg-green-50":"border-gray-200 bg-white"}`}>
                  <div className={`w-2.5 h-2.5 rounded-full border ${sel?"border-green-600":""} flex items-center justify-center`}>
                    {sel && <div className="w-1.5 h-1.5 rounded-full bg-green-600" />}
                  </div>
                  <span style={{ fontSize: 8 }}>{ic}</span>
                  <span className="text-gray-700" style={{ fontSize: 6 }}>{l}</span>
                </div>
              ))}
            </div>
            <div className="w-20 flex-shrink-0">
              <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 7 }}>Order Summary</p>
              <div className="bg-white border border-gray-100 rounded p-1.5">
                <div className="flex justify-between mb-0.5">
                  <span className="text-gray-500" style={{ fontSize: 5.5 }}>Subtotal</span>
                  <span style={{ fontSize: 5.5 }}>₱20,550</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-500" style={{ fontSize: 5.5 }}>Delivery</span>
                  <span style={{ fontSize: 5.5 }}>₱150</span>
                </div>
                <div className="flex justify-between border-t pt-1 mb-1.5">
                  <span className="font-bold" style={{ fontSize: 6 }}>Total</span>
                  <span className="font-black text-green-700" style={{ fontSize: 6.5 }}>₱20,700</span>
                </div>
                <div className="bg-green-600 text-white text-center rounded py-1" style={{ fontSize: 5.5 }}>Place Order</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function OrderTrackingMockup() {
  const steps = [
    ["Order Placed","Aug 28, 11:24 AM",true],
    ["Confirmed","Aug 28, 11:30 AM",true],
    ["Preparing","Aug 29, 10:30",true],
    ["Out for Delivery","",false],
    ["Delivered","",false],
  ];
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="px-3 py-2">
          <h2 className="font-black text-gray-900 mb-1" style={{ fontSize: 10 }}>My Order</h2>
          <div className="bg-white rounded border border-gray-100 p-2 mb-2">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-bold text-gray-800" style={{ fontSize: 7 }}>Order #CY-2026-001</p>
                <p className="text-gray-500" style={{ fontSize: 5.5 }}>Placed on: Aug 28, 2026 • 10:24 AM</p>
              </div>
              <div className="bg-green-100 text-green-700 font-bold rounded px-1.5 py-0.5" style={{ fontSize: 6 }}>Preparing</div>
            </div>
            {[["Mountain Bike Pro","1 x ₱18,500"],["Cycling Helmet","1 x ₱1,200"],["Bike Repair Kit","1 x ₱850"]].map(([n,p]) => (
              <div key={n} className="flex items-center gap-2 mb-1">
                <div className="bg-gray-100 rounded flex items-center justify-center" style={{ width: 22, height: 18 }}>
                  <span style={{ fontSize: 11 }}>🚲</span>
                </div>
                <div>
                  <p className="font-bold text-gray-800" style={{ fontSize: 6 }}>{n}</p>
                  <p className="text-gray-500" style={{ fontSize: 5.5 }}>{p}</p>
                </div>
              </div>
            ))}
            <div className="flex justify-between border-t border-gray-100 pt-1 mt-1">
              <span className="text-gray-600" style={{ fontSize: 6 }}>Order Total</span>
              <span className="font-black text-green-700" style={{ fontSize: 7 }}>₱20,700</span>
            </div>
          </div>
          {/* Status timeline */}
          <div className="bg-white rounded border border-gray-100 p-2 mb-2">
            <p className="font-bold text-gray-700 mb-2" style={{ fontSize: 7 }}>Order Status</p>
            <div className="flex items-start gap-0 justify-between">
              {steps.map(([label, time, done], i) => (
                <div key={label as string} className="flex flex-col items-center flex-1">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border-2 ${done ? "bg-green-600 border-green-600 text-white" : "bg-white border-gray-300"}`} style={{ fontSize: 6 }}>
                    {done ? "✓" : ""}
                  </div>
                  {i < steps.length - 1 && (
                    <div className="absolute" style={{ width: 0 }} />
                  )}
                  <p className="text-center text-gray-700 mt-0.5" style={{ fontSize: 5, lineHeight: 1.2 }}>{label as string}</p>
                  {time && <p className="text-center text-gray-400" style={{ fontSize: 4.5 }}>{time as string}</p>}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-green-600 text-white text-center rounded py-1.5" style={{ fontSize: 6.5 }}>View Order Details</div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function ServiceBookingMockup() {
  const services = [
    ["Basic Tune-Up","₱500","Clean, lube, adjust"],
    ["Brake Adjustment","₱250","Check & adjust brakes"],
    ["Tire Replacement","₱200","Install new tire"],
    ["Full Bike Service","₱1,200","Complete inspection & tune-up"],
  ];
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="relative px-4 py-3" style={{ background: "#14532d", minHeight: 40 }}>
          <p className="text-white font-black" style={{ fontSize: 12 }}>Bike Service</p>
          <p className="text-green-300" style={{ fontSize: 7 }}>Keep your bike in top shape.</p>
        </div>
        <div className="px-3 py-2">
          <div className="flex gap-3">
            <div className="flex-1">
              <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 7 }}>Choose Service</p>
              {services.map(([n,p,d],i) => (
                <div key={n} className={`flex items-start gap-1.5 rounded p-1.5 mb-1 border ${i===0?"border-green-500 bg-green-50":"border-gray-200 bg-white"}`}>
                  <div className={`w-3 h-3 rounded-full border-2 mt-0.5 flex-shrink-0 ${i===0?"border-green-600 bg-green-600":"border-gray-300"}`} />
                  <div className="flex-1">
                    <p className="font-bold text-gray-800" style={{ fontSize: 6 }}>{n}</p>
                    <p className="text-gray-500" style={{ fontSize: 5.5 }}>{d}</p>
                  </div>
                  <span className="text-green-700 font-bold" style={{ fontSize: 6.5 }}>{p}</span>
                </div>
              ))}
            </div>
            <div className="w-24 flex-shrink-0">
              <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 7 }}>Schedule</p>
              <div className="mb-2">
                <p className="text-gray-500 mb-0.5" style={{ fontSize: 5.5 }}>Date</p>
                <div className="bg-white border border-gray-200 rounded px-1.5 py-1 flex items-center justify-between">
                  <span className="text-gray-400" style={{ fontSize: 5.5 }}>Select date</span>
                  <span style={{ fontSize: 7 }}>📅</span>
                </div>
              </div>
              <div className="mb-3">
                <p className="text-gray-500 mb-0.5" style={{ fontSize: 5.5 }}>Time</p>
                <div className="bg-white border border-gray-200 rounded px-1.5 py-1 flex items-center justify-between">
                  <span className="text-gray-400" style={{ fontSize: 5.5 }}>Select time</span>
                  <span style={{ fontSize: 7 }}>▼</span>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-2">
                <div className="flex justify-between">
                  <span className="text-gray-700 font-bold" style={{ fontSize: 6 }}>Total Price</span>
                  <span className="text-green-700 font-black" style={{ fontSize: 7 }}>₱500</span>
                </div>
              </div>
              <div className="bg-green-600 text-white text-center rounded py-1.5 mt-2" style={{ fontSize: 6 }}>Book Service</div>
            </div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function WishlistMockup() {
  const items = [
    ["Road Bike Elite","₱25,000","4.9","98"],
    ["Aero Helmet","₱3,500","4.8","64"],
    ["Cycling Jersey","₱1,500","4.7","52"],
    ["LED Bike Light","₱650","4.6","47"],
  ];
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="px-3 py-2">
          <h2 className="font-black text-gray-900 mb-2 flex items-center gap-1" style={{ fontSize: 10 }}>
            <span>❤️</span> My Wishlist
          </h2>
          <div className="space-y-1.5">
            {items.map(([n,p,r,c]) => (
              <div key={n} className="bg-white rounded border border-gray-100 px-2 py-1.5 flex items-center gap-2">
                <div className="bg-gray-100 rounded flex items-center justify-center" style={{ width: 36, height: 28 }}>
                  <span style={{ fontSize: 18 }}>🚲</span>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-800" style={{ fontSize: 6.5 }}>{n}</p>
                  <p className="text-green-700 font-bold" style={{ fontSize: 8 }}>{p}</p>
                  <p className="text-yellow-500" style={{ fontSize: 5.5 }}>★ {r} ({c})</p>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="bg-green-600 text-white text-center rounded px-2 py-0.5" style={{ fontSize: 5.5 }}>Add to Cart</div>
                  <div className="text-center text-gray-400" style={{ fontSize: 6 }}>🗑</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function ProfileMockup() {
  return (
    <DesktopFrame bg="#f9fafb">
      <div className="h-full overflow-y-auto">
        <NavBar />
        <div className="flex gap-0">
          {/* Sidebar */}
          <div className="w-28 border-r border-gray-200 bg-white p-2" style={{ minHeight: 170 }}>
            {[["👤","Profile",true],["📦","My Orders",false],["❤️","Wishlist",false],["📍","Addresses",false],["💳","Payment Methods",false],["⚙️","Settings",false],["🚪","Log Out",false]].map(([ic,l,a]) => (
              <div key={l as string} className={`flex items-center gap-1.5 rounded px-1.5 py-1 mb-0.5 ${a?"bg-green-50 text-green-700":"text-gray-600"}`} style={{ fontSize: 6 }}>
                <span style={{ fontSize: 8 }}>{ic}</span>
                <span className={a ? "font-bold" : ""}>{l}</span>
              </div>
            ))}
          </div>
          {/* Content */}
          <div className="flex-1 p-2">
            <p className="font-bold text-gray-700 mb-1.5" style={{ fontSize: 7 }}>Profile Information</p>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold" style={{ fontSize: 10 }}>J</div>
              <div>
                <p className="font-bold text-gray-900" style={{ fontSize: 7 }}>Juan Dela Cruz</p>
                <p className="text-gray-500" style={{ fontSize: 5.5 }}>juan@email.com</p>
                <span className="text-green-600" style={{ fontSize: 5.5 }}>Edit</span>
              </div>
            </div>
            {[["Full Name","Juan Dela Cruz"],["Email Address","juan@email.com"],["Phone Number","0917 123 4567"]].map(([l,v]) => (
              <div key={l as string} className="mb-1">
                <p className="text-gray-500" style={{ fontSize: 5 }}>{l}</p>
                <p className="text-gray-800 font-semibold" style={{ fontSize: 6 }}>{v}</p>
              </div>
            ))}
            <p className="font-bold text-gray-700 mt-1.5 mb-1" style={{ fontSize: 7 }}>Saved Addresses</p>
            <div className="bg-white border border-gray-200 rounded p-1.5">
              <div className="flex justify-between">
                <p className="font-bold text-gray-800" style={{ fontSize: 6 }}>Home</p>
                <span className="text-green-600" style={{ fontSize: 5.5 }}>Edit</span>
              </div>
              <p className="text-gray-500" style={{ fontSize: 5.5 }}>Blk 12 Lot 5, Green Meadows, Cebu City</p>
            </div>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

function AdminMockup() {
  const orders = [
    ["CY-2026-001","Juan Dela Cruz","₱20,700","Preparing","#dbeafe"],
    ["CY-2026-002","Maria Santos","₱12,500","Confirmed","#dcfce7"],
    ["CY-2026-003","Carlo Reyes","₱6,950","Shipped","#fef9c3"],
    ["CY-2026-004","Ana Lapen","₱15,200","Delivered","#d1fae5"],
  ];
  return (
    <DesktopFrame bg="#f1f5f9">
      <div className="h-full overflow-y-auto flex">
        {/* Sidebar */}
        <div className="w-20 flex-shrink-0 border-r border-gray-200" style={{ background: "#14532d" }}>
          <div className="px-2 py-2 border-b border-green-900">
            <p className="text-green-300 font-black" style={{ fontSize: 7 }}>🚲 CYCLEHUB</p>
            <p className="text-green-500" style={{ fontSize: 5.5 }}>Admin</p>
          </div>
          {[["📊","Dashboard",true],["🚲","Products",false],["📦","Orders",false],["👥","Customers",false],["📋","Inventory",false],["📈","Reports",false],["⚙️","Settings",false]].map(([ic,l,a]) => (
            <div key={l as string} className={`flex items-center gap-1 px-2 py-1.5 ${a?"bg-green-800 text-white":"text-green-300"}`} style={{ fontSize: 6 }}>
              <span style={{ fontSize: 8 }}>{ic}</span>
              <span>{l}</span>
            </div>
          ))}
        </div>
        {/* Main */}
        <div className="flex-1 p-2 overflow-y-auto">
          <p className="font-black text-gray-900 mb-2" style={{ fontSize: 8 }}>Dashboard</p>
          {/* Stat cards */}
          <div className="grid grid-cols-4 gap-1 mb-2">
            {[["Total Sales","₱35,450","↑ 12%"],["Orders","24","↑ 6%"],["Customers","18","↑ 8%"],["Products","125","Active"]].map(([l,v,c]) => (
              <div key={l as string} className="bg-white rounded border border-gray-100 p-1.5">
                <p className="text-gray-500" style={{ fontSize: 5.5 }}>{l}</p>
                <p className="font-black text-gray-900" style={{ fontSize: 9 }}>{v}</p>
                <p className="text-green-600" style={{ fontSize: 5 }}>{c}</p>
              </div>
            ))}
          </div>
          {/* Chart placeholder */}
          <div className="bg-white rounded border border-gray-100 p-1.5 mb-2">
            <p className="font-bold text-gray-700 mb-1" style={{ fontSize: 6 }}>Sales Overview</p>
            <svg viewBox="0 0 200 40" className="w-full" style={{ height: 32 }}>
              <polyline points="0,35 30,28 60,32 90,20 120,25 150,15 180,18 200,10" fill="none" stroke="#16a34a" strokeWidth="1.5" />
              <polyline points="0,35 30,28 60,32 90,20 120,25 150,15 180,18 200,10 200,40 0,40" fill="#dcfce7" stroke="none" />
            </svg>
          </div>
          {/* Orders table */}
          <div className="bg-white rounded border border-gray-100 overflow-hidden">
            <div className="flex gap-2 px-2 py-1 border-b border-gray-100 bg-gray-50">
              {["Order #","Customer","Total","Status"].map(h => (
                <p key={h} className="flex-1 text-gray-500 font-bold" style={{ fontSize: 5.5 }}>{h}</p>
              ))}
            </div>
            {orders.map(([o,c,t,s,bg]) => (
              <div key={o} className="flex gap-2 px-2 py-1 border-b border-gray-50 items-center">
                <p className="flex-1 text-gray-700" style={{ fontSize: 5.5 }}>{o}</p>
                <p className="flex-1 text-gray-700" style={{ fontSize: 5.5 }}>{c}</p>
                <p className="flex-1 font-bold text-gray-800" style={{ fontSize: 5.5 }}>{t}</p>
                <p className="flex-1">
                  <span className="rounded px-1 py-0.5 font-bold" style={{ fontSize: 5, background: bg as string }}>● {s}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

/* ── Slide data ──────────────────────────────────────────────────── */
const slides = [
  {
    number: 1,
    title: "Home Page",
    color: "from-green-700 to-emerald-900",
    accent: "#4ade80",
    icon: "🏠",
    description: "The landing page of CycleHub. Features a bold hero banner, shop-by-category icons, and a featured products grid with prices, ratings, and quick Add-to-Cart.",
    features: ["Hero banner with CTA button","Shop by Category icons (Bikes, Parts, Gear, Helmets, Service)","Featured Products grid with ratings","Free Shipping / Secure Payment / Easy Returns badges"],
    mockup: <HomeMockup />,
  },
  {
    number: 2,
    title: "Product Listing (Bikes)",
    color: "from-teal-700 to-green-900",
    accent: "#2dd4bf",
    icon: "🚲",
    description: "Browse and filter the full bike catalog. A left-side filter panel lets users narrow by price range, brand, and condition. Results show in a responsive grid with category tabs.",
    features: ["Filter panel: Price Range, Brand, Condition","Category tabs: All / Mountain / Road / Folding / City","Sort by: Featured dropdown","Product cards with price, rating, and Add-to-Cart"],
    mockup: <ProductListingMockup />,
  },
  {
    number: 3,
    title: "Product Details",
    color: "from-emerald-600 to-teal-800",
    accent: "#34d399",
    icon: "🔍",
    description: "Full product page for the Mountain Bike Pro. Includes an image gallery, reviews, size and color selectors, quantity picker, trust badges, and a tabbed description section.",
    features: ["Image gallery with thumbnail strip","Star rating with review count","Size (S/M/L/XL) and color swatch selectors","Add to Cart + Buy Now buttons; Free Shipping & Return badges"],
    mockup: <ProductDetailMockup />,
  },
  {
    number: 4,
    title: "Cart",
    color: "from-green-600 to-emerald-800",
    accent: "#86efac",
    icon: "🛒",
    description: "The shopping cart shows all added items with quantity controls and removal. An order summary shows subtotal, delivery fee, and total before the user proceeds to checkout.",
    features: ["Line items with image, name, price, qty controls","Remove item (trash icon) per line","Subtotal ₱20,550 + Delivery ₱150 = Total ₱20,700","Proceed to Checkout CTA button"],
    mockup: <CartMockup />,
  },
  {
    number: 5,
    title: "Checkout",
    color: "from-lime-700 to-green-900",
    accent: "#a3e635",
    icon: "💳",
    description: "A 3-step checkout flow (Shipping → Payment → Confirm). Users fill in shipping info and choose from Cash on Delivery, GCash, Bank Transfer, or Credit/Debit Card.",
    features: ["3-step progress indicator","Shipping form: Name, Phone, Address, Notes","Payment options: Cash on Delivery, GCash, Bank Transfer, Card","Order summary sidebar with Place Order button"],
    mockup: <CheckoutMockup />,
  },
  {
    number: 6,
    title: "Order Tracking",
    color: "from-cyan-700 to-teal-900",
    accent: "#22d3ee",
    icon: "📦",
    description: "After purchase, customers track their order in real time. A visual status timeline shows progress from Order Placed through Confirmed, Preparing, Out for Delivery, to Delivered.",
    features: ["Order number and timestamp","Ordered items listed with prices","Visual step-by-step status timeline","Current status badge (e.g. Preparing)"],
    mockup: <OrderTrackingMockup />,
  },
  {
    number: 7,
    title: "Bike Service Booking",
    color: "from-green-800 to-emerald-950",
    accent: "#4ade80",
    icon: "🔧",
    description: "Book a professional bike service directly through the app. Choose from four service types, pick a date and time, and confirm the booking with a calculated total price.",
    features: ["Service options: Basic Tune-Up, Brake Adjustment, Tire Replacement, Full Service","Radio-button selection with price & description","Date picker + Time picker for scheduling","Total price display and Book Service CTA"],
    mockup: <ServiceBookingMockup />,
  },
  {
    number: 8,
    title: "Wishlist",
    color: "from-rose-700 to-pink-900",
    accent: "#fb7185",
    icon: "❤️",
    description: "Customers can save items they love for later. Each wishlist item shows product image, name, price, and rating, with quick Add-to-Cart and Remove buttons.",
    features: ["Saved product list with images and ratings","Product name, price, and star rating per item","Add to Cart button per wishlist item","Remove (trash) button per item"],
    mockup: <WishlistMockup />,
  },
  {
    number: 9,
    title: "My Account / Profile",
    color: "from-slate-600 to-green-900",
    accent: "#94a3b8",
    icon: "👤",
    description: "The customer account area. A sidebar navigation links to Profile, My Orders, Wishlist, Addresses, Payment Methods, Settings, and Log Out. Profile shows personal info and saved addresses.",
    features: ["Sidebar nav: Profile, Orders, Wishlist, Addresses, Payments, Settings, Log Out","Profile section: name, email, phone with Edit option","Avatar and account details","Saved Addresses card with edit link"],
    mockup: <ProfileMockup />,
  },
  {
    number: 10,
    title: "Admin Dashboard",
    color: "from-green-900 to-emerald-950",
    accent: "#4ade80",
    icon: "📊",
    description: "The backend admin panel. A dark green sidebar provides navigation across Dashboard, Products, Orders, Customers, Inventory, and Reports. The main area shows KPI cards, a sales chart, and a recent orders table.",
    features: ["KPI cards: Total Sales, Orders, Customers, Products","Sales Overview line chart","Recent Orders table with order #, customer, total, status badge","Sidebar nav: Dashboard, Products, Orders, Customers, Inventory, Reports"],
    mockup: <AdminMockup />,
  },
  {
    number: 11,
    title: "Saving Goals",
    color: "from-emerald-800 to-green-950",
    accent: "#4ade80",
    icon: "🎯",
    description: "A mobile personal-finance screen that visualizes progress toward multiple saving goals. Each goal card shows target amount, deadline, a live progress bar, and total saved. The 'Add New Savings' CTA lets users create a new goal instantly.",
    features: [
      "Goal cards with icon, target amount, and deadline",
      "Live progress bar + percentage indicator per goal",
      "'Saved: X / Y' summary line for quick at-a-glance tracking",
      "UX suggestion: add milestone celebration animation when a goal hits 100%",
      "UX suggestion: swipe-to-edit gesture on goal cards for faster edits",
      "UX suggestion: sort goals by deadline or progress for prioritization",
    ],
    mockup: <SavingGoalsMockup />,
  },
  {
    number: 12,
    title: "Add New Savings Goal",
    color: "from-green-700 to-teal-900",
    accent: "#34d399",
    icon: "➕",
    description: "The form screen reached by tapping 'Add New Savings'. Users enter a goal name, target amount, deadline, initial savings, and pick from category chips. A contextual tip nudges users toward realistic planning.",
    features: [
      "Labeled text fields: Goal Name, Target Amount, Deadline, Initial Savings",
      "Category chip selector: Tech, Travel, Home, Education, Other",
      "UX suggestion: inline date-picker widget instead of free-text deadline",
      "UX suggestion: auto-calculate and display required monthly savings",
      "UX suggestion: optional photo attachment to personalize the goal card",
      "'Save Goal' primary CTA pinned above bottom nav for thumb-reach",
    ],
    mockup: <AddNewSavingsMockup />,
  },
  {
    number: 13,
    title: "Income Tracking",
    color: "from-teal-800 to-emerald-950",
    accent: "#2dd4bf",
    icon: "📈",
    description: "An income overview screen showing total monthly income, a breakdown by source (Allowance, Salary, Freelance), and a recent-transactions list. Users can add new income categories via the floating '+ ADD CATEGORY' button.",
    features: [
      "Hero summary card: Total Income ₱8,000 with month label",
      "Income sources list with category icon and amount badge",
      "Recent sources list with date stamps per transaction",
      "UX suggestion: donut chart for income-source distribution at a glance",
      "UX suggestion: month/year date-range switcher for historical comparison",
      "'+ ADD CATEGORY' CTA for extensible income tracking",
    ],
    mockup: <IncomeTrackingMockup />,
  },
  {
    number: 14,
    title: "Add Income Category",
    color: "from-cyan-800 to-teal-950",
    accent: "#22d3ee",
    icon: "💼",
    description: "The form screen reached by tapping '+ ADD CATEGORY'. Users name the income source, set an expected monthly amount, pick an icon and color label, and choose a recurrence frequency (Weekly, Monthly, One-time).",
    features: [
      "Fields: Category Name and Expected Monthly Amount",
      "10-icon picker grid for quick visual identification",
      "6-color label swatches for color-coding income sources",
      "Frequency selector: Weekly / Monthly / One-time",
      "UX suggestion: preview the new category card before saving",
      "'Add Category' CTA pinned at bottom for ergonomic thumb access",
    ],
    mockup: <AddIncomeCategoryMockup />,
  },
  {
    number: 15,
    title: "Expense & Goals Home",
    color: "from-emerald-700 to-green-950",
    accent: "#86efac",
    icon: "₱",
    description: "A welcoming finance dashboard that pairs a total-saved summary with quick access to active goals and the app's primary expense action.",
    features: ["Total Saved hero card with progress indicator", "At-a-glance Emergency and Travel goal cards", "Prominent Add Expense action", "Persistent four-tab mobile navigation"],
    mockup: <ExpenseHomeMockup />,
  },
  {
    number: 16,
    title: "Select Expense Category",
    color: "from-green-700 to-emerald-950",
    accent: "#bbf7d0",
    icon: "▦",
    description: "The first step of expense entry presents familiar categories as large, thumb-friendly rows with clear visual identifiers.",
    features: ["Seven common spending categories", "Large tap targets with consistent icon treatment", "Simple forward chevrons communicate selection", "Other category supports uncategorized spending"],
    mockup: <SelectExpenseCategoryMockup />,
  },
  {
    number: 17,
    title: "Add Expense",
    color: "from-teal-700 to-green-950",
    accent: "#5eead4",
    icon: "＋",
    description: "A focused entry form captures category, amount, date, and an optional note before saving the transaction.",
    features: ["Category selector with selected-state icon", "Currency-led amount input", "Date picker entry point", "Optional note field and full-width Save CTA"],
    mockup: <AddExpenseMockup />,
  },
  {
    number: 18,
    title: "Choose Goal Type",
    color: "from-emerald-800 to-teal-950",
    accent: "#6ee7b7",
    icon: "◎",
    description: "Goal creation starts with a short decision screen that explains the difference between savings, time-based, and amount-based goals.",
    features: ["Three clearly described goal models", "Illustrated goal-type cards", "Progressive disclosure reduces form complexity", "Single Next action keeps the flow focused"],
    mockup: <ChooseGoalTypeMockup />,
  },
  {
    number: 19,
    title: "Create New Goal",
    color: "from-green-700 to-emerald-950",
    accent: "#a7f3d0",
    icon: "◎",
    description: "A concise setup screen turns the selected goal type into an actionable plan with a name, target amount, and target date.",
    features: ["Goal name with contextual example", "Peso-denominated target amount", "Target date picker", "Clear Create Goal primary action"],
    mockup: <NewGoalMockup />,
  },
  {
    number: 20,
    title: "Goals Overview",
    color: "from-lime-800 to-green-950",
    accent: "#bef264",
    icon: "◉",
    description: "The goals dashboard compares saved and target amounts, deadlines, and completion progress across all active plans.",
    features: ["Goal-specific icons and amounts", "Progress bars with numeric percentages", "Target dates shown on every card", "Add Goal shortcut remains visible in the header"],
    mockup: <GoalsOverviewMockup />,
  },
  {
    number: 21,
    title: "Monthly Expenses",
    color: "from-teal-800 to-emerald-950",
    accent: "#5eead4",
    icon: "▤",
    description: "A clean monthly ledger helps users scan recent expenses by category, date, and amount without opening each transaction.",
    features: ["Month filter for period-based review", "Five recent transactions with dates", "Category-specific visual markers", "Fast Add Expense shortcut"],
    mockup: <ExpensesListMockup />,
  },
  {
    number: 22,
    title: "Expense Details",
    color: "from-emerald-800 to-green-950",
    accent: "#86efac",
    icon: "₱",
    description: "The transaction detail view surfaces the essential context for one expense and keeps edit and delete controls easy to find.",
    features: ["Category and transaction date summary", "Large amount treatment for quick confirmation", "Dedicated note panel", "Edit and delete actions"],
    mockup: <ExpenseDetailsMockup />,
  },
  {
    number: 23,
    title: "Profile & Settings",
    color: "from-green-800 to-emerald-950",
    accent: "#bbf7d0",
    icon: "♙",
    description: "A calm account hub combines profile identity with direct access to settings, notifications, app information, and support.",
    features: ["Centered profile identity and budgeting message", "Settings and notification preferences", "About and support links", "Separated Log Out action"],
    mockup: <ProfileSettingsMockup />,
  },
  {
    number: 24,
    title: "Expense Saved",
    color: "from-emerald-700 to-teal-950",
    accent: "#6ee7b7",
    icon: "✓",
    description: "A reassuring success state confirms that the expense has been recorded and gives users one obvious way back to the app.",
    features: ["High-visibility success check", "Short, explicit confirmation message", "Decorative botanical backdrop preserves brand continuity", "Single Done action avoids decision fatigue"],
    mockup: <ExpenseSavedMockup />,
  },
];

/* ── Main App ────────────────────────────────────────────────────── */
export default function App() {
  const [current, setCurrent] = useState(() => {
    const requestedSlide = Number(window.location.hash.replace("#slide-", ""));
    return Number.isInteger(requestedSlide) && requestedSlide >= 1 && requestedSlide <= slides.length
      ? requestedSlide - 1
      : 0;
  });
  const slide = slides[current];

  const prev = () => setCurrent((c) => Math.max(0, c - 1));
  const next = () => setCurrent((c) => Math.min(slides.length - 1, c + 1));

  useEffect(() => {
    window.history.replaceState(null, "", `#slide-${current + 1}`);
  }, [current]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
      if (event.key === "Home") setCurrent(0);
      if (event.key === "End") setCurrent(slides.length - 1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0a0f0a", fontFamily: "Nunito Sans, sans-serif" }}>
      {/* Top bar */}
      <header className="flex flex-col gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between" aria-label="Presentation controls">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚲</span>
          <span className="font-black text-white text-xl" style={{ fontFamily: "Nunito" }}>CycleHub</span>
          <span className="text-gray-400 text-sm font-semibold ml-2">App Walkthrough</span>
        </div>
        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Choose a slide">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs font-black transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
              style={{
                background: i === current ? "#4ade80" : "#1c2b1c",
                color: i === current ? "#0a1a0a" : "#94a3b8",
              }}
              aria-current={i === current ? "page" : undefined}
              aria-label={`Go to slide ${i + 1}: ${slides[i].title}`}
              title={slides[i].title}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <span className="text-gray-400 text-sm font-mono">{current + 1} / {slides.length}</span>
      </header>

      {/* Slide */}
      <main className="flex-1 flex items-center justify-center px-4 pb-8 sm:px-8">
        <section
          className="w-full max-w-7xl rounded-3xl overflow-hidden shadow-2xl"
          style={{ background: "#111811", minHeight: 600 }}
          aria-live="polite"
          aria-label={`Slide ${slide.number}: ${slide.title}`}
        >
          {/* Header */}
          <div className={`bg-gradient-to-r ${slide.color} px-6 py-8 lg:px-12 lg:py-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center`}>
            <div className="flex-1 max-w-xl">
              <div className="inline-flex items-center gap-2 bg-white/20 text-white font-bold text-base rounded-full px-4 py-1.5 mb-4">
                <span>{slide.icon}</span>
                <span>Step {slide.number}</span>
              </div>
              <h1 className="text-white font-black text-4xl lg:text-5xl mb-4" style={{ fontFamily: "Nunito", lineHeight: 1.05 }}>
                {slide.title}
              </h1>
              <p className="text-white/90 text-base lg:text-lg max-w-xl leading-relaxed">{slide.description}</p>
            </div>
            <div className="flex w-full flex-shrink-0 items-center justify-center md:w-auto">
              {slide.mockup}
            </div>
          </div>

          {/* Features */}
          <div className="px-6 py-8 lg:px-12 lg:py-10">
            <h2 className="text-gray-400 font-bold text-sm uppercase tracking-widest mb-5">Key Features</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {slide.features.map((f) => (
                <div key={f} className="flex items-start gap-3 rounded-xl px-5 py-4" style={{ background: "#1a251a" }}>
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5" style={{ background: slide.accent }} />
                  <span className="text-gray-100 text-base font-semibold leading-snug">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Navigation */}
      <footer className="flex flex-wrap items-center justify-center gap-4 px-4 pb-8 sm:gap-6">
        <button
          onClick={prev}
          disabled={current === 0}
          className="flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-base transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
          style={{
            background: current === 0 ? "#111811" : "#1c2b1c",
            color: current === 0 ? "#2d3d2d" : "#e2e8f0",
            cursor: current === 0 ? "not-allowed" : "pointer",
          }}
        >
          ← Previous
        </button>
        <span className="hidden text-gray-400 text-sm font-mono sm:block">{slide.title}</span>
        <button
          onClick={next}
          disabled={current === slides.length - 1}
          className="flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-base transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
          style={{
            background: current === slides.length - 1 ? "#111811" : "#4ade80",
            color: current === slides.length - 1 ? "#2d3d2d" : "#0a1a0a",
            cursor: current === slides.length - 1 ? "not-allowed" : "pointer",
          }}
        >
          Next →
        </button>
        <span className="w-full text-center text-xs text-gray-600">Use the arrow keys to move between slides</span>
      </footer>
    </div>
  );
}
