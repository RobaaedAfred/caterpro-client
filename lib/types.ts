export type Role = "admin" | "manager" | "customer";
export interface Category { _id: string; name: string; description: string; image: string }
export interface MenuItem { _id?: string; name: string; description: string; category: string; image?: string }
export interface Review { _id: string; customerName: string; rating: number; comment: string }
export interface Manager { name: string; businessName?: string; businessDescription?: string; businessImage?: string; businessAddress?: string; phone?: string }
export interface Pkg {
  _id: string; managerId: string; name: string; description: string; category: { _id: string; name: string } | null;
  images: string[]; pricePerPerson: number; minGuests: number; menu: MenuItem[]; additionalInfo?: string;
  available: boolean; visible: boolean; featured: boolean; manager?: Manager | null; reviews?: Review[];
}
export interface PackagePage { items: Pkg[]; total: number; page: number; pages: number }
export interface Payment {
  _id: string; transactionId: string; bookingId: string; customerName: string; packageName: string; amount: number;
  method: string; status: string; createdAt: string; paidAt?: string; managerName?: string;
}
export interface Issue { _id: string; customerName: string; message: string; status: string; resolution?: string }
export interface Booking {
  _id: string; customerName: string; customerEmail: string; contactPhone: string; managerId: string;
  eventType: string; eventDate: string; location: string; guests: number; instructions?: string; totalAmount: number;
  status: string; paymentStatus: string; createdAt: string;
  snapshot: { name: string; image: string; category: string; description: string; pricePerPerson: number; minGuests: number; menu: MenuItem[] };
  history: { status: string; at: string; note?: string }[];
  payments?: Payment[]; review?: Review | null; issues?: Issue[];
}
export interface Stats {
  totalBookings: number; pending: number; confirmed: number; completed: number; revenue: number; transactions: number;
  awaitingCount: number; awaitingAmount: number; statusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number }[]; popularPackages: { name: string; bookings: number }[];
  recent: Booking[]; totalPackages?: number; customers?: number; managers?: number; packages?: number;
  perManager?: { name: string; bookings: number }[]; openIssues?: number;
}
export interface UserRow {
  _id: string; name: string; email: string; image?: string; phone?: string; address?: string; role: Role; active?: boolean;
  businessName?: string; businessDescription?: string; businessAddress?: string; createdAt: string;
}
export interface SessionUser {
  id: string; name: string; email: string; image?: string | null; role?: Role; phone?: string | null; address?: string | null;
  businessName?: string | null; businessDescription?: string | null; businessImage?: string | null; businessAddress?: string | null;
}
