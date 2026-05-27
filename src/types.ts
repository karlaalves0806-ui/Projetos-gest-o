/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Material {
  id: string;
  name: string;
  category: 'Plástico' | 'Papel/Papelão' | 'Metal' | 'Vidro' | 'Outros';
  unit: 'kg' | 't' | 'unidade';
  currentStock: number;
  minStock: number; // Nível crítico para alerta
}

export interface Partner {
  id: string;
  name: string;
  document: string; // CNPJ ou CPF
  phone: string;
  email: string;
  address: string;
  prices: Record<string, number>; // materialId -> R$ por unidade
}

export interface Sale {
  id: string;
  date: string; // YYYY-MM-DD
  partnerId: string;
  materialId: string;
  quantity: number;
  pricePerUnit: number; // Salvo no momento da venda
  totalValue: number;
  status: 'concluido' | 'pendente';
  notes?: string;
}

export interface GeneratorLocation {
  id: string;
  name: string; // Ex: Condomínio Solar, Loja Centro, Planta Industrial
  clientName: string; // Nome do Cliente Gerador
  address: string;
  phone: string;
  assignedPartnerIds: string[]; // IDs dos parceiros autorizados / que atendem esse local
  notes?: string;
}

export interface ScheduledCollection {
  id: string;
  locationId: string;
  partnerId?: string; // Opcional, se houver parceiro encarregado
  materialId: string;
  estimatedQty: number;
  scheduledDate: string; // YYYY-MM-DD
  status: 'agendado' | 'concluido' | 'cancelado';
  mtrId?: string; // ID do MTR emitido, se houver
  notes?: string;
}

export interface WasteManifest {
  id: string; // Ex: MTR-2026-0001
  emissionDate: string; // YYYY-MM-DD
  locationId: string; // ID do Local de Geração (Gerador)
  partnerId?: string; // ID do Parceiro Coletor (Transportador), se houver
  materialId: string;
  quantity: number;
  packagingType: 'Fardo' | 'Saco' | 'Caixa' | 'Granel' | 'Tambor' | 'Outros';
  physicalState: 'Sólido' | 'Semissólido' | 'Líquido' | 'Gasoso';
  sinirCode?: string; // Código oficial do SINIR nacional se simulado
  responsibleName: string; // Nome do responsável que assina/emite
  status: 'emitido' | 'transito' | 'recebido' | 'cancelado';
  receivedDate?: string;
}

export interface InventoryTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  materialId: string;
  type: 'entrada' | 'saida'; // entrada manual/coleta ou saida por venda
  quantity: number;
  notes: string;
  locationId?: string; // ID do Local de Geração (opcional para histórico retroativo)
  partnerId?: string; // ID do Parceiro Coletor que atendeu/coletou (opcional)
}

export interface SystemData {
  materials: Material[];
  partners: Partner[];
  sales: Sale[];
  transactions: InventoryTransaction[];
  generatorLocations: GeneratorLocation[]; // Novo módulo solicitado
  scheduledCollections: ScheduledCollection[]; // Agendamentos de coleta
  wasteManifests: WasteManifest[]; // MTRs emitidos
}
