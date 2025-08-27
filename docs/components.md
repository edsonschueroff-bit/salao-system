# Documentação dos Componentes UI

## 🎨 Visão Geral

O sistema utiliza **Radix UI** como base para componentes acessíveis e **Tailwind CSS** para estilização. Todos os componentes estão localizados em `packages/ui/`.

## 📦 Componentes Disponíveis

### Button
```tsx
import { Button } from '@salon-system/ui'

// Variantes disponíveis
<Button variant="default">Botão Padrão</Button>
<Button variant="destructive">Botão Destrutivo</Button>
<Button variant="outline">Botão Outline</Button>
<Button variant="secondary">Botão Secundário</Button>
<Button variant="ghost">Botão Ghost</Button>
<Button variant="link">Botão Link</Button>

// Tamanhos disponíveis
<Button size="default">Padrão</Button>
<Button size="sm">Pequeno</Button>
<Button size="lg">Grande</Button>
<Button size="icon">Ícone</Button>
```

### Card
```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@salon-system/ui'

<Card>
  <CardHeader>
    <CardTitle>Título do Card</CardTitle>
    <CardDescription>Descrição do card</CardDescription>
  </CardHeader>
  <CardContent>
    Conteúdo do card
  </CardContent>
  <CardFooter>
    Rodapé do card
  </CardFooter>
</Card>
```

## 🎯 Utilitários

### cn (Class Names)
```tsx
import { cn } from '@salon-system/ui'

// Combina classes CSS de forma inteligente
const className = cn(
  "base-class",
  condition && "conditional-class",
  "another-class"
)
```

## 🎨 Design System

### Cores
```css
/* Primárias */
--primary: #3B82F6 (blue-500)
--primary-foreground: #FFFFFF

/* Secundárias */
--secondary: #1E40AF (blue-700)
--secondary-foreground: #0F172A

/* Estados */
--success: #10B981 (emerald-500)
--destructive: #EF4444 (red-500)
--warning: #F59E0B (amber-500)

/* Neutras */
--background: #FFFFFF
--foreground: #0F172A
--muted: #F8FAFC
--muted-foreground: #64748B
```

### Tipografia
```css
/* Títulos */
text-2xl font-semibold leading-none tracking-tight

/* Corpo */
text-sm text-muted-foreground

/* Links */
text-primary underline-offset-4 hover:underline
```

### Espaçamento
```css
/* Padding padrão */
p-6

/* Espaçamento entre elementos */
space-y-1.5
space-y-6

/* Margens */
mt-6
mb-2
```

## 🔧 Customização

### Criando um Novo Componente
```tsx
// packages/ui/components/example.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"

const exampleVariants = cva(
  "base-classes",
  {
    variants: {
      variant: {
        default: "default-classes",
        secondary: "secondary-classes",
      },
      size: {
        default: "default-size",
        sm: "small-size",
        lg: "large-size",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ExampleProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof exampleVariants> {
  // props específicas
}

const Example = React.forwardRef<HTMLDivElement, ExampleProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        className={cn(exampleVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Example.displayName = "Example"

export { Example, exampleVariants }
```

### Exportando o Componente
```tsx
// packages/ui/index.ts
export { Example, exampleVariants } from "./components/example"
```

## 📱 Responsividade

### Breakpoints
```css
/* Mobile First */
sm: 640px   /* Small */
md: 768px   /* Medium */
lg: 1024px  /* Large */
xl: 1280px  /* Extra Large */
2xl: 1536px /* 2X Large */
```

### Classes Responsivas
```tsx
// Exemplo de uso
<div className="
  w-full          /* Mobile: largura total */
  md:w-1/2        /* Medium+: metade da largura */
  lg:w-1/3        /* Large+: um terço da largura */
">
  Conteúdo responsivo
</div>
```

## ♿ Acessibilidade

### Radix UI
Todos os componentes baseados no Radix UI já incluem:
- Navegação por teclado
- Suporte a leitores de tela
- Estados de foco visíveis
- ARIA labels apropriados

### Boas Práticas
```tsx
// Sempre inclua labels descritivos
<Button aria-label="Fechar modal">×</Button>

// Use roles apropriados
<div role="dialog" aria-labelledby="modal-title">
  <h2 id="modal-title">Título do Modal</h2>
</div>

// Suporte a navegação por teclado
<div tabIndex={0} onKeyDown={handleKeyDown}>
  Conteúdo interativo
</div>
```

## 🧪 Testando Componentes

### Exemplo de Teste
```tsx
// __tests__/Button.test.tsx
import { render, screen } from '@testing-library/react'
import { Button } from '@salon-system/ui'

test('renders button with correct text', () => {
  render(<Button>Clique aqui</Button>)
  expect(screen.getByRole('button')).toHaveTextContent('Clique aqui')
})

test('applies variant classes correctly', () => {
  render(<Button variant="destructive">Botão</Button>)
  const button = screen.getByRole('button')
  expect(button).toHaveClass('bg-destructive')
})
```

## 📚 Recursos Adicionais

- [Radix UI Documentation](https://www.radix-ui.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Class Variance Authority](https://cva.style/docs)
- [Tailwind Merge](https://github.com/dcastil/tailwind-merge)
