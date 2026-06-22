import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Activity, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import '../../styles/header.css';

interface HeaderProps {
  onLogout: () => void;
  userName?: string;
}

export default function Header({
  onLogout,
  userName = "Dr. Especialista"
}: HeaderProps) {

  const navigate = useNavigate();
  const location = useLocation();
  
  // Estados y Refs separados para cada menú desplegable
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [pacientesDropdownOpen, setPacientesDropdownOpen] = useState(false);
  const [telemetriaDropdownOpen, setTelemetriaDropdownOpen] = useState(false);
  const [sesionesDropdownOpen, setSesionesDropdownOpen] = useState(false);
  
  const adminDropdownRef = useRef<HTMLLIElement>(null);
  const pacientesDropdownRef = useRef<HTMLLIElement>(null);
  const telemetriaDropdownRef = useRef<HTMLLIElement>(null);
  const sesionesDropdownRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (adminDropdownRef.current && !adminDropdownRef.current.contains(e.target as Node)) {
        setAdminDropdownOpen(false);
      }
      if (pacientesDropdownRef.current && !pacientesDropdownRef.current.contains(e.target as Node)) {
        setPacientesDropdownOpen(false);
      }
      if (telemetriaDropdownRef.current && !telemetriaDropdownRef.current.contains(e.target as Node)) {
        setTelemetriaDropdownOpen(false);
      }
      if (sesionesDropdownRef.current && !sesionesDropdownRef.current.contains(e.target as Node)) {
        setSesionesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="clinical-header-premium">

      <div className="header-brand">
        <Activity size={32} color="#FFFFFF" strokeWidth={2.5} />
        <div className="brand-text">
          <h1>EQUILIBRA</h1>
          <span>MEDICAL SYSTEM</span>
        </div>
      </div>

      <nav className="header-nav">
        <ul className="nav-list">
          
          {/* Link INICIO */}
          <li>
            <button
              onClick={() => navigate('/')}
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              INICIO
            </button>
          </li>

          {/* DESPLEGABLE: PACIENTES */}
          <li
            ref={pacientesDropdownRef}
            className={`nav-dropdown ${pacientesDropdownOpen ? 'open' : ''}`}
          >
            <button
              onClick={() => setPacientesDropdownOpen(!pacientesDropdownOpen)}
              className={`nav-link dropdown-trigger ${location.pathname.startsWith('/pacientes') || location.pathname.startsWith('/citas') ? 'active' : ''}`}
            >
              PACIENTES
              <ChevronDown size={16} className={`dropdown-arrow ${pacientesDropdownOpen ? 'rotate' : ''}`} />
            </button>
            <ul className="dropdown-menu">
              <li>
                <button
                  onClick={() => { navigate('/pacientes'); setPacientesDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Historial Médico
                </button>
              </li>
              <li>
                <button
                  onClick={() => { navigate('/citas'); setPacientesDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Gestión de Citas
                </button>
              </li>
            </ul>
          </li>

          {/* NUEVO DESPLEGABLE: TELEMETRÍA */}
          <li
            ref={telemetriaDropdownRef}
            className={`nav-dropdown ${telemetriaDropdownOpen ? 'open' : ''}`}
          >
            <button
              onClick={() => setTelemetriaDropdownOpen(!telemetriaDropdownOpen)}
              className={`nav-link dropdown-trigger ${location.pathname.startsWith('/telemetria') || location.pathname.startsWith('/vinculacion') ? 'active' : ''}`}
            >
              TELEMETRÍA
              <ChevronDown size={16} className={`dropdown-arrow ${telemetriaDropdownOpen ? 'rotate' : ''}`} />
            </button>
            <ul className="dropdown-menu">
              <li>
                <button
                  onClick={() => { navigate('/vinculacion'); setTelemetriaDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Vinculación (App Tutores)
                </button>
              </li>
              <li>
                <button
                  onClick={() => { navigate('/telemetria'); setTelemetriaDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Estado de Plantillas
                </button>
              </li>
            </ul>
          </li>

          {/* DESPLEGABLE: SESIONES */}
          <li
            ref={sesionesDropdownRef}
            className={`nav-dropdown ${sesionesDropdownOpen ? 'open' : ''}`}
          >
            <button
              onClick={() => setSesionesDropdownOpen(!sesionesDropdownOpen)}
              className={`nav-link dropdown-trigger ${location.pathname.startsWith('/sesiones') ? 'active' : ''}`}
            >
              SESIONES
              <ChevronDown size={16} className={`dropdown-arrow ${sesionesDropdownOpen ? 'rotate' : ''}`} />
            </button>
            <ul className="dropdown-menu">
              <li>
                <button
                  onClick={() => { navigate('/sesiones?tab=analisis'); setSesionesDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Análisis Biomecánico
                </button>
              </li>
              <li>
                <button
                  onClick={() => { navigate('/sesiones?tab=reporte'); setSesionesDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Reporte IA
                </button>
              </li>
              <li>
                <button
                  onClick={() => { navigate('/sesiones?tab=evaluacion'); setSesionesDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Evaluación Comparativa
                </button>
              </li>
            </ul>
          </li>

          {/* DESPLEGABLE: GESTIÓN ADMINISTRATIVA */}
          <li
            ref={adminDropdownRef}
            className={`nav-dropdown ${adminDropdownOpen ? 'open' : ''}`}
          >
            <button
              onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
              className={`nav-link dropdown-trigger ${location.pathname.startsWith('/empleados') ? 'active' : ''}`}
            >
              GESTIÓN ADMINISTRATIVA
              <ChevronDown size={16} className={`dropdown-arrow ${adminDropdownOpen ? 'rotate' : ''}`} />
            </button>
            <ul className="dropdown-menu">
              <li>
                <button
                  onClick={() => { navigate('/empleados'); setAdminDropdownOpen(false); }}
                  className="dropdown-item"
                >
                  Personal
                </button>
              </li>
            </ul>
          </li>
        </ul>
      </nav>

      <div className="header-actions">
        <div className="header-user-profile">
          <div className="user-avatar">
            <UserIcon size={20} /> 
          </div>
        </div>

        <div className="header-divider"></div>

        <button onClick={onLogout} className="btn-logout" title="Cerrar Sesión">
          <LogOut size={22} />
        </button>
      </div>

    </header>
  );
}