import React from 'react';

interface AvatarProps {
  nombre: string;
  apellidos: string;
  isActive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function Avatar({ nombre, apellidos, isActive = true, size = 'md' }: AvatarProps) {
  // Extrae la primera letra del nombre y del apellido
  const getInitials = () => {
    const n = nombre ? nombre.charAt(0) : '';
    const a = apellidos ? apellidos.charAt(0) : '';
    return `${n}${a}`.toUpperCase();
  };

  // Tamaños dinámicos
  const dimensions = {
    sm: '32px',
    md: '42px',
    lg: '56px'
  };

  const currentSize = dimensions[size];

  return (
    <div 
      style={{
        width: currentSize,
        height: currentSize,
        borderRadius: '12px', // Borde redondeado moderno
        background: isActive ? 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%)' : '#F1F5F9',
        color: isActive ? '#0369A1' : '#94A3B8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: size === 'sm' ? '0.85rem' : size === 'lg' ? '1.2rem' : '1rem',
        flexShrink: 0,
        transition: 'all 0.3s ease'
      }}
      title={`${nombre} ${apellidos}`}
    >
      {getInitials()}
    </div>
  );
}