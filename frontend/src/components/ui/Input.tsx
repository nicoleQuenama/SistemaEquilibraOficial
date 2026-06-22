import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ElementType; 
}

export default function Input({ label, icon: Icon, type = 'text', ...props }: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false); // <-- Nuevo estado para el brillo
  
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
        {label}
      </label>
      <div className="input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        
        {Icon && (
          <Icon 
            className="input-icon" 
            size={18} 
            style={{ 
              position: 'absolute', 
              left: '1rem', 
              color: isFocused ? 'var(--color-primary)' : 'var(--color-text-muted)', // El ícono también se ilumina
              transition: 'color 0.3s ease'
            }} 
          />
        )}
        
        <input
          type={inputType}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={{
            width: '100%',
            padding: `0.875rem 1rem 0.875rem ${Icon ? '2.75rem' : '1rem'}`,
            backgroundColor: 'var(--color-bg-main)',
            fontSize: '0.9rem',
            color: 'var(--color-text-primary)',
            outline: 'none',
            borderRadius: 'var(--radius-md)',
            // --- AQUÍ ESTÁ LA MAGIA DEL BRILLO Y LA SOMBRA LIGERA ---
            border: isFocused ? '1px solid var(--color-primary)' : '1px solid var(--color-border-light)',
            boxShadow: isFocused ? '0 0 0 4px rgba(15, 118, 110, 0.15)' : 'none',
            transition: 'all 0.3s ease',
          }}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            style={{ 
              position: 'absolute', right: '0.5rem', background: 'transparent', 
              border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: '0.25rem' 
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}