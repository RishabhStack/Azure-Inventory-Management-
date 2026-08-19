import { useState, useMemo } from 'react';
import { useInventory } from '@/hooks/useData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { computeStatus, formatNumber, formatDateTime } from '@/lib/inventory';
import ConfirmDialog, { Modal } from '@/components/ConfirmDialog';
import type { InventoryItem, InventoryStatus } from '@/types';
import type { PageId } from '@/App';
import {
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  Minus,
  Pencil,
  Trash2,
  Package,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface InventoryProps {
  onNavigate: (page: PageId) => void;
}

type SortKey = 'material_name' | 'quantity' | 'updated_at';

export default function Inventory({ onNavigate }: InventoryProps) {
  const { user, canModify, hasRole } = useAuth();
  const { notify } = useToast();
  const { inventory, loading, refresh, setInventory } = useInventory();
  const canEdit = canModify();
  const isAdmin = hasRole('ADMIN');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('material_name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Edit modal
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [editForm, setEditForm] = useState<Partial<InventoryItem>>({});
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Add new item modal (admin)
  const [showAdd, setShowAdd] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(inventory.map((i) => i.category))).sort(),
    [inventory]
  );
  const locations = useMemo(
    () => Array.from(new Set(inventory.map((i) => i.location).filter(Boolean))).sort() as string[],
    [inventory]
  );

  const filtered = useMemo(() => {
    let result = inventory;
    const q = search.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (i) =>
          i.material_name.toLowerCase().includes(q) ||
          i.material_code.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') result = result.filter((i) => i.category === categoryFilter);
    if (locationFilter !== 'all') result = result.filter((i) => i.location === locationFilter);
    if (statusFilter !== 'all') result = result.filter((i) => i.status === statusFilter);

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'material_name') cmp = a.material_name.localeCompare(b.material_name);
      else if (sortKey === 'quantity') cmp = Number(a.quantity) - Number(b.quantity);
      else if (sortKey === 'updated_at')
        cmp = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [inventory, search, categoryFilter, locationFilter, statusFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const startEdit = (item: InventoryItem) => {
    setEditing(item);
    setEditForm({
      material_name: item.material_name,
      category: item.category,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      minimum_stock: item.minimum_stock,
      location: item.location,
    });
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    const newQty = Number(editForm.quantity);
    const minStock = Number(editForm.minimum_stock);
    const status = computeStatus(newQty, minStock);

    const { data, error } = await supabase
      .from('inventory')
      .update({
        material_name: editForm.material_name,
        category: editForm.category,
        description: editForm.description,
        quantity: newQty,
        unit: editForm.unit,
        minimum_stock: minStock,
        location: editForm.location,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editing.id)
      .select()
      .maybeSingle();

    if (error) {
      notify('error', 'Failed to update inventory item.');
    } else if (data) {
      setInventory((prev) =>
        prev.map((i) => (i.id === editing.id ? (data as InventoryItem) : i))
      );
      notify('success', `${editForm.material_name} updated successfully.`);
      setEditing(null);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from('inventory').delete().eq('id', deleteTarget.id);
    if (error) {
      notify('error', 'Failed to delete inventory item.');
    } else {
      setInventory((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      notify('success', `${deleteTarget.material_name} has been deleted.`);
      setDeleteTarget(null);
    }
    setDeleting(false);
  };

  const statusBadge = (status: InventoryStatus) => {
    if (status === 'Available') return <span className="badge-available">Available</span>;
    if (status === 'Low Stock') return <span className="badge-low">Low Stock</span>;
    return <span className="badge-out">Out of Stock</span>;
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by material name or code..."
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field py-2 w-auto"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="input-field py-2 w-auto"
            >
              <option value="all">All Locations</option>
              {locations.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field py-2 w-auto"
            >
              <option value="all">All Status</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            {isAdmin && (
              <button onClick={() => setShowAdd(true)} className="btn-accent">
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            )}
          </div>
        </div>

        {/* Active filter summary */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {inventory.length} items
            {search && <span className="ml-1 text-slate-400">for &quot;{search}&quot;</span>}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span>Sort by</span>
            <button onClick={() => toggleSort('material_name')} className={`font-medium ${sortKey === 'material_name' ? 'text-navy-700' : 'hover:text-slate-600'}`}>
              Name {sortKey === 'material_name' && (sortDir === 'asc' ? '↑' : '↓')}
            </button>
            <span>·</span>
            <button onClick={() => toggleSort('quantity')} className={`font-medium ${sortKey === 'quantity' ? 'text-navy-700' : 'hover:text-slate-600'}`}>
              Qty {sortKey === 'quantity' && (sortDir === 'asc' ? '↑' : '↓')}
            </button>
            <span>·</span>
            <button onClick={() => toggleSort('updated_at')} className={`font-medium ${sortKey === 'updated_at' ? 'text-navy-700' : 'hover:text-slate-600'}`}>
              Updated {sortKey === 'updated_at' && (sortDir === 'asc' ? '↑' : '↓')}
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-navy-500 mx-auto" />
            <p className="text-sm text-slate-400 mt-3">Loading inventory...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Package className="h-7 w-7 text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No matching inventory found.</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="text-left font-semibold px-4 py-3">Code</th>
                  <th className="text-left font-semibold px-4 py-3">Material</th>
                  <th className="text-left font-semibold px-4 py-3">Category</th>
                  <th className="text-right font-semibold px-4 py-3">Quantity</th>
                  <th className="text-left font-semibold px-4 py-3">Location</th>
                  <th className="text-right font-semibold px-4 py-3">Min Stock</th>
                  <th className="text-left font-semibold px-4 py-3">Status</th>
                  <th className="text-left font-semibold px-4 py-3">Updated</th>
                  {canEdit && <th className="text-right font-semibold px-4 py-3">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{item.material_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">{item.material_name}</p>
                      {item.description && <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.category}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold text-slate-900">{formatNumber(Number(item.quantity))}</span>
                      <span className="text-xs text-slate-400 ml-1">{item.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.location || '—'}</td>
                    <td className="px-4 py-3 text-right text-slate-500">{formatNumber(item.minimum_stock)}</td>
                    <td className="px-4 py-3">{statusBadge(item.status)}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{formatDateTime(item.updated_at)}</td>
                    {canEdit && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onNavigate('add-stock')}
                            className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Add stock"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onNavigate('subtract-stock')}
                            className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                            title="Subtract stock"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => startEdit(item)}
                                className="p-1.5 rounded-md text-navy-600 hover:bg-navy-50 transition-colors"
                                title="Edit"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(item)}
                                className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Guest notice */}
      {user?.role === 'GUEST' && (
        <div className="card p-4 bg-amber-50 border-amber-200">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Guest Mode — Read Only.</span> You can view inventory
              but cannot add, subtract, or modify stock.
            </p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit Inventory Item"
      >
        {editing && (
          <div className="space-y-4">
            <div>
              <label className="label-text">Material Code</label>
              <input value={editing.material_code} disabled className="input-field bg-slate-50 text-slate-400" />
            </div>
            <div>
              <label className="label-text">Material Name</label>
              <input
                value={editForm.material_name || ''}
                onChange={(e) => setEditForm({ ...editForm, material_name: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Category</label>
                <input
                  value={editForm.category || ''}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Location</label>
                <input
                  value={editForm.location || ''}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label-text">Quantity</label>
                <input
                  type="number"
                  value={editForm.quantity ?? 0}
                  onChange={(e) => setEditForm({ ...editForm, quantity: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Unit</label>
                <input
                  value={editForm.unit || 'KG'}
                  onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Min Stock</label>
                <input
                  type="number"
                  value={editForm.minimum_stock ?? 0}
                  onChange={(e) => setEditForm({ ...editForm, minimum_stock: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="label-text">Description</label>
              <textarea
                value={editForm.description || ''}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="input-field min-h-[60px] resize-y"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setEditing(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSaveEdit} disabled={saving} className="btn-primary flex-1">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Inventory Item?"
        message={`Are you sure you want to delete "${deleteTarget?.material_name}" (${deleteTarget?.material_code})? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Add New Item Modal */}
      <AddItemModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdded={() => { refresh(); setShowAdd(false); }}
      />
    </div>
  );
}

function AddItemModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const { notify } = useToast();
  const [form, setForm] = useState({
    material_code: '',
    material_name: '',
    category: 'Raw Material',
    description: '',
    quantity: 0,
    unit: 'KG',
    minimum_stock: 0,
    location: 'Warehouse A',
  });
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!form.material_code.trim() || !form.material_name.trim()) {
      notify('error', 'Material code and name are required.');
      return;
    }
    setSaving(true);
    const status = computeStatus(Number(form.quantity), Number(form.minimum_stock));
    const { error } = await supabase.from('inventory').insert({
      ...form,
      quantity: Number(form.quantity),
      minimum_stock: Number(form.minimum_stock),
      status,
    });
    setSaving(false);
    if (error) {
      if (error.code === '23505') notify('error', `Material code "${form.material_code}" already exists.`);
      else notify('error', 'Failed to add inventory item.');
      return;
    }
    notify('success', `${form.material_name} added to inventory.`);
    setForm({ material_code: '', material_name: '', category: 'Raw Material', description: '', quantity: 0, unit: 'KG', minimum_stock: 0, location: 'Warehouse A' });
    onAdded();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New Inventory Item">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Material Code</label>
            <input value={form.material_code} onChange={(e) => setForm({ ...form, material_code: e.target.value.toUpperCase() })} placeholder="RS-016" className="input-field" />
          </div>
          <div>
            <label className="label-text">Material Name</label>
            <input value={form.material_name} onChange={(e) => setForm({ ...form, material_name: e.target.value })} placeholder="Steel Rod" className="input-field" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
              <option>Raw Material</option>
              <option>Finished Product</option>
              <option>Semi-Finished Product</option>
              <option>Structural Steel</option>
              <option>Steel Sheet</option>
              <option>Steel Pipe</option>
            </select>
          </div>
          <div>
            <label className="label-text">Location</label>
            <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field">
              <option>Warehouse A</option>
              <option>Warehouse B</option>
              <option>Warehouse C</option>
              <option>Warehouse D</option>
              <option>Open Yard</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label-text">Quantity</label>
            <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Unit</label>
            <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Min Stock</label>
            <input type="number" value={form.minimum_stock} onChange={(e) => setForm({ ...form, minimum_stock: Number(e.target.value) })} className="input-field" />
          </div>
        </div>
        <div>
          <label className="label-text">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-[50px] resize-y" />
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleAdd} disabled={saving} className="btn-accent flex-1">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Adding...' : 'Add Item'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
