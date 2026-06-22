import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface AlertProps {
  type: 'success' | 'error' | 'warning';
  message: string;
  onClose?: () => void;
}

export default function Alert({ type, message, onClose }: AlertProps) {
  if (!message) return null;

  const styles = {
    success: { bg: '#F0FDF4', color: '#16A34A', border: '#16A34A', icon: CheckCircle2 },
    error: { bg: '#FEF2F2', color: '#DC2626', border: '#DC2626', icon: AlertCircle },
    warning: { bg: '#FEFCE8', color: '#CA8A04', border: '#CA8A04', icon: AlertCircle },
  };

  const currentStyle = styles[type];
  const Icon = currentStyle.icon;

  return (
    <div style={{ 
      backgroundColor: currentStyle.bg, 
      color: currentStyle.color, 
      borderLeft: `4px solid ${currentStyle.border}`, 
      padding: '1rem', 
      borderRadius: 'var(--radius-md)', 
      marginBottom: '1.5rem', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      fontSize: '0.95rem', 
      fontWeight: 500 
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Icon size={20} />
        <span>{message}</span>
      </div>
      
      {onClose && (
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: currentStyle.color, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <X size={18} />
        </button>
      )}
    </div>
  );
}