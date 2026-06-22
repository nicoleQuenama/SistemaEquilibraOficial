import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'outline' | 'danger';
  icon?: React.ElementType;
}

/**
 * Componente Button estandarizado.
 * Bloquea clics automáticos si isLoading es true.
 */
export default function Button({ 
  children, 
  isLoading, 
  variant = 'primary', 
  icon: Icon, 
  style,
  disabled,
  ...props 
}: ButtonProps) {
  
  const variantClass = variant === 'primary' ? 'btn-primary-loading' : variant === 'outline' ? 'btn-outline-hover' : 'btn-danger-hover';

  const combinedStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.875rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: isLoading || disabled ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    opacity: isLoading || disabled ? 0.7 : 1,
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    border: variant === 'outline' ? '1px solid var(--color-border-light)' : 'none',
    backgroundColor: variant === 'primary' ? 'var(--color-primary)' : variant === 'danger' ? '#DC2626' : 'var(--color-bg-card)',
    color: variant === 'primary' || variant === 'danger' ? 'white' : 'var(--color-text-secondary)',
    ...style,
  };

  return (
    <button style={combinedStyle} disabled={isLoading || disabled} className={`btn-animated ${variantClass}`} {...props}>
      {isLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : (Icon && <Icon size={18} />)}
      <span>{children}</span>
    </button>
  );
}