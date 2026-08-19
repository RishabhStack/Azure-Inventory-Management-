import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { formatDateTime } from '@/lib/inventory';
import { Modal } from '@/components/ConfirmDialog';
import type { Role } from '@/types';
import {
  UserCircle,
  Mail,
  Briefcase,
  BadgeCheck,
  Calendar,
  Shield,
  Pencil,
  Loader2,
  Save,
  X,
  Clock,
  Building2,
} from 'lucide-react';

const ROLE_BADGES: Record<Role, string> = {
  ADMIN: 'badge-admin',
  STAFF: 'badge-staff',
  GUEST: 'badge-guest',
};

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { notify } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    department: user?.department || '',
    employee_id: user?.employee_id || '',
    profile_image: user?.profile_image || '',
  });

  if (!user) return null;

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      notify('error', 'Full name cannot be empty.');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('app_users')
      .update({
        full_name: form.full_name,
        department: form.department,
        employee_id: form.employee_id,
        profile_image: form.profile_image || null,
      })
      .eq('id', user.id);

    if (error) {
      notify('error', 'Failed to update profile.');
    } else {
      updateProfile({
        full_name: form.full_name,
        department: form.department,
        employee_id: form.employee_id,
        profile_image: form.profile_image || null,
      });
      notify('success', 'Profile updated successfully.');
      setEditing(false);
    }
    setSaving(false);
  };

  const startEdit = () => {
    setForm({
      full_name: user.full_name,
      department: user.department || '',
      employee_id: user.employee_id || '',
      profile_image: user.profile_image || '',
    });
    setEditing(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile header card */}
        <div className="card overflow-hidden">
         <div className="px-6 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-24 h-24 rounded-2xl bg-navy-900 flex items-center justify-center text-white text-3xl font-bold shadow-lg flex-shrink-0">
              {user.full_name.charAt(0)}
            </div>

            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-900">{user.full_name}</h2>
              <p className="text-sm text-slate-500">{user.email}</p>

              <div className="flex items-center gap-2 mt-2">
              <span className={ROLE_BADGES[user.role]}>{user.role}</span>

              {user.status === 'Active' ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <span className="w-2 h-2 rounded-full bg-slate-300" />
                Inactive
              </span>
            )}
          </div>
        </div>

        <button onClick={startEdit} className="btn-primary">
          <Pencil className="h-4 w-4" />
          Edit Profile
        </button>
      </div>
    </div>
  </div>

      {/* Profile details */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-5">Profile Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InfoRow icon={<UserCircle className="h-4.5 w-4.5" />} label="Full Name" value={user.full_name} />
          <InfoRow icon={<Mail className="h-4.5 w-4.5" />} label="Email Address" value={user.email} />
          <InfoRow icon={<Shield className="h-4.5 w-4.5" />} label="Role" value={user.role} />
          <InfoRow icon={<Briefcase className="h-4.5 w-4.5" />} label="Department" value={user.department || '—'} />
          <InfoRow icon={<BadgeCheck className="h-4.5 w-4.5" />} label="Employee ID" value={user.employee_id || '—'} />
          <InfoRow icon={<Building2 className="h-4.5 w-4.5" />} label="Account Status" value={user.status} />
          <InfoRow icon={<Calendar className="h-4.5 w-4.5" />} label="Member Since" value={formatDateTime(user.created_at)} />
          <InfoRow icon={<Clock className="h-4.5 w-4.5" />} label="Last Login" value={user.last_login ? formatDateTime(user.last_login) : 'Never'} />
        </div>
      </div>

      {/* Security note */}
      <div className="card p-5 bg-slate-50 border-slate-200">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-navy-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-700">Security & Privacy</p>
            <p className="text-xs text-slate-500 mt-1">
              Your password is stored as a hashed value and cannot be viewed in plain text.
              Email and role are managed by the system administrator. You can safely update your
              name, department, and employee ID.
            </p>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={editing} onClose={() => setEditing(false)} title="Edit Profile">
        <div className="space-y-4">
          <div>
            <label className="label-text">Full Name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="label-text">Department</label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-field"
              placeholder="e.g. Inventory & Operations"
            />
          </div>
          <div>
            <label className="label-text">Employee ID</label>
            <input
              value={form.employee_id}
              onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
              className="input-field"
              placeholder="e.g. RS-STAFF-001"
            />
          </div>
          <div>
            <label className="label-text">Profile Image URL <span className="text-slate-400 font-normal">(optional)</span></label>
            <input
              value={form.profile_image}
              onChange={(e) => setForm({ ...form, profile_image: e.target.value })}
              className="input-field"
              placeholder="https://..."
            />
          </div>
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            Email and role cannot be changed from this page. Contact an administrator for those changes.
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setEditing(false)} className="btn-secondary flex-1">
              <X className="h-4 w-4" />
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-navy-50 flex items-center justify-center text-navy-600 flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">{value}</p>
      </div>
    </div>
  );
}
