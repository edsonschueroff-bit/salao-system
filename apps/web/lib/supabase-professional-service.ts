import { supabase } from './supabase'
import { Professional, ProfessionalFormData } from './schemas'

export class SupabaseProfessionalService {
  static async getAllProfessionals(): Promise<Professional[]> {
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        id,
        name,
        email,
        phone,
        specialties,
        color,
        is_active,
        created_at,
        updated_at,
        schedules:professional_schedules(
          id,
          day_of_week,
          start_time,
          end_time,
          is_working
        )
      `)
      .order('name')

    if (error) {
      console.error('Error fetching professionals:', error)
      throw error
    }
    


    // Transformar os dados para incluir workSchedule no formato esperado
    return (data || []).map(professional => {
      const workSchedule = {
        monday: { start: '', end: '', isWorking: false },
        tuesday: { start: '', end: '', isWorking: false },
        wednesday: { start: '', end: '', isWorking: false },
        thursday: { start: '', end: '', isWorking: false },
        friday: { start: '', end: '', isWorking: false },
        saturday: { start: '', end: '', isWorking: false },
        sunday: { start: '', end: '', isWorking: false }
      }

      // Mapear os horários do banco para o formato esperado
      if (professional.schedules) {
        professional.schedules.forEach((schedule: any) => {
          const dayName = this.getDayName(schedule.day_of_week)
          if (dayName && workSchedule[dayName as keyof typeof workSchedule]) {
            workSchedule[dayName as keyof typeof workSchedule] = {
              start: schedule.start_time || '',
              end: schedule.end_time || '',
              isWorking: schedule.is_working || false
            }
          }
        })
      }

      return {
        id: professional.id,
        name: professional.name,
        email: professional.email,
        phone: professional.phone,
        specialties: professional.specialties || [],
        color: professional.color,
        isActive: professional.is_active,
        workSchedule,
        notes: '',
        createdAt: professional.created_at,
        updatedAt: professional.updated_at
      }
    })
  }

  static async getProfessionalById(id: string): Promise<Professional | null> {
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        id,
        name,
        email,
        phone,
        specialties,
        color,
        is_active,
        created_at,
        updated_at,
        schedules:professional_schedules(
          id,
          day_of_week,
          start_time,
          end_time,
          is_working
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching professional:', error)
      return null
    }

    if (!data) return null

    // Transformar os dados para incluir workSchedule no formato esperado
    const workSchedule = {
      monday: { start: '', end: '', isWorking: false },
      tuesday: { start: '', end: '', isWorking: false },
      wednesday: { start: '', end: '', isWorking: false },
      thursday: { start: '', end: '', isWorking: false },
      friday: { start: '', end: '', isWorking: false },
      saturday: { start: '', end: '', isWorking: false },
      sunday: { start: '', end: '', isWorking: false }
    }

    // Mapear os horários do banco para o formato esperado
    if (data.schedules) {
      data.schedules.forEach((schedule: any) => {
        const dayName = this.getDayName(schedule.day_of_week)
        if (dayName && workSchedule[dayName as keyof typeof workSchedule]) {
          workSchedule[dayName as keyof typeof workSchedule] = {
            start: schedule.start_time || '',
            end: schedule.end_time || '',
            isWorking: schedule.is_working || false
          }
        }
      })
    }

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      specialties: data.specialties || [],
      color: data.color,
      isActive: data.is_active,
      workSchedule,
      notes: '',
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async createProfessional(professionalData: ProfessionalFormData): Promise<Professional> {
    try {
      // Primeiro, criar o profissional
      const { data: professional, error: professionalError } = await supabase
        .from('professionals')
        .insert({
          name: professionalData.name,
          email: professionalData.email,
          phone: professionalData.phone,
          specialties: professionalData.specialties,
          color: professionalData.color,
          is_active: professionalData.isActive
        })
        .select()
        .single()

      if (professionalError) {
        console.error('Error creating professional:', professionalError)
        throw professionalError
      }

      // Depois, salvar os horários de trabalho
      if (professionalData.workSchedule) {
        await this.updateProfessionalSchedule(professional.id, professionalData.workSchedule)
      }

      // Retornar o profissional com os horários
      const result = await this.getProfessionalById(professional.id)
      if (!result) {
        throw new Error('Erro ao recuperar profissional criado')
      }
      return result
    } catch (error) {
      console.error('Error creating professional:', error)
      throw error
    }
  }

  static async updateProfessional(id: string, professionalData: ProfessionalFormData): Promise<Professional> {
    try {
      // Primeiro, atualizar o profissional
      const { data: professional, error: professionalError } = await supabase
        .from('professionals')
        .update({
          name: professionalData.name,
          email: professionalData.email,
          phone: professionalData.phone,
          specialties: professionalData.specialties,
          color: professionalData.color,
          is_active: professionalData.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (professionalError) {
        console.error('Error updating professional:', professionalError)
        throw professionalError
      }

      // Depois, atualizar os horários de trabalho
      if (professionalData.workSchedule) {
        await this.updateProfessionalSchedule(id, professionalData.workSchedule)
      }

      // Retornar o profissional com os horários
      const result = await this.getProfessionalById(id)
      if (!result) {
        throw new Error('Erro ao recuperar profissional atualizado')
      }
      return result
    } catch (error) {
      console.error('Error updating professional:', error)
      throw error
    }
  }

  static async deleteProfessional(id: string): Promise<void> {
    const { error } = await supabase
      .from('professionals')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting professional:', error)
      throw error
    }
  }

  static async searchProfessionals(query: string): Promise<Professional[]> {
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        *,
        schedules:professional_schedules(*)
      `)
      .or(`name.ilike.%${query}%,email.ilike.%${query}%`)
      .order('name')

    if (error) {
      console.error('Error searching professionals:', error)
      throw error
    }

    // Transformar os dados para incluir workSchedule no formato esperado
    return (data || []).map(professional => {
      const workSchedule = {
        monday: { start: '', end: '', isWorking: false },
        tuesday: { start: '', end: '', isWorking: false },
        wednesday: { start: '', end: '', isWorking: false },
        thursday: { start: '', end: '', isWorking: false },
        friday: { start: '', end: '', isWorking: false },
        saturday: { start: '', end: '', isWorking: false },
        sunday: { start: '', end: '', isWorking: false }
      }

      // Mapear os horários do banco para o formato esperado
      if (professional.schedules) {
        professional.schedules.forEach((schedule: any) => {
          const dayName = this.getDayName(schedule.day_of_week)
          if (dayName && workSchedule[dayName as keyof typeof workSchedule]) {
            workSchedule[dayName as keyof typeof workSchedule] = {
              start: schedule.start_time || '',
              end: schedule.end_time || '',
              isWorking: schedule.is_working || false
            }
          }
        })
      }

      return {
        ...professional,
        workSchedule
      }
    })
  }

  static async getActiveProfessionals(): Promise<Professional[]> {
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        *,
        schedules:professional_schedules(*)
      `)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching active professionals:', error)
      throw error
    }

    // Transformar os dados para incluir workSchedule no formato esperado
    return (data || []).map(professional => {
      const workSchedule = {
        monday: { start: '', end: '', isWorking: false },
        tuesday: { start: '', end: '', isWorking: false },
        wednesday: { start: '', end: '', isWorking: false },
        thursday: { start: '', end: '', isWorking: false },
        friday: { start: '', end: '', isWorking: false },
        saturday: { start: '', end: '', isWorking: false },
        sunday: { start: '', end: '', isWorking: false }
      }

      // Mapear os horários do banco para o formato esperado
      if (professional.schedules) {
        professional.schedules.forEach((schedule: any) => {
          const dayName = this.getDayName(schedule.day_of_week)
          if (dayName && workSchedule[dayName as keyof typeof workSchedule]) {
            workSchedule[dayName as keyof typeof workSchedule] = {
              start: schedule.start_time || '',
              end: schedule.end_time || '',
              isWorking: schedule.is_working || false
            }
          }
        })
      }

      return {
        ...professional,
        workSchedule
      }
    })
  }

  static async getProfessionalsBySpecialty(specialty: string): Promise<Professional[]> {
    const { data, error } = await supabase
      .from('professionals')
      .select(`
        *,
        schedules:professional_schedules(*)
      `)
      .contains('specialties', [specialty])
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching professionals by specialty:', error)
      throw error
    }

    // Transformar os dados para incluir workSchedule no formato esperado
    return (data || []).map(professional => {
      const workSchedule = {
        monday: { start: '', end: '', isWorking: false },
        tuesday: { start: '', end: '', isWorking: false },
        wednesday: { start: '', end: '', isWorking: false },
        thursday: { start: '', end: '', isWorking: false },
        friday: { start: '', end: '', isWorking: false },
        saturday: { start: '', end: '', isWorking: false },
        sunday: { start: '', end: '', isWorking: false }
      }

      // Mapear os horários do banco para o formato esperado
      if (professional.schedules) {
        professional.schedules.forEach((schedule: any) => {
          const dayName = this.getDayName(schedule.day_of_week)
          if (dayName && workSchedule[dayName as keyof typeof workSchedule]) {
            workSchedule[dayName as keyof typeof workSchedule] = {
              start: schedule.start_time || '',
              end: schedule.end_time || '',
              isWorking: schedule.is_working || false
            }
          }
        })
      }

      return {
        ...professional,
        workSchedule
      }
    })
  }

  static async updateProfessionalSchedule(professionalId: string, workSchedule: any): Promise<void> {
    try {
      // Usar UPSERT para atualizar horários existentes ou inserir novos
      const scheduleData = Object.entries(workSchedule).map(([day, schedule]: [string, any]) => ({
        professional_id: professionalId,
        day_of_week: this.getDayNumber(day),
        start_time: schedule.isWorking ? schedule.start : null,
        end_time: schedule.isWorking ? schedule.end : null,
        is_working: schedule.isWorking
      }))

      // Filtrar apenas horários que estão marcados como trabalhando
      const workingSchedules = scheduleData.filter(schedule => schedule.is_working)

      if (workingSchedules.length > 0) {
        const { error: scheduleError } = await supabase
          .from('professional_schedules')
          .upsert(workingSchedules, {
            onConflict: 'professional_id,day_of_week',
            ignoreDuplicates: false
          })

        if (scheduleError) {
          console.error('Error updating professional schedule:', scheduleError)
          throw scheduleError
        }
      }

      // Deletar horários que não estão mais marcados como trabalhando
      const nonWorkingDays = Object.entries(workSchedule)
        .filter(([day, schedule]: [string, any]) => !schedule.isWorking)
        .map(([day, schedule]: [string, any]) => this.getDayNumber(day))

      if (nonWorkingDays.length > 0) {
        const { error: deleteError } = await supabase
          .from('professional_schedules')
          .delete()
          .eq('professional_id', professionalId)
          .in('day_of_week', nonWorkingDays)

        if (deleteError) {
          console.error('Error deleting non-working schedules:', deleteError)
          // Não vamos falhar se a deleção não funcionar
        }
      }
    } catch (error) {
      console.error('Error updating professional schedule:', error)
      throw error
    }
  }

  // Função auxiliar para converter nome do dia da semana para número
  private static getDayNumber(dayName: string): number {
    const days = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6
    }
    return days[dayName as keyof typeof days] || 0
  }

  // Função auxiliar para converter número do dia da semana para nome
  private static getDayName(dayOfWeek: number): string | null {
    const days = {
      0: 'sunday',
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday'
    }
    return days[dayOfWeek as keyof typeof days] || null
  }
}
