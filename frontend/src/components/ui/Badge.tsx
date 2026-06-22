import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'gray' | 'primary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: React.ElementType;
}

export default function Badge({ children, variant = 'gray', icon: Icon }: BadgeProps) {
  const styles: Record<BadgeVariant, { bg: string; text: string }> = {
    success: { bg: '#DCFCE7', text: '#16A34A' },
    warning: { bg: '#FEF3C7', text: '#D97706' },
    danger:  { bg: '#FEE2E2', text: '#DC2626' },
    info:    { bg: '#DBEAFE', text: '#2563EB' },
    primary: { bg: 'var(--color-primary-bg)', text: 'var(--color-primary-hover)' },
    gray:    { bg: '#F1F5F9', text: '#64748B' },
  };

  const current = styles[variant];

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      backgroundColor: current.bg,
      color: current.text,
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: 600,
      width: 'fit-content'
    }}>
      {Icon && <Icon size={12} strokeWidth={2.5} />}
      {children}
    </span>
  );
}