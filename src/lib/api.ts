import { Client, PortfolioItem } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const apiFetch = async (path: string, options: RequestInit = {}) => {
  const url = API_BASE ? `${API_BASE}${path}` : path;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${body}`);
  }

  return response.json();
};

export const getPortfolio = async (): Promise<PortfolioItem[]> => {
  return apiFetch('/api/portfolio');
};

export const createPortfolioItem = async (item: Omit<PortfolioItem, 'id'>): Promise<PortfolioItem> => {
  return apiFetch('/api/portfolio', {
    method: 'POST',
    body: JSON.stringify(item),
  });
};

export const updatePortfolioItem = async (id: string, item: Partial<PortfolioItem>): Promise<PortfolioItem> => {
  return apiFetch(`/api/portfolio/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  });
};

export const deletePortfolioItem = async (id: string): Promise<void> => {
  await apiFetch(`/api/portfolio/${id}`, {
    method: 'DELETE',
  });
};

export const getClients = async (): Promise<Client[]> => {
  return apiFetch('/api/clients');
};

export const createClient = async (client: Omit<Client, 'id'>): Promise<Client> => {
  return apiFetch('/api/clients', {
    method: 'POST',
    body: JSON.stringify(client),
  });
};

export const updateClient = async (id: string, client: Partial<Client>): Promise<Client> => {
  return apiFetch(`/api/clients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(client),
  });
};

export const deleteClient = async (id: string): Promise<void> => {
  await apiFetch(`/api/clients/${id}`, {
    method: 'DELETE',
  });
};

export const loginAdmin = async (username: string, password: string): Promise<string> => {
  const json = await apiFetch('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  return json.token;
};
