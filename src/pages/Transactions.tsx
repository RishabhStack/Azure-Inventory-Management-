import { useState, useMemo } from 'react';
import { useInventory, useTransactions } from '@/hooks/useData';
import { formatNumber, formatDateTime } from '@/lib/inventory';
import {
  Search,
  TrendingUp,
  TrendingDown,
  X,
  Download,
  ArrowLeftRight,
  Loader2,
} from 'lucide-react';

export default function Transactions() {
  const { inventory } = useInventory();
  const { transactions, loading } = useTransactions();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [materialFilter, setMaterialFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const users = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.user_name).filter(Boolean))) as string[],
    [transactions]
  );
  const materials = useMemo(
    () =>
      Array.from(
        new Set(
          transactions.map((t) => inventory.find((i) => i.id === t.inventory_id)?.material_name).filter(Boolean)
        )
      ) as string[],
    [transactions, inventory]
  );

  const filtered = useMemo(() => {
    let result = transactions;
    const q = search.toLowerCase().trim();
    if (q) {
      result = result.filter((t) => {
        const mat = inventory.find((i) => i.id === t.inventory_id)?.material_name || '';
        return (
          mat.toLowerCase().includes(q) ||
          (t.user_name || '').toLowerCase().includes(q) ||
          (t.reason || '').toLowerCase().includes(q) ||
          (t.remarks || '').toLowerCase().includes(q)
        );
      });
    }
    if (typeFilter !== 'all') result = result.filter((t) => t.transaction_type === typeFilter);
    if (userFilter !== 'all') result = result.filter((t) => t.user_name === userFilter);
    if (materialFilter !== 'all') {
      result = result.filter((t) => {
        const mat = inventory.find((i) => i.id === t.inventory_id)?.material_name;
        return mat === materialFilter;
      });
    }
    if (dateFilter) {
      const d = new Date(dateFilter).toDateString();
      result = result.filter((t) => new Date(t.timestamp).toDateString() === d);
    }
    return result;
  }, [transactions, inventory, search, typeFilter, userFilter, materialFilter, dateFilter]);

  const exportCSV = () => {
    const headers = ['Date & Time', 'User', 'Material', 'Action', 'Quantity', 'Previous Stock', 'New Stock', 'Reason', 'Remarks'];
    const rows = filtered.map((t) => {
      const mat = inventory.find((i) => i.id === t.inventory_id)?.material_name || '—';
      return [
        formatDateTime(t.timestamp),
        t.user_name || '—',
        mat,
        t.transaction_type,
        `${t.transaction_type === 'ADD' ? '+' : '-'}${t.quantity}`,
        t.previous_quantity,
        t.new_quantity,
        t.reason || '',
        t.remarks || '',
      ];
    });
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `roopam-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setUserFilter('all');
    setMaterialFilter('all');
    setDateFilter('');
  };

  const hasFilters = search || typeFilter !== 'all' || userFilter !== 'all' || materialFilter !== 'all' || dateFilter;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field py-2 w-auto">
              <option value="all">All Types</option>
              <option value="ADD">Add</option>
              <option value="SUBTRACT">Subtract</option>
            </select>
            <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)} className="input-field py-2 w-auto">
              <option value="all">All Users</option>
              {users.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <select value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value)} className="input-field py-2 w-auto">
              <option value="all">All Materials</option>
              {materials.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input-field py-2 w-auto" />
            {hasFilters && (
              <button onClick={clearFilters} className="btn-secondary py-2">
                <X className="h-4 w-4" />
                Clear
              </button>
            )}
            <button onClick={exportCSV} className="btn-accent py-2">
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {transactions.length} transactions
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-navy-500 mx-auto" />
            <p className="text-sm text-slate-400 mt-3">Loading transactions...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <ArrowLeftRight className="h-7 w-7 text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No transactions available.</p>
            <p className="text-xs text-slate-400 mt-1">
              {hasFilters ? 'Try adjusting your filters.' : 'Stock operations will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="text-left font-semibold px-4 py-3">Date &amp; Time</th>
                  <th className="text-left font-semibold px-4 py-3">User</th>
                  <th className="text-left font-semibold px-4 py-3">Material</th>
                  <th className="text-left font-semibold px-4 py-3">Action</th>
                  <th className="text-right font-semibold px-4 py-3">Quantity</th>
                  <th className="text-right font-semibold px-4 py-3">Prev Stock</th>
                  <th className="text-right font-semibold px-4 py-3">New Stock</th>
                  <th className="text-left font-semibold px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const mat = inventory.find((i) => i.id === t.inventory_id);
                  return (
                    <tr key={t.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(t.timestamp)}</td>
                      <td className="px-4 py-3 text-slate-600">{t.user_name || '—'}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {mat?.material_name || '—'}
                        <span className="block text-xs text-slate-400 font-mono">{mat?.material_code}</span>
                      </td>
                      <td className="px-4 py-3">
                        {t.transaction_type === 'ADD' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold">
                            <TrendingUp className="h-3.5 w-3.5" /> ADD
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 text-red-600 text-xs font-semibold">
                            <TrendingDown className="h-3.5 w-3.5" /> SUBTRACT
                          </span>
                        )}
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold ${t.transaction_type === 'ADD' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {t.transaction_type === 'ADD' ? '+' : '−'}{formatNumber(t.quantity)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">{formatNumber(t.previous_quantity)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">{formatNumber(t.new_quantity)}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">
                        {t.reason || '—'}
                        {t.remarks && <span className="block text-slate-400 mt-0.5">{t.remarks}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
