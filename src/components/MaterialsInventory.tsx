/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Material, InventoryTransaction } from '../types';
import { 
  Package, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  AlertTriangle, 
  History, 
  Layers,
  ChevronDown,
  Sparkles,
  Bookmark
} from 'lucide-react';
import { motion } from 'motion/react';

interface MaterialsInventoryProps {
  materials: Material[];
  transactions: InventoryTransaction[];
  onAddMaterial: (material: Omit<Material, 'id' | 'currentStock'>) => void;
  onAddTransaction: (transaction: Omit<InventoryTransaction, 'id' | 'date'>) => void;
  onUpdateMaterialMinStock: (materialId: string, minStock: number) => void;
}

export default function MaterialsInventory({
  materials,
  transactions,
  onAddMaterial,
  onAddTransaction,
  onUpdateMaterialMinStock
}: MaterialsInventoryProps) {
  const [activeTab, setActiveTab] = useState<'inventory' | 'history'>('inventory');
  
  // Modals
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);
  const [isRecordingInflow, setIsRecordingInflow] = useState(false);

  // New Material form state
  const [newMatName, setNewMatName] = useState('');
  const [newMatCategory, setNewMatCategory] = useState<'Plástico' | 'Papel/Papelão' | 'Metal' | 'Vidro' | 'Outros'>('Plástico');
  const [newMatUnit, setNewMatUnit] = useState<'kg' | 't' | 'unidade'>('kg');
  const [newMatMinStock, setNewMatMinStock] = useState('100');

  // New Inflow state
  const [inflowMaterialId, setInflowMaterialId] = useState(materials[0]?.id || '');
  const [inflowQty, setInflowQty] = useState('');
  const [inflowNotes, setInflowNotes] = useState('');

  // Editing min stock state
  const [editingMinStockId, setEditingMinStockId] = useState<string | null>(null);
  const [tempMinStock, setTempMinStock] = useState('');

  const handleCreateMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName || !newMatMinStock) return;

    onAddMaterial({
      name: newMatName,
      category: newMatCategory,
      unit: newMatUnit,
      minStock: Number(newMatMinStock)
    });

    setNewMatName('');
    setNewMatCategory('Plástico');
    setNewMatUnit('kg');
    setNewMatMinStock('100');
    setIsAddingMaterial(false);
  };

  const handleRecordInflowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inflowMaterialId || !inflowQty || isNaN(Number(inflowQty)) || Number(inflowQty) <= 0) return;

    onAddTransaction({
      materialId: inflowMaterialId,
      type: 'entrada',
      quantity: Number(inflowQty),
      notes: inflowNotes || 'Adição manual em estoque'
    });

    setInflowQty('');
    setInflowNotes('');
    setIsRecordingInflow(false);
  };

  const saveMinStockEdit = (id: string) => {
    if (!tempMinStock || isNaN(Number(tempMinStock))) return;
    onUpdateMaterialMinStock(id, Number(tempMinStock));
    setEditingMinStockId(null);
  };

  // Get stock health status & color helper
  const getStockStatus = (mat: Material) => {
    if (mat.currentStock === 0) {
      return { label: 'Zerado', color: 'bg-red-50 text-red-700 border-red-100' };
    }
    if (mat.currentStock <= mat.minStock) {
      return { label: 'Estoque Crítico', color: 'bg-rose-50 text-rose-700 border-rose-100' };
    }
    if (mat.currentStock <= mat.minStock * 1.3) {
      return { label: 'Estoque Baixo', color: 'bg-amber-50 text-amber-700 border-amber-100' };
    }
    return { label: 'Saudável', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
  };

  return (
    <div className="space-y-6" id="inventory-module">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Controle Automatizado de Estoque</h2>
          <p className="text-slate-500 hover:text-slate-600 text-sm">Inspeções de balanço, monitoramento de volumes em tempo real e histórico de movimentações.</p>
        </div>

        <div className="flex gap-2">
          <button 
            id="btn-add-stock"
            onClick={() => setIsRecordingInflow(true)}
            className="px-4 py-2 border border-emerald-200 text-emerald-700 hover:bg-emerald-50 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <ArrowDownLeft size={16} />
            <span>Entrada em Estoque</span>
          </button>
          
          <button 
            id="btn-create-material"
            onClick={() => setIsAddingMaterial(true)}
            className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-sm font-semibold flex items-center gap-2 transition-shadow shadow-xs"
          >
            <Plus size={16} />
            <span>Novo Tipo Material</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1">
        <button 
          id="tab-view-inventory"
          onClick={() => setActiveTab('inventory')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 hover:-translate-y-px transition-all flex items-center gap-2 ${
            activeTab === 'inventory' 
              ? 'border-emerald-600 text-emerald-700' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Layers size={16} />
          <span>Saldos de Estoque</span>
        </button>
        <button 
          id="tab-view-history"
          onClick={() => setActiveTab('history')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 hover:-translate-y-px transition-all flex items-center gap-2 ${
            activeTab === 'history' 
              ? 'border-emerald-600 text-emerald-700' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <History size={16} />
          <span>Registro de Movimentações</span>
        </button>
      </div>

      {/* RENDERIZAÇÃO: TABELA DE SALDO (INVENTORY TAB) */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="inventory-grid-cards">
          {materials.map(mat => {
            const status = getStockStatus(mat);
            const isEditingMin = editingMinStockId === mat.id;
            
            // Calculando a taxa de preenchimento em relação ao mínimo regulado
            const targetFill = mat.minStock > 0 ? (mat.currentStock / mat.minStock) * 100 : 100;
            const progressWidth = Math.min(100, targetFill);

            return (
              <div 
                key={mat.id} 
                className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Category & Badge Status */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      {mat.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  {/* Material Name & Stock Info */}
                  <div className="py-4">
                    <h4 className="text-base font-bold text-slate-800 truncate">{mat.name}</h4>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="text-3xl font-extrabold text-slate-900">{mat.currentStock}</span>
                      <span className="text-sm font-semibold text-slate-400">{mat.unit}</span>
                    </div>
                  </div>

                  {/* Barra visual de estoque */}
                  <div className="space-y-1 mb-4">
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          mat.currentStock <= mat.minStock ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${progressWidth}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                      <span>Proporção p/ Alerta</span>
                      <span>{Math.round(targetFill)}%</span>
                    </div>
                  </div>
                </div>

                {/* Min Stock Setting & Actions */}
                <div className="pt-3 border-t border-slate-50/80 flex items-center justify-between">
                  {isEditingMin ? (
                    <div className="flex items-center gap-1.5 w-full">
                      <input 
                        type="number" 
                        value={tempMinStock}
                        onChange={(e) => setTempMinStock(e.target.value)}
                        className="w-20 p-1 border border-slate-300 rounded text-xs font-bold"
                        placeholder="Mínimo"
                        autoFocus
                      />
                      <button 
                        onClick={() => saveMinStockEdit(mat.id)}
                        className="p-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 rounded text-[10px] font-semibold"
                      >
                        OK
                      </button>
                      <button 
                        onClick={() => setEditingMinStockId(null)}
                        className="p-1 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded text-[10px] font-medium"
                      >
                        X
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs text-slate-400">
                        Ponto de Alerta: <span className="font-semibold text-slate-600">{mat.minStock} {mat.unit}</span>
                      </span>
                      <button 
                        onClick={() => {
                          setEditingMinStockId(mat.id);
                          setTempMinStock(mat.minStock.toString());
                        }}
                        className="text-[10px] font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                      >
                        Alterar limite
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RENDERIZAÇÃO: HISTÓRICO DE MOVIMENTAÇÕES (HISTORY TAB) */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden" id="inventory-history-container">
          <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Razão Completo de Estoque (Ledger)</h3>
            <span className="text-xs text-slate-400 font-medium">{transactions.length} registros cadastrados</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/20 text-xs font-semibold uppercase text-slate-400">
                  <th className="p-4">Data</th>
                  <th className="p-4">Material</th>
                  <th className="p-4">Tipo</th>
                  <th className="p-4 text-center">Volume</th>
                  <th className="p-4">Finalidade / Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {transactions
                  .slice()
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map(t => {
                    const matchedMat = materials.find(m => m.id === t.materialId);
                    const isEntrada = t.type === 'entrada';
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 font-mono text-xs">
                          {new Date(t.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                        </td>
                        <td className="p-4 font-semibold text-slate-800">
                          {matchedMat ? matchedMat.name : 'Material Excluído'}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isEntrada 
                              ? 'bg-blue-50 text-blue-700' 
                              : 'bg-amber-50 text-amber-700'
                          }`}>
                            {isEntrada ? <ArrowDownLeft size={10} /> : <ArrowUpRight size={10} />}
                            {isEntrada ? 'Entrada (In)' : 'Saída (Out)'}
                          </span>
                        </td>
                        <td className={`p-4 text-center font-extrabold ${isEntrada ? 'text-blue-600' : 'text-amber-600'}`}>
                          {isEntrada ? '+' : '-'}{t.quantity} {matchedMat?.unit || 'kg'}
                        </td>
                        <td className="p-4 text-xs italic text-slate-400">
                          {t.notes || 'Sem observações'}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: NOVO MATERIAL */}
      {isAddingMaterial && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Bookmark className="text-emerald-600" size={20} />
                <span>Adicionar Tipo de Material</span>
              </h3>
              <button 
                onClick={() => setIsAddingMaterial(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nome do Material / Especificação *</label>
                <input 
                  type="text" 
                  placeholder="Ex: PET Cristal Moído, Papel Branco misto"
                  value={newMatName}
                  onChange={(e) => setNewMatName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Categoria de Resíduo</label>
                  <select 
                    value={newMatCategory}
                    onChange={(e) => setNewMatCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="Plástico">Plástico</option>
                    <option value="Papel/Papelão">Papel / Papelão</option>
                    <option value="Metal">Metal</option>
                    <option value="Vidro">Vidro</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Unidade Padrão</label>
                  <select 
                    value={newMatUnit}
                    onChange={(e) => setNewMatUnit(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                  >
                    <option value="kg">Quilo (kg)</option>
                    <option value="t">Tonelada (t)</option>
                    <option value="unidade">Unidades</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Alerta de Estoque Mínimo ({newMatUnit})</label>
                <input 
                  type="number" 
                  value={newMatMinStock}
                  onChange={(e) => setNewMatMinStock(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  O sistema criará um alerta visual neste painel sempre que a quantidade estocada estiver abaixo ou igual a este limite.
                </p>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsAddingMaterial(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Cadastrar Material
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL: REGISTRAR ENTRADA MANUAL (INFLOW) */}
      {isRecordingInflow && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <ArrowDownLeft className="text-emerald-650" size={20} />
                <span>Registrar Entrada em Estoque</span>
              </h3>
              <button 
                onClick={() => setIsRecordingInflow(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordInflowSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Escolher o Material</label>
                <select 
                  value={inflowMaterialId}
                  onChange={(e) => setInflowMaterialId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white"
                >
                  {materials.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Quantidade de Coleta / Entrada</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="Ex: 1500"
                    value={inflowQty}
                    onChange={(e) => setInflowQty(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12"
                    required
                  />
                  <span className="absolute right-3 top-3.5 text-xs font-semibold text-slate-400">
                    {materials.find(m => m.id === inflowMaterialId)?.unit || 'kg'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 font-semibold">Origem ou Notas de Coleta</label>
                <textarea 
                  placeholder="Ex: Lote resgatado em pontos de entrega voluntária (PEV)"
                  value={inflowNotes}
                  onChange={(e) => setInflowNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm h-20 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsRecordingInflow(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Confirmar Acréscimo
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
