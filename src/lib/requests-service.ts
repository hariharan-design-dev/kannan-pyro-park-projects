import { getSiteSettings } from '@/services/settings-service';

export interface OrderItemInput {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface CustomerOrderInput {
  customerNote?: string;
  items: OrderItemInput[];
}

export interface OrderItemDetail {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  image?: string;
}

export interface OrderRecord {
  id: string;
  requestId: string;
  userId: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  customerAddress: string;
  status: string;
  statusLabel: string;
  estimatedTotal: number;
  customerNote?: string;
  submittedDate: string;
  createdAt: string;
  items: OrderItemDetail[];
  totalProductsCount: number;
  totalUnitsCount: number;
}

// Map raw database status to customer/admin UI labels
export function mapOrderStatusLabel(status: string): string {
  const s = (status || '').toUpperCase();
  switch (s) {
    case 'NEW':
    case 'SUBMITTED':
    case 'REQUEST_RECEIVED':
      return 'Request Received';
    case 'REVIEW':
    case 'UNDER_REVIEW':
    case 'IN_DISCUSSION':
      return 'Under Review';
    case 'CONFIRMED':
      return 'Confirmed';
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return status || 'Request Received';
  }
}

// In-memory frontend-only orders storage (session state only)
const inMemoryOrders: OrderRecord[] = [];

// Customer: Submit Order / Request (Frontend Only - Disconnected from Supabase DB)
export async function createCustomerOrder(input: CustomerOrderInput): Promise<OrderRecord> {
  const settings = await getSiteSettings();
  const minimumAmount = settings.minimumRequestAmount || 3000;

  const preparedItems = input.items.map((item) => {
    const unitPrice = Number(item.price) || 0;
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const subtotal = unitPrice * qty;
    return {
      productId: item.productId,
      productName: item.productName,
      unitPrice,
      quantity: qty,
      subtotal,
    };
  });

  const estimatedTotal = preparedItems.reduce((acc, i) => acc + i.subtotal, 0);

  if (estimatedTotal < minimumAmount) {
    throw new Error(
      `Minimum order value requirement is ₹${minimumAmount.toLocaleString()}. Your total is ₹${estimatedTotal.toLocaleString()}.`
    );
  }

  const publicRequestId = `KFW-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date();

  const newOrder: OrderRecord = {
    id: `req-${Date.now()}`,
    requestId: publicRequestId,
    userId: 'current-user',
    customerName: 'Customer',
    customerMobile: '+91 98765 43210',
    customerEmail: 'customer@example.com',
    customerAddress: 'Sivakasi, Tamil Nadu',
    status: 'SUBMITTED',
    statusLabel: mapOrderStatusLabel('SUBMITTED'),
    estimatedTotal,
    customerNote: input.customerNote || undefined,
    submittedDate: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    createdAt: now.toISOString(),
    items: preparedItems.map((pi, idx) => ({
      id: `item-${idx}`,
      productId: pi.productId,
      productName: pi.productName,
      unitPrice: pi.unitPrice,
      quantity: pi.quantity,
      subtotal: pi.subtotal,
    })),
    totalProductsCount: preparedItems.length,
    totalUnitsCount: preparedItems.reduce((acc, i) => acc + i.quantity, 0),
  };

  inMemoryOrders.unshift(newOrder);
  return newOrder;
}

// Customer: Fetch My Orders (Frontend Session Only - Disconnected from Supabase DB)
export async function fetchCustomerOrders(): Promise<OrderRecord[]> {
  return inMemoryOrders;
}

// Admin: Fetch All Customer Orders (Frontend Session Only - Disconnected from Supabase DB)
export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  return inMemoryOrders;
}

// Admin: Update Order Status (Frontend Only - Disconnected from Supabase DB)
export async function updateOrderStatus(orderId: string, newStatus: string): Promise<boolean> {
  const target = inMemoryOrders.find((o) => o.id === orderId);
  if (target) {
    target.status = newStatus;
    target.statusLabel = mapOrderStatusLabel(newStatus);
  }
  return true;
}
