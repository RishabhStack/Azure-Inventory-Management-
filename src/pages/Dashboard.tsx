import { useMemo } from 'react';
import { useInventory, useTransactions } from '@/hooks/useData';
import { useCountUp } from '@/hooks/useCountUp';
import { formatNumber, timeAgo } from '@/lib/inventory';
import type { PageId } from '@/App';
import { useAuth } from '@/context/AuthContext';
import {
  Package,
  Boxes,
  AlertTriangle,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Activity,
  Warehouse,
  Layers,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: PageId) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { user } = useAuth();
  const { inventory, loading } = useInventory();
  const { transactions } = useTransactions();

  const stats = useMemo(() => {
    const totalItems = inventory.length;
    const totalStock = inventory.reduce((sum, i) => sum + Number(i.quantity), 0);
    const lowStock = inventory.filter(
      (i) => i.status === 'Low Stock' || i.status === 'Out of Stock'
    ).length;
    const today = new Date().toDateString();
    const txnsToday = transactions.filter(
      (t) => new Date(t.timestamp).toDateString() === today
    ).length;
    return { totalItems, totalStock, lowStock, txnsToday };
  }, [inventory, transactions]);

  const lowStockItems = useMemo(
    () =>
      inventory
        .filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock')
        .sort((a, b) => Number(a.quantity) - Number(b.quantity)),
    [inventory]
  );

  const recentTxns = useMemo(() => transactions.slice(0, 6), [transactions]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    inventory.forEach((i) => {
      map.set(i.category, (map.get(i.category) || 0) + Number(i.quantity));
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [inventory]);

  const maxCat = Math.max(...categoryData.map(([, v]) => v), 1);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="card bg-gradient-to-r from-navy-900 to-navy-800 text-white border-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="relative p-6 lg:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl lg:text-2xl font-bold">
              Welcome back, {user?.full_name.split(' ')[0]}
            </h3>
            <p className="text-navy-300 text-sm mt-1">
              Here&apos;s your inventory overview for today.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
              Live Data
            </span>
            <span className="badge bg-navy-700 text-navy-200">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Items"
          value={stats.totalItems}
          icon={<Package className="h-5 w-5" />}
          color="navy"
          onClick={() => onNavigate('inventory')}
        />
        <StatCard
          label="Total Stock"
          value={stats.totalStock}
          suffix="KG"
          icon={<Boxes className="h-5 w-5" />}
          color="steel"
          onClick={() => onNavigate('inventory')}
        />
        <StatCard
          label="Low Stock"
          value={stats.lowStock}
          icon={<AlertTriangle className="h-5 w-5" />}
          color="amber"
          onClick={() => onNavigate('inventory')}
        />
        <StatCard
          label="Transactions Today"
          value={stats.txnsToday}
          icon={<ArrowLeftRight className="h-5 w-5" />}
          color="accent"
          onClick={() => onNavigate('transactions')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low stock alert */}
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
              Low Stock Alerts
            </h3>
            <span className="badge bg-amber-50 text-amber-700 border border-amber-200">
              {lowStockItems.length} items
            </span>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3">
                <span className="text-emerald-500 text-xl">✓</span>
              </div>
              <p className="text-sm font-medium text-slate-700">All inventory levels are healthy.</p>
              <p className="text-xs text-slate-400 mt-1">No items below minimum stock.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{item.material_name}</p>
                    <p className="text-xs text-slate-400">{item.material_code} · {item.location}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className={`text-sm font-bold ${item.status === 'Out of Stock' ? 'text-red-600' : 'text-amber-600'}`}>
                      {formatNumber(Number(item.quantity))} {item.unit}
                    </p>
                    <p className="text-[10px] text-slate-400">Min: {formatNumber(item.minimum_stock)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-navy-600" />
              Stock by Category
            </h3>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs text-navy-600 hover:text-navy-800 font-medium flex items-center gap-1"
            >
              View Reports <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3.5">
              {categoryData.map(([cat, qty], i) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-600">{cat}</span>
                    <span className="text-xs font-semibold text-slate-800">{formatNumber(qty)} KG</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(qty / maxCat) * 100}%`,
                        backgroundColor: BAR_COLORS[i % BAR_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-navy-600" />
            Recent Transactions
          </h3>
          <button
            onClick={() => onNavigate('transactions')}
            className="text-xs text-navy-600 hover:text-navy-800 font-medium flex items-center gap-1"
          >
            View All <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {recentTxns.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-400">No transactions available.</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-wider">
                  <th className="text-left font-medium px-5 py-2">Material</th>
                  <th className="text-left font-medium px-5 py-2">User</th>
                  <th className="text-left font-medium px-5 py-2">Action</th>
                  <th className="text-right font-medium px-5 py-2">Qty</th>
                  <th className="text-right font-medium px-5 py-2">New Stock</th>
                  <th className="text-right font-medium px-5 py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {recentTxns.map((t) => {
                  const item = inventory.find((i) => i.id === t.inventory_id);
                  return (
                    <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-5 py-3 font-medium text-slate-700">
                        {item?.material_name || '—'}
                      </td>
                      <td className="px-5 py-3 text-slate-500">{t.user_name || '—'}</td>
                      <td className="px-5 py-3">
                        {t.transaction_type === 'ADD' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-xs">
                            <TrendingUp className="h-3.5 w-3.5" /> ADD
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-500 font-medium text-xs">
                            <TrendingDown className="h-3.5 w-3.5" /> SUBTRACT
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600 font-medium">
                        {t.transaction_type === 'ADD' ? '+' : '−'}{formatNumber(t.quantity)}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600 font-semibold">
                        {formatNumber(t.new_quantity)}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-400 text-xs">
                        {timeAgo(t.timestamp)}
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

const BAR_COLORS = ['#102a43', '#243b53', '#334e68', '#486581', '#627d98', '#829ab1', '#fb923c'];

function StatCard({
  label,
  value,
  suffix,
  icon,
  color,
  onClick,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  color: 'navy' | 'steel' | 'amber' | 'accent';
  onClick?: () => void;
}) {
  const count = useCountUp(value);

  const colorMap = {
    navy: { bg: 'bg-navy-50', text: 'text-navy-700', icon_bg: 'bg-navy-900', icon_text: 'text-white' },
    steel: { bg: 'bg-slate-50', text: 'text-slate-700', icon_bg: 'bg-slate-700', icon_text: 'text-white' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', icon_bg: 'bg-amber-500', icon_text: 'text-white' },
    accent: { bg: 'bg-accent-50', text: 'text-accent-700', icon_bg: 'bg-accent-500', icon_text: 'text-white' },
  };
  const c = colorMap[color];

  return (
    <button
      onClick={onClick}
      className="card p-5 text-left hover:shadow-md transition-all hover:-translate-y-0.5 group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${c.icon_bg} flex items-center justify-center ${c.icon_text}`}>
          {icon}
        </div>
        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
      </div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-slate-900 mt-1">
        {formatNumber(count)}
        {suffix && <span className="text-sm font-medium text-slate-400 ml-1">{suffix}</span>}
      </p>
    </button>
  );
}
