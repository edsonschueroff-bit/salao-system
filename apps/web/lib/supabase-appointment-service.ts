import { supabase } from './supabase'

export interface Appointment {
  id: string
  clientId: string
  serviceId: string
  professionalId: string
  date: string
  startTime: string
  endTime: string
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  price: number
  createdAt: string
  updatedAt: string
  // Relacionamentos
  client?: {
    name: string
    email: string
    phone?: string
  }
  service?: {
    name: string
    price: number
    duration: number
  }
  professional?: {
    name: string
    color?: string
  }
}

export interface AppointmentFormData {
  clientId: string
  serviceId: string
  professionalId: string
  date: string
  startTime: string
  endTime: string
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  price: number
}

// Helper function para mapear dados do Supabase para interface Appointment
const mapAppointmentData = (data: any): Appointment => ({
  id: data.id,
  clientId: data.client_id,
  serviceId: data.service_id,
  professionalId: data.professional_id,
  date: data.date,
  startTime: data.start_time,
  endTime: data.end_time,
  status: data.status,
  notes: data.notes,
  price: data.price,
  createdAt: data.created_at,
  updatedAt: data.updated_at,
  client: data.client,
  service: data.service,
  professional: data.professional
})

export class SupabaseAppointmentService {
  static async getAllAppointments(): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments_new')
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .order('date', { ascending: false })
      .order('start_time', { ascending: false })

    if (error) {
      console.error('Error fetching appointments:', error)
      throw new Error('Erro ao buscar agendamentos')
    }

    return (data || []).map(mapAppointmentData)
  }

  static async getAppointmentById(id: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments_new')
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching appointment:', error)
      return null
    }

    return mapAppointmentData(data)
  }

  static async createAppointment(appointmentData: AppointmentFormData): Promise<Appointment> {
    try {
      const { data, error } = await supabase
        .from('appointments_new')
        .insert({
          client_id: appointmentData.clientId,
          service_id: appointmentData.serviceId,
          professional_id: appointmentData.professionalId,
          date: appointmentData.date,
          start_time: appointmentData.startTime,
          end_time: appointmentData.endTime,
          status: appointmentData.status,
          notes: appointmentData.notes,
          price: appointmentData.price
        })
        .select(`
          id,
          client_id,
          service_id,
          professional_id,
          date,
          start_time,
          end_time,
          status,
          notes,
          price,
          created_at,
          updated_at,
          client:users_new!fk_appointments_new_client(name, email),
          service:services_new!fk_appointments_new_service(name, price, duration),
          professional:users_new!fk_appointments_new_professional(name)
        `)
        .single()

      if (error) {
        console.error('Error creating appointment:', error)
        throw new Error(`Erro ao criar agendamento: ${error.message}`)
      }

      return mapAppointmentData(data)
    } catch (error) {
      console.error('Exception ao criar agendamento:', error)
      throw error
    }
  }

  static async updateAppointment(id: string, appointmentData: AppointmentFormData): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments_new')
      .update({
        client_id: appointmentData.clientId,
        service_id: appointmentData.serviceId,
        professional_id: appointmentData.professionalId,
        date: appointmentData.date,
        start_time: appointmentData.startTime,
        end_time: appointmentData.endTime,
        status: appointmentData.status,
        notes: appointmentData.notes,
        price: appointmentData.price,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .single()

    if (error) {
      console.error('Error updating appointment:', error)
      throw new Error('Erro ao atualizar agendamento')
    }

    return mapAppointmentData(data)
  }

  static async deleteAppointment(id: string): Promise<void> {
    const { error } = await supabase
      .from('appointments_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting appointment:', error)
      throw new Error('Erro ao excluir agendamento')
    }
  }

  static async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments_new')
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .eq('date', date)
      .order('start_time')

    if (error) {
      console.error('Error fetching appointments by date:', error)
      throw new Error('Erro ao buscar agendamentos por data')
    }

    return (data || []).map(mapAppointmentData)
  }

  static async getAppointmentsByProfessional(professionalId: string, date?: string): Promise<Appointment[]> {
    let query = supabase
      .from('appointments_new')
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .eq('professional_id', professionalId)

    if (date) {
      query = query.eq('date', date)
    }

    const { data, error } = await query.order('date').order('start_time')

    if (error) {
      console.error('Error fetching appointments by professional:', error)
      throw new Error('Erro ao buscar agendamentos por profissional')
    }

    return (data || []).map(mapAppointmentData)
  }

  static async getAppointmentsByClient(clientId: string): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments_new')
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .eq('client_id', clientId)
      .order('date', { ascending: false })
      .order('start_time', { ascending: false })

    if (error) {
      console.error('Error fetching appointments by client:', error)
      throw new Error('Erro ao buscar agendamentos por cliente')
    }

    return (data || []).map(mapAppointmentData)
  }

  static async checkConflicts(professionalId: string, date: string, startTime: string, endTime: string, excludeId?: string): Promise<boolean> {
    let query = supabase
      .from('appointments_new')
      .select('id')
      .eq('professional_id', professionalId)
      .eq('date', date)
      .or(`start_time.lt.${endTime},end_time.gt.${startTime}`)

    if (excludeId) {
      query = query.neq('id', excludeId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error checking conflicts:', error)
      throw new Error('Erro ao verificar conflitos')
    }

    return (data?.length || 0) > 0
  }

  static async getAvailableTimeSlots(professionalId: string, date: string, serviceDuration: number): Promise<string[]> {
    const dayOfWeekNumber = new Date(date).getDay()
    
    // Converter número para string do dia da semana
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const dayOfWeek = dayNames[dayOfWeekNumber]
    
    try {
      // Executar todas as consultas em paralelo para melhor performance
      const [businessHoursResult, professionalScheduleResult, appointmentsResult] = await Promise.all([
        supabase
          .from('business_hours_new')
          .select('is_open, open_time, close_time, break_start, break_end')
          .eq('day_of_week', dayOfWeek)
          .single(),
        supabase
          .from('professional_schedules_new')
          .select('start_time, end_time')
          .eq('professional_id', professionalId)
          .eq('day_of_week', dayOfWeek)
          .eq('is_working', true)
          .single(),
        supabase
          .from('appointments_new')
          .select('start_time, end_time')
          .eq('professional_id', professionalId)
          .eq('date', date)
          .order('start_time')
      ])

      // Verificar se o salão está aberto
      if (businessHoursResult.error || !businessHoursResult.data || !businessHoursResult.data.is_open) {
        return []
      }

      const businessHours = businessHoursResult.data
      const professionalSchedule = professionalScheduleResult.data
      const appointments = appointmentsResult.data || []

      // Definir horário de trabalho (profissional ou salão como fallback)
      let workStartTime: string
      let workEndTime: string

      if (professionalSchedule && !professionalScheduleResult.error) {
        workStartTime = professionalSchedule.start_time
        workEndTime = professionalSchedule.end_time
      } else {
        workStartTime = businessHours.open_time
        workEndTime = businessHours.close_time
      }

      // Ajustar horários para respeitar o funcionamento do salão
      const salonStart = businessHours.open_time
      const salonEnd = businessHours.close_time

      const effectiveStartTime = workStartTime > salonStart ? workStartTime : salonStart
      const effectiveEndTime = workEndTime < salonEnd ? workEndTime : salonEnd

      // Gerar slots disponíveis
      const slots: string[] = []
      const interval = 30 // 30 minutos
      const startTime = new Date(`2000-01-01T${effectiveStartTime}`)
      const endTime = new Date(`2000-01-01T${effectiveEndTime}`)

      for (let time = new Date(startTime); time < endTime; time.setMinutes(time.getMinutes() + interval)) {
        const slotStart = time.toTimeString().slice(0, 5)
        const slotEnd = new Date(time.getTime() + serviceDuration * 60000).toTimeString().slice(0, 5)

        // Verificar se o slot cabe no horário efetivo
        if (slotEnd <= effectiveEndTime) {
          // Verificar se não está no intervalo de almoço
          const isInBreak = businessHours.break_start && businessHours.break_end && 
            slotStart < businessHours.break_end && slotEnd > businessHours.break_start

          if (!isInBreak) {
            // Verificar se não há conflito com agendamentos existentes
            const hasConflict = appointments.some(appointment => {
              const appStart = appointment.start_time
              const appEnd = appointment.end_time
              return (slotStart < appEnd && slotEnd > appStart)
            })

            if (!hasConflict) {
              slots.push(slotStart)
            }
          }
        }
      }

      return slots
    } catch (error) {
      console.error('Error getting available time slots:', error)
      return []
    }
  }

  static async updateAppointmentStatus(id: string, status: string): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments_new')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        client_id,
        service_id,
        professional_id,
        date,
        start_time,
        end_time,
        status,
        notes,
        price,
        created_at,
        updated_at,
        client:users_new!fk_appointments_new_client(name, email),
        service:services_new!fk_appointments_new_service(name, price, duration),
        professional:users_new!fk_appointments_new_professional(name)
      `)
      .single()

    if (error) {
      console.error('Error updating appointment status:', error)
      throw new Error('Erro ao atualizar status do agendamento')
    }

    return mapAppointmentData(data)
  }
}
