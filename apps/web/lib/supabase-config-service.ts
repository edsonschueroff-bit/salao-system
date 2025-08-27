import { supabase } from './supabase'
import { SalonConfig, SalonConfigFormData } from './schemas'

export class SupabaseConfigService {
  static async getSalonConfig(): Promise<SalonConfig | null> {
    const { data, error } = await supabase
      .from('salon_config')
      .select('*')
      .single()

    if (error) {
      console.error('Error fetching salon config:', error)
      return null
    }

    return data
  }

  static async createSalonConfig(configData: SalonConfigFormData): Promise<SalonConfig> {
    const { data, error } = await supabase
      .from('salon_config')
      .insert({
        name: configData.name,
        address: configData.address,
        phone: configData.phone,
        email: configData.email,
        cnpj: configData.cnpj,
        website: configData.website,
        description: configData.description,
        logo: configData.logo
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating salon config:', error)
      throw error
    }

    return data
  }

  static async updateSalonConfig(id: string, configData: SalonConfigFormData): Promise<SalonConfig> {
    const { data, error } = await supabase
      .from('salon_config')
      .update({
        name: configData.name,
        address: configData.address,
        phone: configData.phone,
        email: configData.email,
        cnpj: configData.cnpj || '',
        website: configData.website || '',
        description: configData.description || '',
        logo: configData.logo || '',
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating salon config:', error)
      throw error
    }

    return data
  }

  static async deleteSalonConfig(id: string): Promise<void> {
    const { error } = await supabase
      .from('salon_config')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting salon config:', error)
      throw error
    }
  }

  static async exportConfig(): Promise<string> {
    const config = await this.getSalonConfig()
    if (!config) {
      throw new Error('Configuração não encontrada')
    }
    return JSON.stringify(config, null, 2)
  }

  static async importConfig(configJson: string): Promise<SalonConfig> {
    try {
      const configData = JSON.parse(configJson)
      
      // Validar se é uma configuração válida
      if (!configData.name || !configData.address || !configData.phone || !configData.email) {
        throw new Error('Configuração inválida')
      }

      // Verificar se já existe uma configuração
      const existingConfig = await this.getSalonConfig()
      
      if (existingConfig && existingConfig.id) {
        return await this.updateSalonConfig(existingConfig.id, configData)
      } else {
        return await this.createSalonConfig(configData)
      }
    } catch (error) {
      console.error('Error importing config:', error)
      throw new Error('Erro ao importar configuração')
    }
  }
}
