import { Client, ClientFormData } from './schemas'

const STORAGE_KEY = 'salon-clients'

// Mock data inicial
const INITIAL_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Maria Silva',
    email: 'maria@email.com',
    phone: '(11) 99999-9999',
    birthDate: '1990-05-15',
    address: 'Rua das Flores, 123 - São Paulo, SP',
    notes: 'Cliente fiel, prefere horários da manhã',
    createdAt: '2024-01-15',
    lastVisit: '2024-01-20'
  },
  {
    id: '2',
    name: 'João Santos',
    email: 'joao@email.com',
    phone: '(11) 88888-8888',
    birthDate: '1985-08-22',
    address: 'Av. Paulista, 456 - São Paulo, SP',
    notes: 'Primeira visita, interessado em corte masculino',
    createdAt: '2024-01-18',
    lastVisit: '2024-01-18'
  },
  {
    id: '3',
    name: 'Ana Costa',
    email: 'ana@email.com',
    phone: '(11) 77777-7777',
    birthDate: '1992-12-10',
    address: 'Rua Augusta, 789 - São Paulo, SP',
    notes: 'Cliente VIP, sempre agende com antecedência',
    createdAt: '2023-12-01',
    lastVisit: '2024-01-22'
  }
]

// Função para obter clientes do localStorage
function getClientsFromStorage(): Client[] {
  if (typeof window === 'undefined') return INITIAL_CLIENTS
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      // Inicializar com dados mock se não existir
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CLIENTS))
      return INITIAL_CLIENTS
    }
    return JSON.parse(stored)
  } catch (error) {
    console.error('Erro ao carregar clientes:', error)
    return INITIAL_CLIENTS
  }
}

// Função para salvar clientes no localStorage
function saveClientsToStorage(clients: Client[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
  } catch (error) {
    console.error('Erro ao salvar clientes:', error)
  }
}

// Simular delay de API
function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class ClientService {
  // Buscar todos os clientes
  static async getAll(): Promise<Client[]> {
    await delay()
    return getClientsFromStorage()
  }

  // Buscar cliente por ID
  static async getById(id: string): Promise<Client | null> {
    await delay()
    const clients = getClientsFromStorage()
    return clients.find(client => client.id === id) || null
  }

  // Criar novo cliente
  static async create(data: ClientFormData): Promise<Client> {
    await delay()
    const clients = getClientsFromStorage()
    const newClient: Client = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
      lastVisit: ''
    }
    
    clients.push(newClient)
    saveClientsToStorage(clients)
    return newClient
  }

  // Atualizar cliente
  static async update(id: string, data: ClientFormData): Promise<Client | null> {
    await delay()
    const clients = getClientsFromStorage()
    const index = clients.findIndex(client => client.id === id)
    
    if (index === -1) return null
    
    const updatedClient: Client = {
      ...clients[index],
      ...data
    }
    
    clients[index] = updatedClient
    saveClientsToStorage(clients)
    return updatedClient
  }

  // Excluir cliente
  static async delete(id: string): Promise<boolean> {
    await delay()
    const clients = getClientsFromStorage()
    const filteredClients = clients.filter(client => client.id !== id)
    
    if (filteredClients.length === clients.length) {
      return false // Cliente não encontrado
    }
    
    saveClientsToStorage(filteredClients)
    return true
  }

  // Buscar clientes por termo
  static async search(term: string): Promise<Client[]> {
    await delay(200)
    const clients = getClientsFromStorage()
    const searchTerm = term.toLowerCase()
    
    return clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm) ||
      (client.email?.toLowerCase().includes(searchTerm) || false) ||
      client.phone.includes(searchTerm)
    )
  }

  // Resetar dados (para desenvolvimento)
  static async reset(): Promise<void> {
    await delay()
    saveClientsToStorage(INITIAL_CLIENTS)
  }
}




