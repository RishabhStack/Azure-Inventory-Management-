import { useState, useMemo } from 'react';
import { useInventory, useTransactions } from '@/hooks/useData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import { computeStatus, formatNumber } from '@/lib/inventory';
import type { InventoryItem, Transaction } from '@/types';
import {
  PlusCircle,
  MinusCircle,
  Loader2,
  ArrowRight,
  Package,
  AlertTriangle,
  CheckCircle2,
  History,
} from 'lucide-react';

interface StockOperationProps {
  mode: 'add' | 'subtract';
}

const ADD_REASONS = ['New Stock Received', 'Stock Replenishment', 'Return from Production', 'Stock Adjustment', 'Transfer In'];
const SUBTRACT_REASONS = ['Production Usage', 'Order Fulfillment', 'Damaged/Scrap', 'Transfer Out', 'Stock Adjustment'];

export default function StockOperation({ mode }: StockOperationProps) {
  const { user } = useAuth();
  const { notify } = useToast();
  const { inventory, refresh: refreshInv, setInventory } = useInventory();
  const { refresh: refreshTxn, setTransactions } = useTransactions();

  const [selectedId, setSelectedId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState(mode === 'add' ? 'New Stock Received' : 'Production Usage');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<{ prev: number; next: number; name: string } | null>(null);

  const isAdd = mode === 'add';
  const selectedItem = useMemo(
    () => inventory.find((i) => i.id === selectedId),
    [inventory, selectedId]
  );

  const availableItems = useMemo(() => {
    if (isAdd) return inventory;
    return inventory.filter((i) => Number(i.quantity) > 0);
  }, [inventory, isAdd]);

  const projectedQty = selectedItem
    ? isAdd
      ? Number(selectedItem.quantity) + (Number(quantity) || 0)
      : Number(selectedItem.quantity) - (Number(quantity) || 0)
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLastResult(null);

    if (!selectedId) {
      notify('error', 'Please select a material.');
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      notify('error', 'Quantity must be greater than zero.');
      return;
    }
    if (!selectedItem) return;

    if (!isAdd && qty > Number(selectedItem.quantity)) {
      notify('error', `Insufficient stock. Available quantity: ${formatNumber(Number(selectedItem.quantity))} ${selectedItem.unit}.`);
      return;
    }

    setSubmitting(true);

    const prevQty = Number(selectedItem.quantity);
    const newQty = isAdd ? prevQty + qty : prevQty - qty;
    const status = computeStatus(newQty, selectedItem.minimum_stock);
    const now = new Date().toISOString();

    const { error: invError } = await supabase
      .from('inventory')
      .update({ quantity: newQty, status, updated_at: now })
      .eq('id', selectedItem.id);

    if (invError) {
      notify('error', 'Failed to update inventory. Please try again.');
      setSubmitting(false);
      return;
    }

    const { data: txnData, error: txnError } = await supabase
      .from('transactions')
      .insert({
        inventory_id: selectedItem.id,
        user_id: user?.id,
        user_name: user?.full_name,
        transaction_type: isAdd ? 'ADD' : 'SUBTRACT',
        quantity: qty,
        previous_quantity: prevQty,
        new_quantity: newQty,
        reason,
        remarks: remarks || null,
        timestamp: now,
      })
      .select()
      .maybeSingle();

    if (txnError) {
      notify('error', 'Stock updated but transaction log failed.');
    } else if (txnData) {
      setTransactions((prev) => [txnData as Transaction, ...prev]);
    }

    setInventory((prev) =>
      prev.map((i) =>
        i.id === selectedItem.id
          ? { ...i, quantity: newQty, status, updated_at: now }
          : i
      )
    );

    setLastResult({ prev: prevQty, next: newQty, name: selectedItem.material_name });
    notify('success', isAdd ? 'Stock added successfully.' : 'Stock subtracted successfully.');

    setQuantity('');
    setRemarks('');
    setSubmitting(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Form */}
      <div className="lg:col-span-3">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isAdd ? 'bg-emerald-50' : 'bg-red-50'}`}>
              {isAdd ? <PlusCircle className="h-5 w-5 text-emerald-600" /> : <MinusCircle className="h-5 w-5 text-red-500" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{isAdd ? 'Add Stock' : 'Subtract Stock'}</h3>
              <p className="text-xs text-slate-500">
                {isAdd ? 'Increase inventory quantity for a material' : 'Decrease inventory quantity for a material'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Material selector */}
            <div>
              <label className="label-text">Material</label>
              <select
                value={selectedId}
                onChange={(e) => { setSelectedId(e.target.value); setLastResult(null); }}
                className="input-field"
              >
                <option value="">Select a material...</option>
                {availableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.material_code} — {item.material_name} ({formatNumber(Number(item.quantity))} {item.unit})
                  </option>
                ))}
              </select>
            </div>

            {/* Current stock preview */}
            {selectedItem && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Current Stock</p>
                    <p className="text-xl font-bold text-slate-900">
                      {formatNumber(Number(selectedItem.quantity))} <span className="text-sm font-medium text-slate-400">{selectedItem.unit}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Minimum Stock</p>
                    <p className="text-sm font-semibold text-slate-600">{formatNumber(selectedItem.minimum_stock)} {selectedItem.unit}</p>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200 flex items-center gap-2">
                  <Package className="h-3.5 w-3.5 text-slate-400" />
                  <span className="text-xs text-slate-500">{selectedItem.category} · {selectedItem.location}</span>
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="label-text">Quantity to {isAdd ? 'Add' : 'Subtract'}</label>
              <div className="relative">
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => { setQuantity(e.target.value); setLastResult(null); }}
                  placeholder="0"
                  min="1"
                  className={`input-field pr-12 ${!isAdd && selectedItem && Number(quantity) > Number(selectedItem.quantity) ? 'border-red-400 ring-2 ring-red-100' : ''}`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  {selectedItem?.unit || 'KG'}
                </span>
              </div>
              {!isAdd && selectedItem && Number(quantity) > Number(selectedItem.quantity) && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Insufficient stock. Available: {formatNumber(Number(selectedItem.quantity))} {selectedItem.unit}
                </p>
              )}
            </div>

            {/* Reason */}
            <div>
              <label className="label-text">Reason</label>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="input-field">
                {(isAdd ? ADD_REASONS : SUBTRACT_REASONS).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Remarks */}
            <div>
              <label className="label-text">Remarks <span className="text-slate-400 font-normal">(optional)</span></label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Additional notes about this transaction..."
                className="input-field min-h-[60px] resize-y"
              />
            </div>

            {/* Projection */}
            {projectedQty !== null && quantity && Number(quantity) > 0 && selectedItem && !( !isAdd && Number(quantity) > Number(selectedItem.quantity)) && (
              <div className="rounded-lg bg-navy-50 border border-navy-100 p-4">
                <p className="text-xs font-semibold text-navy-700 mb-2">Projected Result</p>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-slate-600">{formatNumber(Number(selectedItem.quantity))}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                  <span className="font-bold text-navy-900">{formatNumber(projectedQty)} {selectedItem.unit}</span>
                  <span className={`ml-auto badge ${computeStatus(projectedQty, selectedItem.minimum_stock) === 'Available' ? 'badge-available' : computeStatus(projectedQty, selectedItem.minimum_stock) === 'Low Stock' ? 'badge-low' : 'badge-out'}`}>
                    {computeStatus(projectedQty, selectedItem.minimum_stock)}
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !selectedId || !quantity || (!isAdd && selectedItem && Number(quantity) > Number(selectedItem.quantity))}
              className={`w-full ${isAdd ? 'btn-primary' : 'btn-danger'}`}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isAdd ? 'Adding Stock...' : 'Subtracting Stock...'}
                </>
              ) : (
                <>
                  {isAdd ? <PlusCircle className="h-4 w-4" /> : <MinusCircle className="h-4 w-4" />}
                  {isAdd ? '+ ADD STOCK' : '− SUBTRACT STOCK'}
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Side panel: result + recent */}
      <div className="lg:col-span-2 space-y-4">
        {lastResult && (
          <div className="card p-5 animate-scale-in border-l-4 border-l-emerald-500">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h4 className="font-bold text-slate-900">Stock {isAdd ? 'Added' : 'Subtracted'} Successfully</h4>
            </div>
            <p className="text-sm text-slate-600 mb-3">{lastResult.name}</p>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex-1 rounded-lg bg-slate-50 p-3 text-center">
                <p className="text-xs text-slate-400">Previous</p>
                <p className="font-bold text-slate-700">{formatNumber(lastResult.prev)}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
              <div className="flex-1 rounded-lg bg-emerald-50 p-3 text-center">
                <p className="text-xs text-emerald-600">New</p>
                <p className="font-bold text-emerald-700">{formatNumber(lastResult.next)}</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Transaction recorded. Dashboard and inventory updated automatically.
            </p>
          </div>
        )}

        <div className="card p-5">
          <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-3">
            <History className="h-4.5 w-4.5 text-navy-600" />
            Data Flow
          </h4>
          <div className="space-y-2 text-xs">
            {[
              { step: '1', label: 'User submits form', icon: '👤' },
              { step: '2', label: 'Server processes request', icon: '⚙️' },
              { step: '3', label: 'Database updates quantity', icon: '🗄️' },
              { step: '4', label: 'Transaction recorded', icon: '📝' },
              { step: '5', label: 'Dashboard refreshes', icon: '📊' },
            ].map((s) => (
              <div key={s.step} className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                  {s.step}
                </div>
                <span className="text-slate-600">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
            Browser → Server → Database → Updated Data
          </div>
        </div>
      </div>
    </div>
  );
}
