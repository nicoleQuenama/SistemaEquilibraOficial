import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, Bell, ArrowRight, Clock, ChevronRight, EyeOff, Eye, User as UserIcon, Activity } from 'lucide-react';
import Button from '../../components/ui/Button';
import { apiService } from '../../services/api';
import type { CitaResponse } from '../../services/api';
import '../../styles/home.css';

interface HomeProps {
  userName?: string;
  userRole?: string;
}

const maskSensitiveData = (text: string, isPrivacyActive: boolean) => {
  if (!isPrivacyActive) return text;
  return text.split(' ').map(word => word.charAt(0) + '*'.repeat(word.length - 1)).join(' ');
};

function MetricCard({ title, value, icon: Icon, trend, colorHex, bgHex }: {
  title: string; value: string; icon: React.ElementType; trend?: string; colorHex: string; bgHex: string;
}) {
  return (
    <div className="metric-card" style={{ borderBottomColor: colorHex }}>
      <div className="metric-header">
        <h3 className="metric-title">{title}</h3>
        <div className="metric-icon-box" style={{ backgroundColor: bgHex, color: colorHex }} aria-hidden="true">
          <Icon size={20} />
        </div>
      </div>
      <div className="metric-body">
        <p className="metric-number">{value}</p>
        {trend && <span className="metric-trend" style={{ color: colorHex }}>{trend}</span>}
      </div>
    </div>
  );
}

export default function Home({ userName = "", userRole = "Especialista" }: HomeProps) {
  const navigate = useNavigate();
  const [privacyMode, setPrivacyMode] = useState(false);
  const [citas, setCitas] = useState<CitaResponse[]>([]);
  const [totalPacientes, setTotalPacientes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiService.listCitas().catch(() => [] as CitaResponse[]),
      apiService.listExpedientes().catch(() => []),
    ]).then(([citasData, expData]) => {
      setCitas(citasData);
      setTotalPacientes(expData.length);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const hoy = new Date().toISOString().split('T')[0];
  const citasHoy = citas.filter(c => c.fecha === hoy);
  const pendientes = citas.filter(c => c.estado === 'Pendiente' || c.estado === 'Confirmada');
  const enEspera = citas.filter(c => c.estado === 'En Sala de Espera');
  const notificaciones = pendientes.length + enEspera.length;

  const getGreeting = () => {
    const name = privacyMode ? "***" : (userName || "Dr.");
    if (userRole === 'Administrativo' || userRole === 'Enfermería') {
      return `Bienvenido(a), ${name}`;
    }
    return `Bienvenido, Dr. ${name}`;
  };

  const isMedicalStaff = userRole === 'Especialista' || userRole === 'Médico General' || userRole === 'Fisioterapeuta';
  const agendaItems = citasHoy.length > 0 ? citasHoy : pendientes.slice(0, 5);

  if (loading) {
    return (
      <div className="home-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px', color: '#94A3B8' }}>
        <p style={{ fontWeight: 600 }}>Cargando...</p>
      </div>
    );
  }

  return (
    <div className="home-container">
      <section className="hero-premium">
        <div className="hero-bg-image" aria-hidden="true" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2080&auto=format&fit=crop)' }}></div>
        <div className="hero-overlay-gradient" aria-hidden="true"></div>

        <div className="hero-content-premium">
          <div className="hero-text-area">
            <span className="hero-date">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <div className="hero-title-wrapper">
              <h1 className="hero-greeting">{getGreeting()}</h1>
              <button
                className="privacy-icon-only"
                onClick={() => setPrivacyMode(!privacyMode)}
                title={privacyMode ? "Mostrar datos" : "Ocultar datos"}
              >
                {privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="hero-subtitle">
              {isMedicalStaff
                ? "Resumen de su actividad clínica y telemetría de pacientes programados para hoy."
                : "Panel general de gestión administrativa e indicadores del sistema."}
            </p>
            {isMedicalStaff && (
              <div style={{ marginTop: '1.5rem', width: 'fit-content' }}>
                <Button icon={ArrowRight} onClick={() => navigate('/sesiones')} style={{ backgroundColor: 'white', color: 'var(--color-primary)', border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)' }}>
                  Ir a Sesiones Clínicas
                </Button>
              </div>
            )}
          </div>

          <div className="hero-glass-cards">
            <div className="glass-card" onClick={() => navigate('/citas')}>
              <div className="glass-icon primary" aria-hidden="true"><Activity size={22} /></div>
              <div className="glass-text">
                <strong>{citasHoy.length > 0 ? `${citasHoy.length} Cita(s) Hoy` : 'Sin citas hoy'}</strong>
                {pendientes.length > 0 && <span>{pendientes.length} pendiente(s) de atención</span>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="metrics-section">
        <MetricCard title="Pacientes Registrados" value={String(totalPacientes)} icon={Users} trend="En el sistema" colorHex="#0F766E" bgHex="#CCFBF1" />
        <MetricCard title="Citas Programadas" value={String(pendientes.length)} icon={Calendar} trend={citasHoy.length > 0 ? `${citasHoy.length} para hoy` : 'Próximas'} colorHex="#8B5CF6" bgHex="#EDE9FE" />
        {isMedicalStaff && (
          <MetricCard title="En Sala de Espera" value={String(enEspera.length)} icon={Activity} trend={enEspera.length > 0 ? 'Requieren atención' : 'Sin pacientes'} colorHex="#10B981" bgHex="#D1FAE5" />
        )}
        <MetricCard title="Notificaciones" value={String(notificaciones)} icon={Bell} trend={notificaciones > 0 ? `${pendientes.length} pendientes, ${enEspera.length} en espera` : 'Todo al día'} colorHex="#F59E0B" bgHex="#FEF3C7" />
      </section>

      <section className="agenda-section">
        <div className="section-header">
          <h2>{citasHoy.length > 0 ? 'Agenda del Día' : 'Próximas Citas'}</h2>
          <div style={{ width: 'auto' }}>
            <Button variant="outline" onClick={() => navigate('/citas')} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              Ver todas las citas
            </Button>
          </div>
        </div>

        <div className="agenda-list">
          {agendaItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8', background: 'white', borderRadius: '1rem' }}>
              <Calendar size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ fontWeight: 600 }}>No hay citas programadas</p>
              <p style={{ fontSize: '0.9rem' }}>Las citas aparecerán aquí una vez que se registren en el sistema.</p>
            </div>
          ) : agendaItems.map((cita) => {
            const isWaiting = cita.estado === 'En Sala de Espera';
            return (
              <div key={cita.id} className={`agenda-card ${isWaiting ? 'status-waiting' : 'status-normal'}`} onClick={() => navigate(`/sesiones?ci=${cita.paciente_ci}`)}>
                <div className="agenda-time-badge">
                  <Clock size={16} />
                  <span>{cita.hora?.substring(0, 5) || '—:—'}</span>
                </div>
                <div className="agenda-details">
                  <div className="patient-info">
                    <div className="patient-avatar">
                      <UserIcon size={16} />
                    </div>
                    <p className="patient-name">{maskSensitiveData(cita.paciente_nombre, privacyMode)}</p>
                  </div>
                  <p className="appointment-type">{cita.especialidad || cita.motivo || 'Consulta'}</p>
                </div>
                <div className="agenda-action">
                  <span className={`status-pill ${isWaiting ? 'pill-waiting' : 'pill-normal'}`}>
                    <span className="status-dot"></span>
                    {cita.estado}
                  </span>
                  <button className="btn-icon-ghost" title="Abrir Sesiones Clínicas" onClick={(e) => { e.stopPropagation(); navigate(`/sesiones?ci=${cita.paciente_ci}`); }}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
