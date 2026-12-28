import { num } from "./money";

export type ExpenseRow = {
  id: number;
  code: string;
  description: string;
  category: string;
  location: string;
  estimated: string | null;
  actual: string | null;
  responsible: string;
  lizResponsibility: string | null;
  bryceResponsibility: string | null;
  lizPaid: string | null;
  brycePaid: string | null;
  unassignedPaid: string | null;
  bookingStatus: string;
  paymentStatus: string;
  dueDate: string | null;
  confirmation: string;
  bookingReference: string;
  vendor: string;
  notes: string;
};

export type SettlementRow = {
  id: number;
  settledOn: string | null;
  description: string;
  amount: string;
  providedBy: string;
  expenseId: number;
  type: string;
  notes: string;
};

export type ComputedExpense = ExpenseRow & {
  workingCost: number;
  totalPaid: number;
  remainingDue: number;
  bryceOwesLiz: number;
  lizOwesBryce: number;
  settled: number;
  remainingBryceOwesLiz: number;
  remainingLizOwesBryce: number;
  reviewFlag: string;
};

export function recordedCost(expense: Pick<ExpenseRow, "estimated" | "actual">): string | null {
  if (expense.actual !== null && expense.actual !== "") return expense.actual;
  if (expense.estimated !== null && expense.estimated !== "") return expense.estimated;
  return null;
}

export function workingCost(expense: ExpenseRow): number {
  if (!expense.description || expense.bookingStatus === "Cancelled") return 0;
  return num(recordedCost(expense));
}

export function splitEvenly(cost: number): { liz: number; bryce: number } {
  const cents = Math.round(cost * 100);
  const lizCents = Math.round(cents / 2);
  return { liz: lizCents / 100, bryce: (cents - lizCents) / 100 };
}

export function expenseShares(expense: ExpenseRow, cost = workingCost(expense)): { liz: number; bryce: number } {
  if (!expense.description || expense.bookingStatus === "Cancelled") return { liz: 0, bryce: 0 };
  if (expense.responsible === "Liz") return { liz: cost, bryce: 0 };
  if (expense.responsible === "Bryce") return { liz: 0, bryce: cost };
  return splitEvenly(cost);
}

export function computeExpense(expense: ExpenseRow, settlements: SettlementRow[]): ComputedExpense {
  const cost = workingCost(expense);
  const shares = expenseShares(expense, cost);
  const lizResp = shares.liz;
  const bryceResp = shares.bryce;
  const lizPaid = expense.responsible === "Bryce" ? 0 : num(expense.lizPaid);
  const brycePaid = expense.responsible === "Liz" ? 0 : num(expense.brycePaid);
  const unassigned = expense.responsible === "Both" ? num(expense.unassignedPaid) : 0;
  const totalPaid = expense.description ? lizPaid + brycePaid + unassigned : 0;
  const remainingDue = expense.description ? Math.max(0, cost - totalPaid) : 0;
  const bryceOwesLiz = expense.description
    ? Math.max(0, Math.max(0, lizPaid - lizResp) - Math.max(0, brycePaid - bryceResp))
    : 0;
  const lizOwesBryce = expense.description
    ? Math.max(0, Math.max(0, brycePaid - bryceResp) - Math.max(0, lizPaid - lizResp))
    : 0;
  const settled = settlements
    .filter((row) => row.expenseId === expense.id)
    .filter((row) => (bryceOwesLiz > 0 ? row.providedBy === "Bryce" : lizOwesBryce > 0 ? row.providedBy === "Liz" : false))
    .reduce((sum, row) => sum + num(row.amount), 0);
  const remainingBryceOwesLiz = Math.max(0, bryceOwesLiz - settled);
  const remainingLizOwesBryce = Math.max(0, lizOwesBryce - settled);

  const flags: string[] = [];
  if (expense.description) {
    if (!expense.category) flags.push("Missing category.");
    if (cost !== 0 && Math.abs(lizResp + bryceResp - cost) > 0.009) {
      flags.push("Responsibilities do not match working cost.");
    }
    if (unassigned > 0) flags.push("Assign Unassigned Paid.");
    if (totalPaid > cost + 0.009) flags.push("Paid more than working cost.");
    if (settled > Math.max(bryceOwesLiz, lizOwesBryce) + 0.009) {
      flags.push("Settlements exceed this vacation debt.");
    }
    if (expense.responsible === "Liz" && bryceResp > 0.009) {
      flags.push("Responsible is Liz but Bryce has a share.");
    }
    if (expense.responsible === "Bryce" && lizResp > 0.009) {
      flags.push("Responsible is Bryce but Liz has a share.");
    }
  }

  return {
    ...expense,
    lizResponsibility: shares.liz.toFixed(2),
    bryceResponsibility: shares.bryce.toFixed(2),
    lizPaid: expense.responsible === "Bryce" ? null : expense.lizPaid,
    brycePaid: expense.responsible === "Liz" ? null : expense.brycePaid,
    unassignedPaid: expense.responsible === "Both" ? expense.unassignedPaid : null,
    workingCost: cost,
    totalPaid,
    remainingDue,
    bryceOwesLiz,
    lizOwesBryce,
    settled,
    remainingBryceOwesLiz,
    remainingLizOwesBryce,
    reviewFlag: flags.join(" "),
  };
}

export type ExpenseDebt = {
  debtor: "Liz" | "Bryce";
  creditor: "Liz" | "Bryce";
  original: number;
  settled: number;
  remaining: number;
};

export function expenseDebt(expense: ComputedExpense): ExpenseDebt | null {
  if (expense.bryceOwesLiz > 0) {
    return {
      debtor: "Bryce",
      creditor: "Liz",
      original: expense.bryceOwesLiz,
      settled: Math.min(expense.settled, expense.bryceOwesLiz),
      remaining: expense.remainingBryceOwesLiz,
    };
  }
  if (expense.lizOwesBryce > 0) {
    return {
      debtor: "Liz",
      creditor: "Bryce",
      original: expense.lizOwesBryce,
      settled: Math.min(expense.settled, expense.lizOwesBryce),
      remaining: expense.remainingLizOwesBryce,
    };
  }
  return null;
}

export type PersonBudgetStatus = "paid" | "partial" | "unpaid" | "not-responsible" | "ignored";

export function personShare(expense: ComputedExpense, person: "Liz" | "Bryce"): number {
  return person === "Liz" ? num(expense.lizResponsibility) : num(expense.bryceResponsibility);
}

export function personPaid(expense: ComputedExpense, person: "Liz" | "Bryce"): number {
  if (!expense.description || expense.bookingStatus === "Cancelled") return 0;
  return person === "Liz" ? num(expense.lizPaid) : num(expense.brycePaid);
}

export function personRemainingOwes(expense: ComputedExpense, person: "Liz" | "Bryce"): number {
  return person === "Liz" ? expense.remainingLizOwesBryce : expense.remainingBryceOwesLiz;
}

export function personBudgetStatus(expense: ComputedExpense, person: "Liz" | "Bryce"): PersonBudgetStatus {
  if (!expense.description || expense.bookingStatus === "Cancelled" || expense.workingCost <= 0) return "ignored";
  if (personShare(expense, person) <= 0 && personPaid(expense, person) <= 0) return "not-responsible";
  const paid = personPaid(expense, person);
  const share = personShare(expense, person);
  if (paid <= 0.009) return "unpaid";
  if (share > 0 && paid + 0.009 < share) return "partial";
  return "paid";
}

export function personCountedShare(expense: ComputedExpense, person: "Liz" | "Bryce"): number {
  return personPaid(expense, person);
}

export function settlementApplies(expense: ComputedExpense, settlement: SettlementRow): boolean {
  if (settlement.expenseId !== expense.id) return false;
  if (expense.bryceOwesLiz > 0) return settlement.providedBy === "Bryce";
  if (expense.lizOwesBryce > 0) return settlement.providedBy === "Liz";
  return false;
}

export function settleText(remainingLizOwesBryce: number, remainingBryceOwesLiz: number): string {
  if (remainingLizOwesBryce === 0 && remainingBryceOwesLiz === 0) {
    return "All settled. Neither person owes the other.";
  }
  const net = remainingLizOwesBryce - remainingBryceOwesLiz;
  if (net > 0) return `Liz owes Bryce ${moneySafe(net)} after settlements.`;
  if (net < 0) return `Bryce owes Liz ${moneySafe(-net)} after settlements.`;
  return "Opposing vacation balances cancel out. Net balance is even.";
}

function moneySafe(value: number): string {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
