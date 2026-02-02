const API_URL = 'https://treeplanterz.soteriacovenant.org/api';
// Fallback for development
// const API_URL = 'http://10.0.2.2:3002/api'; // Android emulator localhost

export interface SpeciesEntry {
  speciesName: string;
  quantity: number;
  bagupNumber: string;
  seedLot?: string;
  useFertilizer: boolean;
  fertilizerPrice?: number;
}

export interface CreateEntryRequest {
  blockNumber: string;
  shift: number;
  speciesEntries: SpeciesEntry[];
}

export interface LeaderboardEntry {
  planterName: string;
  totalTrees: number;
  rank: number;
}

export interface Quote {
  text: string;
  author?: string;
}

export interface Planter {
  id: string;
  name: string;
  email: string;
  shift: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  planter: Planter;
}

export interface ShiftResponse {
  message: string;
  token: string;
  shift: number;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async signup(name: string, email: string, password: string): Promise<AuthResponse> {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  }

  async updateShift(shift: number): Promise<ShiftResponse> {
    return this.request('/auth/shift', {
      method: 'PUT',
      body: JSON.stringify({ shift }),
    });
  }

  async createEntry(data: CreateEntryRequest) {
    return this.request('/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getLeaderboard(period: 'daily' | 'weekly' | 'monthly' | 'all-time' = 'all-time') {
    return this.request(`/leaderboard?period=${period}`);
  }

  async getRandomQuote(): Promise<Quote> {
    return this.request('/quotes/random');
  }

  async getSpecies(): Promise<{ species: string[] }> {
    return this.request('/species');
  }
}

export const api = new ApiClient();
