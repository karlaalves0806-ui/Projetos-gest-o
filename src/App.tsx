/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { Material, Partner, Sale, InventoryTransaction, SystemData, GeneratorLocation, ScheduledCollection, WasteManifest } from './types';
import { getStoredData, saveStoredData, INITIAL_MATERIALS, INITIAL_PARTNERS, INITIAL_SALES, INITIAL_TRANSACTIONS, INITIAL_GENERATOR_LOCATIONS, INITIAL_SCHEDULED_COLLECTIONS, INITIAL_WASTE_MANIFESTS } from './initialData';
import Dashboard from './components/Dashboard';
import PartnersList from './components/PartnersList';
import MaterialsInventory from './components/MaterialsInventory';
import SalesLogs from './components/SalesLogs';
import MonthlyReports from './components/MonthlyReports';
import GeneratorLocations from './components/GeneratorLocations';
import ScheduleAndMtr from './components/ScheduleAndMtr';
import { 
  Leaf, 
  TrendingUp, 
  Building2, 
  Layers, 
  FileText, 
  Database,
  RefreshCw,
  Download,
  Upload,
  Coins,
  MapPin,
  Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [db, setDb] = useState<SystemData>(() => getStoredData());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'materials' | 'partners' | 'locations' | 'schedule_mtr' | 'sales' | 'reports'>('dashboard');
  const [salesFilter, setSalesFilter] = useState('');

  // Sync state to local storage whenever database changes
  useEffect(() => {
    saveStoredData(db);
  }, [db]);

  // 1. Ações do Estoque / Materiais
  const handleAddTransaction = (transaction: Omit<InventoryTransaction, 'id' | 'date'>) => {
    const transactionDate = new Date().toISOString().split('T')[0];
    const newTransactionId = `t-${Date.now()}`;
    const newTransaction: InventoryTransaction = {
      ...transaction,
      id: newTransactionId,
      date: transactionDate
    };

    // Update material stock level + insert transaction
    const updatedMaterials = db.materials.map(m => {
      if (m.id === transaction.materialId) {
        const stockAdjustment = transaction.type === 'entrada' ? transaction.quantity : -transaction.quantity;
        return {
          ...m,
          currentStock: Math.max(0, m.currentStock + stockAdjustment)
        };
      }
      return m;
    });

    setDb(prev => ({
      ...prev,
      materials: updatedMaterials,
      transactions: [newTransaction, ...prev.transactions]
    }));
  };

  const handleAddMaterial = (newMat: Omit<Material, 'id' | 'currentStock'>) => {
    const newId = `mat-${Date.now()}`;
    const materialWithId: Material = {
      ...newMat,
      id: newId,
      currentStock: 0 // Começa com estoque zero
    };

    // Add default mapping price (0) for this material to all existing partners
    const updatedPartners = db.partners.map(p => ({
      ...p,
      prices: {
        ...p.prices,
        [newId]: 0.10 // Preço mínimo sugerido inicialmente
      }
    }));

    setDb(prev => ({
      ...prev,
      materials: [...prev.materials, materialWithId],
      partners: updatedPartners
    }));
  };

  const handleUpdateMaterialMinStock = (materialId: string, minStock: number) => {
    setDb(prev => ({
      ...prev,
      materials: prev.materials.map(m => m.id === materialId ? { ...m, minStock } : m)
    }));
  };

  // Ações de Locais de Geração (Clientes)
  const handleAddLocation = (newLoc: Omit<GeneratorLocation, 'id'>) => {
    const newId = `loc-${Date.now()}`;
    const locationWithId: GeneratorLocation = {
      ...newLoc,
      id: newId
    };

    setDb(prev => ({
      ...prev,
      generatorLocations: [...prev.generatorLocations, locationWithId]
    }));
  };

  const handleUpdateLocation = (updatedLoc: GeneratorLocation) => {
    setDb(prev => ({
      ...prev,
      generatorLocations: prev.generatorLocations.map(l => l.id === updatedLoc.id ? updatedLoc : l)
    }));
  };

  const handleDeleteLocation = (locationId: string) => {
    setDb(prev => ({
      ...prev,
      generatorLocations: prev.generatorLocations.filter(l => l.id !== locationId)
    }));
  };

  // Ações de Agendamento e MTR
  const handleAddScheduledCollection = (newColl: Omit<ScheduledCollection, 'id'>) => {
    const newId = `sc-${Date.now()}`;
    const collectionWithId: ScheduledCollection = {
      ...newColl,
      id: newId
    };

    setDb(prev => ({
      ...prev,
      scheduledCollections: [...(prev.scheduledCollections || []), collectionWithId]
    }));
  };

  const handleUpdateScheduledCollection = (updatedColl: ScheduledCollection) => {
    setDb(prev => ({
      ...prev,
      scheduledCollections: (prev.scheduledCollections || []).map(c => c.id === updatedColl.id ? updatedColl : c)
    }));
  };

  const handleDeleteScheduledCollection = (id: string) => {
    setDb(prev => ({
      ...prev,
      scheduledCollections: (prev.scheduledCollections || []).filter(c => c.id !== id)
    }));
  };

  const handleAddWasteManifest = (newManifest: Omit<WasteManifest, 'id'>) => {
    const newManifestId = `MTR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const manifestWithId: WasteManifest = {
      ...newManifest,
      id: newManifestId
    };

    setDb(prev => ({
      ...prev,
      wasteManifests: [...(prev.wasteManifests || []), manifestWithId]
    }));
  };

  const handleUpdateWasteManifest = (updatedManifest: WasteManifest) => {
    setDb(prev => ({
      ...prev,
      wasteManifests: (prev.wasteManifests || []).map(m => m.id === updatedManifest.id ? updatedManifest : m)
    }));
  };

  const handleDeleteWasteManifest = (id: string) => {
    setDb(prev => ({
      ...prev,
      wasteManifests: (prev.wasteManifests || []).filter(m => m.id !== id)
    }));
  };

  // 2. Ações de Parceiros
  const handleAddPartner = (newPartner: Omit<Partner, 'id'>) => {
    const newId = `part-${Date.now()}`;
    const partnerWithId: Partner = {
      ...newPartner,
      id: newId
    };

    setDb(prev => ({
      ...prev,
      partners: [...prev.partners, partnerWithId]
    }));
  };

  const handleUpdatePartner = (updatedPartner: Partner) => {
    setDb(prev => ({
      ...prev,
      partners: prev.partners.map(p => p.id === updatedPartner.id ? updatedPartner : p)
    }));
  };

  const handleDeletePartner = (partnerId: string) => {
    setDb(prev => ({
      ...prev,
      partners: prev.partners.filter(p => p.id !== partnerId)
    }));
  };

  // 3. Ações de Vendas
  const handleAddSale = (sale: Omit<Sale, 'id' | 'date' | 'totalValue'>) => {
    const saleDate = new Date().toISOString().split('T')[0];
    const saleId = `sale-${Date.now()}`;
    const totalValue = sale.quantity * sale.pricePerUnit;

    const newSale: Sale = {
      ...sale,
      id: saleId,
      date: saleDate,
      totalValue
    };

    // Registrar saída automática correspondente no livro de estoque
    const matchedPartner = db.partners.find(p => p.id === sale.partnerId);
    const matchedMaterial = db.materials.find(m => m.id === sale.materialId);
    const invoiceLabel = `Venda para ${matchedPartner?.name || 'Parceiro'}. Obs: ${sale.notes || 'Sem observações'}`;
    
    const stockTransaction: InventoryTransaction = {
      id: `t-sale-${saleId}`,
      date: saleDate,
      materialId: sale.materialId,
      type: 'saida',
      quantity: sale.quantity,
      notes: invoiceLabel
    };

    // Atualizar saldos das quantidades de materiais
    const updatedMaterials = db.materials.map(m => {
      if (m.id === sale.materialId) {
        return {
          ...m,
          currentStock: Math.max(0, m.currentStock - sale.quantity)
        };
      }
      return m;
    });

    setDb(prev => ({
      ...prev,
      sales: [newSale, ...prev.sales],
      transactions: [stockTransaction, ...prev.transactions],
      materials: updatedMaterials
    }));
  };

  const handleUpdateSaleStatus = (saleId: string, status: 'concluido' | 'pendente') => {
    setDb(prev => ({
      ...prev,
      sales: prev.sales.map(s => s.id === saleId ? { ...s, status } : s)
    }));
  };

  // 4. Utilitários Globais do "Banco de Dados"
  const handleResetDatabase = () => {
    if (confirm("Deseja redefinir todo o banco de dados para os valores de demonstração originais? Isso apagará alterações manuais.")) {
      const initialData: SystemData = {
        materials: INITIAL_MATERIALS,
        partners: INITIAL_PARTNERS,
        sales: INITIAL_SALES,
        transactions: INITIAL_TRANSACTIONS,
        generatorLocations: INITIAL_GENERATOR_LOCATIONS,
        scheduledCollections: INITIAL_SCHEDULED_COLLECTIONS,
        wasteManifests: INITIAL_WASTE_MANIFESTS,
      };
      setDb(initialData);
      localStorage.setItem('reciclagem_gestao_db_v1', JSON.stringify(initialData));
    }
  };

  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Backup_Gestao_Reciclagem_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.materials && parsed.partners && parsed.sales && parsed.transactions) {
            if (!parsed.generatorLocations) {
              parsed.generatorLocations = INITIAL_GENERATOR_LOCATIONS;
            }
            if (!parsed.scheduledCollections) {
              parsed.scheduledCollections = INITIAL_SCHEDULED_COLLECTIONS;
            }
            if (!parsed.wasteManifests) {
              parsed.wasteManifests = INITIAL_WASTE_MANIFESTS;
            }
            setDb(parsed);
            alert("Banco de dados restaurado e importado com sucesso!");
          } else {
            alert("Arquivo inválido. Certifique-se de que é um arquivo de backup correto.");
          }
        } catch (err) {
          alert("Erro catastrófico ao ler o arquivo de backup.");
        }
      };
    }
  };

  const handleQuickAction = (tab: 'materials' | 'partners' | 'locations' | 'schedule_mtr' | 'sales' | 'reports', actionDetail?: string) => {
    setActiveTab(tab);
    if (actionDetail) {
      setSalesFilter(actionDetail);
    } else {
      setSalesFilter('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="app-viewport">
      
      {/* HEADER DE MARCA E SESSÃO */}
      <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 shrink-0" id="main-nav-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo + Título */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-600 rounded-xl flex items-center justify-center text-white" id="main-app-logo">
                <Leaf size={22} className="fill-white/10" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">ReciclaGestão</h1>
                <p className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider">Gestão de Vendas & Estoque</p>
              </div>
            </div>

            {/* Menu Utilitário de Dados (Acesso a Banco de Dados / Backup) */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-[11px] text-slate-300">
                <Database size={13} className="text-emerald-450" />
                <span className="font-semibold text-slate-400">Database:</span>
                <span className="text-emerald-400 font-bold">Local LocalStorage Ativo</span>
              </div>

              {/* Reset e Exportações */}
              <button
                id="btn-trigger-backup-export"
                onClick={handleExportBackup}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-md transition-all border border-slate-700/30"
                title="Fazer Backup do Banco de Dados (.json)"
              >
                <Download size={14} />
              </button>

              <label 
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-md transition-all border border-slate-700/30 cursor-pointer"
                title="Restaurar Banco de Dados antigo"
                id="label-trigger-restore"
              >
                <Upload size={14} />
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={handleImportBackup} 
                  className="hidden" 
                />
              </label>

              <button
                id="btn-db-reset-demo"
                onClick={handleResetDatabase}
                className="p-1.5 text-slate-400 hover:text-rose-450 bg-slate-800/50 hover:bg-rose-950 hover:border-rose-900 rounded-md transition-all border border-slate-700/30"
                title="Redefinir Dados de Teste"
              >
                <RefreshCw size={14} />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* SEGMENTO DE NAVEGAÇÃO DE TABS */}
      <section className="bg-white border-b border-rose-100 shadow-3xs" id="navigation-tabs-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {/* Dashboard */}
            <button 
              id="tab-dashboard"
              onClick={() => { setActiveTab('dashboard'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'dashboard' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Coins size={16} />
              <span>Painel</span>
            </button>

            {/* Materiais Inventory */}
            <button 
              id="tab-materials"
              onClick={() => { setActiveTab('materials'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'materials' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Layers size={16} />
              <span>Materiais & Estoque</span>
            </button>

            {/* Locais de Geração */}
            <button 
              id="tab-locations"
              onClick={() => { setActiveTab('locations'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'locations' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-330'
              }`}
            >
              <MapPin size={16} />
              <span>Locais de Geração</span>
            </button>

            {/* Agendamentos e MTR */}
            <button 
              id="tab-schedule-mtr"
              onClick={() => { setActiveTab('schedule_mtr'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'schedule_mtr' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Calendar size={16} />
              <span>Agendamento & MTR</span>
            </button>

            {/* Partners */}
            <button 
              id="tab-partners"
              onClick={() => { setActiveTab('partners'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'partners' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Building2 size={16} />
              <span>Parceiros & Preços</span>
            </button>

            {/* Sales ledger */}
            <button 
              id="tab-sales"
              onClick={() => { setActiveTab('sales'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'sales' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <TrendingUp size={16} />
              <span>Registro de Vendas</span>
            </button>

            {/* Monthly Reports */}
            <button 
              id="tab-reports"
              onClick={() => { setActiveTab('reports'); setSalesFilter(''); }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-all ${
                activeTab === 'reports' 
                  ? 'border-emerald-600 text-emerald-700 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <FileText size={16} />
              <span>Relatórios Mensais</span>
            </button>
          </div>
        </div>
      </section>

      {/* ÁREA DE CONTEÚDO DINÂMICO PRINCIPAL COM TRANSIÇÕES */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20" id="main-content-area">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                materials={db.materials}
                partners={db.partners}
                sales={db.sales}
                transactions={db.transactions}
                onQuickAction={handleQuickAction}
                onAddTransaction={handleAddTransaction}
                onAddSale={handleAddSale}
              />
            )}

            {activeTab === 'materials' && (
              <MaterialsInventory 
                materials={db.materials}
                transactions={db.transactions}
                onAddMaterial={handleAddMaterial}
                onAddTransaction={handleAddTransaction}
                onUpdateMaterialMinStock={handleUpdateMaterialMinStock}
              />
            )}

            {activeTab === 'locations' && (
              <GeneratorLocations
                locations={db.generatorLocations}
                partners={db.partners}
                materials={db.materials}
                transactions={db.transactions}
                onAddLocation={handleAddLocation}
                onUpdateLocation={handleUpdateLocation}
                onDeleteLocation={handleDeleteLocation}
                onAddTransaction={handleAddTransaction}
              />
            )}

            {activeTab === 'schedule_mtr' && (
              <ScheduleAndMtr
                scheduledCollections={db.scheduledCollections || []}
                wasteManifests={db.wasteManifests || []}
                locations={db.generatorLocations || []}
                partners={db.partners || []}
                materials={db.materials || []}
                onAddScheduledCollection={handleAddScheduledCollection}
                onUpdateScheduledCollection={handleUpdateScheduledCollection}
                onDeleteScheduledCollection={handleDeleteScheduledCollection}
                onAddWasteManifest={handleAddWasteManifest}
                onUpdateWasteManifest={handleUpdateWasteManifest}
                onDeleteWasteManifest={handleDeleteWasteManifest}
                onAddTransaction={handleAddTransaction}
              />
            )}

            {activeTab === 'partners' && (
              <PartnersList 
                partners={db.partners}
                materials={db.materials}
                onAddPartner={handleAddPartner}
                onUpdatePartner={handleUpdatePartner}
                onDeletePartner={handleDeletePartner}
              />
            )}

            {activeTab === 'sales' && (
              <SalesLogs 
                sales={db.sales}
                materials={db.materials}
                partners={db.partners}
                onAddSale={handleAddSale}
                onUpdateSaleStatus={handleUpdateSaleStatus}
                initialFilter={salesFilter}
              />
            )}

            {activeTab === 'reports' && (
              <MonthlyReports 
                sales={db.sales}
                materials={db.materials}
                partners={db.partners}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER DISCRETO E PROFISSIONAL */}
      <footer className="bg-white border-t border-slate-205 py-6 text-center text-xs text-slate-400 shrink-0" id="main-app-footer">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 ReciclaGestão • Painel Integrado para Operações de Economia Circular.</p>
          <p className="mt-1.5 text-[10px] text-slate-350">
            Processado em ambiente seguro com persistência relacional local.
          </p>
        </div>
      </footer>

    </div>
  );
}
