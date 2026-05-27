/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sale, Material, Partner } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  FileText, 
  Download, 
  Calendar, 
  Award, 
  TrendingUp, 
  Scale, 
  BadgeDollarSign, 
  ArrowUpRight,
  Printer
} from 'lucide-react';

interface MonthlyReportsProps {
  sales: Sale[];
  materials: Material[];
  partners: Partner[];
}

export default function MonthlyReports({
  sales,
  materials,
  partners
}: MonthlyReportsProps) {
  // Disponibilizar meses disponíveis nos dados para seleção
  const availableMonths = [
    { key: '2026-05', label: 'Maio de 2026' },
    { key: '2026-04', label: 'Abril de 2026' },
    { key: '2026-03', label: 'Março de 2026' }
  ];

  const [selectedMonth, setSelectedMonth] = useState('2026-05');

  // Filtrar as vendas para o mês escolhido
  const monthlySales = sales.filter(s => s.date.startsWith(selectedMonth));

  // 1. Cálculos de Desempenho
  const totalBilling = monthlySales.reduce((acc, s) => acc + s.totalValue, 0);
  const totalVolume = monthlySales.reduce((acc, s) => acc + s.quantity, 0);
  const totalSalesCount = monthlySales.length;
  const avgPricePerKg = totalVolume > 0 ? totalBilling / totalVolume : 0;

  // Encontrar o principal parceiro comprador do mês
  const partnerPurchasesMap: Record<string, number> = {};
  monthlySales.forEach(s => {
    partnerPurchasesMap[s.partnerId] = (partnerPurchasesMap[s.partnerId] || 0) + s.totalValue;
  });
  let topPartnerId = '';
  let maxPartnerSpend = 0;
  Object.entries(partnerPurchasesMap).forEach(([id, spend]) => {
    if (spend > maxPartnerSpend) {
      maxPartnerSpend = spend;
      topPartnerId = id;
    }
  });
  const topPartnerName = partners.find(p => p.id === topPartnerId)?.name || 'Nenhum';

  // 2. Preparação de Dados para Gráficos
  
  // A. Volume Descartado por Tipo de Material (Gráfico de Barras)
  const materialVolumeData = materials.map(m => {
    const volumeMatched = monthlySales
      .filter(s => s.materialId === m.id)
      .reduce((acc, s) => acc + s.quantity, 0);
    return {
      name: m.name,
      volume: volumeMatched,
    };
  }).filter(d => d.volume > 0);

  // B. Faturamento em R$ por Tipo de Material (Gráfico de Pizza)
  const materialRevenueData = materials.map(m => {
    const valueMatched = monthlySales
      .filter(s => s.materialId === m.id)
      .reduce((acc, s) => acc + s.totalValue, 0);
    return {
      name: m.name,
      value: Number(valueMatched.toFixed(2)),
    };
  }).filter(d => d.value > 0);

  // C. Contribuição de Compras por Parceiro (Gráfico de Barras Horizontal)
  const partnerRevenueData = partners.map(p => {
    const valueMatched = monthlySales
      .filter(s => s.partnerId === p.id)
      .reduce((acc, s) => acc + s.totalValue, 0);
    return {
      name: p.name,
      total: Number(valueMatched.toFixed(2)),
    };
  }).filter(d => d.total > 0);

  // Cores do gráfico de pizza
  const COLORS = ['#10b981', '#3b82f6', '#6366f1', '#f59e0b', '#ec4899', '#14b8a6'];

  // Função para baixar relatório financeiro em formato CSV
  const handleExportCSV = () => {
    if (monthlySales.length === 0) {
      alert("Não há dados de vendas para exportar no mês selecionado.");
      return;
    }

    const headers = ["Data", "Comprador (Parceiro)", "CNPJ Comprador", "Material", "Unidade", "Quantidade Vendida", "Preço Unitário (R$)", "Valor Total (R$)", "Status Pago"];
    
    const rows = monthlySales.map(s => {
      const p = partners.find(part => part.id === s.partnerId);
      const m = materials.find(mat => mat.id === s.materialId);
      return [
        s.date,
        p ? p.name.replace(/,/g, ' ') : 'Nao identificado',
        p ? p.document : '',
        m ? m.name.replace(/,/g, ' ') : 'Nao identificado',
        m ? m.unit : 'kg',
        s.quantity,
        s.pricePerUnit.toFixed(2),
        s.totalValue.toFixed(2),
        s.status === 'concluido' ? 'Pago' : 'Pendente'
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Relatorio_Reciclagem_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="reports-module">
      
      {/* Header & Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <FileText className="text-emerald-600" size={24} />
            <span>Relatório Consolidado de Vendas</span>
          </h2>
          <p className="text-slate-500 text-sm">Controles contábeis e gráficos fiscais gerados de forma automática baseados nas transações.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-2.5 shadow-2xs">
            <Calendar className="text-slate-400" size={16} />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-sm font-semibold text-slate-700 bg-transparent border-none outline-none focus:ring-0 cursor-pointer"
            >
              {availableMonths.map(m => (
                <option key={m.key} value={m.key}>{m.label}</option>
              ))}
            </select>
          </div>

          <button
            id="btn-print-report"
            onClick={handlePrint}
            className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
            title="Imprimir visual para PDF"
          >
            <Printer size={16} />
            <span className="hidden md:inline">Imprimir / PDF</span>
          </button>

          <button
            id="btn-export-reports-csv"
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg font-semibold text-xs flex items-center gap-2 transition-shadow shadow-xs"
          >
            <Download size={15} />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Seção Impressa Especial (Oculta na tela por padrão, ativada em print CSS) */}
      <div className="hidden print:block border-b-2 border-slate-300 pb-4 mb-4">
        <h1 className="text-3xl font-black text-slate-900 uppercase">Gestão de Vendas de Recicláveis</h1>
        <p className="text-sm text-slate-500 font-medium">Relatório Detalhado de Operação Comercial - Período de {selectedMonth}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="reports-kpi-grid">
        {/* KPI: Billed Total */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
            <BadgeDollarSign size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Faturamento Bruto</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">
              R$ {totalBilling.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* KPI: Recycled Mass */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg shrink-0">
            <Scale size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Volume Movimentado</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">
              {totalVolume.toLocaleString('pt-BR')} kg
            </span>
          </div>
        </div>

        {/* KPI: Média Valor por Kg */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ticket Médio Comercial</span>
            <span className="text-xl font-bold text-slate-800 block mt-0.5">
              R$ {avgPricePerKg.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} <span className="text-xs text-slate-400 font-normal">/kg</span>
            </span>
          </div>
        </div>

        {/* KPI: Melhor Comprador */}
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg shrink-0">
            <Award size={22} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Maior Comprador do Mês</span>
            <span className="text-sm font-bold text-slate-800 block mt-0.5 truncate" title={topPartnerName}>
              {topPartnerName}
            </span>
          </div>
        </div>
      </div>

      {monthlySales.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400 shadow-2xs">
          <FileText size={36} className="mx-auto mb-3 text-slate-305" />
          <p className="font-semibold text-sm">Sem movimentações de vendas registradas em {availableMonths.find(m => m.key === selectedMonth)?.label}.</p>
          <p className="text-xs mt-1 text-slate-400">Registre saídas no módulo de vendas para habilitar o balanço consolidado.</p>
        </div>
      ) : (
        <div className="space-y-6" id="reports-charts-box">
          
          {/* Gráficos de Vendas por Material */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Gráfico A: Volume Vendido */}
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
              <h3 className="font-bold text-slate-800 text-sm mb-4">Volume Comercializado (kg por Material)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={materialVolumeData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                      formatter={(value: any) => [`${value.toLocaleString('pt-BR')} kg`, 'Volume']}
                    />
                    <Bar dataKey="volume" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico B: Faturamento Bruto (Pizza) */}
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-sm mb-4">Rentabilidade por Material (Balanço em R$)</h3>
                <div className="h-56 flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={materialRevenueData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {materialRevenueData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                        formatter={(value: any) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Faturamento']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Legenda customizada estruturada */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-3 text-xs">
                {materialRevenueData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-1.5 font-medium text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span>{entry.name}: R$ {entry.value.toLocaleString('pt-BR')}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Gráfico C: Contribuição por Parceiro Comprador */}
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs" id="buyer-contribution-chart-card">
            <h3 className="font-bold text-slate-800 text-sm mb-4">Volume de Negócios por Parceiro Comprador (Valores Brutos em R$)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={partnerRevenueData} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} width={120} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    formatter={(value: any) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Volume Faturado']}
                  />
                  <Bar dataKey="total" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Lista Analítica de Vendas do Mês */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden" id="reports-invoice-list">
            <div className="p-4 bg-slate-50/50 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm">Detalhamento dos Lotes Comercializados</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {monthlySales.map(sale => {
                const partner = partners.find(p => p.id === sale.partnerId);
                const mat = materials.find(m => m.id === sale.materialId);
                return (
                  <div key={sale.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="font-mono text-xs text-slate-400">
                        {new Date(sale.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 text-sm">{mat?.name}</span>
                        <div className="text-xs text-slate-400 mt-0.5">Comprador: {partner?.name}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      <div className="text-right text-xs">
                        <span className="text-slate-500 font-medium block">
                          {sale.quantity} {mat?.unit || 'kg'} × R$ {sale.pricePerUnit.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-800 text-sm">
                          R$ {sale.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
