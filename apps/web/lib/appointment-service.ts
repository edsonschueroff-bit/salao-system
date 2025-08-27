import { Appointment, AppointmentFormData } from './schemas'
import { ClientService } from './client-service'
import { ServiceService } from './service-service'
import { ProfessionalService } from './professional-service'

const STORAGE_KEY = 'salon-appointments'

// Mock data inicial
const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    clientId: '1',
    serviceId: '1',
    professionalId: '1',
    date: '2024-01-20',
    startTime: '10:00',
    endTime: '11:00',
    status: 'confirmed',
    notes: 'Cliente preferência por produtos sem parabenos',
    price: 80.00,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: '2',
    clientId: '2',
    serviceId: '2',
    professionalId: '2',
    date: '2024-01-20',
    startTime: '14:00',
    endTime: '15:30',
    status: 'scheduled',
    notes: '',
    price: 120.00,
    createdAt: '2024-01-16',
    updatedAt: '2024-01-16'
  },
  {
    id: '3',
    clientId: '3',
    serviceId: '3',
    professionalId: '1',
    date: '2024-01-21',
    startTime: '09:00',
    endTime: '10:00',
    status: 'scheduled',
    notes: 'Primeira vez no salão',
    price: 60.00,
    createdAt: '2024-01-17',
    updatedAt: '2024-01-17'
  }
]

// Funções auxiliares
function getAppointmentsFromStorage(): Appointment[] {
  if (typeof window === 'undefined') return INITIAL_APPOINTMENTS
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_APPOINTMENTS))
    return INITIAL_APPOINTMENTS
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return INITIAL_APPOINTMENTS
  }
}

function saveAppointmentsToStorage(appointments: Appointment[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments))
}

function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Função para calcular horário de fim baseado no serviço
function calculateEndTime(startTime: string, serviceDuration: number): string {
  const [hours, minutes] = startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(hours, minutes, 0, 0)
  
  const endDate = new Date(startDate.getTime() + serviceDuration * 60 * 1000)
  return endDate.toTimeString().slice(0, 5)
}

// Função para verificar conflitos de horário
function hasTimeConflict(
  appointments: Appointment[],
  professionalId: string,
  date: string,
  startTime: string,
  endTime: string,
  excludeId?: string
): boolean {
  return appointments.some(appointment => {
    if (appointment.id === excludeId) return false
    if (appointment.professionalId !== professionalId) return false
    if (appointment.date !== date) return false
    if (appointment.status === 'cancelled') return false
    
    const existingStart = appointment.startTime
    const existingEnd = appointment.endTime
    
    // Verifica se há sobreposição de horários
    return (
      (startTime >= existingStart && startTime < existingEnd) ||
      (endTime > existingStart && endTime <= existingEnd) ||
      (startTime <= existingStart && endTime >= existingEnd)
    )
  })
}

export class AppointmentService {
  static async getAll(): Promise<Appointment[]> {
    await delay()
    return getAppointmentsFromStorage()
  }

  static async getById(id: string): Promise<Appointment | null> {
    await delay()
    const appointments = getAppointmentsFromStorage()
    return appointments.find(appointment => appointment.id === id) || null
  }

  static async create(data: AppointmentFormData): Promise<Appointment> {
    await delay()
    
    const appointments = getAppointmentsFromStorage()
    
    // Verificar conflitos de horário
    if (hasTimeConflict(appointments, data.professionalId, data.date, data.startTime, data.endTime)) {
      throw new Error('Conflito de horário: profissional já possui agendamento neste horário')
    }
    
    const newAppointment: Appointment = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    appointments.push(newAppointment)
    saveAppointmentsToStorage(appointments)
    
    return newAppointment
  }

  static async update(id: string, data: AppointmentFormData): Promise<Appointment | null> {
    await delay()
    
    const appointments = getAppointmentsFromStorage()
    const index = appointments.findIndex(appointment => appointment.id === id)
    
    if (index === -1) return null
    
    // Verificar conflitos de horário (excluindo o próprio agendamento)
    if (hasTimeConflict(appointments, data.professionalId, data.date, data.startTime, data.endTime, id)) {
      throw new Error('Conflito de horário: profissional já possui agendamento neste horário')
    }
    
    const updatedAppointment: Appointment = {
      ...appointments[index],
      ...data,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    appointments[index] = updatedAppointment
    saveAppointmentsToStorage(appointments)
    
    return updatedAppointment
  }

  static async delete(id: string): Promise<boolean> {
    await delay()
    
    const appointments = getAppointmentsFromStorage()
    const filtered = appointments.filter(appointment => appointment.id !== id)
    
    if (filtered.length === appointments.length) return false
    
    saveAppointmentsToStorage(filtered)
    return true
  }

  static async getByDate(date: string): Promise<Appointment[]> {
    await delay()
    const appointments = getAppointmentsFromStorage()
    return appointments.filter(appointment => appointment.date === date)
  }

  static async getByProfessional(professionalId: string, date?: string): Promise<Appointment[]> {
    await delay()
    const appointments = getAppointmentsFromStorage()
    let filtered = appointments.filter(appointment => appointment.professionalId === professionalId)
    
    if (date) {
      filtered = filtered.filter(appointment => appointment.date === date)
    }
    
    return filtered
  }

  static async getByClient(clientId: string): Promise<Appointment[]> {
    await delay()
    const appointments = getAppointmentsFromStorage()
    return appointments.filter(appointment => appointment.clientId === clientId)
  }

  static async updateStatus(id: string, status: string): Promise<Appointment | null> {
    await delay()
    
    const appointments = getAppointmentsFromStorage()
    const index = appointments.findIndex(appointment => appointment.id === id)
    
    if (index === -1) return null
    
    appointments[index] = {
      ...appointments[index],
      status: status as any,
      updatedAt: new Date().toISOString().split('T')[0]
    }
    
    saveAppointmentsToStorage(appointments)
    return appointments[index]
  }

  static async getAvailableSlots(professionalId: string, date: string): Promise<string[]> {
    await delay()
    
    const appointments = getAppointmentsFromStorage()
    const professionalAppointments = appointments.filter(
      appointment => appointment.professionalId === professionalId && 
                    appointment.date === date &&
                    appointment.status !== 'cancelled'
    )
    
    const busySlots = new Set<string>()
    professionalAppointments.forEach(appointment => {
      let currentTime = appointment.startTime
      while (currentTime < appointment.endTime) {
        busySlots.add(currentTime)
        // Incrementa 30 minutos
        const [hours, minutes] = currentTime.split(':').map(Number)
        const nextTime = new Date()
        nextTime.setHours(hours, minutes + 30, 0, 0)
        currentTime = nextTime.toTimeString().slice(0, 5)
      }
    })
    
    const { TIME_SLOTS } = await import('./schemas')
    return TIME_SLOTS.filter(slot => !busySlots.has(slot))
  }

  static async getAppointmentDetails(id: string): Promise<{
    appointment: Appointment;
    client: any;
    service: any;
    professional: any;
  } | null> {
    await delay()
    
    const appointment = await this.getById(id)
    if (!appointment) return null
    
    const [client, service, professional] = await Promise.all([
      ClientService.getById(appointment.clientId),
      ServiceService.getById(appointment.serviceId),
      ProfessionalService.getById(appointment.professionalId)
    ])
    
    return {
      appointment,
      client,
      service,
      professional
    }
  }

  static async reset(): Promise<void> {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
  }
}




