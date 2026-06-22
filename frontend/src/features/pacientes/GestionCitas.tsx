/**
 * ============================================================================
 * ARCHIVO: GestionCitas.tsx
 * DESCRIPCIÓN: Dashboard de Citas Médicas conectado al backend.
 * Implementa RBAC (Filtro por roles), componentes reutilizables y la paleta
 * de colores corporativa (Premium Soft UI).
 * ============================================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar as CalendarIcon, Clock, User, MapPin, Search, Plus, Edit3,
  List, ChevronLeft, ChevronRight, CheckSquare, Ban, CalendarDays
} from 'lucide-react';

// Importación estricta de tus componentes reutilizables
import Input from '../../components/ui/Input'; //[cite: 9]
import Select from '../../components/ui/Select'; //[cite: 11]
import Alert from '../../components/ui/Alerts'; //[cite: 4]
import Modal from '../../components/ui/Modal'; //[cite: 10]
import Button from '../../components/ui/Button'; //[cite: 7]
import Badge from '../../components/ui/Badge'; //
import Avatar from '../../components/ui/Avatar'; //
import IconButton from '../../components/ui/IconButton'; //

import '../../styles/citas.css'; 
import { apiService, type CitaData, type CitaResponse, type CitaEstado } from '../../services/api';

type ModalMode = 'create' | 'edit' | null;
type ViewMode = 'list' | 'calendar';

const ESTADOS_DISPONIBLES: CitaEstado[] = [
  "Pendiente", "Confirmada", "En Sala de Espera", "En Proceso", "Concluida", "Cancelada"
];

const EMPTY_FORM: CitaData = {
  paciente_ci: '', paciente_nombre: '', especialidad: '', medico_nombre: '',
  fecha: new Date().toISOString().split('T')[0], hora: '09:00',
  lugar_consulta: 'Consultorio Central', motivo: '', origen: 'Web'
};

export default function GestionCitas() {
  // --- ESTADOS ---
  const [citas, setCitas] = useState<CitaResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<CitaEstado | 'Todas'>('Todas');
  const [viewMode, setViewMode] = useState<ViewMode>('list'); 
  const [fechaFiltro, setFechaFiltro] = useState<string>(''); 
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(getStartOfWeek(new Date()));

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [formData, setFormData] = useState<any>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [buscandoPaciente, setBuscandoPaciente] = useState(false);

  // --- SESIÓN Y ROLES (RBAC) ---
  // Obtenemos el usuario real desde el localStorage (como se configuró en App.tsx)
  const sessionData = localStorage.getItem('equilibra_session');
  const currentUser = sessionData ? JSON.parse(sessionData) : { name: 'Desconocido', role: 'Invitado' };
  const esAdmin = ['Administrativo', 'Recepcionista'].includes(currentUser.role);

  // --- CONEXIÓN AL BACKEND (SIN MOCKS) ---
  const fetchCitas = useCallback(async () => {
    setLoading(true);
    try {
      // Pedimos todas las citas al backend. El filtrado detallado se hace en el cliente para mayor fluidez.
      const data = await apiService.listCitas();
      setCitas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las citas de la base de datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCitas();
  }, [fetchCitas]);

  // --- LÓGICA DE FILTRADO MAESTRO ---
  const citasVisibles = citas.filter(cita => {
    // 1. Filtro por Rol: Si es Admin ve todo, si no, solo las que coinciden con su nombre
    const cumpleRol = esAdmin || cita.medico_nombre === currentUser.name;
    
    // 2. Filtro por Fecha: Si el input tiene fecha, filtramos; si no, mostramos todas
    const cumpleFecha = fechaFiltro ? cita.fecha === fechaFiltro : true;
    
    // 3. Filtro por Tarjeta (Estado)
    const cumpleEstado = activeTab === 'Todas' ? true : cita.estado === activeTab;

    return cumpleRol && cumpleFecha && cumpleEstado;
  });

  // Cálculos para las Tarjetas de Resumen (Basado SOLAMENTE en lo que el usuario tiene permitido ver)
  const citasPermitidasPorRol = citas.filter(c => esAdmin || c.medico_nombre === currentUser.name);
  const counts = {
    total: citasPermitidasPorRol.length,
    confirmadas: citasPermitidasPorRol.filter(c => c.estado === 'Confirmada').length,
    pendientes: citasPermitidasPorRol.filter(c => c.estado === 'Pendiente').length,
    canceladas: citasPermitidasPorRol.filter(c => c.estado === 'Cancelada').length,
  };

  // --- UTILIDADES ---
  function getStartOfWeek(date: Date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  const changeWeek = (offset: number) => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + (offset * 7));
    setCurrentWeekStart(newDate);
  };

  const getDaysOfWeek = () => {
    const days = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  };

  // Mapeo de estados a los colores del componente Badge[cite: 6]
  const getBadgeVariant = (estado: string) => {
    switch(estado) {
      case 'Confirmada': return 'success';
      case 'Pendiente': return 'warning';
      case 'Cancelada': return 'danger';
      case 'En Proceso': return 'primary';
      case 'En Sala de Espera': return 'info';
      default: return 'gray';
    }
  };

  // --- ACCIONES DEL FORMULARIO ---
  const openModal = (mode: ModalMode, record?: CitaResponse) => {
    setModalMode(mode);
    setError('');
    if (mode === 'create') {
      setFormData({ ...EMPTY_FORM, medico_nombre: esAdmin ? '' : currentUser.name }); // Autocompleta si es médico
      setEditingId(null);
    } else if (record) {
      setEditingId(record.id);
      setFormData({ ...record });
    }
  };

  const handleBuscarPaciente = async () => {
    if (!formData.paciente_ci.trim()) {
      setError('Ingrese un CI para buscar.'); return;
    }
    setBuscandoPaciente(true);
    try {
      const expedientes = await apiService.listExpedientes();
      const paciente = expedientes.find(exp => exp.ci === formData.paciente_ci.trim());
      if (paciente) {
        setFormData((prev: any) => ({ ...prev, paciente_nombre: `${paciente.nombre} ${paciente.apellidos}` }));
        setError('');
      } else {
        setError('Historial no encontrado. Registre el nombre manualmente.');
      }
    } catch (err) {
      setError('Error al consultar la base de datos.');
    } finally {
      setBuscandoPaciente(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      if (modalMode === 'create') {
        await apiService.createCita(formData as CitaData);
      } else if (modalMode === 'edit' && editingId) {
        await apiService.updateCita(editingId, formData);
      }
      await fetchCitas();
      setModalMode(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar la cita.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: number, nuevoEstado: CitaEstado) => {
    try {
      await apiService.changeCitaStatus(id, nuevoEstado);
      await fetchCitas(); 
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cambiar estado.');
    }
  };

  return (
    <div className="empleados-container">
      
      {/* HEADER */}
      <div className="empleados-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2>Dashboard de Citas Médicas</h2>
          <p className="empleados-subtitle">
            Agenda activa de: <strong>{esAdmin ? 'Toda la Clínica' : currentUser.name}</strong>
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          
          {/* Filtro de Fecha (Viaje en el tiempo) */}
          <div style={{ width: '200px' }}>
            <Input 
              type="date" label="" value={fechaFiltro} 
              onChange={(e) => setFechaFiltro(e.target.value)} 
              title="Filtrar agenda por fecha"
            />
          </div>
          {fechaFiltro && (
            <button onClick={() => setFechaFiltro('')} className="btn-clear-date" title="Limpiar filtro">✖</button>
          )}

          {/* Switch de Vista */}
          <div className="view-toggle-wrapper">
            <button className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}><List size={18} /></button>
            <button className={`view-toggle-btn ${viewMode === 'calendar' ? 'active' : ''}`} onClick={() => setViewMode('calendar')}><CalendarIcon size={18} /></button>
          </div>
          
          <div style={{ width: '160px' }}>
            <Button icon={Plus} onClick={() => openModal('create')}>Nueva Cita</Button>
          </div>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* TARJETAS DE RESUMEN (KPIs) CON NUESTRA PALETA */}
      <div className="summary-cards-container">
        <div className={`summary-card ${activeTab === 'Todas' ? 'active-primary' : ''}`} onClick={() => setActiveTab('Todas')}>
          <div className="summary-icon" style={{ backgroundColor: 'var(--color-bg-card)', color: 'var(--color-primary)' }}><CalendarDays size={24} /></div>
          <div className="summary-number">{counts.total}</div>
          <div className="summary-label">Total Asignadas</div>
        </div>
        <div className={`summary-card ${activeTab === 'Confirmada' ? 'active-success' : ''}`} onClick={() => setActiveTab('Confirmada')}>
          <div className="summary-icon" style={{ backgroundColor: '#DCFCE7', color: '#16A34A' }}><CheckSquare size={24} /></div>
          <div className="summary-number">{counts.confirmadas}</div>
          <div className="summary-label">Confirmadas</div>
        </div>
        <div className={`summary-card ${activeTab === 'Pendiente' ? 'active-warning' : ''}`} onClick={() => setActiveTab('Pendiente')}>
          <div className="summary-icon" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}><Clock size={24} /></div>
          <div className="summary-number">{counts.pendientes}</div>
          <div className="summary-label">Pendientes</div>
        </div>
        <div className={`summary-card ${activeTab === 'Cancelada' ? 'active-danger' : ''}`} onClick={() => setActiveTab('Cancelada')}>
          <div className="summary-icon" style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}><Ban size={24} /></div>
          <div className="summary-number">{counts.canceladas}</div>
          <div className="summary-label">Canceladas</div>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="dashboard-content-wrapper">
        <h3 className="section-title" style={{ marginBottom: '1.5rem', borderBottom: 'none', display: 'flex', justifyContent: 'space-between' }}>
          {viewMode === 'list' ? 'Listado de Citas' : 'Vista de Calendario'}
          
          {viewMode === 'calendar' && (
            <div className="week-navigator">
              <button onClick={() => changeWeek(-1)}><ChevronLeft size={20} /></button>
              <span className="week-label">Semana del {currentWeekStart.getDate()} de {currentWeekStart.toLocaleString('es-ES', { month: 'short' })}</span>
              <button onClick={() => changeWeek(1)}><ChevronRight size={20} /></button>
            </div>
          )}
        </h3>

        <div className="empleados-table-wrapper" style={{ boxShadow: viewMode === 'calendar' ? 'none' : '0 10px 25px -5px rgba(0, 0, 0, 0.05)', border: viewMode === 'calendar' ? 'none' : '1px solid var(--color-border-light)' }}>
          {loading ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Cargando agenda desde el servidor...</div>
          ) : viewMode === 'calendar' ? (
             /* --- RENDER DEL CALENDARIO --- */
             <div className="calendar-container">
              <div className="calendar-header-grid">
                {getDaysOfWeek().map((day, idx) => {
                  const isToday = new Date().toDateString() === day.toDateString();
                  return (
                    <div key={idx} className={`calendar-day-header ${isToday ? 'is-today' : ''}`}>
                      <span className="day-name">{day.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase()}</span>
                      <span className="day-number">{day.getDate()}</span>
                    </div>
                  );
                })}
              </div>
              <div className="calendar-body-grid">
                {getDaysOfWeek().map((day, idx) => {
                  const dateStr = day.toISOString().split('T')[0];
                  const citasDelDia = citasVisibles.filter(c => c.fecha === dateStr).sort((a, b) => a.hora.localeCompare(b.hora));
                  return (
                    <div key={idx} className="calendar-day-column">
                      {citasDelDia.length === 0 ? <div className="empty-slot">Libre</div> : (
                        citasDelDia.map(cita => (
                          <div key={cita.id} className="calendar-appointment-card" onClick={() => openModal('edit', cita)}>
                            <div className="apt-time">{cita.hora.substring(0, 5)}</div>
                            <div className="apt-patient">{cita.paciente_nombre}</div>
                            <Badge variant={getBadgeVariant(cita.estado)}>{cita.estado}</Badge>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* --- RENDER DE LA TABLA --- */
            <table className="dashboard-table bitrix-style">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Servicio y Médico</th>
                  <th>Fecha y Hora</th>
                  <th>Estado</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citasVisibles.length === 0 ? (
                  <tr><td colSpan={5} className="empty-row">No hay citas registradas para estos filtros.</td></tr>
                ) : (
                  citasVisibles.map(cita => (
                    <tr key={cita.id} className="table-row-hover">
                      <td>
                        <div className="cell-empleado-compound">
                          <Avatar nombre={cita.paciente_nombre.split(' ')[0]} apellidos={cita.paciente_nombre.split(' ')[1] || ''} />
                          <div className="empleado-info">
                            <span className="emp-name">{cita.paciente_nombre}</span>
                            <span className="emp-role">CI: {cita.paciente_ci}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="cell-contact-group">
                          <span className="text-standard">{cita.especialidad}</span>
                          <span className="text-muted">{cita.medico_nombre}</span>
                        </div>
                      </td>
                      <td>
                        <div className="cell-contact-group">
                          <span className="text-standard">{cita.fecha}</span>
                          <span className="text-muted">{cita.hora.substring(0, 5)} hrs</span>
                        </div>
                      </td>
                      <td>
                        {/* Selector de Estado Integrado */}
                        <select 
                          value={cita.estado}
                          onChange={(e) => handleStatusChange(cita.id, e.target.value as CitaEstado)}
                          style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--color-border-light)', fontSize: '0.8rem', backgroundColor: 'transparent', outline: 'none', color: 'var(--color-text-primary)' }}
                        >
                          {ESTADOS_DISPONIBLES.map(est => <option key={est} value={est}>{est}</option>)}
                        </select>
                        <div style={{ marginTop: '0.5rem' }}>
                          <Badge variant={getBadgeVariant(cita.estado)}>{cita.estado}</Badge>
                        </div>
                      </td>
                      <td>
                        <div className="action-btns-right">
                          <IconButton icon={Edit3} variant="edit" onClick={() => openModal('edit', cita)} title="Modificar cita" />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- MODAL (USANDO TUS COMPONENTES INPUT Y SELECT) --- */}
      <Modal isOpen={!!modalMode} onClose={() => setModalMode(null)} title={modalMode === 'create' ? 'Agendar Nueva Cita' : 'Modificar Cita'} maxWidth="800px"
        footer={
          <>
            <div style={{ width: '130px' }}><Button variant="outline" onClick={() => setModalMode(null)} disabled={saving}>Cancelar</Button></div>
            <div style={{ width: '200px' }}><Button onClick={handleSave} isLoading={saving}>Guardar Cita</Button></div>
          </>
        }
      >
        <div className="form-sections-grid">
          <div className="form-section-block">
            <h4 className="section-title">1. Paciente</h4>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <Input label="CI del Paciente *" icon={Search} value={formData.paciente_ci} onChange={e => setFormData({ ...formData, paciente_ci: e.target.value })} />
              </div>
              <div style={{ width: '100px', marginBottom: '2px' }}>
                <Button variant="outline" onClick={handleBuscarPaciente} isLoading={buscandoPaciente}>Buscar</Button>
              </div>
            </div>
            <Input label="Nombre Completo *" icon={User} value={formData.paciente_nombre} onChange={e => setFormData({ ...formData, paciente_nombre: e.target.value })} />
          </div>

          <div className="form-section-block">
            <h4 className="section-title">2. Detalles Clínicos</h4>
            <Select label="Especialidad *" value={formData.especialidad} onChange={e => setFormData({ ...formData, especialidad: e.target.value })} options={[
              { value: 'Medicina General', label: 'Medicina General' },
              { value: 'Fisioterapia', label: 'Fisioterapia' },
              { value: 'Traumatología', label: 'Traumatología' }
            ]} />
            <Input label="Médico Asignado *" value={formData.medico_nombre} onChange={e => setFormData({ ...formData, medico_nombre: e.target.value })} disabled={!esAdmin} title={!esAdmin ? 'Solo el administrador puede reasignar médicos' : ''} />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Input type="date" label="Fecha *" icon={CalendarIcon} value={formData.fecha} onChange={e => setFormData({ ...formData, fecha: e.target.value })} />
              <Input type="time" label="Hora *" icon={Clock} value={formData.hora} onChange={e => setFormData({ ...formData, hora: e.target.value })} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}