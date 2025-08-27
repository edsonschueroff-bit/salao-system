import { 
  SalonConfig, 
  SalonConfigFormData,
  BusinessHours,
  AgendaConfig,
  AgendaConfigFormData,
  PaymentConfig,
  PaymentConfigFormData,
  NotificationConfig,
  NotificationConfigFormData
} from './schemas'

const STORAGE_KEYS = {
  SALON_CONFIG: 'salon-config',
  BUSINESS_HOURS: 'salon-business-hours',
  AGENDA_CONFIG: 'salon-agenda-config',
  PAYMENT_CONFIG: 'salon-payment-config',
  NOTIFICATION_CONFIG: 'salon-notification-config'
}

// Dados iniciais
const INITIAL_SALON_CONFIG: SalonConfig = {
  id: '1',
  name: 'Salão de Beleza Exemplo',
  address: 'Rua das Flores, 123 - Centro',
  phone: '(11) 99999-9999',
  email: 'contato@salon.com',
  cnpj: '12.345.678/0001-90',
  website: 'https://salon.com',
  description: 'Salão de beleza completo com os melhores profissionais',
  logo: '',
  createdAt: '2024-01-01T00:00:00',
  updatedAt: '2024-01-01T00:00:00'
}

const INITIAL_BUSINESS_HOURS: BusinessHours[] = [
  { id: '1', dayOfWeek: 0, isOpen: false, openTime: '', closeTime: '', breakStart: '', breakEnd: '' }, // Domingo
  { id: '2', dayOfWeek: 1, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:00', breakEnd: '13:00' }, // Segunda
  { id: '3', dayOfWeek: 2, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:00', breakEnd: '13:00' }, // Terça
  { id: '4', dayOfWeek: 3, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:00', breakEnd: '13:00' }, // Quarta
  { id: '5', dayOfWeek: 4, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:00', breakEnd: '13:00' }, // Quinta
  { id: '6', dayOfWeek: 5, isOpen: true, openTime: '09:00', closeTime: '18:00', breakStart: '12:00', breakEnd: '13:00' }, // Sexta
  { id: '7', dayOfWeek: 6, isOpen: true, openTime: '09:00', closeTime: '17:00', breakStart: '12:00', breakEnd: '13:00' }  // Sábado
]

const INITIAL_AGENDA_CONFIG: AgendaConfig = {
  id: '1',
  defaultDuration: 60,
  timeSlotInterval: 30,
  maxAdvanceBooking: 30,
  allowSameDayBooking: true,
  allowOnlineBooking: true,
  requireConfirmation: false,
  autoConfirm: true,
  reminderHours: 24,
  createdAt: '2024-01-01T00:00:00',
  updatedAt: '2024-01-01T00:00:00'
}

const INITIAL_PAYMENT_CONFIG: PaymentConfig = {
  id: '1',
  acceptCash: true,
  acceptCreditCard: true,
  acceptDebitCard: true,
  acceptPix: true,
  acceptTransfer: true,
  requireAdvancePayment: false,
  advancePaymentPercentage: 0,
  allowInstallments: true,
  maxInstallments: 3,
  createdAt: '2024-01-01T00:00:00',
  updatedAt: '2024-01-01T00:00:00'
}

const INITIAL_NOTIFICATION_CONFIG: NotificationConfig = {
  id: '1',
  emailNotifications: true,
  smsNotifications: false,
  whatsappNotifications: false,
  appointmentReminders: true,
  paymentReminders: true,
  marketingNotifications: false,
  createdAt: '2024-01-01T00:00:00',
  updatedAt: '2024-01-01T00:00:00'
}

// Funções auxiliares
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  
  const stored = localStorage.getItem(key)
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultValue))
    return defaultValue
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return defaultValue
  }
}

function saveToStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(data))
}

function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Serviço de Configurações do Salão
export class SalonConfigService {
  // Configurações Gerais
  static async getSalonConfig(): Promise<SalonConfig> {
    await delay()
    return getFromStorage(STORAGE_KEYS.SALON_CONFIG, INITIAL_SALON_CONFIG)
  }

  static async updateSalonConfig(data: SalonConfigFormData): Promise<SalonConfig> {
    await delay()
    
    const currentConfig = await this.getSalonConfig()
    const updatedConfig: SalonConfig = {
      ...currentConfig,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    saveToStorage(STORAGE_KEYS.SALON_CONFIG, updatedConfig)
    return updatedConfig
  }

  // Horário de Funcionamento
  static async getBusinessHours(): Promise<BusinessHours[]> {
    await delay()
    return getFromStorage(STORAGE_KEYS.BUSINESS_HOURS, INITIAL_BUSINESS_HOURS)
  }

  static async updateBusinessHours(hours: BusinessHours[]): Promise<BusinessHours[]> {
    await delay()
    saveToStorage(STORAGE_KEYS.BUSINESS_HOURS, hours)
    return hours
  }

  static async getBusinessHoursByDay(dayOfWeek: number): Promise<BusinessHours | null> {
    await delay()
    const hours = await this.getBusinessHours()
    return hours.find(h => h.dayOfWeek === dayOfWeek) || null
  }

  // Configurações de Agenda
  static async getAgendaConfig(): Promise<AgendaConfig> {
    await delay()
    return getFromStorage(STORAGE_KEYS.AGENDA_CONFIG, INITIAL_AGENDA_CONFIG)
  }

  static async updateAgendaConfig(data: AgendaConfigFormData): Promise<AgendaConfig> {
    await delay()
    
    const currentConfig = await this.getAgendaConfig()
    const updatedConfig: AgendaConfig = {
      ...currentConfig,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    saveToStorage(STORAGE_KEYS.AGENDA_CONFIG, updatedConfig)
    return updatedConfig
  }

  // Configurações de Pagamento
  static async getPaymentConfig(): Promise<PaymentConfig> {
    await delay()
    return getFromStorage(STORAGE_KEYS.PAYMENT_CONFIG, INITIAL_PAYMENT_CONFIG)
  }

  static async updatePaymentConfig(data: PaymentConfigFormData): Promise<PaymentConfig> {
    await delay()
    
    const currentConfig = await this.getPaymentConfig()
    const updatedConfig: PaymentConfig = {
      ...currentConfig,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    saveToStorage(STORAGE_KEYS.PAYMENT_CONFIG, updatedConfig)
    return updatedConfig
  }

  // Configurações de Notificações
  static async getNotificationConfig(): Promise<NotificationConfig> {
    await delay()
    return getFromStorage(STORAGE_KEYS.NOTIFICATION_CONFIG, INITIAL_NOTIFICATION_CONFIG)
  }

  static async updateNotificationConfig(data: NotificationConfigFormData): Promise<NotificationConfig> {
    await delay()
    
    const currentConfig = await this.getNotificationConfig()
    const updatedConfig: NotificationConfig = {
      ...currentConfig,
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    saveToStorage(STORAGE_KEYS.NOTIFICATION_CONFIG, updatedConfig)
    return updatedConfig
  }

  // Backup e Restauração
  static async exportAllConfigs(): Promise<string> {
    await delay()
    
    const salonConfig = await this.getSalonConfig()
    const businessHours = await this.getBusinessHours()
    const agendaConfig = await this.getAgendaConfig()
    const paymentConfig = await this.getPaymentConfig()
    const notificationConfig = await this.getNotificationConfig()
    
    const backup = {
      salonConfig,
      businessHours,
      agendaConfig,
      paymentConfig,
      notificationConfig,
      exportedAt: new Date().toISOString()
    }
    
    return JSON.stringify(backup, null, 2)
  }

  static async importAllConfigs(backupData: string): Promise<boolean> {
    await delay()
    
    try {
      const backup = JSON.parse(backupData)
      
      if (backup.salonConfig) {
        saveToStorage(STORAGE_KEYS.SALON_CONFIG, backup.salonConfig)
      }
      if (backup.businessHours) {
        saveToStorage(STORAGE_KEYS.BUSINESS_HOURS, backup.businessHours)
      }
      if (backup.agendaConfig) {
        saveToStorage(STORAGE_KEYS.AGENDA_CONFIG, backup.agendaConfig)
      }
      if (backup.paymentConfig) {
        saveToStorage(STORAGE_KEYS.PAYMENT_CONFIG, backup.paymentConfig)
      }
      if (backup.notificationConfig) {
        saveToStorage(STORAGE_KEYS.NOTIFICATION_CONFIG, backup.notificationConfig)
      }
      
      return true
    } catch (error) {
      console.error('Erro ao importar configurações:', error)
      return false
    }
  }

  static async resetAllConfigs(): Promise<void> {
    await delay()
    
    localStorage.removeItem(STORAGE_KEYS.SALON_CONFIG)
    localStorage.removeItem(STORAGE_KEYS.BUSINESS_HOURS)
    localStorage.removeItem(STORAGE_KEYS.AGENDA_CONFIG)
    localStorage.removeItem(STORAGE_KEYS.PAYMENT_CONFIG)
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATION_CONFIG)
  }
}




