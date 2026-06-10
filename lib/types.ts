// Types alignés sur le backend NestJS (module admin + auth).

export type PaymentStatus = "PENDING" | "SUCCESSFUL" | "FAILED";

export interface AdminUserRef {
  id: string;
  email: string;
  name: string | null;
}

export interface LoginResponse {
  token: string;
  user: { id: string; email: string; name: string | null; credits: number };
}

export interface AppStatus {
  maintenance: boolean;
  admin: boolean;
}

export interface AdminStats {
  users: number;
  books: number;
  booksReady: number;
  payments: { pending: number; successful: number };
  revenue: number; // XAF
  niches: number;
}

export interface AdminUserListItem {
  id: string;
  email: string;
  name: string | null;
  credits: number;
  emailVerified: boolean;
  createdAt: string;
  _count: { books: number; payments: number };
}

export interface AdminUsersResponse {
  total: number;
  skip: number;
  take: number;
  items: AdminUserListItem[];
}

export interface AdminPayment {
  id: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  provider: string | null;
  creditsPack: number;
  providerRef: string | null;
  phoneNumber: string;
  failureReason?: string | null;
  createdAt: string;
  user: AdminUserRef;
}

export interface AdminBook {
  id: string;
  title: string;
  status: string;
  unlocked: boolean;
  createdAt: string;
}

export interface AdminLedgerEntry {
  id: string;
  delta: number;
  reason: string;
  balanceAfter: number;
  createdAt: string;
}

export interface AdminUserDetail {
  user: {
    id: string;
    email: string;
    name: string | null;
    credits: number;
    emailVerified: boolean;
    avatarUrl: string | null;
    createdAt: string;
  };
  books: AdminBook[];
  payments: Omit<AdminPayment, "user">[];
  ledger: AdminLedgerEntry[];
}
