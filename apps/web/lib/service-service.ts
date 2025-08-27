import { Service, ServiceFormData } from './schemas'

const STORAGE_KEY = 'salon-services'

// Mock data inicial
const INITIAL_SERVICES: Service[] = [
  {
    id: '1',
    name: 'Corte Feminino',
    description: 'Corte personalizado para mulheres',
    category: 'Corte',
    price: 45.00,
    duration: 60,
    isActive: true,
    notes: 'Inclui lavagem e finalização',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Corte Masculino',
    description: 'Corte tradicional para homens',
    category: 'Corte',
    price: 35.00,
    duration: 45,
    isActive: true,
    notes: 'Inclui barba opcional',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '3',
    name: 'Coloração Completa',
    description: 'Coloração profissional completa',
    category: 'Coloração',
    price: 120.00,
    duration: 120,
    isActive: true,
    notes: 'Inclui produtos profissionais',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '4',
    name: 'Escova Progressiva',
    description: 'Tratamento para alisar o cabelo',
    category: 'Tratamento',
    price: 150.00,
    duration: 180,
    isActive: true,
    notes: 'Produtos inclusos',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '5',
    name: 'Manicure Completa',
    description: 'Cutilagem, esmaltação e decoração',
    category: 'Manicure',
    price: 25.00,
    duration: 45,
    isActive: true,
    notes: 'Inclui esmalte básico',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  }
]

// Função para obter serviços do localStorage
function getServicesFromStorage(): Service[] {
  if (typeof window === 'undefined') return INITIAL_SERVICES
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      // Inicializar com dados mock se não existir
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SERVICES))
      return INITIAL_SERVICES
    }
    return JSON.parse(stored)
  } catch (error) {
    console.error('Erro ao carregar serviços:', error)
    return INITIAL_SERVICES
  }
}

// Função para salvar serviços no localStorage
function saveServicesToStorage(services: Service[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(services))
  } catch (error) {
    console.error('Erro ao salvar serviços:', error)
  }
}

// Simular delay de API
function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class ServiceService {
  // Buscar todos os serviços
  static async getAll(): Promise<Service[]> {
    await delay()
    return getServicesFromStorage()
  }

  // Buscar serviços ativos
  static async getActive(): Promise<Service[]> {
    await delay()
    const services = getServicesFromStorage()
    return services.filter(service => service.isActive)
  }

  // Buscar serviço por ID
  static async getById(id: string): Promise<Service | null> {
    await delay()
    const services = getServicesFromStorage()
    return services.find(service => service.id === id) || null
  }

  // Criar novo serviço
  static async create(data: ServiceFormData): Promise<Service> {
    await delay()
    const services = getServicesFromStorage()
    const newService: Service = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    services.push(newService)
    saveServicesToStorage(services)
    return newService
  }

  // Atualizar serviço
  static async update(id: string, data: ServiceFormData): Promise<Service | null> {
    await delay()
    const services = getServicesFromStorage()
    const index = services.findIndex(service => service.id === id)
    
    if (index === -1) return null
    
    const updatedService: Service = {
      ...services[index],
      ...data,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    services[index] = updatedService
    saveServicesToStorage(services)
    return updatedService
  }

  // Excluir serviço
  static async delete(id: string): Promise<boolean> {
    await delay()
    const services = getServicesFromStorage()
    const filteredServices = services.filter(service => service.id !== id)
    
    if (filteredServices.length === services.length) {
      return false // Serviço não encontrado
    }
    
    saveServicesToStorage(filteredServices)
    return true
  }

  // Buscar serviços por termo
  static async search(term: string): Promise<Service[]> {
    await delay(200)
    const services = getServicesFromStorage()
    const searchTerm = term.toLowerCase()
    
    return services.filter(service =>
      service.name.toLowerCase().includes(searchTerm) ||
      (service.description?.toLowerCase().includes(searchTerm) || false) ||
      service.category.toLowerCase().includes(searchTerm)
    )
  }

  // Buscar serviços por categoria
  static async getByCategory(category: string): Promise<Service[]> {
    await delay(200)
    const services = getServicesFromStorage()
    return services.filter(service => service.category === category)
  }

  // Alternar status ativo/inativo
  static async toggleStatus(id: string): Promise<Service | null> {
    await delay()
    const services = getServicesFromStorage()
    const index = services.findIndex(service => service.id === id)
    
    if (index === -1) return null
    
    const updatedService: Service = {
      ...services[index],
      isActive: !services[index].isActive,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    services[index] = updatedService
    saveServicesToStorage(services)
    return updatedService
  }

  // Resetar dados (para desenvolvimento)
  static async reset(): Promise<void> {
    await delay()
    saveServicesToStorage(INITIAL_SERVICES)
  }
}




