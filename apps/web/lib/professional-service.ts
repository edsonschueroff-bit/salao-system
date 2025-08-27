import { Professional, ProfessionalFormData } from './schemas'

const STORAGE_KEY = 'salon-professionals'

// Mock data inicial
const INITIAL_PROFESSIONALS: Professional[] = [
  {
    id: '1',
    name: 'Ana Silva',
    email: 'ana@salon.com',
    phone: '(11) 99999-9999',
    specialties: ['Corte Feminino', 'Coloração', 'Tratamentos Capilares'],
    color: '#3B82F6',
    isActive: true,
    workSchedule: {
      monday: { start: '08:00', end: '18:00', isWorking: true },
      tuesday: { start: '08:00', end: '18:00', isWorking: true },
      wednesday: { start: '08:00', end: '18:00', isWorking: true },
      thursday: { start: '08:00', end: '18:00', isWorking: true },
      friday: { start: '08:00', end: '18:00', isWorking: true },
      saturday: { start: '08:00', end: '16:00', isWorking: true },
      sunday: { start: '', end: '', isWorking: false }
    },
    notes: 'Especialista em coloração e tratamentos capilares',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Carlos Santos',
    email: 'carlos@salon.com',
    phone: '(11) 88888-8888',
    specialties: ['Corte Masculino', 'Barba'],
    color: '#10B981',
    isActive: true,
    workSchedule: {
      monday: { start: '09:00', end: '19:00', isWorking: true },
      tuesday: { start: '09:00', end: '19:00', isWorking: true },
      wednesday: { start: '09:00', end: '19:00', isWorking: true },
      thursday: { start: '09:00', end: '19:00', isWorking: true },
      friday: { start: '09:00', end: '19:00', isWorking: true },
      saturday: { start: '09:00', end: '17:00', isWorking: true },
      sunday: { start: '', end: '', isWorking: false }
    },
    notes: 'Especialista em cortes masculinos modernos',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '3',
    name: 'Maria Costa',
    email: 'maria@salon.com',
    phone: '(11) 77777-7777',
    specialties: ['Manicure', 'Pedicure', 'Maquiagem'],
    color: '#EC4899',
    isActive: true,
    workSchedule: {
      monday: { start: '10:00', end: '20:00', isWorking: true },
      tuesday: { start: '10:00', end: '20:00', isWorking: true },
      wednesday: { start: '10:00', end: '20:00', isWorking: true },
      thursday: { start: '10:00', end: '20:00', isWorking: true },
      friday: { start: '10:00', end: '20:00', isWorking: true },
      saturday: { start: '10:00', end: '18:00', isWorking: true },
      sunday: { start: '', end: '', isWorking: false }
    },
    notes: 'Especialista em manicure e maquiagem para eventos',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '4',
    name: 'João Oliveira',
    email: 'joao@salon.com',
    phone: '(11) 66666-6666',
    specialties: ['Depilação', 'Estética Facial'],
    color: '#F59E0B',
    isActive: false,
    workSchedule: {
      monday: { start: '08:00', end: '17:00', isWorking: true },
      tuesday: { start: '08:00', end: '17:00', isWorking: true },
      wednesday: { start: '08:00', end: '17:00', isWorking: true },
      thursday: { start: '08:00', end: '17:00', isWorking: true },
      friday: { start: '08:00', end: '17:00', isWorking: true },
      saturday: { start: '', end: '', isWorking: false },
      sunday: { start: '', end: '', isWorking: false }
    },
    notes: 'Especialista em depilação e tratamentos faciais',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  }
]

// Função para obter profissionais do localStorage
function getProfessionalsFromStorage(): Professional[] {
  if (typeof window === 'undefined') return INITIAL_PROFESSIONALS
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      // Inicializar com dados mock se não existir
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROFESSIONALS))
      return INITIAL_PROFESSIONALS
    }
    return JSON.parse(stored)
  } catch (error) {
    console.error('Erro ao carregar profissionais:', error)
    return INITIAL_PROFESSIONALS
  }
}

// Função para salvar profissionais no localStorage
function saveProfessionalsToStorage(professionals: Professional[]): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(professionals))
  } catch (error) {
    console.error('Erro ao salvar profissionais:', error)
  }
}

// Simular delay de API
function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class ProfessionalService {
  // Buscar todos os profissionais
  static async getAll(): Promise<Professional[]> {
    await delay()
    return getProfessionalsFromStorage()
  }

  // Buscar profissionais ativos
  static async getActive(): Promise<Professional[]> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    return professionals.filter(professional => professional.isActive)
  }

  // Buscar profissional por ID
  static async getById(id: string): Promise<Professional | null> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    return professionals.find(professional => professional.id === id) || null
  }

  // Criar novo profissional
  static async create(data: ProfessionalFormData): Promise<Professional> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    const newProfessional: Professional = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    professionals.push(newProfessional)
    saveProfessionalsToStorage(professionals)
    return newProfessional
  }

  // Atualizar profissional
  static async update(id: string, data: ProfessionalFormData): Promise<Professional | null> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    const index = professionals.findIndex(professional => professional.id === id)
    
    if (index === -1) return null
    
    const updatedProfessional: Professional = {
      ...professionals[index],
      ...data,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    professionals[index] = updatedProfessional
    saveProfessionalsToStorage(professionals)
    return updatedProfessional
  }

  // Excluir profissional
  static async delete(id: string): Promise<boolean> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    const filteredProfessionals = professionals.filter(professional => professional.id !== id)
    
    if (filteredProfessionals.length === professionals.length) {
      return false // Profissional não encontrado
    }
    
    saveProfessionalsToStorage(filteredProfessionals)
    return true
  }

  // Buscar profissionais por termo
  static async search(term: string): Promise<Professional[]> {
    await delay(200)
    const professionals = getProfessionalsFromStorage()
    const searchTerm = term.toLowerCase()
    
    return professionals.filter(professional =>
      professional.name.toLowerCase().includes(searchTerm) ||
      (professional.email?.toLowerCase().includes(searchTerm) || false) ||
      professional.specialties.some(specialty => 
        specialty.toLowerCase().includes(searchTerm)
      )
    )
  }

  // Buscar profissionais por especialidade
  static async getBySpecialty(specialty: string): Promise<Professional[]> {
    await delay(200)
    const professionals = getProfessionalsFromStorage()
    return professionals.filter(professional => 
      professional.specialties.includes(specialty)
    )
  }

  // Alternar status ativo/inativo
  static async toggleStatus(id: string): Promise<Professional | null> {
    await delay()
    const professionals = getProfessionalsFromStorage()
    const index = professionals.findIndex(professional => professional.id === id)
    
    if (index === -1) return null
    
    const updatedProfessional: Professional = {
      ...professionals[index],
      isActive: !professionals[index].isActive,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    professionals[index] = updatedProfessional
    saveProfessionalsToStorage(professionals)
    return updatedProfessional
  }

  // Buscar profissionais disponíveis em uma data/hora específica
  static async getAvailable(date: string, time: string): Promise<Professional[]> {
    await delay(200)
    const professionals = getProfessionalsFromStorage()
    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
    
    return professionals.filter(professional => {
      if (!professional.isActive) return false
      
      const schedule = professional.workSchedule[dayOfWeek as keyof typeof professional.workSchedule]
      if (!schedule.isWorking) return false
      
      if (schedule.start && schedule.end) {
        return time >= schedule.start && time <= schedule.end
      }
      
      return true
    })
  }

  // Resetar dados (para desenvolvimento)
  static async reset(): Promise<void> {
    await delay()
    saveProfessionalsToStorage(INITIAL_PROFESSIONALS)
  }
}




