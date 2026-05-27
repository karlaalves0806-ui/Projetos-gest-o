/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sale, Material, Partner } from '../types';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Plus, 
  CheckCircle, 
  Clock, 
  FileSpreadsheet, 
  User, 
  Calendar, 
  Coins,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface SalesLogsProps {
  sales: Sale[];
  materials: Material[];
  partners: Partner[];
  onAddSale: (sale: Omit<Sale, 'id' | 'date' | 'totalValue'>) => void;
  onUpdateSaleStatus: (saleId: string, status: 'concluido' | 'pendente') => void;
  initialFilter?: string; // used for quick alerts from dashboard
}

export default function SalesLogs({
  sales,
  materials,
  partners,
  onAddSale,
  onUpdateSaleStatus,
  initialFilter = ''
}: SalesLogsProps) {
  const [isAddingSale, setIsAddingSale] = useState(false);
  const [filterPartner, setFilterPartner] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterStatus, setFilterStatus] = useState(initialFilter === 'filter-pending' ? 'pendente' : '');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states for NEW SALE
  const [partnerId, setPartnerId] = useState(partners[0]?.id || '');
  const [materialId, setMaterialId] = useState(materials[0]?.id || '');
  const [quantity, setQuantity] = useState('');
  const [priceOverride, setPriceOverride] = useState('');
  const [isManualPrice, setIsManualPrice] = useState(false);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'concluido' | 'pendente'>('concluido');

  const selectedPartnerObj = partners.find(p => p.id === partnerId);
  const selectedMaterialObj = materials.find(m => m.id === materialId);
  
  // Suggested price based on selected partner and material
  const partnerSuggestedPrice = selectedPartnerObj?.prices[materialId] || 0;
  const currentPrice = isManualPrice ? Number(priceOverride) : partnerSuggestedPrice;

  const handleCreateSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId || !materialId || !quantity || isNaN(Number(quantity)) || Number(quantity) <= 0) return;

    onAddSale({
      partnerId,
      materialId,
      quantity: Number(quantity),
      pricePerUnit: currentPrice,
      status,
      notes: notes || 'Venda comercial registrada'
    });

    // Reset fields
    setQuantity('');
    setPriceOverride('');
    setIsManualPrice(false);
    setNotes('');
    setIsAddingSale(false);
  };

  // Filter sales
  const filteredSales = sales.filter(sale => {
    const partner = partners.find(p => p.id === sale.partnerId);
    const material = materials.find(m => m.id === sale.materialId);
    
    const matchesPartner = filterPartner ? sale.partnerId === filterPartner : true;
    const matchesMaterial = filterMaterial ? sale.materialId === filterMaterial : true;
    const matchesStatus = filterStatus ? sale.status === filterStatus : true;
    
    const searchString = `${partner?.name || ''} ${material?.name || ''} ${sale.notes || ''}`.toLowerCase();
    const matchesSearch = searchQuery ? searchString.includes(searchQuery.toLowerCase()) : true;

    return matchesPartner && matchesMaterial && matchesStatus && matchesSearch;
  });

  // Calculate stats for shown list
  const totalVolumeSold = filteredSales.reduce((acc, s) => acc + s.quantity, 0);
  const totalInvoiced = filteredSales.reduce((acc, s) => acc + s.totalValue, 0);
  const totalCompletedVal = filteredSales.filter(s => s.status === 'concluido').reduce((acc, s) => acc + s.totalValue, 0);
  const totalPendingVal = filteredSales.filter(s => s.status === 'pendente').reduce((acc, s) => acc + s.totalValue, 0);

  return (
    <div className="space-y-6" id="sales-module">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Vendas de Recicláveis</h2>
          <p className="text-slate-500 hover:text-slate-600 text-sm">Registre remessas para parceiros, acompanhe contas a receber e dê baixa automática no estoque.</p>
        </div>

        <button 
          id="btn-add-sale-main"
          onClick={() => setIsAddingSale(true)}
          className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-sm font-semibold flex items-center gap-2 transition-shadow shadow-xs"
        >
          <Plus size={16} />
          <span>Registrar Venda</span>
        </button>
      </div>

      {/* Grid de Estatísticas Rápidas do Filtro */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="sales-f-stats">
        <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">Volume Comercializado (Filtro)</span>
            <span className="text-xl font-bold text-emerald-900 block mt-1">{totalVolumeSold.toLocaleString('pt-BR')} kg</span>
          </div>
          <TrendingUp className="text-emerald-600" size={24} />
        </div>

        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-800 tracking-wider">Faturamento Total (Filtro)</span>
            <span className="text-xl font-bold text-blue-900 block mt-1">R$ {totalInvoiced.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <Coins className="text-blue-600" size={24} />
        </div>

        <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider font-semibold">Saldo Pendente (Filtro)</span>
            <span className="text-xl font-bold text-amber-900 block mt-1">R$ {totalPendingVal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          <Clock className="text-amber-600" size={24} />
        </div>
      </div>

      {/* Barra de Filtros de Pesquisa */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3" id="sales-filters-bar">
        {/* Search Input */}
        <div className="md:col-span-1 relative">
          <input 
            type="text" 
            placeholder="Buscar por notas, comprador..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-xs"
          />
          <Search size={14} className="absolute left-2.5 top-3 text-slate-400" />
        </div>

        {/* Filter Partner */}
        <select
          value={filterPartner}
          onChange={(e) => setFilterPartner(e.target.value)}
          className="p-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-655"
        >
          <option value="">Filtrar todos os Compradores</option>
          {partners.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        {/* Filter Material */}
        <select
          value={filterMaterial}
          onChange={(e) => setFilterMaterial(e.target.value)}
          className="p-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-655"
        >
          <option value="">Filtrar todos os Materiais</option>
          {materials.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        {/* Filter Status */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="p-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-655"
        >
          <option value="">Filtrar todos os Status</option>
          <option value="concluido">Recebido / Concluído</option>
          <option value="pendente">Pendente / Em aberto</option>
        </select>
      </div>

      {/* Tabela de Vendas Cadastradas */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden" id="sales-ledger-table-box">
        <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-sm">Livro Geral de Saídas & Vendas</h3>
          <span className="text-xs text-slate-400 font-semibold">{filteredSales.length} transações comerciais em exibição</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/25 text-xs font-semibold uppercase text-slate-400">
                <th className="p-4">Data</th>
                <th className="p-4">Parceiro Comprador</th>
                <th className="p-4">Material Reciclado</th>
                <th className="p-4 text-center">Quantidade</th>
                <th className="p-4 text-center">Preço Reg.</th>
                <th className="p-4 text-right">Valor Total (R$)</th>
                <th className="p-4 text-center">Liquidação</th>
                <th className="p-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredSales
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map(sale => {
                  const matchedPartner = partners.find(p => p.id === sale.partnerId);
                  const matchedMat = materials.find(m => m.id === sale.materialId);
                  const isCompleted = sale.status === 'concluido';
                  
                  return (
                    <tr key={sale.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Data */}
                      <td className="p-4 font-mono text-xs">
                        {new Date(sale.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </td>
                      {/* Parceiro */}
                      <td className="p-4 font-semibold text-slate-800">
                        {matchedPartner ? matchedPartner.name : 'Parceiro Excluído'}
                      </td>
                      {/* Material */}
                      <td className="p-4">
                        <div className="text-slate-700 font-medium">{matchedMat?.name || 'Material Excluído'}</div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">{matchedMat?.category}</span>
                      </td>
                      {/* Qtde */}
                      <td className="p-4 text-center font-bold">
                        {sale.quantity} {matchedMat?.unit || 'kg'}
                      </td>
                      {/* Unit Price */}
                      <td className="p-4 text-center text-xs font-medium font-mono">
                        R$ {sale.pricePerUnit.toFixed(2)}
                      </td>
                      {/* Total Value */}
                      <td className="p-4 text-right font-extrabold text-slate-900">
                        R$ {sale.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      {/* Status badge */}
                      <td className="p-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isCompleted 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {isCompleted ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                          {isCompleted ? 'Liquidado' : 'Pendente'}
                        </span>
                      </td>
                      {/* Quick action to toggle payment */}
                      <td className="p-4 text-center">
                        {!isCompleted ? (
                          <button 
                            id={`btn-complete-sale-${sale.id}`}
                            onClick={() => onUpdateSaleStatus(sale.id, 'concluido')}
                            className="px-2 py-1 bg-emerald-50 text-emerald-750 hover:bg-emerald-100 rounded text-[10px] font-bold transition-all"
                            title="Confirmar pagamento recebido"
                          >
                            Baixar Pagamento
                          </button>
                        ) : (
                          <button 
                            id={`btn-revert-sale-${sale.id}`}
                            onClick={() => onUpdateSaleStatus(sale.id, 'pendente')}
                            className="px-2 py-1 bg-slate-50 text-slate-500 hover:bg-slate-100 rounded text-[10px] font-medium transition-all"
                            title="Marcar como pendente novamente"
                          >
                            Estornar Recebimento
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 font-medium text-slate-400">
                    Nenhuma venda localizada sob estes critérios de busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NOVA VENDA COMPLETA */}
      {isAddingSale && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-lg w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <TrendingUp className="text-emerald-600" size={20} />
                <span>Registrar Nova Saída Comercial</span>
              </h3>
              <button 
                onClick={() => setIsAddingSale(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSale} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Parceiro Comprador</label>
                  <select 
                    value={partnerId}
                    onChange={(e) => setPartnerId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    {partners.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Material Comercializado</label>
                  <select 
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-500">Volume Vendido</label>
                    <span className="text-[10px] text-slate-400 font-semibold">
                      Estoque: <span className="text-emerald-600 font-bold">{selectedMaterialObj?.currentStock || 0} {selectedMaterialObj?.unit || 'kg'}</span>
                    </span>
                  </div>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="Ex: 500"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12"
                      required
                    />
                    <span className="absolute right-3 top-3.5 text-xs font-semibold text-slate-400">
                      {selectedMaterialObj?.unit || 'kg'}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-500">Valor Unitário Pago (R$)</label>
                    <button 
                      type="button" 
                      onClick={() => {
                        setIsManualPrice(!isManualPrice);
                        if (!isManualPrice) setPriceOverride(partnerSuggestedPrice.toString());
                      }}
                      className="text-[10px] text-emerald-650 font-bold hover:underline"
                    >
                      {isManualPrice ? 'Usar preço padrão' : 'Ajustar preço'}
                    </button>
                  </div>
                  {isManualPrice ? (
                    <input 
                      type="number" 
                      step="0.01"
                      value={priceOverride}
                      onChange={(e) => setPriceOverride(e.target.value)}
                      className="w-full p-2.5 border border-slate-220 rounded-lg text-sm font-bold bg-white text-slate-800"
                    />
                  ) : (
                    <div className="w-full p-2.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-lg text-sm font-bold">
                      R$ {partnerSuggestedPrice.toFixed(2)} <span className="text-xs text-slate-400 font-normal"> (Tabela de {selectedPartnerObj?.name})</span>
                    </div>
                  )}
                </div>
              </div>

              {quantity && Number(quantity) > (selectedMaterialObj?.currentStock || 0) && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl flex items-start gap-2 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>Atenção: A quantidade vendida excede o estoque físico disponível no galpão. O saldo do material ficará negativo.</span>
                </div>
              )}

              {quantity && Number(quantity) > 0 && (
                <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-xl flex justify-between items-center">
                  <span className="text-xs text-emerald-800 font-bold">Recebimento Estimado:</span>
                  <span className="text-lg font-black text-emerald-700">
                    R$ {(currentPrice * Number(quantity)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Situação de Liquidação</label>
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={() => setStatus('concluido')}
                      className={`w-1/2 py-2 border rounded-lg text-xs font-bold transition-all ${
                        status === 'concluido' 
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800' 
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Pago / Liquido
                    </button>
                    <button 
                      type="button"
                      onClick={() => setStatus('pendente')}
                      className={`w-1/2 py-2 border rounded-lg text-xs font-bold transition-all ${
                        status === 'pendente' 
                          ? 'border-amber-500 bg-amber-50 text-amber-805' 
                          : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      A Combinar / Pendente
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Notas Opcionais (NF-e, Placa, etc.)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Placa do caminhão IV-3940 NF 233"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsAddingSale(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Registrar Saída Comercial
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
