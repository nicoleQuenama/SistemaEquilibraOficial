import React from 'react';

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option[];
  icon?: React.ElementType;
}

export default function Select({ label, options, icon: Icon, ...props }: SelectProps) {
  return (
    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
        {label} {props.required && <span style={{ color: '#DC2626' }}>*</span>}
      </label>
      <div className="input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && <Icon className="input-icon" size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />}
        
        <select
          style={{
            width: '100%',
            padding: `0.875rem 1rem 0.875rem ${Icon ? '2.75rem' : '1rem'}`,
            backgroundColor: 'var(--color-bg-main)',
            border: '1px solid var(--color-border-light)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.9rem',
            color: 'var(--color-text-primary)',
            outline: 'none',
            appearance: 'none', // Quita la flecha por defecto en algunos navegadores
            cursor: 'pointer'
          }}
          {...props}
        >
          <option value="" disabled hidden>Seleccione una opción...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        
        {/* Flecha personalizada a la derecha */}
        <div style={{ position: 'absolute', right: '1rem', pointerEvents: 'none', color: 'var(--color-text-muted)' }}>
          ▼
        </div>
      </div>
    </div>
  );
}