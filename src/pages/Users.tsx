import { useState, useMemo } from 'react';
import { useUsers } from '@/hooks/useData';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { hashPassword } from '@/lib/security';
import { formatDate, formatDateTime } from '@/lib/inventory';
import ConfirmDialog, { Modal } from '@/components/ConfirmDialog';
import type { AppUser, Role } from '@/types';
import {
  Users as UsersIcon,
  Plus,
  Search,
  Trash2,
  UserCircle2,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';

const ROLE_BADGES: Record<Role, string> = {
  ADMIN: 'badge-admin',
  STAFF: 'badge-staff',
  GUEST: 'badge-guest',
};

export default function Users() {
  const { notify } = useToast();
  const { users, loading, refresh, setUsers } = useUsers();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<AppUser | null>(null);
  const [toggling, setToggling] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.employee_id || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  const stats = useMemo(() => ({
    total: users.length,
    admins: users.filter((u) => u.role === 'ADMIN').length,
    staff: users.filter((u) => u.role === 'STAFF').length,
    guests: users.filter((u) => u.role === 'GUEST').length,
  }), [users]);

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    const newStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    const { error } = await supabase
      .from('app_users')
      .update({ status: newStatus })
      .eq('id', toggleTarget.id);
    if (error) {
      notify('error', 'Failed to update user status.');
    } else {
      setUsers((prev) =>
        prev.map((u) => (u.id === toggleTarget.id ? { ...u, status: newStatus } : u))
      );
      notify('success', `${toggleTarget.full_name} is now ${newStatus}.`);
      setToggleTarget(null);
    }
    setToggling(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from('app_users').delete().eq('id', deleteTarget.id);
    if (error) {
      notify('error', 'Failed to delete user.');
    } else {
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      notify('success', `${deleteTarget.full_name} has been removed.`);
      setDeleteTarget(null);
    }
    setDeleting(false);
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, color: 'text-navy-700' },
          { label: 'Admins', value: stats.admins, color: 'text-navy-900' },
          { label: 'Staff', value: stats.staff, color: 'text-sky-600' },
          { label: 'Guests', value: stats.guests, color: 'text-slate-500' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, employee ID, or role..."
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Add User
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-navy-500 mx-auto" />
            <p className="text-sm text-slate-400 mt-3">Loading users...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <UsersIcon className="h-7 w-7 text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="text-left font-semibold px-4 py-3">User</th>
                  <th className="text-left font-semibold px-4 py-3">Role</th>
                  <th className="text-left font-semibold px-4 py-3">Department</th>
                  <th className="text-left font-semibold px-4 py-3">Employee ID</th>
                  <th className="text-left font-semibold px-4 py-3">Status</th>
                  <th className="text-left font-semibold px-4 py-3">Last Login</th>
                  <th className="text-right font-semibold px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-navy-900 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                          {u.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{u.full_name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={ROLE_BADGES[u.role]}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.department || '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.employee_id || '—'}</td>
                    <td className="px-4 py-3">
                      {u.status === 'Active' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                          <span className="w-2 h-2 rounded-full bg-slate-300" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {u.last_login ? formatDateTime(u.last_login) : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setToggleTarget(u)}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-navy-600 hover:bg-navy-50 transition-colors"
                        >
                          {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      <AddUserModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdded={() => { refresh(); setShowAdd(false); }}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User?"
        message={`Are you sure you want to remove "${deleteTarget?.full_name}"? This will revoke their access immediately.`}
        confirmLabel="Delete User"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Toggle status confirm */}
      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.status === 'Active' ? 'Deactivate User?' : 'Activate User?'}
        message={`${toggleTarget?.status === 'Active' ? 'Deactivate' : 'Activate'} account for "${toggleTarget?.full_name}"?`}
        confirmLabel={toggleTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant="primary"
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}

function AddUserModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const { notify } = useToast();
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    role: 'STAFF' as Role,
    department: 'Inventory & Operations',
    employee_id: '',
  });
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!form.full_name.trim() || !form.email.trim() || !form.password.trim()) {
      notify('error', 'Name, email, and password are required.');
      return;
    }
    setSaving(true);
    const hash = await hashPassword(form.password);
    const { error } = await supabase.from('app_users').insert({
      full_name: form.full_name,
      username: form.username || form.email.split('@')[0],
      email: form.email.toLowerCase().trim(),
      password_hash: hash,
      role: form.role,
      department: form.department,
      employee_id: form.employee_id || `RS-${form.role}-${Date.now().toString().slice(-4)}`,
      status: 'Active',
    });
    setSaving(false);
    if (error) {
      if (error.code === '23505') notify('error', 'A user with this email already exists.');
      else notify('error', 'Failed to create user.');
      return;
    }
    notify('success', `${form.full_name} added successfully.`);
    setForm({ full_name: '', username: '', email: '', password: '', role: 'STAFF', department: 'Inventory & Operations', employee_id: '' });
    onAdded();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add New User">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Full Name</label>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" placeholder="John Doe" />
          </div>
          <div>
            <label className="label-text">Username</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input-field" placeholder="johndoe" />
          </div>
        </div>
        <div>
          <label className="label-text">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="user@demo.com" />
        </div>
        <div>
          <label className="label-text">Password</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder="Set a password" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="input-field">
              <option value="ADMIN">Admin</option>
              <option value="STAFF">Staff</option>
              <option value="GUEST">Guest</option>
            </select>
          </div>
          <div>
            <label className="label-text">Department</label>
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
          </div>
        </div>
        <div>
          <label className="label-text">Employee ID <span className="text-slate-400 font-normal">(optional)</span></label>
          <input value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} className="input-field" placeholder="Auto-generated if empty" />
        </div>
        <div className="rounded-lg bg-navy-50 p-3 flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 text-navy-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-navy-700">
            Password will be hashed using SHA-256 before storage. No plaintext passwords are saved.
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleAdd} disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
