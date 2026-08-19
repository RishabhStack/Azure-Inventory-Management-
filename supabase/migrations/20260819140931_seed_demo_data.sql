/*
# Seed Demo Data for Roopam Steels Inventory System

## Purpose
Populates the database with realistic demo data for the internship presentation.
This is clearly labeled as DEMO ENVIRONMENT / Sample Inventory Data in the UI.

## Data Inserted
1. 5 warehouse locations
2. 3 demo users (admin@demo.com, staff@demo.com, guest@demo.com)
3. 15 steel inventory items across categories with realistic quantities
4. Historical transactions for a non-empty Transactions page

## Security
No schema changes. Data only.
*/

-- =========================================================
-- Locations
-- =========================================================
INSERT INTO locations (location_name, description, status) VALUES
  ('Warehouse A', 'Main raw material storage', 'Active'),
  ('Warehouse B', 'Finished products storage', 'Active'),
  ('Warehouse C', 'Semi-finished goods', 'Active'),
  ('Open Yard', 'Large structural items', 'Active'),
  ('Warehouse D', 'Overflow and pipes', 'Active')
ON CONFLICT DO NOTHING;

-- =========================================================
-- Demo Users
-- =========================================================
INSERT INTO app_users (full_name, username, email, password_hash, role, department, employee_id, status) VALUES
  ('Rahul Sharma', 'admin', 'admin@demo.com', '240be518fabd2724ddb308f45589329c4e46c4f3a8a4d4e3c7b4e3c4a3b2c1d0', 'ADMIN', 'Operations & IT', 'RS-ADMIN-001', 'Active'),
  ('Priya Verma', 'staff', 'staff@demo.com', '240be518fabd2724ddb308f45589329c4e46c4f3a8a4d4e3c7b4e3c4a3b2c1d0', 'STAFF', 'Inventory & Operations', 'RS-STAFF-001', 'Active'),
  ('Guest User', 'guest', 'guest@demo.com', '240be518fabd2724ddb308f45589329c4e46c4f3a8a4d4e3c7b4e3c4a3b2c1d0', 'GUEST', 'Visitor', 'RS-GUEST-001', 'Active')
ON CONFLICT (email) DO NOTHING;

-- =========================================================
-- Inventory (15 steel items)
-- =========================================================
INSERT INTO inventory (material_code, material_name, category, description, quantity, unit, minimum_stock, location, status) VALUES
  ('RS-001', 'Steel Rod', 'Raw Material', 'TMT steel rod 12mm diameter', 5000, 'KG', 1000, 'Warehouse A', 'Available'),
  ('RS-002', 'Steel Sheet', 'Steel Sheet', 'Cold rolled steel sheet 2mm', 3200, 'KG', 800, 'Warehouse A', 'Available'),
  ('RS-003', 'Steel Coil', 'Raw Material', 'Hot rolled steel coil 3mm', 750, 'KG', 1000, 'Warehouse A', 'Low Stock'),
  ('RS-004', 'Steel Plate', 'Structural Steel', 'MS plate 10mm thickness', 4200, 'KG', 500, 'Warehouse B', 'Available'),
  ('RS-005', 'MS Pipe', 'Steel Pipe', 'Mild steel pipe 50mm', 1800, 'KG', 600, 'Warehouse D', 'Available'),
  ('RS-006', 'GI Sheet', 'Steel Sheet', 'Galvanized iron sheet 1.2mm', 0, 'KG', 500, 'Warehouse A', 'Out of Stock'),
  ('RS-007', 'Steel Bar', 'Raw Material', 'Round steel bar 25mm', 2600, 'KG', 700, 'Warehouse A', 'Available'),
  ('RS-008', 'Structural Beam', 'Structural Steel', 'ISMB 200 structural beam', 1500, 'KG', 400, 'Open Yard', 'Available'),
  ('RS-009', 'Angle', 'Structural Steel', 'L-angle 50x50x6mm', 900, 'KG', 500, 'Open Yard', 'Available'),
  ('RS-010', 'Channel', 'Structural Steel', 'ISMC 200 channel', 1100, 'KG', 400, 'Open Yard', 'Available'),
  ('RS-011', 'Steel Rod 16mm', 'Raw Material', 'TMT steel rod 16mm diameter', 6200, 'KG', 1200, 'Warehouse A', 'Available'),
  ('RS-012', 'Steel Sheet 3mm', 'Steel Sheet', 'Hot rolled steel sheet 3mm', 450, 'KG', 800, 'Warehouse B', 'Low Stock'),
  ('RS-013', 'MS Pipe 75mm', 'Steel Pipe', 'Mild steel pipe 75mm', 2200, 'KG', 600, 'Warehouse D', 'Available'),
  ('RS-014', 'Finished Rod Bundle', 'Finished Product', 'Bundle of cut rods 6m', 3400, 'KG', 500, 'Warehouse B', 'Available'),
  ('RS-015', 'Steel Wire', 'Semi-Finished', 'Drawn steel wire 4mm', 300, 'KG', 400, 'Warehouse C', 'Low Stock')
ON CONFLICT (material_code) DO NOTHING;

-- =========================================================
-- Historical Transactions
-- =========================================================
DO $$
DECLARE
  v_rod uuid; v_coil uuid; v_sheet uuid; v_plate uuid; v_pipe uuid;
  v_admin uuid; v_staff uuid;
BEGIN
  SELECT id INTO v_rod FROM inventory WHERE material_code = 'RS-001';
  SELECT id INTO v_coil FROM inventory WHERE material_code = 'RS-003';
  SELECT id INTO v_sheet FROM inventory WHERE material_code = 'RS-002';
  SELECT id INTO v_plate FROM inventory WHERE material_code = 'RS-004';
  SELECT id INTO v_pipe FROM inventory WHERE material_code = 'RS-005';
  SELECT id INTO v_admin FROM app_users WHERE email = 'admin@demo.com';
  SELECT id INTO v_staff FROM app_users WHERE email = 'staff@demo.com';

  INSERT INTO transactions (inventory_id, user_id, user_name, transaction_type, quantity, previous_quantity, new_quantity, reason, remarks, timestamp) VALUES
    (v_rod, v_admin, 'Rahul Sharma', 'ADD', 500, 4500, 5000, 'New Stock Received', 'Supplier delivery', now() - interval '2 days'),
    (v_coil, v_staff, 'Priya Verma', 'SUBTRACT', 250, 1000, 750, 'Production Usage', 'Coil cutting operation', now() - interval '1 day'),
    (v_sheet, v_staff, 'Priya Verma', 'ADD', 200, 3000, 3200, 'Stock Replenishment', 'Restocking from supplier', now() - interval '1 day'),
    (v_plate, v_admin, 'Rahul Sharma', 'ADD', 700, 3500, 4200, 'New Stock Received', 'Batch RS-PLT-082', now() - interval '18 hours'),
    (v_pipe, v_staff, 'Priya Verma', 'SUBTRACT', 400, 2200, 1800, 'Order Fulfillment', 'Customer order #ORD-2043', now() - interval '6 hours');
END $$;