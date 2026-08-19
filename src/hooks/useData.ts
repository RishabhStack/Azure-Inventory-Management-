import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { InventoryItem, Transaction, AppUser } from '@/types';

export function useInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInventory = useCallback(async () => {
    const { data, error } = await supabase
      .from('inventory')
      .select('*')
      .order('material_code');
    if (!error && data) {
      setInventory(data as InventoryItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return { inventory, loading, refresh: fetchInventory, setInventory };
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('timestamp', { ascending: false });
    if (!error && data) {
      setTransactions(data as Transaction[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return { transactions, loading, refresh: fetchTransactions, setTransactions };
}

export function useUsers() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .order('created_at');
    if (!error && data) {
      setUsers(data as AppUser[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, loading, refresh: fetchUsers, setUsers };
}

export function useAllData() {
  const { inventory, loading: invLoading, refresh: refreshInv, setInventory } = useInventory();
  const { transactions, loading: txnLoading, refresh: refreshTxn, setTransactions } = useTransactions();

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshInv(), refreshTxn()]);
  }, [refreshInv, refreshTxn]);

  return {
    inventory,
    transactions,
    loading: invLoading || txnLoading,
    refreshAll,
    setInventory,
    setTransactions,
  };
}
