/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material, Partner, Sale, InventoryTransaction, SystemData, GeneratorLocation, ScheduledCollection, WasteManifest } from './types';

export const INITIAL_MATERIALS: Material[] = [
  { id: 'mat-1', name: 'Garrafa PET Cristal', category: 'Plástico', unit: 'kg', currentStock: 450, minStock: 200 },
  { id: 'mat-2', name: 'Alumínio em Latinhas', category: 'Metal', unit: 'kg', currentStock: 180, minStock: 100 },
  { id: 'mat-3', name: 'Papelão Ondulado', category: 'Papel/Papelão', unit: 'kg', currentStock: 1200, minStock: 500 },
  { id: 'mat-4', name: 'Vidro Verde Garrafas', category: 'Vidro', unit: 'kg', currentStock: 600, minStock: 300 },
  { id: 'mat-5', name: 'Cobre Mel Limpo', category: 'Metal', unit: 'kg', currentStock: 45, minStock: 30 },
  { id: 'mat-6', name: 'Plástico PEAD Colorido', category: 'Plástico', unit: 'kg', currentStock: 290, minStock: 150 },
];

export const INITIAL_PARTNERS: Partner[] = [
  {
    id: 'part-1',
    name: 'Ecoplast Recicladora Ltda',
    document: '12.345.678/0001-90',
    phone: '(11) 98765-4321',
    email: 'compras@ecoplast.com.br',
    address: 'Av. Industrial, 1200 - Distrito Industrial, Porto Alegre - RS',
    prices: {
      'mat-1': 1.65, // PET
      'mat-2': 5.80, // Alumínio
      'mat-3': 0.45, // Papelão
      'mat-4': 0.20, // Vidro
      'mat-5': 32.00, // Cobre
      'mat-6': 2.10, // PEAD
    }
  },
  {
    id: 'part-2',
    name: 'Metais e Sucatas Alvorada',
    document: '98.765.432/0001-21',
    phone: '(51) 3344-5566',
    email: 'contato@sucatasalvorada.com.br',
    address: 'Rua das Oficinas, 450 - Bairro Humaitá, Porto Alegre - RS',
    prices: {
      'mat-1': 1.50,
      'mat-2': 6.40, // Melhor preço no alumínio
      'mat-3': 0.40,
      'mat-4': 0.15,
      'mat-5': 35.50, // Melhor preço no cobre
      'mat-6': 1.95,
    }
  },
  {
    id: 'part-3',
    name: 'Papelaria & Aparas Progresso',
    document: '45.678.123/0001-88',
    phone: '(51) 99111-2233',
    email: 'suprimentos@aparaprogresso.com.br',
    address: 'Estrela Guia, 89 - Navegantes, Porto Alegre - RS',
    prices: {
      'mat-1': 1.40,
      'mat-2': 5.50,
      'mat-3': 0.62, // Melhor preço no papelão!
      'mat-4': 0.22, // Ótimo preço no vidro
      'mat-5': 30.00,
      'mat-6': 1.80,
    }
  }
];

export const INITIAL_SALES: Sale[] = [
  // Vendas de Março 2026
  { id: 'sale-1', date: '2026-03-10', partnerId: 'part-1', materialId: 'mat-1', quantity: 200, pricePerUnit: 1.65, totalValue: 330.0, status: 'concluido' },
  { id: 'sale-2', date: '2026-03-12', partnerId: 'part-2', materialId: 'mat-2', quantity: 120, pricePerUnit: 6.40, totalValue: 768.0, status: 'concluido' },
  { id: 'sale-3', date: '2026-03-24', partnerId: 'part-3', materialId: 'mat-3', quantity: 800, pricePerUnit: 0.62, totalValue: 496.0, status: 'concluido' },
  
  // Vendas de Abril 2026
  { id: 'sale-4', date: '2026-04-05', partnerId: 'part-1', materialId: 'mat-1', quantity: 250, pricePerUnit: 1.65, totalValue: 412.5, status: 'concluido' },
  { id: 'sale-5', date: '2026-04-15', partnerId: 'part-2', materialId: 'mat-5', quantity: 15, pricePerUnit: 35.50, totalValue: 532.5, status: 'concluido' },
  { id: 'sale-6', date: '2026-04-20', partnerId: 'part-3', materialId: 'mat-3', quantity: 1000, pricePerUnit: 0.62, totalValue: 620.0, status: 'concluido' },
  { id: 'sale-7', date: '2026-04-22', partnerId: 'part-1', materialId: 'mat-4', quantity: 400, pricePerUnit: 0.20, totalValue: 80.0, status: 'concluido' },

  // Vendas de Maio 2026 (Mês Atual)
  { id: 'sale-8', date: '2026-05-08', partnerId: 'part-2', materialId: 'mat-2', quantity: 150, pricePerUnit: 6.40, totalValue: 960.0, status: 'concluido' },
  { id: 'sale-9', date: '2026-05-14', partnerId: 'part-1', materialId: 'mat-6', quantity: 180, pricePerUnit: 2.10, totalValue: 378.0, status: 'concluido' },
  { id: 'sale-10', date: '2026-05-20', partnerId: 'part-3', materialId: 'mat-3', quantity: 1100, pricePerUnit: 0.62, totalValue: 682.0, status: 'concluido' },
  { id: 'sale-11', date: '2026-05-25', partnerId: 'part-2', materialId: 'mat-5', quantity: 20, pricePerUnit: 35.50, totalValue: 710.0, status: 'concluido' },
  { id: 'sale-12', date: '2026-05-26', partnerId: 'part-1', materialId: 'mat-1', quantity: 300, pricePerUnit: 1.65, totalValue: 495.0, status: 'pendente' },
];

export const INITIAL_TRANSACTIONS: InventoryTransaction[] = [
  // Entradas em Março
  { id: 't-1', date: '2026-03-01', materialId: 'mat-1', type: 'entrada', quantity: 300, notes: 'Coleta semanal programada', locationId: 'loc-1', partnerId: 'part-1' },
  { id: 't-2', date: '2026-03-02', materialId: 'mat-2', type: 'entrada', quantity: 150, notes: 'Triagem de coleta urbana regular' },
  { id: 't-3', date: '2026-03-05', materialId: 'mat-3', type: 'entrada', quantity: 900, notes: 'Retirada em supermercado atacadista', locationId: 'loc-2', partnerId: 'part-3' },
  // Saídas automáticas (vendas)
  { id: 't-sale-1', date: '2026-03-10', materialId: 'mat-1', type: 'saida', quantity: 200, notes: 'Venda para Ecoplast Recicladora Ltda' },
  { id: 't-sale-2', date: '2026-03-12', materialId: 'mat-2', type: 'saida', quantity: 120, notes: 'Venda para Metais e Sucatas Alvorada' },
  { id: 't-sale-3', date: '2026-03-24', materialId: 'mat-3', type: 'saida', quantity: 800, notes: 'Venda para Papelaria & Aparas Progresso' },

  // Entradas em Abril
  { id: 't-4', date: '2026-04-01', materialId: 'mat-1', type: 'entrada', quantity: 400, notes: 'Coleta em condomínios residenciais', locationId: 'loc-1', partnerId: 'part-1' },
  { id: 't-5', date: '2026-04-10', materialId: 'mat-5', type: 'entrada', quantity: 30, notes: 'Lote de cabos elétricos recuperados', locationId: 'loc-3', partnerId: 'part-2' },
  { id: 't-6', date: '2026-04-12', materialId: 'mat-3', type: 'entrada', quantity: 1200, notes: 'Retirada em shopping regional' },
  { id: 't-7', date: '2026-04-18', materialId: 'mat-4', type: 'entrada', quantity: 500, notes: 'Coletas em restaurantes locais' },
  // Saídas automáticas (vendas)
  { id: 't-sale-4', date: '2026-04-05', materialId: 'mat-1', type: 'saida', quantity: 250, notes: 'Venda para Ecoplast Recicladora Ltda' },
  { id: 't-sale-5', date: '2026-04-15', materialId: 'mat-5', type: 'saida', quantity: 15, notes: 'Venda para Metais e Sucatas Alvorada' },
  { id: 't-sale-6', date: '2026-04-20', materialId: 'mat-3', type: 'saida', quantity: 1000, notes: 'Venda para Papelaria & Aparas Progresso' },
  { id: 't-sale-7', date: '2026-04-22', materialId: 'mat-4', type: 'saida', quantity: 400, notes: 'Venda para Ecoplast Recicladora Ltda' },

  // Entradas em Maio (Lotes Atuais)
  { id: 't-8', date: '2026-05-01', materialId: 'mat-1', type: 'entrada', quantity: 500, notes: 'Coleta inicial do mês residência', locationId: 'loc-1', partnerId: 'part-1' },
  { id: 't-9', date: '2026-05-02', materialId: 'mat-2', type: 'entrada', quantity: 200, notes: 'Eventos esportivos locais' },
  { id: 't-10', date: '2026-05-05', materialId: 'mat-3', type: 'entrada', quantity: 1000, notes: 'Coleta de caixas de descarte comercial', locationId: 'loc-2', partnerId: 'part-3' },
  { id: 't-11', date: '2026-05-10', materialId: 'mat-6', type: 'entrada', quantity: 350, notes: 'Bombonas e engradados quebrados' },
  { id: 't-12', date: '2026-05-12', materialId: 'mat-5', type: 'entrada', quantity: 40, notes: 'Fios elétricos de reforma predial', locationId: 'loc-3', partnerId: 'part-2' },
  { id: 't-13', date: '2026-05-15', materialId: 'mat-1', type: 'entrada', quantity: 200, notes: 'Doação de associação comunitária' },
  // Saídas automáticas (vendas)
  { id: 't-sale-8', date: '2026-05-08', materialId: 'mat-2', type: 'saida', quantity: 150, notes: 'Venda para Metais e Sucatas Alvorada' },
  { id: 't-sale-9', date: '2026-05-14', materialId: 'mat-6', type: 'saida', quantity: 180, notes: 'Venda para Ecoplast Recicladora Ltda' },
  { id: 't-sale-10', date: '2026-05-20', materialId: 'mat-3', type: 'saida', quantity: 1100, notes: 'Venda para Papelaria & Aparas Progresso' },
  { id: 't-sale-11', date: '2026-05-25', materialId: 'mat-5', type: 'saida', quantity: 20, notes: 'Venda para Metais e Sucatas Alvorada' },
  { id: 't-sale-12', date: '2026-05-26', materialId: 'mat-1', type: 'saida', quantity: 300, notes: 'Venda para Ecoplast Recicladora Ltda' },
];

export const INITIAL_GENERATOR_LOCATIONS: GeneratorLocation[] = [
  {
    id: 'loc-1',
    name: 'Condomínio Residencial Bougainville',
    clientName: 'Associação Bougainville',
    address: 'Av. das Hortênsias, 3400 - Planalto, Porto Alegre - RS',
    phone: '(51) 3211-8899',
    assignedPartnerIds: ['part-1', 'part-3'],
    notes: 'Coleta de plásticos e papelão todas as quintas-feiras pela manhã.'
  },
  {
    id: 'loc-2',
    name: 'Supermercado Compre Bem - Filial Centro',
    clientName: 'Compre Bem Supermercados Ltda',
    address: 'Rua General Neto, 450 - Centro, Canoas - RS',
    phone: '(51) 98122-3344',
    assignedPartnerIds: ['part-3', 'part-2'],
    notes: 'Grande volume de caixas de papelão e engradados plásticos descartados diariamente.'
  },
  {
    id: 'loc-3',
    name: 'Fábrica Metalúrgica Sul',
    clientName: 'Metalúrgica Sul S.A.',
    address: 'Av. das Indústrias, 1020 - Distrito Industrial, Gravataí - RS',
    phone: '(51) 3466-9900',
    assignedPartnerIds: ['part-2'],
    notes: 'Descarte contínuo de sobras de cobre e latinhas de alumínio da planta produtiva.'
  }
];

export const INITIAL_SCHEDULED_COLLECTIONS: ScheduledCollection[] = [
  {
    id: 'sc-1',
    locationId: 'loc-1',
    partnerId: 'part-1',
    materialId: 'mat-1',
    estimatedQty: 250,
    scheduledDate: '2026-06-03',
    status: 'agendado',
    notes: 'Coleta quinzenal normal acertada por telefone.'
  },
  {
    id: 'sc-2',
    locationId: 'loc-2',
    partnerId: 'part-3',
    materialId: 'mat-3',
    estimatedQty: 800,
    scheduledDate: '2026-06-01',
    status: 'agendado',
    notes: 'Grande lote de papelão acumulado nos fundos.'
  },
  {
    id: 'sc-3',
    locationId: 'loc-3',
    partnerId: 'part-2',
    materialId: 'mat-5',
    estimatedQty: 50,
    scheduledDate: '2026-05-24',
    status: 'concluido',
    mtrId: 'MTR-2026-0001',
    notes: 'Coleta concluída com sucesso!'
  }
];

export const INITIAL_WASTE_MANIFESTS: WasteManifest[] = [
  {
    id: 'MTR-2026-0001',
    emissionDate: '2026-05-24',
    locationId: 'loc-3',
    partnerId: 'part-2',
    materialId: 'mat-5',
    quantity: 50,
    packagingType: 'Saco',
    physicalState: 'Sólido',
    sinirCode: 'MTR-99812-763',
    responsibleName: 'Guilherme Silva',
    status: 'recebido',
    receivedDate: '2026-05-24'
  },
  {
    id: 'MTR-2026-0002',
    emissionDate: '2026-05-27',
    locationId: 'loc-1',
    partnerId: 'part-1',
    materialId: 'mat-1',
    quantity: 300,
    packagingType: 'Fardo',
    physicalState: 'Sólido',
    sinirCode: 'MTR-99812-764',
    responsibleName: 'Ana Cláudia Reis',
    status: 'emitido'
  }
];

export function getStoredData(): SystemData {
  if (typeof window === 'undefined') {
    return {
      materials: INITIAL_MATERIALS,
      partners: INITIAL_PARTNERS,
      sales: INITIAL_SALES,
      transactions: INITIAL_TRANSACTIONS,
      generatorLocations: INITIAL_GENERATOR_LOCATIONS,
      scheduledCollections: INITIAL_SCHEDULED_COLLECTIONS,
      wasteManifests: INITIAL_WASTE_MANIFESTS,
    };
  }

  const stored = localStorage.getItem('reciclagem_gestao_db_v1');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Controle de Migração / Compatibilidade
      if (!parsed.generatorLocations) {
        parsed.generatorLocations = INITIAL_GENERATOR_LOCATIONS;
      }
      if (!parsed.scheduledCollections) {
        parsed.scheduledCollections = INITIAL_SCHEDULED_COLLECTIONS;
      }
      if (!parsed.wasteManifests) {
        parsed.wasteManifests = INITIAL_WASTE_MANIFESTS;
      }
      return parsed;
    } catch (e) {
      console.error('Error parsing stored data, using initial data', e);
    }
  }

  // If nothing is stored, save and return initial data
  const initialData = {
    materials: INITIAL_MATERIALS,
    partners: INITIAL_PARTNERS,
    sales: INITIAL_SALES,
    transactions: INITIAL_TRANSACTIONS,
    generatorLocations: INITIAL_GENERATOR_LOCATIONS,
    scheduledCollections: INITIAL_SCHEDULED_COLLECTIONS,
    wasteManifests: INITIAL_WASTE_MANIFESTS,
  };
  localStorage.setItem('reciclagem_gestao_db_v1', JSON.stringify(initialData));
  return initialData;
}

export function saveStoredData(data: SystemData) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('reciclagem_gestao_db_v1', JSON.stringify(data));
  }
}
