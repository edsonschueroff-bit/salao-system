import { z } from 'zod'

// Client Schemas
export const clientSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos').max(15, 'Telefone muito longo'),
  birthDate: z.string().optional().or(z.literal('')),
  address: z.string().max(200, 'Endereço muito longo').optional().or(z.literal('')),
  notes: z.string().max(500, 'Observações muito longas').optional().or(z.literal('')),
  createdAt: z.string().optional(),
  lastVisit: z.string().optional()
})

export type Client = z.infer<typeof clientSchema>

export const clientFormSchema = clientSchema.omit({ 
  id: true, 
  createdAt: true, 
  lastVisit: true 
})

export type ClientFormData = z.infer<typeof clientFormSchema>

// Service Schemas
export const serviceSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  description: z.string().max(500, 'Descrição muito longa').optional().or(z.literal('')),
  category: z.string().min(1, 'Categoria é obrigatória'),
  price: z.number().min(0, 'Preço deve ser maior ou igual a zero'),
  duration: z.number().min(1, 'Duração deve ser maior que zero'),
  isActive: z.boolean().default(true),
  notes: z.string().max(500, 'Observações muito longas').optional().or(z.literal('')),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type Service = z.infer<typeof serviceSchema>

export const serviceFormSchema = serviceSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type ServiceFormData = z.infer<typeof serviceFormSchema>

// Service Categories
export const SERVICE_CATEGORIES = [
  'Corte',
  'Coloração',
  'Tratamento',
  'Escova',
  'Manicure',
  'Pedicure',
  'Depilação',
  'Maquiagem',
  'Outros'
] as const

export type ServiceCategory = typeof SERVICE_CATEGORIES[number]

// Professional Schemas
export const professionalSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos').max(15, 'Telefone muito longo').optional().or(z.literal('')),
  specialties: z.array(z.string()).min(1, 'Pelo menos uma especialidade é obrigatória'),
  color: z.string().min(1, 'Cor de identificação é obrigatória'),
  isActive: z.boolean().default(true),
  workSchedule: z.object({
    monday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    tuesday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    wednesday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    thursday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    friday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    saturday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(true)
    }),
    sunday: z.object({
      start: z.string().optional(),
      end: z.string().optional(),
      isWorking: z.boolean().default(false)
    })
  }),
  notes: z.string().max(500, 'Observações muito longas').optional().or(z.literal('')),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type Professional = z.infer<typeof professionalSchema>

export const professionalFormSchema = professionalSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type ProfessionalFormData = z.infer<typeof professionalFormSchema>

// Professional Specialties
export const PROFESSIONAL_SPECIALTIES = [
  'Corte Feminino',
  'Corte Masculino',
  'Coloração',
  'Tratamentos Capilares',
  'Escovas',
  'Manicure',
  'Pedicure',
  'Depilação',
  'Maquiagem',
  'Estética Facial',
  'Massagem',
  'Outros'
] as const

export type ProfessionalSpecialty = typeof PROFESSIONAL_SPECIALTIES[number]

// Professional Colors
export const PROFESSIONAL_COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#8B5CF6', // Purple
  '#F97316', // Orange
  '#EC4899', // Pink
  '#6B7280', // Gray
  '#84CC16', // Lime
  '#06B6D4'  // Cyan
] as const

export type ProfessionalColor = typeof PROFESSIONAL_COLORS[number]

// Appointment Schemas
export const appointmentSchema = z.object({
  id: z.string().optional(),
  clientId: z.string().min(1, 'Cliente é obrigatório'),
  serviceId: z.string().min(1, 'Serviço é obrigatório'),
  professionalId: z.string().min(1, 'Profissional é obrigatório'),
  date: z.string().min(1, 'Data é obrigatória'),
  startTime: z.string().min(1, 'Horário de início é obrigatório'),
  endTime: z.string().min(1, 'Horário de fim é obrigatório'),
  status: z.enum(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']).default('scheduled'),
  notes: z.string().max(500, 'Observações muito longas').optional().or(z.literal('')),
  price: z.number().min(0, 'Preço deve ser maior ou igual a zero'),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  // Relações com outras entidades
  client: z.object({
    name: z.string(),
    email: z.string().optional(),
    phone: z.string().optional()
  }).optional(),
  service: z.object({
    name: z.string(),
    price: z.number(),
    duration: z.number()
  }).optional(),
  professional: z.object({
    name: z.string(),
    color: z.string()
  }).optional()
})

export type Appointment = z.infer<typeof appointmentSchema>

export const appointmentFormSchema = appointmentSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type AppointmentFormData = z.infer<typeof appointmentFormSchema>

// Appointment Status Options
export const APPOINTMENT_STATUS = [
  { value: 'scheduled', label: 'Agendado', color: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Confirmado', color: 'bg-green-100 text-green-800' },
  { value: 'completed', label: 'Realizado', color: 'bg-purple-100 text-purple-800' },
  { value: 'cancelled', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  { value: 'no_show', label: 'Não Compareceu', color: 'bg-gray-100 text-gray-800' }
] as const

export type AppointmentStatus = typeof APPOINTMENT_STATUS[number]['value']

// Time Slots (30-minute intervals)
export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'
] as const

export type TimeSlot = typeof TIME_SLOTS[number]

// Payment Schemas
export const paymentSchema = z.object({
  id: z.string().optional(),
  appointmentId: z.string().min(1, 'Agendamento é obrigatório'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  paymentMethod: z.string().min(1, 'Forma de pagamento é obrigatória'),
  status: z.enum(['pending', 'paid', 'cancelled', 'refunded']).default('pending'),
  paidAt: z.string().optional(),
  notes: z.string().max(500, 'Observações muito longas').optional().or(z.literal('')),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type Payment = z.infer<typeof paymentSchema>

export const paymentFormSchema = paymentSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type PaymentFormData = z.infer<typeof paymentFormSchema>

// Payment Status Options
export const PAYMENT_STATUS = [
  { value: 'pending', label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'paid', label: 'Pago', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  { value: 'refunded', label: 'Reembolsado', color: 'bg-gray-100 text-gray-800' }
] as const

export type PaymentStatus = typeof PAYMENT_STATUS[number]['value']

// Payment Methods
export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Dinheiro', icon: '💵' },
  { value: 'credit_card', label: 'Cartão de Crédito', icon: '💳' },
  { value: 'debit_card', label: 'Cartão de Débito', icon: '💳' },
  { value: 'pix', label: 'PIX', icon: '📱' },
  { value: 'transfer', label: 'Transferência', icon: '🏦' },
  { value: 'other', label: 'Outros', icon: '📄' }
] as const

export type PaymentMethod = typeof PAYMENT_METHODS[number]['value']

// RBAC Schemas
export const userRoleSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  role: z.enum(['admin', 'professional', 'reception']),
  isActive: z.boolean().default(true),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type UserRole = z.infer<typeof userRoleSchema>

export const userRoleFormSchema = userRoleSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type UserRoleFormData = z.infer<typeof userRoleFormSchema>

// User Roles
export const USER_ROLES = [
  { value: 'admin', label: 'Administrador', color: 'bg-red-100 text-red-800', icon: '👑' },
  { value: 'professional', label: 'Profissional', color: 'bg-blue-100 text-blue-800', icon: '💇‍♀️' },
  { value: 'reception', label: 'Recepção', color: 'bg-green-100 text-green-800', icon: '📞' }
] as const

export type UserRoleType = typeof USER_ROLES[number]['value']

// Permissions by Role
export const ROLE_PERMISSIONS = {
  admin: {
    canManageUsers: true,
    canManageServices: true,
    canManageProfessionals: true,
    canManageAppointments: true,
    canManagePayments: true,
    canViewReports: true,
    canManageSettings: true,
    canViewAllData: true
  },
  professional: {
    canManageUsers: false,
    canManageServices: false,
    canManageProfessionals: false,
    canManageAppointments: true,
    canManagePayments: false,
    canViewReports: false,
    canManageSettings: false,
    canViewAllData: false
  },
  reception: {
    canManageUsers: false,
    canManageServices: false,
    canManageProfessionals: false,
    canManageAppointments: true,
    canManagePayments: true,
    canViewReports: false,
    canManageSettings: false,
    canViewAllData: false
  }
} as const

// Configurações do Salão
export const salonConfigSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Nome do salão é obrigatório'),
  address: z.string().min(1, 'Endereço é obrigatório'),
  phone: z.string().min(1, 'Telefone é obrigatório'),
  email: z.string().email('Email inválido'),
  cnpj: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  description: z.string().optional(),
  logo: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type SalonConfig = z.infer<typeof salonConfigSchema>

export const salonConfigFormSchema = salonConfigSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type SalonConfigFormData = z.infer<typeof salonConfigFormSchema>

// Horário de Funcionamento
export const businessHoursSchema = z.object({
  id: z.string().optional(),
  dayOfWeek: z.number().min(0).max(6), // 0 = Domingo, 6 = Sábado
  isOpen: z.boolean(),
  openTime: z.string().optional(),
  closeTime: z.string().optional(),
  breakStart: z.string().optional(),
  breakEnd: z.string().optional()
})

export type BusinessHours = z.infer<typeof businessHoursSchema>

// Configurações de Agenda
export const agendaConfigSchema = z.object({
  id: z.string().optional(),
  defaultDuration: z.number().min(15).max(480), // em minutos
  timeSlotInterval: z.number().min(15).max(120), // em minutos
  maxAdvanceBooking: z.number().min(1).max(365), // em dias
  allowSameDayBooking: z.boolean(),
  allowOnlineBooking: z.boolean(),
  requireConfirmation: z.boolean(),
  autoConfirm: z.boolean(),
  reminderHours: z.number().min(1).max(72), // horas antes do agendamento
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type AgendaConfig = z.infer<typeof agendaConfigSchema>

export const agendaConfigFormSchema = agendaConfigSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type AgendaConfigFormData = z.infer<typeof agendaConfigFormSchema>

// Configurações de Pagamento
export const paymentConfigSchema = z.object({
  id: z.string().optional(),
  acceptCash: z.boolean(),
  acceptCreditCard: z.boolean(),
  acceptDebitCard: z.boolean(),
  acceptPix: z.boolean(),
  acceptTransfer: z.boolean(),
  requireAdvancePayment: z.boolean(),
  advancePaymentPercentage: z.number().min(0).max(100),
  allowInstallments: z.boolean(),
  maxInstallments: z.number().min(1).max(12),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type PaymentConfig = z.infer<typeof paymentConfigSchema>

export const paymentConfigFormSchema = paymentConfigSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type PaymentConfigFormData = z.infer<typeof paymentConfigFormSchema>

// Configurações de Notificações
export const notificationConfigSchema = z.object({
  id: z.string().optional(),
  emailNotifications: z.boolean(),
  smsNotifications: z.boolean(),
  whatsappNotifications: z.boolean(),
  appointmentReminders: z.boolean(),
  paymentReminders: z.boolean(),
  marketingNotifications: z.boolean(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
})

export type NotificationConfig = z.infer<typeof notificationConfigSchema>

export const notificationConfigFormSchema = notificationConfigSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
})

export type NotificationConfigFormData = z.infer<typeof notificationConfigFormSchema>
