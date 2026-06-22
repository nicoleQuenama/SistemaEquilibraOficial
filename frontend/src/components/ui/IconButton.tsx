import React from 'react';

type IconVariant = 'edit' | 'delete' | 'key' | 'power' | 'default';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ElementType;
  variant?: IconVariant;
  isLoading?: boolean;
}

export default function IconButton({ icon: Icon, variant = 'default', isLoading, ...props }: IconButtonProps) {
  return (
    <button 
      className={`btn-ghost-reusable ${variant}`} 
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="btn-spinner-mini" />
      ) : (
        <Icon size={18} />
      )}
    </button>
  );
}