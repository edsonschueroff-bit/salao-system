import { Payment, PaymentFormData } from './schemas'
import { AppointmentService } from './appointment-service'

const STORAGE_KEY = 'salon-payments'

// Mock data inicial
const INITIAL_PAYMENTS: Payment[] = [
  {
    id: '1',
    appointmentId: '1',
    amount: 80.00,
    paymentMethod: 'credit_card',
    status: 'paid',
    paidAt: '2024-01-20T10:30:00',
    notes: 'Pagamento realizado no local',
    createdAt: '2024-01-20T10:00:00',
    updatedAt: '2024-01-20T10:30:00'
  },
  {
    id: '2',
    appointmentId: '2',
    amount: 120.00,
    paymentMethod: 'pix',
    status: 'pending',
    notes: 'Aguardando confirmação PIX',
    createdAt: '2024-01-20T14:00:00',
    updatedAt: '2024-01-20T14:00:00'
  },
  {
    id: '3',
    appointmentId: '3',
    amount: 60.00,
    paymentMethod: 'cash',
    status: 'paid',
    paidAt: '2024-01-21T09:30:00',
    notes: '',
    createdAt: '2024-01-21T09:00:00',
    updatedAt: '2024-01-21T09:30:00'
  }
]

// Funções auxiliares
function getPaymentsFromStorage(): Payment[] {
  if (typeof window === 'undefined') return INITIAL_PAYMENTS
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PAYMENTS))
    return INITIAL_PAYMENTS
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return INITIAL_PAYMENTS
  }
}

function savePaymentsToStorage(payments: Payment[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
}

function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class PaymentService {
  static async getAll(): Promise<Payment[]> {
    await delay()
    return getPaymentsFromStorage()
  }

  static async getById(id: string): Promise<Payment | null> {
    await delay()
    const payments = getPaymentsFromStorage()
    return payments.find(payment => payment.id === id) || null
  }

  static async create(data: PaymentFormData): Promise<Payment> {
    await delay()
    
    const payments = getPaymentsFromStorage()
    
    // Verificar se já existe pagamento para este agendamento
    const existingPayment = payments.find(p => p.appointmentId === data.appointmentId)
    if (existingPayment) {
      throw new Error('Já existe um pagamento para este agendamento')
    }
    
    const newPayment: Payment = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    // Se o status for 'paid', definir paidAt
    if (newPayment.status === 'paid') {
      newPayment.paidAt = new Date().toISOString()
    }
    
    payments.push(newPayment)
    savePaymentsToStorage(payments)
    
    return newPayment
  }

  static async update(id: string, data: PaymentFormData): Promise<Payment | null> {
    await delay()
    
    const payments = getPaymentsFromStorage()
    const index = payments.findIndex(payment => payment.id === id)
    
    if (index === -1) return null
    
    const updatedPayment: Payment = {
      ...payments[index],
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    // Se o status mudou para 'paid', definir paidAt
    if (updatedPayment.status === 'paid' && !updatedPayment.paidAt) {
      updatedPayment.paidAt = new Date().toISOString()
    }
    
    payments[index] = updatedPayment
    savePaymentsToStorage(payments)
    
    return updatedPayment
  }

  static async delete(id: string): Promise<boolean> {
    await delay()
    
    const payments = getPaymentsFromStorage()
    const filtered = payments.filter(payment => payment.id !== id)
    
    if (filtered.length === payments.length) return false
    
    savePaymentsToStorage(filtered)
    return true
  }

  static async getByAppointment(appointmentId: string): Promise<Payment | null> {
    await delay()
    const payments = getPaymentsFromStorage()
    return payments.find(payment => payment.appointmentId === appointmentId) || null
  }

  static async getByDate(date: string): Promise<Payment[]> {
    await delay()
    const payments = getPaymentsFromStorage()
    return payments.filter(payment => {
      const paymentDate = payment.createdAt?.split('T')[0]
      return paymentDate === date
    })
  }

  static async getByStatus(status: string): Promise<Payment[]> {
    await delay()
    const payments = getPaymentsFromStorage()
    return payments.filter(payment => payment.status === status)
  }

  static async updateStatus(id: string, status: string): Promise<Payment | null> {
    await delay()
    
    const payments = getPaymentsFromStorage()
    const index = payments.findIndex(payment => payment.id === id)
    
    if (index === -1) return null
    
    const updatedPayment = {
      ...payments[index],
      status: status as any,
      updatedAt: new Date().toISOString()
    }
    
    // Se o status mudou para 'paid', definir paidAt
    if (updatedPayment.status === 'paid' && !updatedPayment.paidAt) {
      updatedPayment.paidAt = new Date().toISOString()
    }
    
    payments[index] = updatedPayment
    savePaymentsToStorage(payments)
    
    return updatedPayment
  }

  static async getPaymentDetails(id: string): Promise<{
    payment: Payment;
    appointment: any;
  } | null> {
    await delay()
    
    const payment = await this.getById(id)
    if (!payment) return null
    
    const appointment = await AppointmentService.getById(payment.appointmentId)
    
    return {
      payment,
      appointment
    }
  }

  static async getDailyRevenue(date: string): Promise<{
    total: number;
    paid: number;
    pending: number;
    count: number;
  }> {
    await delay()
    
    const payments = await this.getByDate(date)
    
    const total = payments.reduce((sum, payment) => sum + payment.amount, 0)
    const paid = payments
      .filter(payment => payment.status === 'paid')
      .reduce((sum, payment) => sum + payment.amount, 0)
    const pending = payments
      .filter(payment => payment.status === 'pending')
      .reduce((sum, payment) => sum + payment.amount, 0)
    
    return {
      total,
      paid,
      pending,
      count: payments.length
    }
  }

  static async getRevenueByMethod(date: string): Promise<{
    method: string;
    amount: number;
    count: number;
  }[]> {
    await delay()
    
    const payments = await this.getByDate(date)
    const paidPayments = payments.filter(p => p.status === 'paid')
    
    const revenueByMethod = paidPayments.reduce((acc, payment) => {
      const method = payment.paymentMethod
      if (!acc[method]) {
        acc[method] = { method, amount: 0, count: 0 }
      }
      acc[method].amount += payment.amount
      acc[method].count += 1
      return acc
    }, {} as Record<string, { method: string; amount: number; count: number }>)
    
    return Object.values(revenueByMethod)
  }

  static async getUnpaidAppointments(): Promise<any[]> {
    try {
      // Buscar todos os agendamentos
      const appointments = await AppointmentService.getAll()
      
      // Buscar todos os pagamentos
      const payments = await this.getAll()
      
      // IDs de agendamentos que já foram pagos
      const paidAppointmentIds = new Set(payments.map(payment => payment.appointmentId))
      
      // Retornar apenas agendamentos não pagos
      return appointments.filter(appointment => appointment.id && !paidAppointmentIds.has(appointment.id))
    } catch (error) {
      console.error('Error fetching unpaid appointments:', error)
      throw new Error('Erro ao buscar agendamentos não pagos')
    }
  }

  static async reset(): Promise<void> {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
  }
}
