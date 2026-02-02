export interface Planter {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  current_shift: number;
  created_at: Date;
  updated_at: Date;
}

export interface Entry {
  id: string;
  planter_id: string;
  block_number: string;
  shift: number;
  created_at: Date;
}

export interface SpeciesEntry {
  id: string;
  entry_id: string;
  species_name: string;
  quantity: number;
  bagup_number: string;
  seed_lot?: string;
  use_fertilizer: boolean;
  fertilizer_price?: number;
}

export interface Species {
  id: string;
  name: string;
  is_default: boolean;
  created_at: Date;
}

export interface Quote {
  id: string;
  text: string;
  author?: string;
  category?: string;
  created_at: Date;
}

export interface CreateEntryRequest {
  blockNumber: string;
  shift: number;
  speciesEntries: {
    speciesName: string;
    quantity: number;
    bagupNumber: string;
    seedLot?: string;
    useFertilizer: boolean;
    fertilizerPrice?: number;
  }[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  error: string;
  code: string;
  validationErrors?: Record<string, string>;
  timestamp: string;
}

export interface LeaderboardEntry {
  planterName: string;
  totalTrees: number;
  rank: number;
}

export interface AuthPayload {
  planterId: string;
  email: string;
  shift: number;
}
