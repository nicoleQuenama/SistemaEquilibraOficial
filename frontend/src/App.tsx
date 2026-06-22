import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// Importación de Componentes y Vistas
import Login from './features/auth/Login';
import Header from './components/layout/header'; 
import Home from './features/dashboard/Home';
import Empleados from './features/empleados/Empleados';
import HistorialMedico from './features/pacientes/HistorialMedico';
import GestionCitas from './features/pacientes/GestionCitas';
import Vinculacion from './features/dashboard/Vinculacion';
import TelemetriaPlantillas from './features/dashboard/Plantilla';
import SesionesLayout from './features/sesiones/SesionesLayout';

// Interfaz para tipar los datos de sesión del usuario
interface UserData {
  name: string;
  role: string;
  token: string;
}

export default function App() {
  // Estado global del usuario logueado
  const [user, setUser] = useState<UserData | null>(null);
  const navigate = useNavigate();
  
  /**
   * SEGURIDAD: Control de inactividad 
   */
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_TIME = 15 * 60 * 1000; // 15 minutos en milisegundos

  // Recupera la sesión al recargar la página
  useEffect(() => {
    const session = localStorage.getItem('equilibra_session');
    if (session) {
      setUser(JSON.parse(session));
    }
  }, []);

  // Función para cerrar sesión (Limpiamos estado y localStorage)
  const handleLogout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('equilibra_session');
    navigate('/login');
  }, [navigate]);

  // Función para iniciar sesión
  const handleLoginSuccess = (userData: UserData) => {
    setUser(userData);
    localStorage.setItem('equilibra_session', JSON.stringify(userData));
    navigate('/');
  };

  // Reinicia el reloj de inactividad
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    // Solo iniciamos la cuenta regresiva si hay un usuario logueado
    if (user) {
      timerRef.current = setTimeout(() => {
        alert("Por normativas de seguridad, su sesión ha sido cerrada debido a inactividad prolongada.");
        handleLogout();
      }, INACTIVITY_TIME);
    }
  }, [user, handleLogout]);

  // Escuchadores de eventos (Mouse, Teclado, Scroll)
  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    const handleUserActivity = () => resetTimer();

    if (user) {
      events.forEach(event => window.addEventListener(event, handleUserActivity));
      resetTimer(); // Inicia el reloj por primera vez
    }

    // Limpieza de memoria (Cleanup) al desmontar
    return () => {
      events.forEach(event => window.removeEventListener(event, handleUserActivity));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user, resetTimer]);
  // --------------------------------------------------------------------------

  // Si no hay usuario, forzamos la vista de Login
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="equilibra-app" style={{ 
      minHeight: '100vh', 
      width: '100%', 
      margin: 0,
      padding: 0,
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: '#F8FAFC' // Fondo global de la app
    }}>
      
      {/* Componente Header reutilizable */}
      <Header onLogout={handleLogout} userName={user.name} />

      {/* Contenedor central (Constrained Layout para no cansar la vista) */}
      <main style={{ 
        flex: 1, 
        padding: '2rem',
        width: '100%',
        maxWidth: '1350px', // Ancho máximo para monitores ultra-anchos
        margin: '0 auto',   // Centrado automático
        boxSizing: 'border-box'
      }}>
        
        {/* Sistema de Rutas */}
        <Routes>
          <Route path="/" element={<Home userName={user.name} userRole={user.role} />} />
          <Route path="/empleados" element={<Empleados />} />
          <Route path="/pacientes" element={<HistorialMedico />} />
          <Route path="/citas" element={<GestionCitas />} />
          
          {/* Rutas de Telemetría y App Tutor */}
          <Route path="/vinculacion" element={<Vinculacion />} />
          <Route path="/telemetria" element={<TelemetriaPlantillas />} />
          
          {/* Rutas de Sesiones Clínicas */}
          <Route path="/sesiones" element={<SesionesLayout />} />
          
          {/* Ruta por defecto (Fallback) - SIEMPRE AL FINAL */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
      </main>
    </div>
  );
}