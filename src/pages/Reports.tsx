import { useMemo } from 'react';
import { useInventory, useTransactions } from '@/hooks/useData';
import { formatNumber } from '@/lib/inventory';
import {
  Download,
  Package,
  Boxes,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Layers,
  Warehouse,
  Activity,
  FileBarChart,
} from 'lucide-react';

export default function Reports() {
  const { inventory } = useInventory();
  const { transactions } = useTransactions();

  const totalStock = useMemo(
    () => inventory.reduce((sum, i) => sum + Number(i.quantity), 0),
    [inventory]
  );
  const lowStockItems = useMemo(
    () => inventory.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock'),
    [inventory]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, { qty: number; count: number }>();
    inventory.forEach((i) => {
      const cur = map.get(i.category) || { qty: 0, count: 0 };
      map.set(i.category, { qty: cur.qty + Number(i.quantity), count: cur.count + 1 });
    });
    return Array.from(map.entries()).sort((a, b) => b[1].qty - a[1].qty);
  }, [inventory]);

  const byLocation = useMemo(() => {
    const map = new Map<string, { qty: number; count: number }>();
    inventory.forEach((i) => {
      const loc = i.location || 'Unassigned';
      const cur = map.get(loc) || { qty: 0, count: 0 };
      map.set(loc, { qty: cur.qty + Number(i.quantity), count: cur.count + 1 });
    });
    return Array.from(map.entries()).sort((a, b) => b[1].qty - a[1].qty);
  }, [inventory]);

  const txnByDay = useMemo(() => {
    const map = new Map<string, { add: number; subtract: number; total: number }>();
    transactions.forEach((t) => {
      const day = new Date(t.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const cur = map.get(day) || { add: 0, subtract: 0, total: 0 };
      if (t.transaction_type === 'ADD') cur.add += 1;
      else cur.subtract += 1;
      cur.total += 1;
      map.set(day, cur);
    });
    return Array.from(map.entries()).slice(-7).reverse();
  }, [transactions]);

  const maxTxn = Math.max(...txnByDay.map(([, v]) => v.total), 1);
  const maxCat = Math.max(...byCategory.map(([, v]) => v.qty), 1);
  const maxLoc = Math.max(...byLocation.map(([, v]) => v.qty), 1);

  const exportInventoryCSV = () => {
    const headers = ['Code', 'Material', 'Category', 'Quantity', 'Unit', 'Location', 'Min Stock', 'Status', 'Updated'];
    const rows = inventory.map((i) => [
      i.material_code, i.material_name, i.category, i.quantity, i.unit, i.location || '', i.minimum_stock, i.status, i.updated_at,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csv, `roopam-inventory-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportTransactionsCSV = () => {
    const headers = ['Date & Time', 'User', 'Material', 'Action', 'Quantity', 'Prev Stock', 'New Stock', 'Reason', 'Remarks'];
    const rows = transactions.map((t) => {
      const mat = inventory.find((i) => i.id === t.inventory_id)?.material_name || '—';
      return [t.timestamp, t.user_name || '', mat, t.transaction_type, t.quantity, t.previous_quantity, t.new_quantity, t.reason || '', t.remarks || ''];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    downloadCSV(csv, `roopam-transactions-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Inventory Items', value: formatNumber(inventory.length), icon: <Package className="h-5 w-5" />, color: 'navy' },
          { label: 'Total Stock (KG)', value: formatNumber(totalStock), icon: <Boxes className="h-5 w-5" />, color: 'steel' },
          { label: 'Low Stock Items', value: formatNumber(lowStockItems.length), icon: <AlertTriangle className="h-5 w-5" />, color: 'amber' },
          { label: 'Total Transactions', value: formatNumber(transactions.length), icon: <Activity className="h-5 w-5" />, color: 'accent' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
              s.color === 'navy' ? 'bg-navy-900 text-white' :
              s.color === 'steel' ? 'bg-slate-700 text-white' :
              s.color === 'amber' ? 'bg-amber-500 text-white' :
              'bg-accent-500 text-white'
            }`}>
              {s.icon}
            </div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Export buttons */}
      <div className="card p-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <FileBarChart className="h-5 w-5 text-navy-600" />
            <h3 className="font-bold text-slate-900">Export Data</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={exportInventoryCSV} className="btn-secondary">
              <Download className="h-4 w-4" />
              Export Inventory
            </button>
            <button onClick={exportTransactionsCSV} className="btn-accent">
              <Download className="h-4 w-4" />
              Export Transactions
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory by Category */}
        <div className="card p-5">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Layers className="h-4.5 w-4.5 text-navy-600" />
            Inventory by Category
          </h3>
          <div className="space-y-4">
            {byCategory.map(([cat, data], i) => (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">{cat}</span>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">{formatNumber(data.qty)} KG</span>
                    <span className="text-xs text-slate-400 ml-2">{data.count} items</span>
                  </div>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${(data.qty / maxCat) * 100}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock by Location */}
        <div className="card p-5">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Warehouse className="h-4.5 w-4.5 text-navy-600" />
            Stock by Location
          </h3>
          <div className="space-y-4">
            {byLocation.map(([loc, data], i) => (
              <div key={loc}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">{loc}</span>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">{formatNumber(data.qty)} KG</span>
                    <span className="text-xs text-slate-400 ml-2">{data.count} items</span>
                  </div>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${(data.qty / maxLoc) * 100}%`, backgroundColor: LOC_COLORS[i % LOC_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions over time */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Activity className="h-4.5 w-4.5 text-navy-600" />
            Transactions Over Time (Last 7 Days)
          </h3>
          {txnByDay.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">No transactions available.</p>
          ) : (
            <div className="flex items-end justify-between gap-3 h-48 pt-4">
              {txnByDay.map(([day, v]) => (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex items-end gap-1 w-full justify-center" style={{ height: '160px' }}>
                    <div
                      className="w-1/2 max-w-[24px] rounded-t-md bg-emerald-500 transition-all duration-700"
                      style={{ height: `${(v.add / maxTxn) * 100}%`, minHeight: v.add > 0 ? '4px' : '0' }}
                      title={`${v.add} ADD`}
                    />
                    <div
                      className="w-1/2 max-w-[24px] rounded-t-md bg-red-400 transition-all duration-700"
                      style={{ height: `${(v.subtract / maxTxn) * 100}%`, minHeight: v.subtract > 0 ? '4px' : '0' }}
                      title={`${v.subtract} SUBTRACT`}
                    />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{day}</span>
                  <span className="text-xs text-slate-400">{v.total}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> Add
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <TrendingDown className="h-3.5 w-3.5 text-red-400" /> Subtract
            </div>
          </div>
        </div>

        {/* Low stock items table */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
            Low Stock Items
          </h3>
          {lowStockItems.length === 0 ? (
            <div className="text-center py-6">
              <span className="text-emerald-500 text-2xl">✓</span>
              <p className="text-sm font-medium text-slate-700 mt-2">All inventory levels are healthy.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
                    <th className="text-left font-semibold px-4 py-2.5">Code</th>
                    <th className="text-left font-semibold px-4 py-2.5">Material</th>
                    <th className="text-right font-semibold px-4 py-2.5">Current</th>
                    <th className="text-right font-semibold px-4 py-2.5">Minimum</th>
                    <th className="text-left font-semibold px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((item) => (
                    <tr key={item.id} className="border-t border-slate-50">
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{item.material_code}</td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{item.material_name}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900">{formatNumber(Number(item.quantity))} {item.unit}</td>
                      <td className="px-4 py-2.5 text-right text-slate-500">{formatNumber(item.minimum_stock)}</td>
                      <td className="px-4 py-2.5">
                        {item.status === 'Out of Stock' ? (
                          <span className="badge-out">Out of Stock</span>
                        ) : (
                          <span className="badge-low">Low Stock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const CHART_COLORS = ['#102a43', '#243b53', '#334e68', '#486581', '#627d98', '#829ab1'];
const LOC_COLORS = ['#fb923c', '#f97316', '#ea580c', '#c2410c', '#9a3412'];
