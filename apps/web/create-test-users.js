// Script para criar usuários de teste no Supabase
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://iycuidulzzfowjcqsaex.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5Y3VpZHVsenpmb3dqY3FzYWV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYyMjI1NDUsImV4cCI6MjA3MTc5ODU0NX0.XsVMo2yWDHTnrR4TRaqHMSaOScZzbk-nt5DqeiHTllM'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function createTestUsers() {
  const testUsers = [
    {
      email: 'admin@salao.com',
      password: '123456',
      name: 'Administrador',
      role: 'admin'
    },
    {
      email: 'profissional@salao.com',
      password: '123456',
      name: 'Maria Profissional',
      role: 'professional'
    },
    {
      email: 'recepcao@salao.com',
      password: '123456',
      name: 'João Recepção',
      role: 'reception'
    }
  ]

  for (const user of testUsers) {
    try {
      console.log(`Criando usuário: ${user.email}`)
      
      // Criar usuário no auth
      const { data, error } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
      })

      if (error) {
        console.error(`Erro ao criar ${user.email}:`, error.message)
        continue
      }

      if (data.user) {
        // Criar perfil na tabela public.users
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            is_active: true,
          })

        if (profileError) {
          console.error(`Erro ao criar perfil para ${user.email}:`, profileError.message)
        } else {
          console.log(`✅ Usuário ${user.email} criado com sucesso!`)
        }
      }
    } catch (error) {
      console.error(`Erro inesperado para ${user.email}:`, error.message)
    }
  }

  console.log('\n🔧 Para confirmar os emails, execute no SQL Editor do Supabase:')
  console.log(`
UPDATE auth.users 
SET email_confirmed_at = NOW(), 
    confirmed_at = NOW() 
WHERE email IN ('admin@salao.com', 'profissional@salao.com', 'recepcao@salao.com');
  `)
}

// Executar o script
createTestUsers()
