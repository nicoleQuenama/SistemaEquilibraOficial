import React, { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Activity, Lock, User, ShieldCheck } from 'lucide-react';

import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alerts';
import { apiService } from '../../services/api';
import '../../styles/login.css';

interface LoginProps {
  onLoginSuccess: (userData: { name: string; role: string; token: string }) => void;
}

const CAROUSEL_IMAGES = [
  "https://images.unsplash.com/photo-1581056771107-24ca5f033842?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2080&auto=format&fit=crop",
];

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentImage(prev => (prev + 1) % CAROUSEL_IMAGES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Por favor, introduzca sus credenciales.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.login({
        correo_electronico: username.trim(),
        password: password.trim(),
      });

      const fullName = `${response.user.nombre} ${response.user.apellidos}`.trim();
      onLoginSuccess({
        name: fullName,
        role: response.user.rol,
        token: response.access_token,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error de conexión con el servidor';
      setError(message);
      setLoading(false);
    }
  };

  return (
    <div className="login-page-bg">
      <div className="login-floating-card">
        
        {/* LADO IZQUIERDO: Carrusel Original */}
        <div className="login-carousel-side">
          {CAROUSEL_IMAGES.map((img, idx) => (
            <div key={idx} className={`carousel-image ${idx === currentImage ? 'active' : ''}`} style={{ backgroundImage: `url(${img})` }} />
          ))}
          <div className="carousel-overlay"></div>
          <div className="carousel-content">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.75rem' }}>
                <Activity size={28} color="var(--color-primary)" />
              </div>
              <h2 style={{ margin: 0, fontWeight: 800 }}>EQUILIBRA</h2>
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem' }}>Brindando la mejor atención médica.</h1>
              <p style={{ opacity: 0.9 }}>Mejorando la salud biomecánica, <strong>cambiamos el modelo de seguimiento</strong> de nuestros pacientes.</p>
            </div>
          </div>
        </div>

        {/* LADO DERECHO: Formulario Original */}
        <div className="login-form-side">
          <div className="login-form-wrapper">
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.75rem', color: 'var(--color-text-primary)' }}>Bienvenido de nuevo</h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Ingrese sus credenciales corporativas para acceder.</p>
            </div>

            <Alert type="error" message={error} onClose={() => setError('')} />

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Input 
                label="Correo Electrónico" 
                icon={User} 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                placeholder="medico@equilibra.com" 
                disabled={loading}
              />

              <Input 
                label="Contraseña" 
                type="password" 
                icon={Lock} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••" 
                disabled={loading}
              />
              
              <div style={{ textAlign: 'right', marginTop: '-0.5rem' }}>
                <a href="#recuperar" style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>¿Olvidó su contraseña?</a>
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <Button type="submit" isLoading={loading}>
                  Iniciar Sesion
                </Button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', margin: '0.25rem 0' }}>
                <div style={{ flex: 1, borderBottom: '1px solid var(--color-border)' }}></div>
                <span style={{ padding: '0 1rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}></span>
                <div style={{ flex: 1, borderBottom: '1px solid var(--color-border)' }}></div>
              </div>
            </form>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--color-success)', background: 'var(--color-success-bg)', padding: '0.4rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
                <ShieldCheck size={14} />
                <span>Conexión cifrada de extremo a extremo</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}