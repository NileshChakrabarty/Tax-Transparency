import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL: API_BASE });

export interface Sector {
    id: number;
    name: string;
    budgetedAmount: number;
    releasedAmount: number;
    spentAmount: number;
    projectCount: number;
}

export interface Country {
    id: number;
    name: string;
}

export interface State {
    id: number;
    name: string;
    countryId: number;
    country: Country;
}

export interface City {
    id: number;
    name: string;
    stateId: number;
    state: State;
}

export interface Department {
    id: number;
    name: string;
    sectorId: number;
    sector: { id: number; name: string };
}

export interface Project {
    id: number;
    name: string;
    cityId: number;
    departmentId: number;
    budgetedAmount: number;
    releasedAmount: number;
    spentAmount: number;
    status: 'planned' | 'ongoing' | 'completed' | 'delayed';
    city: City;
    department: Department;
}

export interface BudgetRow {
    id: number;
    year: number;
    sectorId: number;
    allocatedAmount: number;
    sector: { id: number; name: string };
}

export interface BudgetSummary {
    budgets: BudgetRow[];
    yearTotals: { year: number; total: number }[];
}

export const fetchSectors = (): Promise<Sector[]> =>
    api.get('/sectors').then((r) => r.data);

export const fetchStates = (countryId?: number): Promise<State[]> =>
    api.get('/states', { params: countryId ? { countryId } : {} }).then((r) => r.data);

export const fetchCities = (stateId: number): Promise<City[]> =>
    api.get('/cities', { params: { stateId } }).then((r) => r.data);

export const fetchProjects = (params?: {
    cityId?: number;
    sectorId?: number;
    status?: string;
    search?: string;
}): Promise<Project[]> =>
    api.get('/projects', { params }).then((r) => r.data);

export const fetchProject = (id: number): Promise<Project> =>
    api.get(`/projects/${id}`).then((r) => r.data);

export const fetchBudgetSummary = (): Promise<BudgetSummary> =>
    api.get('/budget-summary').then((r) => r.data);

export function formatCrore(amount: number): string {
    const crore = amount / 1e7;
    if (crore >= 1000) return `₹${(crore / 100).toFixed(1)}K Cr`;
    return `₹${crore.toFixed(0)} Cr`;
}

export function formatLakh(amount: number): string {
    const lakh = amount / 1e5;
    return `₹${lakh.toFixed(1)}L`;
}

export const STATUS_COLORS: Record<string, string> = {
    planned: '#6366f1',
    ongoing: '#f59e0b',
    completed: '#10b981',
    delayed: '#ef4444',
};

export const STATUS_LABELS: Record<string, string> = {
    planned: 'Planned',
    ongoing: 'Ongoing',
    completed: 'Completed',
    delayed: 'Delayed',
};

export const SECTOR_COLORS = [
    '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899',
];
