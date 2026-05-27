/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Material, Partner, Sale, InventoryTransaction } from '../types';
import { 
  TrendingUp, 
  Scale, 
  Layers, 
  AlertTriangle, 
  DollarSign, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight,
  User, 
  Package, 
  Calendar,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  materials: Material[];
  partners: Partner[];
  sales: Sale[];
  transactions: InventoryTransaction[];
  onQuickAction: (tab: 'materials' | 'partners' | 'locations' | 'sales' | 'reports', actionDetail?: string) => void;
  onAddTransaction: (transaction: Omit<InventoryTransaction, 'id' | 'date'>) => void;
  onAddSale: (sale: Omit<Sale, 'id' | 'date' | 'totalValue'>) => void;
}

export default function Dashboard({
  materials,
  partners,
  sales,
  transactions,
  onQuickAction,
  onAddTransaction,
  onAddSale
}: DashboardProps) {
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickSaleOpen, setQuickSaleOpen] = useState(false);

  // Quick entry state
  const [entryMaterial, setEntryMaterial] = useState(materials[0]?.id || '');
  const [entryQty, setEntryQty] = useState('');
  const [entryNotes, setEntryNotes] = useState('');

  // Quick sale state
  const [salePartner, setSalePartner] = useState(partners[0]?.id || '');
  const [saleMaterial, setSaleMaterial] = useState(materials[0]?.id || '');
  const [saleQty, setSaleQty] = useState('');
  const [saleNotes, setSaleNotes] = useState('');

  // Auto pricing for selected partner & material
  const selectedPartnerObj = partners.find(p => p.id === salePartner);
  const suggestedPrice = selectedPartnerObj?.prices[saleMaterial] || 0;

  // Calculando Estatísticas Rápidas baseadas no Mês Atual (Maio/2026 nos dados de demonstração)
  const currentMonthYear = "2026-05"; // Alinhado com o ano simulado corrente
  
  const currentMonthSales = sales.filter(s => s.date.startsWith(currentMonthYear));
  const completedSalesThisMonth = currentMonthSales.filter(s => s.status === 'concluido');
  const pendingSalesThisMonth = currentMonthSales.filter(s => s.status === 'pendente');

  const totalBilledThisMonth = currentMonthSales.reduce((acc, current) => acc + current.totalValue, 0);
  const totalVolumeSoldThisMonth = currentMonthSales.reduce((acc, current) => acc + current.quantity, 0);
  
  const totalStockKg = materials.reduce((acc, m) => acc + m.currentStock, 0);
  const totalPendingReceivables = sales
    .filter(s => s.status === 'pendente')
    .reduce((acc, s) => acc + s.totalValue, 0);

  // Alertas de estoque baixo
  const lowStockMaterials = materials.filter(m => m.currentStock <= m.minStock);

  // Últimas Atividades (combinando vendas e movimentações nos últimos dias)
  const recentActivities = [
    ...sales.map(s => ({
      id: s.id,
      type: 'venda',
      title: `Venda de ${s.quantity} ${materials.find(m => m.id === s.materialId)?.unit || 'kg'} de ${materials.find(m => m.id === s.materialId)?.name}`,
      subtitle: `Para: ${partners.find(p => p.id === s.partnerId)?.name}`,
      value: `+R$ ${s.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      date: s.date,
      status: s.status,
      iconColor: s.status === 'concluido' ? 'text-emerald-500 bg-emerald-50' : 'text-amber-500 bg-amber-50'
    })),
    ...transactions.filter(t => t.type === 'entrada').map(t => ({
      id: t.id,
      type: 'entrada',
      title: `Entrada de ${t.quantity} ${materials.find(m => m.id === t.materialId)?.unit || 'kg'} de ${materials.find(m => m.id === t.materialId)?.name}`,
      subtitle: t.notes || 'Entrada manual em estoque',
      value: `${t.quantity} kg`,
      date: t.date,
      status: 'entrada',
      iconColor: 'text-blue-500 bg-blue-50'
    }))
  ]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 5);

  const handleEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryMaterial || !entryQty || isNaN(Number(entryQty)) || Number(entryQty) <= 0) return;
    
    onAddTransaction({
      materialId: entryMaterial,
      type: 'entrada',
      quantity: Number(entryQty),
      notes: entryNotes || 'Entrada rápida pelo Painel'
    });

    setEntryQty('');
    setEntryNotes('');
    setQuickEntryOpen(false);
  };

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salePartner || !saleMaterial || !saleQty || isNaN(Number(saleQty)) || Number(saleQty) <= 0) return;

    onAddSale({
      partnerId: salePartner,
      materialId: saleMaterial,
      quantity: Number(saleQty),
      pricePerUnit: suggestedPrice,
      status: 'concluido',
      notes: saleNotes || 'Venda rápida pelo Painel'
    });

    setSaleQty('');
    setSaleNotes('');
    setQuickSaleOpen(false);
  };

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Primeiras métricas do Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Painel de Controle</h2>
          <p className="text-slate-500 hover:text-slate-600 text-sm">Resumo da operação de reciclagem e comercialização.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            id="btn-fast-entry"
            onClick={() => setQuickEntryOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            <span>Registrar Entrada</span>
          </button>
          
          <button 
            id="btn-fast-sale"
            onClick={() => setQuickSaleOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-sm font-medium transition-shadow shadow-xs"
          >
            <TrendingUp size={16} />
            <span>Nova Venda</span>
          </button>
        </div>
      </div>

      {/* Grid de KPIs principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-grid">
        {/* KPI Facturamento Mensal */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-start gap-4" id="kpi-card-billing">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <DollarSign size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Faturamento (Mês)</span>
            <span className="text-2xl font-bold text-slate-800 block mt-1">R$ {totalBilledThisMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-slate-400">Total faturado em Maio/26</span>
            </div>
          </div>
        </div>

        {/* KPI Volume Vendido */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-start gap-4" id="kpi-card-volume">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Scale size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Volume Vendido</span>
            <span className="text-2xl font-bold text-slate-800 block mt-1">{totalVolumeSoldThisMonth.toLocaleString('pt-BR')} kg</span>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-slate-400">Escoamento mensal de estoque</span>
            </div>
          </div>
        </div>

        {/* KPI Total Estoque Atual */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-start gap-4" id="kpi-card-stock">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Layers size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Estoque Disponível</span>
            <span className="text-2xl font-bold text-slate-800 block mt-1">{totalStockKg.toLocaleString('pt-BR')} kg</span>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-indigo-600 font-medium hover:underline cursor-pointer" onClick={() => onQuickAction('materials')}>Ver materiais</span>
            </div>
          </div>
        </div>

        {/* KPI Contas a Receber / Pendentes */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-start gap-4" id="kpi-card-receivables">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Contas a Receber</span>
            <span className="text-2xl font-bold text-slate-800 block mt-1">R$ {totalPendingReceivables.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-xs text-amber-600 font-medium hover:underline cursor-pointer" onClick={() => onQuickAction('sales', 'filter-pending')}>Ver pendentes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Secundária: Alertas de Estoque & Atividades Recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="alerts-and-activities">
        
        {/* Painel de Alertas de Estoque Baixo (Lado Esquerdo / 1 coluna) */}
        <div className="lg:col-span-1 bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between" id="low-stock-box">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-50">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <AlertTriangle className="text-amber-500" size={18} />
                <span>Alerta de Estoque Mínimo</span>
              </h3>
              <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs font-medium rounded-full">
                {lowStockMaterials.length}
              </span>
            </div>

            {lowStockMaterials.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                <p>Todos os materiais estão com nível de estoque saudável! Safe point.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-2 max-h-[350px] overflow-y-auto">
                {lowStockMaterials.map(m => (
                  <div key={m.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{m.name}</p>
                      <p className="text-xs text-slate-400">
                        Configurado Mínimo: <span className="font-medium text-slate-500">{m.minStock} {m.unit}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-rose-600 block">
                        {m.currentStock} {m.unit}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-red-50 text-red-600 rounded-md font-medium">
                        Repor estoque
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-50 mt-4">
            <button 
              id="btn-go-to-materials"
              onClick={() => onQuickAction('materials')}
              className="w-full text-center py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded-lg transition-colors"
            >
              Verificar Todos os Materiais no Estoque
            </button>
          </div>
        </div>

        {/* Últimas Atividades Ledger (Centro/Direita / 2 colunas) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-100 shadow-xs" id="recent-activities-box">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <Calendar className="text-slate-500" size={18} />
              <span>Transações e Vendas Recentes</span>
            </h3>
            <button 
              id="btn-go-to-sales"
              onClick={() => onQuickAction('sales')}
              className="text-emerald-600 hover:text-emerald-700 text-xs font-semibold flex items-center gap-0.5"
            >
              <span>Ver histórico completo</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-slate-50 mt-3">
            {recentActivities.map(activity => (
              <div key={activity.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${activity.iconColor}`}>
                    {activity.type === 'venda' ? (
                      activity.status === 'concluido' ? <CheckCircle2 size={18} /> : <Clock size={18} />
                    ) : (
                      <ArrowDownRight size={18} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{activity.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-400">{activity.subtitle}</span>
                      <span className="text-slate-200 text-xs">•</span>
                      <span className="text-xs text-slate-400">
                        {new Date(activity.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end gap-1">
                  <span className={`text-sm font-bold ${activity.type === 'venda' ? 'text-emerald-600' : 'text-blue-600'}`}>
                    {activity.value}
                  </span>
                  {activity.type === 'venda' && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                      activity.status === 'concluido' 
                        ? 'bg-emerald-50 text-emerald-700' 
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {activity.status === 'concluido' ? 'Pago' : 'Pendente'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* MODAL - REGISTRAR ENTRADA RÁPIDA */}
      {quickEntryOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Package className="text-emerald-600" size={20} />
                <span>Registrar Entrada em Estoque</span>
              </h3>
              <button 
                onClick={() => setQuickEntryOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEntrySubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Selecionar Material</label>
                <select 
                  value={entryMaterial}
                  onChange={(e) => setEntryMaterial(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                >
                  {materials.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Quantidade</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="Ex: 50"
                    value={entryQty}
                    onChange={(e) => setEntryQty(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12"
                    required
                  />
                  <span className="absolute right-3 top-3.5 text-xs font-semibold text-slate-400">
                    {materials.find(m => m.id === entryMaterial)?.unit || 'kg'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Observações / Origem</label>
                <textarea 
                  placeholder="Ex: Coleta comercial Mercadinho"
                  value={entryNotes}
                  onChange={(e) => setEntryNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm h-20 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setQuickEntryOpen(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Confirmar Entrada
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL - NOVA VENDA RÁPIDA (Automatizado) */}
      {quickSaleOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <TrendingUp className="text-emerald-600" size={20} />
                <span>Nova Venda Rápida</span>
              </h3>
              <button 
                onClick={() => setQuickSaleOpen(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Selecione o Parceiro Comprador</label>
                <select 
                  value={salePartner}
                  onChange={(e) => setSalePartner(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                >
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Os valores serão carregados conforme a tabela individual do parceiro.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Material</label>
                  <select 
                    value={saleMaterial}
                    onChange={(e) => setSaleMaterial(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Preço do Parceiro</label>
                  <div className="w-full p-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-lg text-sm font-bold flex justify-between">
                    <span>R$ {suggestedPrice.toFixed(2)}</span>
                    <span className="text-slate-450 font-normal">/{materials.find(m => m.id === saleMaterial)?.unit || 'kg'}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-500">Quantidade Vendida</label>
                  <span className="text-[11px] text-slate-400">
                    Estoque Atual: <span className="font-bold text-emerald-600">{materials.find(m => m.id === saleMaterial)?.currentStock || 0} kg</span>
                  </span>
                </div>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="Ex: 120"
                    value={saleQty}
                    onChange={(e) => setSaleQty(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12"
                    required
                  />
                  <span className="absolute right-3 top-3.5 text-xs font-semibold text-slate-400">
                    {materials.find(m => m.id === saleMaterial)?.unit || 'kg'}
                  </span>
                </div>
                {saleQty && Number(saleQty) > (materials.find(m => m.id === saleMaterial)?.currentStock || 0) && (
                  <p className="text-[10px] text-red-500 mt-1 font-medium">
                    ⚠️ Atenção: A quantidade excede o estoque físico disponível! O saldo ficará negativo.
                  </p>
                )}
              </div>

              {/* Prévia do total */}
              {saleQty && Number(saleQty) > 0 && (
                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 flex justify-between items-center">
                  <span className="text-xs font-semibold text-emerald-800">Cálculo Estimado da Venda:</span>
                  <span className="text-base font-extrabold text-emerald-700">
                    R$ {(suggestedPrice * Number(saleQty)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setQuickSaleOpen(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Confirmar Venda
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
