export type Role = 'ADMIN' | 'STAFF' | 'GUEST';

export interface AppUser {
  id: string;
  full_name: string;
  username: string;
  email: string;
  password_hash: string;
  role: Role;
  department: string | null;
  employee_id: string | null;
  profile_image: string | null;
  status: string;
  created_at: string;
  last_login: string | null;
}

export type InventoryStatus = 'Available' | 'Low Stock' | 'Out of Stock';

export interface InventoryItem {
  id: string;
  material_code: string;
  material_name: string;
  category: string;
  description: string | null;
  quantity: number;
  unit: string;
  minimum_stock: number;
  location: string | null;
  status: InventoryStatus;
  created_at: string;
  updated_at: string;
}

export type TransactionType = 'ADD' | 'SUBTRACT';

export interface Transaction {
  id: string;
  inventory_id: string | null;
  user_id: string | null;
  user_name: string | null;
  transaction_type: TransactionType;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  reason: string | null;
  remarks: string | null;
  timestamp: string;
}

export interface Location {
  id: string;
  location_name: string;
  description: string | null;
  status: string;
  created_at: string;
}
