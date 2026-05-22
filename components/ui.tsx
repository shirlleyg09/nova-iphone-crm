'use client'
import { X } from 'lucide-react'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// ── MODAL ──
export function Modal({ open, onClose, title, children, size = 'md' }: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  if (!open) return null
  const maxW = { sm: 480, md: 600, lg: 760, xl: 960 }[size]
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(4px)',
      zIndex: 50,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: '#111114',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 20,
        width: '100%',
        maxWidth: maxW,
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#F4F3EF', margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8,
            width: 32, height: 32, cursor: 'pointer', color: '#6B6B7A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><X size={16} /></button>
        </div>
        <div style={{ overflow: 'y-auto', flex: 1, overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// ── FORM FIELD ──
export function Field({ label, children, required }: { label: string, children: ReactNode, required?: boolean }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: 'block', fontSize: 11, fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: 1.5,
        color: '#6B6B7A', marginBottom: 6,
      }}>
        {label}{required && <span style={{ color: '#C8F542', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  )
}

// ── INPUT ──
export function Input({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props} style={{
      background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 10, color: '#DEDDD8', padding: '10px 14px',
      fontSize: 14, width: '100%', outline: 'none',
      transition: 'border-color 0.2s',
      ...props.style,
    }}
      onFocus={e => (e.target.style.borderColor = 'rgba(200,245,66,0.4)')}
      onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
    />
  )
}

// ── TEXTAREA ──
export function Textarea({ ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea {...props} style={{
      background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 10, color: '#DEDDD8', padding: '10px 14px',
      fontSize: 14, width: '100%', outline: 'none', resize: 'vertical',
      minHeight: 80, transition: 'border-color 0.2s',
      ...props.style,
    }}
      onFocus={e => (e.target.style.borderColor = 'rgba(200,245,66,0.4)')}
      onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
    />
  )
}

// ── SELECT ──
export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} style={{
      background: '#1C1C21', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 10, color: '#DEDDD8', padding: '10px 14px',
      fontSize: 14, width: '100%', outline: 'none', cursor: 'pointer',
      appearance: 'none',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B6B7A' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
      paddingRight: 36, transition: 'border-color 0.2s',
      ...props.style,
    }}
      onFocus={e => (e.target.style.borderColor = 'rgba(200,245,66,0.4)')}
      onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
    >
      {children}
    </select>
  )
}

// ── BUTTON PRIMARY ──
export function BtnPrimary({ children, loading, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button {...props} disabled={loading || props.disabled} style={{
      background: loading ? '#6B6B7A' : '#C8F542',
      color: '#09090A', fontWeight: 700, borderRadius: 10,
      padding: '10px 20px', fontSize: 14,
      border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
      display: 'inline-flex', alignItems: 'center', gap: 8,
      transition: 'all 0.2s', whiteSpace: 'nowrap',
      ...props.style,
    }}>
      {loading ? 'Salvando...' : children}
    </button>
  )
}

// ── BUTTON GHOST ──
export function BtnGhost({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} style={{
      background: 'transparent', color: '#9898A8',
      border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10,
      padding: '10px 20px', fontSize: 14,
      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
      transition: 'all 0.2s',
      ...props.style,
    }}>
      {children}
    </button>
  )
}

// ── BADGE ──
export function Badge({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <span className={cn('badge', className)}>
      {children}
    </span>
  )
}

// ── KPI CARD ──
export function KpiCard({ label, value, sub, color }: {
  label: string
  value: string | number
  sub?: string
  color?: string
}) {
  return (
    <div style={{
      background: '#111114', border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 16, padding: 24, transition: 'border-color 0.2s',
    }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, color: '#6B6B7A', marginBottom: 12 }}>
        {label}
      </div>
      <div style={{
        fontSize: 32, fontWeight: 800, color: color || '#C8F542',
        lineHeight: 1, marginBottom: sub ? 6 : 0,
      }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: '#6B6B7A' }}>{sub}</div>}
    </div>
  )
}

// ── EMPTY STATE ──
export function EmptyState({ icon, title, description, action }: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div style={{ textAlign: 'center', padding: '64px 24px' }}>
      {icon && <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>}
      <div style={{ fontSize: 16, fontWeight: 600, color: '#F4F3EF', marginBottom: 8 }}>{title}</div>
      {description && <div style={{ fontSize: 14, color: '#6B6B7A', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>{description}</div>}
      {action}
    </div>
  )
}

// ── PAGE HEADER ──
export function PageHeader({ title, description, action }: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      marginBottom: 32, flexWrap: 'wrap', gap: 16,
    }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F4F3EF', letterSpacing: -1, margin: 0 }}>{title}</h1>
        {description && <p style={{ fontSize: 13, color: '#6B6B7A', marginTop: 4, margin: '4px 0 0' }}>{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── FORM GRID ──
export function FormGrid({ children, cols = 2 }: { children: ReactNode, cols?: number }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: 16,
    }}>
      {children}
    </div>
  )
}

// ── SECTION ──
export function Section({ children, title }: { children: ReactNode, title?: string }) {
  return (
    <div style={{ marginBottom: 24 }}>
      {title && (
        <div style={{
          fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: 2, color: '#C8F542', marginBottom: 12,
          paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          {title}
        </div>
      )}
      {children}
    </div>
  )
}

// ── CURRENCY DISPLAY ──
export function Money({ value, size = 'md' }: { value: number | null | undefined, size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 13, md: 15, lg: 20 }
  const formatted = value == null ? '—' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  return (
    <span style={{ fontSize: sizes[size], fontWeight: 600, color: value != null && value > 0 ? '#C8F542' : '#6B6B7A' }}>
      {formatted}
    </span>
  )
}
