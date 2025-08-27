import { supabase } from './supabase'
import { Payment, PaymentFormData } from './schemas'

export class SupabasePaymentService {
  static async getAllPayments(): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments:', error)
      throw error
    }

    return data || []
  }

  static async getPaymentById(id: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching payment:', error)
      return null
    }

    return data
  }

  static async createPayment(paymentData: PaymentFormData): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .insert({
        appointment_id: paymentData.appointmentId,
        amount: paymentData.amount,
        payment_method: paymentData.paymentMethod,
        status: paymentData.status,
        payment_date: paymentData.paidAt ? new Date(paymentData.paidAt).toISOString() : null,
        notes: paymentData.notes
      })
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .single()

    if (error) {
      console.error('Error creating payment:', error)
      throw error
    }

    return data
  }

  static async updatePayment(id: string, paymentData: PaymentFormData): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        appointment_id: paymentData.appointmentId,
        amount: paymentData.amount,
        payment_method: paymentData.paymentMethod,
        status: paymentData.status,
        payment_date: paymentData.paidAt ? new Date(paymentData.paidAt).toISOString() : null,
        notes: paymentData.notes,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .single()

    if (error) {
      console.error('Error updating payment:', error)
      throw error
    }

    return data
  }

  static async deletePayment(id: string): Promise<void> {
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting payment:', error)
      throw error
    }
  }

  static async getPaymentsByDate(date: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .eq('appointment.date', date)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments by date:', error)
      throw error
    }

    return data || []
  }

  static async getPaymentsByStatus(status: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .eq('status', status)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments by status:', error)
      throw error
    }

    return data || []
  }

  static async getPaymentsByMethod(method: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .eq('payment_method', method)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching payments by method:', error)
      throw error
    }

    return data || []
  }

  static async updatePaymentStatus(id: string, status: string): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status,
        payment_date: status === 'paid' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        appointment:appointments(
          date,
          start_time,
          client:clients(name),
          service:services(name, price),
          professional:professionals(name)
        )
      `)
      .single()

    if (error) {
      console.error('Error updating payment status:', error)
      throw error
    }

    return data
  }

  static async getUnpaidAppointments(): Promise<any[]> {
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        *,
        client:clients(name, email, phone),
        service:services(name, price, duration),
        professional:professionals(name, color),
        payments(id)
      `)
      .not('payments.id', 'is', null)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching unpaid appointments:', error)
      throw error
    }

    // Filtrar apenas agendamentos sem pagamentos
    return (data || []).filter(appointment => appointment.payments.length === 0)
  }

  static async getDailyRevenue(date: string): Promise<{
    total: number
    paid: number
    pending: number
  }> {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        amount,
        status,
        appointment:appointments(date)
      `)
      .eq('appointment.date', date)

    if (error) {
      console.error('Error fetching daily revenue:', error)
      throw error
    }

    const payments = data || []
    const total = payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
    const paid = payments
      .filter(payment => payment.status === 'paid')
      .reduce((sum, payment) => sum + Number(payment.amount), 0)
    const pending = total - paid

    return { total, paid, pending }
  }
}




