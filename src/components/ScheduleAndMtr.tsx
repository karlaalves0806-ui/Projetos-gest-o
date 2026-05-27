/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ScheduledCollection, 
  WasteManifest, 
  GeneratorLocation, 
  Partner, 
  Material, 
  InventoryTransaction 
} from '../types';
import { 
  Calendar, 
  FileText, 
  Plus, 
  Check, 
  X, 
  Truck, 
  FileCheck, 
  AlertCircle, 
  ChevronRight, 
  Printer, 
  Barcode, 
  FileSignature, 
  Clock, 
  Package, 
  Trash2,
  Building2,
  MapPin,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScheduleAndMtrProps {
  scheduledCollections: ScheduledCollection[];
  wasteManifests: WasteManifest[];
  locations: GeneratorLocation[];
  partners: Partner[];
  materials: Material[];
  onAddScheduledCollection: (newColl: Omit<ScheduledCollection, 'id'>) => void;
  onUpdateScheduledCollection: (updatedColl: ScheduledCollection) => void;
  onDeleteScheduledCollection: (id: string) => void;
  onAddWasteManifest: (newManifest: Omit<WasteManifest, 'id'>) => void;
  onUpdateWasteManifest: (updatedManifest: WasteManifest) => void;
  onDeleteWasteManifest: (id: string) => void;
  onAddTransaction: (transaction: Omit<InventoryTransaction, 'id' | 'date'>) => void;
}

export default function ScheduleAndMtr({
  scheduledCollections,
  wasteManifests,
  locations,
  partners,
  materials,
  onAddScheduledCollection,
  onUpdateScheduledCollection,
  onDeleteScheduledCollection,
  onAddWasteManifest,
  onUpdateWasteManifest,
  onDeleteWasteManifest,
  onAddTransaction
}: ScheduleAndMtrProps) {
  // Navigation inside the Module
  const [activeSubTab, setActiveSubTab] = useState<'scheduler' | 'mtr'>('scheduler');
  const [selectedMtrId, setSelectedMtrId] = useState<string | null>(wasteManifests[0]?.id || null);

  // Modal control
  const [isAddingSchedule, setIsAddingSchedule] = useState(false);
  const [isAddingMtr, setIsAddingMtr] = useState(false);
  const [isCompletingSchedule, setIsCompletingSchedule] = useState<ScheduledCollection | null>(null);

  // Form states for New Scheduled Collection
  const [schLocationId, setSchLocationId] = useState(locations[0]?.id || '');
  const [schPartnerId, setSchPartnerId] = useState('');
  const [schMaterialId, setSchMaterialId] = useState(materials[0]?.id || '');
  const [schQty, setSchQty] = useState('');
  const [schDate, setSchDate] = useState('');
  const [schNotes, setSchNotes] = useState('');

  // Form states for New MTR
  const [mtrLocationId, setMtrLocationId] = useState(locations[0]?.id || '');
  const [mtrPartnerId, setMtrPartnerId] = useState('');
  const [mtrMaterialId, setMtrMaterialId] = useState(materials[0]?.id || '');
  const [mtrQty, setMtrQty] = useState('');
  const [mtrPackaging, setMtrPackaging] = useState<WasteManifest['packagingType']>('Fardo');
  const [mtrState, setMtrState] = useState<WasteManifest['physicalState']>('Sólido');
  const [mtrResponsible, setMtrResponsible] = useState('');
  const [mtrSinir, setMtrSinir] = useState('');

  // Form states for completing a schedule collection manually
  const [compQty, setCompQty] = useState('');
  const [compNotes, setCompNotes] = useState('');

  // Filter lists
  const [schFilter, setSchFilter] = useState<'todos' | 'agendado' | 'concluido'>('todos');
  const [mtrFilter, setMtrFilter] = useState<'todos' | 'emitido' | 'transito' | 'recebido'>('todos');

  const selectedMtr = wasteManifests.find(m => m.id === selectedMtrId);

  // Handle create scheduled collection
  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schLocationId || !schMaterialId || !schQty || !schDate) return;

    onAddScheduledCollection({
      locationId: schLocationId,
      partnerId: schPartnerId || undefined,
      materialId: schMaterialId,
      estimatedQty: Number(schQty),
      scheduledDate: schDate,
      status: 'agendado',
      notes: schNotes
    });

    // Reset
    setSchQty('');
    setSchDate('');
    setSchNotes('');
    setIsAddingSchedule(false);
  };

  // Handle creating MTR
  const handleCreateMtr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mtrLocationId || !mtrMaterialId || !mtrQty || !mtrResponsible) return;

    const mtrCode = mtrSinir || `MTR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    onAddWasteManifest({
      emissionDate: new Date().toISOString().split('T')[0],
      locationId: mtrLocationId,
      partnerId: mtrPartnerId || undefined,
      materialId: mtrMaterialId,
      quantity: Number(mtrQty),
      packagingType: mtrPackaging,
      physicalState: mtrState,
      sinirCode: mtrCode,
      responsibleName: mtrResponsible,
      status: 'emitido'
    });

    // Reset
    setMtrQty('');
    setMtrResponsible('');
    setMtrSinir('');
    setIsAddingMtr(false);
  };

  // Generate automated MTR directly from scheduled collection
  const handleEmitMtrFromSchedule = (sch: ScheduledCollection) => {
    const mtrCode = `MTR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const locationObj = locations.find(l => l.id === sch.locationId);

    onAddWasteManifest({
      emissionDate: new Date().toISOString().split('T')[0],
      locationId: sch.locationId,
      partnerId: sch.partnerId,
      materialId: sch.materialId,
      quantity: sch.estimatedQty,
      packagingType: 'Saco',
      physicalState: 'Sólido',
      sinirCode: mtrCode,
      responsibleName: locationObj?.clientName || 'Gerador Autorizado',
      status: 'emitido'
    });

    // Link schedule to MTR code
    onUpdateScheduledCollection({
      ...sch,
      mtrId: mtrCode
    });

    alert(`MTR emitido com sucesso! Código Gerado: ${mtrCode}. Confira no painel de manifestos.`);
    setActiveSubTab('mtr');
    setSelectedMtrId(mtrCode);
  };

  // Confirm and complete a scheduled collection (registers into inventory)
  const handleCompleteScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCompletingSchedule) return;

    const sch = isCompletingSchedule;
    const finalQty = Number(compQty) || sch.estimatedQty;
    const locationObj = locations.find(l => l.id === sch.locationId);
    const materialObj = materials.find(m => m.id === sch.materialId);

    // Save inventory transaction
    onAddTransaction({
      materialId: sch.materialId,
      type: 'entrada',
      quantity: finalQty,
      notes: `Coleta agendada concluída em ${locationObj?.name || 'Local'}. Obs: ${compNotes || 'Sem observações'}`,
      locationId: sch.locationId,
      partnerId: sch.partnerId
    });

    // Update scheduled list
    onUpdateScheduledCollection({
      ...sch,
      status: 'concluido',
      notes: compNotes ? `${sch.notes ? sch.notes + ' | ' : ''}Nota Conclusão: ${compNotes}` : sch.notes
    });

    setIsCompletingSchedule(null);
    setCompQty('');
    setCompNotes('');
  };

  // Update MTR status
  const handleUpdateMtrStatus = (mtr: WasteManifest, nextStatus: WasteManifest['status']) => {
    const updatedMtr: WasteManifest = {
      ...mtr,
      status: nextStatus
    };

    if (nextStatus === 'recebido') {
      updatedMtr.receivedDate = new Date().toISOString().split('T')[0];

      // Automatically register stock intake transaction
      const locationObj = locations.find(l => l.id === mtr.locationId);
      onAddTransaction({
        materialId: mtr.materialId,
        type: 'entrada',
        quantity: mtr.quantity,
        notes: `Entrada via Manifesto de Resíduos MTR: ${mtr.id} (${locationObj?.name})`,
        locationId: mtr.locationId,
        partnerId: mtr.partnerId
      });

      alert(`Manifesto ${mtr.id} marcado como RECEBIDO. Estoque atualizado automaticamente (+ ${mtr.quantity} kg do material).`);
    }

    onUpdateWasteManifest(updatedMtr);
  };

  // Filter helpers
  const filteredSchedules = scheduledCollections
    .filter(s => schFilter === 'todos' || s.status === schFilter)
    .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));

  const filteredMtrs = wasteManifests
    .filter(m => mtrFilter === 'todos' || m.status === mtrFilter)
    .sort((a, b) => b.emissionDate.localeCompare(a.emissionDate));

  return (
    <div className="space-y-6" id="schedule-mtr-module">
      
      {/* HEADER PRINCIPAL */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <span>Agendamento & Emissão de MTR</span>
          </h2>
          <p className="text-slate-500 text-sm">
            Programe retiradas de resíduos nos clientes geradores e emita o Manifesto de Transporte de Resíduos (MTR) para conformidade legal.
          </p>
        </div>

        {/* BOTOES DE ACOES RAPIDAS */}
        <div className="flex gap-2 shrink-0">
          {activeSubTab === 'scheduler' ? (
            <button 
              id="btn-trigger-add-schedule"
              onClick={() => setIsAddingSchedule(true)}
              className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus size={15} />
              <span>Agendar Coleta</span>
            </button>
          ) : (
            <button 
              id="btn-trigger-add-mtr"
              onClick={() => setIsAddingMtr(true)}
              className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FileText size={15} />
              <span>Emitir Novo MTR</span>
            </button>
          )}
        </div>
      </div>

      {/* SELETOR DE SUB-ABAS */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveSubTab('scheduler')}
          className={`py-3 px-6 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'scheduler'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-350'
          }`}
        >
          <Calendar size={16} />
          <span>Agenda de Retiradas</span>
          <span className="ml-1.5 bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-full font-mono">
            {scheduledCollections.filter(c => c.status === 'agendado').length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('mtr')}
          className={`py-3 px-6 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'mtr'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-350'
          }`}
        >
          <Barcode size={16} />
          <span>Manifesto de Resíduos (MTR)</span>
          <span className="ml-1.5 bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded-full font-mono">
            {wasteManifests.length}
          </span>
        </button>
      </div>

      {/* PAINEL DINAMICO */}
      <div>
        {activeSubTab === 'scheduler' ? (
          /* SESSÃO 1: AGENDADOR DE COLETAS */
          <div className="space-y-4" id="scheduler-panel">
            {/* Filtros de agendamentos */}
            <div className="flex gap-2 bg-slate-50 p-1 rounded-lg w-fit border border-slate-200/50">
              {(['todos', 'agendado', 'concluido'] as const).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setSchFilter(opt)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-colors cursor-pointer ${
                    schFilter === opt
                      ? 'bg-white text-slate-800 shadow-3xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {opt === 'todos' ? 'Todos' : opt === 'agendado' ? 'Agendados' : 'Realizados'}
                </button>
              ))}
            </div>

            {/* Listagem em layout GRID/Cards */}
            {filteredSchedules.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSchedules.map((sch) => {
                  const locationObj = locations.find(l => l.id === sch.locationId);
                  const partnerObj = partners.find(p => p.id === sch.partnerId);
                  const materialObj = materials.find(m => m.id === sch.materialId);
                  const isScheduled = sch.status === 'agendado';

                  return (
                    <div 
                      key={sch.id}
                      className={`bg-white rounded-xl border p-5 flex flex-col justify-between shadow-3xs space-y-4 relative overflow-hidden transition-all ${
                        isScheduled ? 'border-amber-100 bg-amber-50/5' : 'border-slate-100 bg-slate-50/10'
                      }`}
                    >
                      {/* Badge superior */}
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full font-mono ${
                          isScheduled ? 'bg-amber-100 text-amber-950' : 'bg-emerald-100 text-emerald-950'
                        }`}>
                          {isScheduled ? 'Agendado' : 'Coletado / Concluído'}
                        </span>

                        <span className="text-xs font-bold text-slate-600 font-mono flex items-center gap-1">
                          <Calendar size={13} className="text-emerald-600" />
                          {new Date(sch.scheduledDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                        </span>
                      </div>

                      {/* Informações centrais */}
                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Ponto de Geração</span>
                          <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1">
                            <MapPin size={13} className="text-rose-500 shrink-0" />
                            <span className="truncate">{locationObj?.name || 'Local Não Cadastrado'}</span>
                          </h4>
                          <span className="text-[11px] text-slate-500 font-medium block">
                            Cliente: {locationObj?.clientName}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Material Esperado</span>
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                              <Package size={12} className="text-slate-400" />
                              <span className="truncate">{materialObj?.name || 'Material'}</span>
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Quantidade</span>
                            <span className="text-xs font-black text-emerald-800 font-mono">
                              ~{sch.estimatedQty} {materialObj?.unit || 'kg'}
                            </span>
                          </div>
                        </div>

                        {partnerObj && (
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100/50 flex items-center gap-2 mt-2">
                            <Truck size={12} className="text-blue-500" />
                            <div className="text-[11px] truncate">
                              <span className="text-slate-400 block font-semibold text-[9px] uppercase">Coletor/Parceiro</span>
                              <span className="font-bold text-slate-700">{partnerObj.name}</span>
                            </div>
                          </div>
                        )}

                        {sch.notes && (
                          <p className="text-[11px] text-slate-500 italic bg-amber-50/20 p-2 rounded-sm border border-amber-100/30">
                            <strong>Obs: </strong>{sch.notes}
                          </p>
                        )}
                      </div>

                      {/* Ações inferiores */}
                      <div className="pt-4 border-t border-slate-100 flex gap-2 items-center justify-between">
                        {isScheduled ? (
                          <>
                            <button
                              onClick={() => {
                                if (confirm('Excluir este agendamento?')) {
                                  onDeleteScheduledCollection(sch.id);
                                }
                              }}
                              className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg border border-slate-100 hover:border-rose-100 transition-all text-xs"
                              title="Cancelar Programação"
                            >
                              <Trash2 size={14} />
                            </button>

                            <div className="flex gap-1.5">
                              {!sch.mtrId ? (
                                <button
                                  onClick={() => handleEmitMtrFromSchedule(sch)}
                                  className="px-2.5 py-1.5 bg-slate-100 text-slate-750 hover:bg-slate-200 hover:text-slate-800 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                                  title="Emitir pré-preenchido no painel de MTR"
                                >
                                  <Barcode size={12} />
                                  <span>Emitir MTR</span>
                                </button>
                              ) : (
                                <span className="text-[10px] bg-slate-50 border border-slate-200 text-slate-500 px-2 py-1.5 rounded-lg font-mono">
                                  MTR Vinculado
                                </span>
                              )}

                              <button
                                onClick={() => {
                                  setIsCompletingSchedule(sch);
                                  setCompQty(sch.estimatedQty.toString());
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition-transform"
                              >
                                <Check size={12} className="stroke-[3px]" />
                                <span>Concluir</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="w-full flex items-center justify-between">
                            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                              <FileCheck size={13} />
                              <span>Estoque Alimentado</span>
                            </span>
                            {sch.mtrId && (
                              <button
                                onClick={() => {
                                  setActiveSubTab('mtr');
                                  setSelectedMtrId(sch.mtrId || null);
                                }}
                                className="text-[10px] text-blue-600 hover:underline flex items-center gap-0.5"
                              >
                                <span>Ver Manifesto</span>
                                <ChevronRight size={10} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-16 border rounded-xl bg-slate-50/50 text-center text-slate-400">
                <Calendar size={32} className="mx-auto mb-2 text-slate-300 animate-pulse" />
                <p className="text-xs font-semibold">Nenhum agendamento ativo ou faturado correspondente.</p>
              </div>
            )}
          </div>
        ) : (
          /* SESSÃO 2: MANIFESTOS (MTR) */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="mtr-panel">
            
            {/* COLUNA ESQUERDA: LISTA DE MTRs */}
            <div className="lg:col-span-1 space-y-4">
              {/* Filtro do MTR */}
              <div className="flex gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200/50 select-none">
                {([ 'todos', 'emitido', 'transito', 'recebido' ] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setMtrFilter(opt)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold capitalize transition-colors shrink-0 cursor-pointer ${
                      mtrFilter === opt
                        ? 'bg-white text-slate-800 shadow-3xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {opt === 'todos' ? 'Todos' : opt}
                  </button>
                ))}
              </div>

              {/* Lista dos Manifesto Cards */}
              <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                {filteredMtrs.map((mtr) => {
                  const isSelected = mtr.id === selectedMtrId;
                  const locObj = locations.find(l => l.id === mtr.locationId);
                  const matObj = materials.find(m => m.id === mtr.materialId);

                  return (
                    <div
                      key={mtr.id}
                      onClick={() => setSelectedMtrId(mtr.id)}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between group ${
                        isSelected 
                          ? 'border-slate-800 bg-slate-50/50 shadow-xs' 
                          : 'border-slate-150 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <span className="text-[11px] font-bold text-slate-700 font-mono flex items-center gap-1">
                            <Barcode size={13} className="text-slate-400" />
                            {mtr.id}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm font-mono uppercase ${
                            mtr.status === 'emitido' ? 'bg-blue-100 text-blue-900' :
                            mtr.status === 'transito' ? 'bg-amber-100 text-amber-900' :
                            mtr.status === 'recebido' ? 'bg-emerald-100 text-emerald-950 border border-emerald-250' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {mtr.status === 'recebido' ? 'Recebido/No Pátio' : mtr.status}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-slate-850 text-xs truncate">
                            {locObj?.name || 'Local'}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-medium block truncate">
                            Cliente: {locObj?.clientName}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[11px] bg-slate-100/50 p-1.5 rounded-xs mt-1.5 font-semibold text-slate-600">
                          <span>{matObj?.name || 'Material'}</span>
                          <span className="font-bold text-slate-800">{mtr.quantity} {matObj?.unit || 'kg'}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Emissão: {new Date(mtr.emissionDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Tem certeza que deseja excluir o manifesto de resíduos ${mtr.id}?`)) {
                              onDeleteWasteManifest(mtr.id);
                              setSelectedMtrId(wasteManifests.find(m => m.id !== mtr.id)?.id || null);
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 text-rose-500 hover:bg-rose-50 p-1 rounded-sm border border-transparent hover:border-rose-100"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
                
                {filteredMtrs.length === 0 && (
                  <p className="text-center py-12 text-xs text-slate-450 font-semibold font-mono">Sem MTRs registrados.</p>
                )}
              </div>
            </div>

            {/* COLUNA DIREITA: FICHA DE IMPRESSÃO DO MTR (MTR SHEET DOCUMENT VIEW) */}
            <div className="lg:col-span-2">
              {selectedMtr ? (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  {/* Controles de estado do Manifesto */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 mb-4 select-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Status do MTR:</span>
                      <span className="font-mono text-xs font-extrabold px-3 py-1 bg-slate-100 text-slate-700 rounded-lg">
                        {selectedMtr.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {selectedMtr.status === 'emitido' && (
                        <button
                          onClick={() => handleUpdateMtrStatus(selectedMtr, 'transito')}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <Truck size={13} />
                          <span>Mudar para Trânsito</span>
                        </button>
                      )}

                      {(selectedMtr.status === 'emitido' || selectedMtr.status === 'transito') && (
                        <button
                          onClick={() => handleUpdateMtrStatus(selectedMtr, 'recebido')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <FileCheck size={13} />
                          <span>Receber no Pátio (Entrada)</span>
                        </button>
                      )}

                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-105 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <Printer size={13} />
                        <span>Imprimir</span>
                      </button>
                    </div>
                  </div>

                  {/* O PAPEL DO MTR (OFICIAL DE BRASIL) */}
                  <div className="bg-white border-2 border-slate-800 p-6 md:p-8 space-y-6 shadow-sm relative text-black" id="print-area-mtr">
                    {/* Tarjeta Superior */}
                    <div className="flex flex-col sm:flex-row justify-between items-center pb-6 border-b border-slate-300 gap-4">
                      <div className="text-center sm:text-left space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-wider block text-rose-750">Documento Oficial de Rastreabilidade</span>
                        <h2 className="text-lg font-black text-slate-900 tracking-tight text-center sm:text-left">MANIFESTO DE TRANSPORTE DE RESÍDUOS - MTR</h2>
                        <span className="text-[9px] text-slate-500 font-mono leading-none block">
                          Emitido eletronicamente em conformidade com as diretrizes do SINIR (Portaria nº 280/2020)
                        </span>
                      </div>

                      {/* Barcode Mock */}
                      <div className="text-center bg-slate-50 border border-slate-200 p-2 rounded flex flex-col items-center">
                        <Barcode size={30} className="text-slate-800" />
                        <span className="text-[10px] font-mono font-bold mt-1 text-slate-700">{selectedMtr.sinirCode || selectedMtr.id}</span>
                      </div>
                    </div>

                    {/* DADOS DOS INTERVENIENTES */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      
                      {/* Bloco 1: GERADOR */}
                      <div className="border border-slate-350 rounded-lg p-4 space-y-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-white px-2 py-0.5 rounded-sm block w-fit">
                          1. GERADOR DOS RESÍDUOS (Cliente)
                        </span>
                        {(() => {
                          const loc = locations.find(l => l.id === selectedMtr.locationId);
                          return (
                            <div className="space-y-1.5 leading-relaxed text-slate-750 font-medium">
                              <p className="font-extrabold text-slate-905">{loc?.clientName || 'Cliente Gerador'}</p>
                              <p><strong>Ponto:</strong> {loc?.name}</p>
                              <p><strong>Endereço:</strong> {loc?.address || 'N/D'}</p>
                              <p><strong>Contato/Ref:</strong> {loc?.phone || 'N/D'}</p>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Bloco 2: DESTINADOR */}
                      <div className="border border-slate-350 rounded-lg p-4 space-y-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-white px-2 py-0.5 rounded-sm block w-fit">
                          2. DESTINADOR AUTORIZADO (Nosso Hub)
                        </span>
                        <div className="space-y-1.5 leading-relaxed text-slate-755 font-medium">
                          <p className="font-extrabold text-slate-900">Ecoponto & Hub Integrado de Reciclagem SA</p>
                          <p><strong>CNPJ:</strong> 88.345.987/0001-20</p>
                          <p><strong>Endereço:</strong> Av. Industrial do Pampa, 2400 - Distrito Industrial</p>
                          <p><strong>Cidade/UF:</strong> Porto Alegre - RS</p>
                        </div>
                      </div>

                      {/* Bloco 3: TRANSPORTADOR */}
                      <div className="border border-slate-350 rounded-lg p-4 space-y-2.5 md:col-span-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-white px-2 py-0.5 rounded-sm block w-fit">
                          3. TRANSPORTADOR DE RESÍDUOS
                        </span>
                        {(() => {
                          const part = partners.find(p => p.id === selectedMtr.partnerId);
                          return (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-750 font-medium">
                              <div>
                                <p><strong>Nome/Transportador:</strong> {part?.name || 'Frota / Própria Operação'}</p>
                                <p><strong>CPF/CNPJ:</strong> {part?.document || '88.345.987/0001-20'}</p>
                              </div>
                              <div>
                                <p><strong>Telefone:</strong> {part?.phone || '(51) 3322-1100'}</p>
                                <p><strong>Veículo/Placa:</strong> Caminhão de Coleta Especializada</p>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                    </div>

                    {/* DADOS DOS RESÍDUOS - TABELA */}
                    <div className="border border-slate-350 rounded-lg overflow-hidden text-xs">
                      <div className="bg-slate-800 text-white p-2.5 font-bold uppercase tracking-wider text-[10px]">
                        4. ESPECIFICAÇÃO DOS RESÍDUOS TRANSPORTADOS
                      </div>
                      
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 font-extrabold border-b border-slate-300">
                            <th className="p-2 border-r border-slate-300">Descrição do Resíduo</th>
                            <th className="p-2 border-r border-slate-300">Estado Físico</th>
                            <th className="p-2 border-r border-slate-300">Acondicionamento</th>
                            <th className="p-2 border-r border-slate-300">Volume Declarado</th>
                            <th className="p-2 text-right">Classificação (IBAMA)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300 font-medium text-slate-800">
                          {(() => {
                            const mat = materials.find(m => m.id === selectedMtr.materialId);
                            return (
                              <tr>
                                <td className="p-2.5 border-r border-slate-300 font-bold">{mat?.name || 'Resíduo Sólido'}</td>
                                <td className="p-2.5 border-r border-slate-300">{selectedMtr.physicalState}</td>
                                <td className="p-2.5 border-r border-slate-300">{selectedMtr.packagingType}</td>
                                <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900 font-mono">
                                  {selectedMtr.quantity} {mat?.unit || 'kg'}
                                </td>
                                <td className="p-2.5 text-right font-mono text-slate-600">Não Perigoso - Classe II-A</td>
                              </tr>
                            );
                          })()}
                        </tbody>
                      </table>
                    </div>

                    {/* ASSINATURAS E RESPONSABILIDADES */}
                    <div className="border border-slate-350 rounded-lg p-4 space-y-4 text-[11px] leading-relaxed">
                      <div>
                        <strong>Declaração do Gerador:</strong> Declaro que os resíduos acima discriminados foram devidamente classificados, acondicionados e identificados de acordo com os regulamentos e leis de segurança vigentes.
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-center select-none">
                        <div className="space-y-1.5">
                          <div className="border-b border-slate-400 mx-4 h-6 flex items-end justify-center text-[10px] text-slate-400 italic">
                            {selectedMtr.responsibleName} (Assinatura Digital)
                          </div>
                          <span className="text-[10px] block font-bold text-slate-700 uppercase">Assinatura do Gerador</span>
                          <span className="text-[9px] text-slate-400 block font-mono">Emitido em: {new Date(selectedMtr.emissionDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="border-b border-slate-400 mx-4 h-6 flex items-end justify-center text-[10px] text-slate-400 italic">
                            {selectedMtr.status !== 'emitido' ? 'Motorista Responsável' : '(Pendente Trânsito)'}
                          </div>
                          <span className="text-[10px] block font-bold text-slate-700 uppercase">Assinatura do Motorista</span>
                          <span className="text-[9px] text-slate-400 block font-mono">Placa de Identificação</span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="border-b border-slate-400 mx-4 h-6 flex items-end justify-center text-[10px] text-slate-400 font-bold text-emerald-800 italic">
                            {selectedMtr.status === 'recebido' ? '✔ RECEBIDO NO HUB' : '(Pendente Recepção)'}
                          </div>
                          <span className="text-[10px] block font-bold text-slate-700 uppercase">Assinatura do Destinador</span>
                          <span className="text-[9px] text-slate-400 block font-mono">
                            {selectedMtr.receivedDate ? `Data de Entrada: ${new Date(selectedMtr.receivedDate).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}` : 'Aguardando Chegada'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Rodapé Interno */}
                    <div className="text-[9px] text-slate-400 pt-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between uppercase font-mono font-bold select-none">
                      <span>CHAVE DE AUTENTICIDADE: {Math.random().toString(36).substring(2, 10).toUpperCase()}-{Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
                      <span>MTR SIND CONTROLE ESTADUAL CONJUNTO</span>
                    </div>

                  </div>
                </div>
              ) : (
                <div className="p-16 border rounded-xl bg-slate-50/50 text-center text-slate-400">
                  <Barcode size={36} className="mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-semibold">Sem Manifestos gerados ou selecionados para impressão.</p>
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* MODAL: NOVO AGENDAMENTO DE COLETA */}
      {isAddingSchedule && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100 text-slate-800"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <Calendar className="text-emerald-600" size={20} />
                <span>Programar Nova Retirada</span>
              </h3>
              <button 
                onClick={() => setIsAddingSchedule(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400 border border-transparent hover:border-slate-150 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSchedule} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Endereço de Coleta (Gerador)</label>
                <select 
                  value={schLocationId}
                  onChange={(e) => {
                    setSchLocationId(e.target.value);
                    const selectedLocObj = locations.find(l => l.id === e.target.value);
                    // auto select recommended partner if exists
                    if (selectedLocObj && selectedLocObj.assignedPartnerIds.length > 0) {
                      setSchPartnerId(selectedLocObj.assignedPartnerIds[0]);
                    } else {
                      setSchPartnerId('');
                    }
                  }}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                  required
                >
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.clientName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Parceiro Coletor Encarregado</label>
                <select 
                  value={schPartnerId}
                  onChange={(e) => setSchPartnerId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                >
                  <option value="">-- Própria Equipe / Logística Interna --</option>
                  {partners.map(p => {
                    const isRecommended = locations.find(l => l.id === schLocationId)?.assignedPartnerIds.includes(p.id);
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} {isRecommended ? '★ (Atende este local)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Material Esperado</label>
                  <select 
                    value={schMaterialId}
                    onChange={(e) => setSchMaterialId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                    required
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Qtd Estimada</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      placeholder="Ex: 500"
                      value={schQty}
                      onChange={(e) => setSchQty(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12 font-bold"
                      required
                    />
                    <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                      {materials.find(m => m.id === schMaterialId)?.unit || 'kg'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Data Agendada *</label>
                <input 
                  type="date"
                  value={schDate}
                  onChange={(e) => setSchDate(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm font-semibold font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Observações/Instruções de Rota</label>
                <textarea 
                  placeholder="Ex: Retirar à tarde no portão lateral. Chave com seu Manuel."
                  value={schNotes}
                  onChange={(e) => setSchNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsAddingSchedule(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Agendar Retirada
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL: REGISTRAR CONCLUSÃO DE AGENDAMENTO (PRE-FATURAMENTO) */}
      {isCompletingSchedule && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-100 text-slate-800"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <UserCheck className="text-emerald-600" size={20} />
                <span>Confirmar Conclusão da Coleta</span>
              </h3>
              <button 
                onClick={() => setIsCompletingSchedule(null)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400 border border-transparent hover:border-slate-150 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Você está consolidando a coleta programada no ponto de geração <strong>{locations.find(l => l.id === isCompletingSchedule.locationId)?.name}</strong>. Isso registrará a entrada no estoque.
            </p>

            <form onSubmit={handleCompleteScheduleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Quantidade Real Medida ({materials.find(m => m.id === isCompletingSchedule.materialId)?.unit})</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="Ex: 500"
                    value={compQty}
                    onChange={(e) => setCompQty(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm pr-12 font-bold"
                    required
                  />
                  <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                    {materials.find(m => m.id === isCompletingSchedule.materialId)?.unit || 'kg'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider font-semibold">Notas de recebimento ocorridas em rota</label>
                <textarea 
                  placeholder="Ex: Pesagem confirmada na balança do Hub. Peso divergente devido a umidade no papelão."
                  value={compNotes}
                  onChange={(e) => setCompNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm h-16 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsCompletingSchedule(null)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Voltar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Registrar Recebimento
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL: MANUAL MTR CREATION */}
      {isAddingMtr && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-105 text-slate-800"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                <Barcode className="text-slate-800" size={20} />
                <span>Emitir Manifesto de Resíduos (MTR)</span>
              </h3>
              <button 
                onClick={() => setIsAddingMtr(false)}
                className="p-1 hover:bg-slate-100 rounded-full text-slate-400 border border-transparent cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMtr} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Identificação do Gerador *</label>
                <select 
                  value={mtrLocationId}
                  onChange={(e) => setMtrLocationId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                  required
                >
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.clientName} -- {l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Definição do Transportador</label>
                <select 
                  value={mtrPartnerId}
                  onChange={(e) => setMtrPartnerId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                >
                  <option value="">-- Própria Logística Operacional --</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.document})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider font-semibold">Material / Resíduo</label>
                  <select 
                    value={mtrMaterialId}
                    onChange={(e) => setMtrMaterialId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-705"
                    required
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider font-semibold">Quantidade Declarada</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      placeholder="Ex: 300"
                      value={mtrQty}
                      onChange={(e) => setMtrQty(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm font-bold"
                      required
                    />
                    <span className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                      {materials.find(m => m.id === mtrMaterialId)?.unit || 'kg'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Acondicionamento</label>
                  <select 
                    value={mtrPackaging}
                    onChange={(e) => setMtrPackaging(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                  >
                    <option value="Fardo">Fardo</option>
                    <option value="Saco">Saco</option>
                    <option value="Caixa">Caixa</option>
                    <option value="Granel">Granel</option>
                    <option value="Tambor">Tambor</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Estado Físico</label>
                  <select 
                    value={mtrState}
                    onChange={(e) => setMtrState(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white font-semibold text-slate-700"
                  >
                    <option value="Sólido">Sólido</option>
                    <option value="Semissólido">Semissólido</option>
                    <option value="Líquido">Líquido</option>
                    <option value="Gasoso">Gasoso</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider font-semibold">Cód. SINIR (Opcional)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: MTR-98711"
                    value={mtrSinir}
                    onChange={(e) => setMtrSinir(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-sm font-semibold font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Emitente Responsável *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Ana Souza (Gerente)"
                    value={mtrResponsible}
                    onChange={(e) => setMtrResponsible(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsAddingMtr(false)}
                  className="w-1/2 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-2 bg-slate-800 text-white hover:bg-slate-900 shadow-sm rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Emitir MTR Oficial
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
