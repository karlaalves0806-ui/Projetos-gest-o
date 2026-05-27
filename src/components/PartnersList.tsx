/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Partner, Material } from '../types';
import { 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  Tag, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronRight,
  Calculator,
  Grid,
  TrendingDown,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';

interface PartnersListProps {
  partners: Partner[];
  materials: Material[];
  onAddPartner: (partner: Omit<Partner, 'id'>) => void;
  onUpdatePartner: (partner: Partner) => void;
  onDeletePartner: (partnerId: string) => void;
}

export default function PartnersList({
  partners,
  materials,
  onAddPartner,
  onUpdatePartner,
  onDeletePartner
}: PartnersListProps) {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(partners[0]?.id || null);
  const [isEditingPrices, setIsEditingPrices] = useState(false);
  const [isAddingPartner, setIsAddingPartner] = useState(false);
  const [partnerFilter, setPartnerFilter] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards'); // cards layout vs matrix comparison

  // Form states for New Partner
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerDoc, setNewPartnerDoc] = useState('');
  const [newPartnerPhone, setNewPartnerPhone] = useState('');
  const [newPartnerEmail, setNewPartnerEmail] = useState('');
  const [newPartnerAddress, setNewPartnerAddress] = useState('');

  // Editable prices map for editing
  const [editedPrices, setEditedPrices] = useState<Record<string, number>>({});

  const activePartner = partners.find(p => p.id === selectedPartnerId);

  const startEditPrices = () => {
    if (activePartner) {
      // populate with current prices or default to 0
      const prices: Record<string, number> = {};
      materials.forEach(m => {
        prices[m.id] = activePartner.prices[m.id] || 0;
      });
      setEditedPrices(prices);
      setIsEditingPrices(true);
    }
  };

  const savePrices = () => {
    if (activePartner) {
      onUpdatePartner({
        ...activePartner,
        prices: editedPrices
      });
      setIsEditingPrices(false);
    }
  };

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName) return;

    // Create default prices (approx. global averages)
    const initialPrices: Record<string, number> = {};
    materials.forEach(m => {
      initialPrices[m.id] = m.id === 'mat-1' ? 1.50 : m.id === 'mat-2' ? 6.00 : 0.50; // default values
    });

    onAddPartner({
      name: newPartnerName,
      document: newPartnerDoc,
      phone: newPartnerPhone,
      email: newPartnerEmail,
      address: newPartnerAddress,
      prices: initialPrices
    });

    // Reset fields
    setNewPartnerName('');
    setNewPartnerDoc('');
    setNewPartnerPhone('');
    setNewPartnerEmail('');
    setNewPartnerAddress('');
    setIsAddingPartner(false);
  };

  // Encontra qual parceiro oferece o maior valor para cada material
  const getBestOfferForMaterial = (materialId: string) => {
    let bestPartner: Partner | null = null;
    let maxPrice = -1;

    partners.forEach(partner => {
      const price = partner.prices[materialId] || 0;
      if (price > maxPrice) {
        maxPrice = price;
        bestPartner = partner;
      }
    });

    return { partner: bestPartner as Partner | null, price: maxPrice };
  };

  const filteredPartners = partners.filter(p => 
    p.name.toLowerCase().includes(partnerFilter.toLowerCase()) || 
    p.document.includes(partnerFilter)
  );

  return (
    <div className="space-y-6" id="partners-module">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Cadastro de Parceiros & Preços</h2>
          <p className="text-slate-500 hover:text-slate-600 text-sm">Gerencie quem compra seus recicláveis e tabelas de remuneração personalizadas.</p>
        </div>

        <div className="flex gap-2">
          {/* Alternador de exibição */}
          <div className="bg-slate-100 p-1 rounded-lg flex items-center gap-1 border border-slate-200">
            <button 
              id="view-cards-mode"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'cards' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Building2 size={14} />
              <span>Parceiros</span>
            </button>
            <button 
              id="view-matrix-mode"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'matrix' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Grid size={14} />
              <span>Matriz de Preços</span>
            </button>
          </div>

          <button 
            id="btn-add-partner"
            onClick={() => setIsAddingPartner(true)}
            className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-shadow shadow-xs"
          >
            <Plus size={16} />
            <span>Novo Parceiro</span>
          </button>
        </div>
      </div>

      {/* RENDERIZAÇÃO: MODO COMPARATIVO DE PREÇOS (MATRIZ) */}
      {viewMode === 'matrix' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6" id="price-matrix-container">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-base">Tabela Comparativa de Preços</h3>
            <p className="text-slate-500 text-xs mt-1">
              Visualize quem paga mais por cada tipo de material reciclado. Os melhores preços estão destacados com o selo <Award size={14} className="inline text-amber-500" />.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50">
                  <th className="p-4 font-semibold text-slate-500">Material Reciclável</th>
                  <th className="p-4 font-semibold text-slate-500 text-center">Unidade</th>
                  {partners.map(p => (
                    <th key={p.id} className="p-4 font-semibold text-slate-700 text-center">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map(mat => {
                  const bestOffer = getBestOfferForMaterial(mat.id);
                  return (
                    <tr key={mat.id} className="hover:bg-slate-50/55 transition-colors">
                      <td className="p-4 font-medium text-slate-800">{mat.name}</td>
                      <td className="p-4 text-slate-400 text-center font-mono text-xs">{mat.unit}</td>
                      {partners.map(p => {
                        const price = p.prices[mat.id] || 0;
                        const isBest = bestOffer.partner?.id === p.id && price > 0;
                        return (
                          <td key={p.id} className={`p-4 text-center font-bold ${isBest ? 'bg-emerald-50/40 text-emerald-700' : 'text-slate-600'}`}>
                            <div className="flex items-center justify-center gap-1.5">
                              <span>R$ {price.toFixed(2)}</span>
                              {isBest && (
                                <span title="Melhor Valor de Compra" className="p-0.5 bg-amber-100 text-amber-800 rounded-full">
                                  <Award size={12} />
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDERIZAÇÃO: MODO CADASTRO DETALHADO (CARDS) */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="standard-partner-grid">
          
          {/* Coluna Esquerda: Listagem de Parceiros (1 coluna) */}
          <div className="md:col-span-1 bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3" id="partner-selector-list">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Buscar parceiro por nome..."
                value={partnerFilter}
                onChange={(e) => setPartnerFilter(e.target.value)}
                className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredPartners.map(partner => {
                const isSelected = partner.id === selectedPartnerId;
                return (
                  <div
                    key={partner.id}
                    onClick={() => {
                      setSelectedPartnerId(partner.id);
                      setIsEditingPrices(false);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between group ${
                      isSelected 
                        ? 'border-emerald-500 bg-emerald-50/40 shadow-xs' 
                        : 'border-slate-100 hover:border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">{partner.name}</h4>
                      <p className="text-slate-400 text-[11px] mt-0.5 font-mono">{partner.document}</p>
                    </div>
                    <ChevronRight 
                      size={16} 
                      className={`transition-transform ${isSelected ? 'text-emerald-600 transform translate-x-1' : 'text-slate-350'}`} 
                    />
                  </div>
                );
              })}
              {filteredPartners.length === 0 && (
                <p className="text-center py-8 text-xs text-slate-400">Nenhum parceiro localizado.</p>
              )}
            </div>
          </div>

          {/* Coluna Direita: Ficha do Parceiro Ativo e Tabela de Preços (2 colunas) */}
          <div className="md:col-span-2 space-y-4" id="partner-detail-content">
            {activePartner ? (
              <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
                {/* Cartão de Identidade do Parceiro */}
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-md">
                      <Building2 size={13} />
                      <span>Parceiro Comercial</span>
                    </span>
                    <h3 className="text-xl font-bold text-slate-800">{activePartner.name}</h3>
                    <p className="text-xs text-slate-400 font-mono">CNPJ/CPF: {activePartner.document}</p>
                  </div>

                  <div className="flex gap-1">
                    <button 
                      id="btn-delete-partner-ref"
                      onClick={() => {
                        if (confirm(`Tem certeza que deseja excluir o parceiro "${activePartner.name}"? Isso não apagará as vendas do histórico.`)) {
                          onDeletePartner(activePartner.id);
                          setSelectedPartnerId(partners.find(p => p.id !== activePartner.id)?.id || null);
                        }
                      }}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                      title="Excluir Parceiro"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button 
                      id="btn-edit-pricing-grid"
                      onClick={isEditingPrices ? savePrices : startEditPrices}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors ${
                        isEditingPrices 
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700' 
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Edit3 size={15} />
                      <span>{isEditingPrices ? 'Salvar Preços' : 'Editar Preços'}</span>
                    </button>
                  </div>
                </div>

                {/* Dados de Contato */}
                <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-100 text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <Phone className="text-slate-400 shrink-0" size={16} />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Telefone</span>
                      <span className="text-xs text-slate-700 font-medium truncate block">{activePartner.phone || 'Não cadastrado'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Mail className="text-slate-400 shrink-0" size={16} />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">E-mail</span>
                      <span className="text-xs text-slate-700 font-medium truncate block">{activePartner.email || 'Não cadastrado'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MapPin className="text-slate-400 shrink-0" size={16} />
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Endereço</span>
                      <span className="text-xs text-slate-700 font-medium truncate block">{activePartner.address || 'Não cadastrado'}</span>
                    </div>
                  </div>
                </div>

                {/* Tabela de preços específicos do parceiro */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <Tag className="text-emerald-600" size={16} />
                      <span>Valores de Compra Por Material</span>
                    </h4>
                    {isEditingPrices && (
                      <span className="text-xs text-emerald-650 font-medium">Você está editando a tabela de preços.</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {materials.map(mat => {
                      const basePrice = activePartner.prices[mat.id] || 0;
                      return (
                        <div 
                          key={mat.id}
                          className="p-3 border border-slate-100 rounded-xl flex items-center justify-between hover:border-slate-200 transition-colors"
                        >
                          <div>
                            <span className="text-xs text-slate-400 font-semibold tracking-wider block">{mat.category}</span>
                            <span className="text-sm font-medium text-slate-700 block mt-0.5">{mat.name}</span>
                          </div>

                          <div className="text-right">
                            {isEditingPrices ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-slate-400 font-medium">R$</span>
                                <input 
                                  type="number" 
                                  step="0.01"
                                  value={editedPrices[mat.id] !== undefined ? editedPrices[mat.id] : basePrice}
                                  onChange={(e) => setEditedPrices({
                                    ...editedPrices,
                                    [mat.id]: Number(e.target.value)
                                  })}
                                  className="w-20 p-1 border border-slate-300 rounded text-right text-xs font-bold"
                                />
                                <span className="text-xs text-slate-400">/{mat.unit}</span>
                              </div>
                            ) : (
                              <div className="font-bold text-slate-800">
                                <span className="text-xs font-normal text-slate-400">R$ </span>
                                {basePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                <span className="text-xs font-normal text-slate-400">/{mat.unit}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isEditingPrices && (
                    <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
                      <button 
                        type="button" 
                        onClick={() => setIsEditingPrices(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-semibold"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="button"
                        onClick={savePrices}
                        className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-sm font-semibold shadow-sm"
                      >
                        Salvar Alterações
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400">
                <p>Nenhum parceiro selecionado. Selecione ou cadastre um para gerenciar preços.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* MODAL: NOVO PARCEIRO */}
      {isAddingPartner && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-lg w-full border border-slate-100"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Building2 className="text-emerald-600" size={20} />
                <span>Cadastrar Novo Parceiro Coletor</span>
              </h3>
              <button 
                onClick={() => setIsAddingPartner(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePartner} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Razão Social / Nome Fantasia *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Ferro Velho União"
                    value={newPartnerName}
                    onChange={(e) => setNewPartnerName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">CNPJ ou CPF (Documento)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 55.444.333/0001-90"
                    value={newPartnerDoc}
                    onChange={(e) => setNewPartnerDoc(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Telefone Comercial</label>
                  <input 
                    type="tel" 
                    placeholder="Ex: (51) 99876-5432"
                    value={newPartnerPhone}
                    onChange={(e) => setNewPartnerPhone(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">E-mail Comercial</label>
                  <input 
                    type="email" 
                    placeholder="Ex: vendas@ferrovelho.com"
                    value={newPartnerEmail}
                    onChange={(e) => setNewPartnerEmail(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">endereço Completo da Planta</label>
                <input 
                  type="text" 
                  placeholder="Ex: Av. das Nações, 140 - Distrito Industrial - Canoas/RS"
                  value={newPartnerAddress}
                  onChange={(e) => setNewPartnerAddress(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <p className="text-[10px] text-slate-450 italic">
                * Após cadastrado, o parceiro será inicializado com os preços médios padrão de mercado. Você poderá editar cada valor individualmente a partir do card do parceiro.
              </p>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsAddingPartner(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-medium"
                >
                  Cadastrar Parceiro
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
