import React, { useState, useEffect } from 'react';
import {
  Plus, Edit3, Archive, Search, User, Activity, AlertTriangle,
  Droplet, Phone, ShieldAlert, Clock, Info, Hash, MapPin, Briefcase,
  ChevronLeft, FileText
} from 'lucide-react';
import { apiService, type ExpedienteData, type ExpedienteResponse, type UserResponse } from '../../services/api';

import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import IconButton from '../../components/ui/IconButton';
import '../../styles/empleados.css';

type ModalMode = 'create' | 'edit' | null;

interface MedicoOption {
  value: string;
  label: string;
}

const EMPTY_FORM: ExpedienteData = {
  nombre: '', apellidos: '', ci: '', sexo: '', fecha_nacimiento: '', estado_civil: '', ocupacion: '', direccion: '',
  peso: '', estatura: '', tipo_sangre: '',
  enfermedades_base: 'Ninguna', alergias: 'Ninguna', lesiones: 'Ninguna', problemas_vision: 'No', problemas_audicion: 'No',
  nombre_tutor: '', relacion_paciente: '', tutor_fecha_nacimiento: '', contacto_emergencia: '',
  creado_por: 'Nicole Admin',
  atendido_por: ''
};

export default function HistorialMedico() {
  const [expedientes, setExpedientes] = useState<ExpedienteResponse[]>([]);
  const [medicos, setMedicos] = useState<MedicoOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtro, setFiltro] = useState('Todos');
  const [selected, setSelected] = useState<ExpedienteResponse | null>(null);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [formData, setFormData] = useState<any>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ExpedienteResponse | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchExpedientes = async () => {
    setLoading(true);
    try {
      const data = await apiService.listExpedientes();
      setExpedientes(data);
    } catch {
      // Silencioso
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicos = async () => {
    try {
      const users = await apiService.listUsers();
      const doctores = users.filter(u => u.rol === 'Especialista' || u.rol === 'Médico General' || u.rol === 'Fisioterapeuta');
      setMedicos([
        { value: '', label: 'Por asignar / En espera...' },
        ...doctores.map(u => ({
          value: `${u.nombre} ${u.apellidos}`,
          label: `${u.nombre} ${u.apellidos} (${u.especialidad || u.rol})`
        }))
      ]);
    } catch {
      setMedicos([
        { value: '', label: 'Por asignar / En espera...' },
        { value: 'Dr. Roberto Salas', label: 'Dr. Roberto Salas' },
        { value: 'Dra. María Gómez', label: 'Dra. María Gómez' }
      ]);
    }
  };

  useEffect(() => {
    fetchExpedientes();
    fetchMedicos();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      apiService.listExpedientes().then(setExpedientes).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const openModal = (mode: ModalMode, record?: ExpedienteResponse) => {
    setModalMode(mode);
    if (mode === 'create') {
      setFormData({ ...EMPTY_FORM });
      setEditingId(null);
    } else if (record) {
      setEditingId(record.id);
      setFormData({ ...record });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (!formData.nombre.trim() || !formData.apellidos.trim() || !formData.ci.trim() || !formData.contacto_emergencia.trim()) {
        throw new Error('Nombre, Apellidos, CI y Contacto de Emergencia son obligatorios.');
      }

      if (modalMode === 'create') {
        await apiService.createExpediente(formData as ExpedienteData);
      } else if (modalMode === 'edit' && editingId) {
        await apiService.updateExpediente(editingId, formData);
      }

      await fetchExpedientes();
      setModalMode(null);
    } catch {
      // Silencioso
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget || !archiveTarget.id) return;
    try {
      await apiService.archiveExpediente(archiveTarget.id);
      await fetchExpedientes();
      setArchiveTarget(null);
      if (selected?.id === archiveTarget.id) setSelected(null);
    } catch {
      // Silencioso
    }
  };

  const filtered = expedientes.filter(h => {
    const matchSearch = `${h.nombre} ${h.apellidos} ${h.ci} ${h.tipo_sangre}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFiltro = filtro === 'Todos' ? true : (filtro === 'Activos' ? h.is_active : !h.is_active);
    return matchSearch && matchFiltro;
  });

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <div>
          <h2>Expedientes Médicos</h2>
          <p className="empleados-subtitle">{expedientes.length} pacientes registrados</p>
        </div>
        <div style={{ width: '200px' }}>
          <Button icon={Plus} onClick={() => openModal('create')}>Crear Expediente</Button>
        </div>
      </div>

      <div className="empleados-toolbar">
        <div className="toolbar-search">
          <Input label="" icon={Search} placeholder="Buscar paciente por nombre o CI..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="toolbar-filters">
          <button className={`filter-pill ${filtro === 'Todos' ? 'active' : ''}`} onClick={() => setFiltro('Todos')}>Todos <span className="pill-count">{expedientes.length}</span></button>
          <button className={`filter-pill ${filtro === 'Activos' ? 'active' : ''}`} onClick={() => setFiltro('Activos')}>Activos</button>
          <button className={`filter-pill ${filtro === 'Inactivos' ? 'active' : ''}`} onClick={() => setFiltro('Inactivos')}>Archivados</button>
        </div>
      </div>

      {/* --- LISTADO (sin selección) --- */}
      {!selected && (
        <div className="empleados-table-wrapper premium-shadow" style={{ overflowX: 'auto' }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>Cargando...</div>
          ) : (
            <table className="empleados-table bitrix-style">
              <thead><tr><th>Paciente</th><th>Contacto</th><th style={{ width: '120px' }}>Acciones</th></tr></thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={3} className="empty-row">No se encontraron registros.</td></tr>
                )}
                {filtered.map(exp => (
                  <tr
                    key={exp.id}
                    className={`table-row-hover ${!exp.is_active ? 'row-inactive' : ''}`}
                    onClick={() => setSelected(exp)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <div className="cell-empleado-compound">
                        <Avatar nombre={exp.nombre} apellidos={exp.apellidos} isActive={exp.is_active} />
                        <div className="empleado-info">
                          <span className="emp-name">{exp.nombre} {exp.apellidos}</span>
                          <span className="emp-role">CI: {exp.ci} | {exp.sexo}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cell-contact-group">
                        <span className="text-standard">{exp.contacto_emergencia}</span>
                        <span className="text-muted">{exp.nombre_tutor || 'Sin tutor'}</span>
                      </div>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <div className="action-btns-right">
                        <IconButton icon={Edit3} variant="edit" onClick={() => openModal('edit', exp)} disabled={!exp.is_active} />
                        <IconButton icon={AlertTriangle} variant="delete" onClick={() => setArchiveTarget(exp)} disabled={!exp.is_active} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* --- PANEL DE DETALLE PROFESIONAL --- */}
      {selected && (
        <div className="detail-panel">

          {/* ─── CABECERA CON FONDO GRADIENTE ─── */}
          <div className="profile-header-card">
            <div className="profile-header-bg" />
            <div className="profile-header-content">
              <div className="profile-header-top">
                <Avatar nombre={selected.nombre} apellidos={selected.apellidos} size="lg" isActive={selected.is_active} />
                <button className="btn-back" onClick={() => setSelected(null)}>
                  <ChevronLeft size={14} /> Volver
                </button>
              </div>
              <h2 className="profile-name">{selected.nombre} {selected.apellidos}</h2>
              <div className="profile-meta">
                <span className="profile-meta-item"><Hash size={13} /> {selected.ci}</span>
                <span className="profile-meta-divider">|</span>
                <span className="profile-meta-item"><User size={13} /> {selected.sexo}</span>
                {selected.fecha_nacimiento && (
                  <><span className="profile-meta-divider">|</span><span className="profile-meta-item"><Clock size={13} /> {selected.fecha_nacimiento}</span></>
                )}
                <Badge variant={selected.is_active ? 'success' : 'gray'} style={{ marginLeft: '0.75rem' }}>
                  {selected.is_active ? 'Activo' : 'Archivado'}
                </Badge>
              </div>
              <div className="profile-actions">
                <div style={{ width: '160px' }}>
                  <Button icon={Edit3} onClick={() => openModal('edit', selected)}>Editar</Button>
                </div>
                <div style={{ width: '180px' }}>
                  <Button icon={FileText} variant="outline" onClick={() => window.open(`/history/api/v1/expedientes/${selected.id}/pdf`, '_blank')}>
                    Exportar PDF
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* ─── CUERPO DEL DETALLE ─── */}
          <div className="detail-body-grid">

            {/* Columna izquierda */}
            <div className="detail-column">

              {/* Signos Vitales */}
              <div className="detail-card">
                <div className="detail-card-header">
                  <Activity size={18} color="#0F766E" />
                  <span>Signos Vitales</span>
                </div>
                <div className="detail-card-grid">
                  <div className="vital-card">
                    <span className="vital-label">Peso</span>
                    <p className="vital-value">{selected.peso || '—'} kg</p>
                  </div>
                  <div className="vital-card">
                    <span className="vital-label">Estatura</span>
                    <p className="vital-value">{selected.estatura || '—'} m</p>
                  </div>
                  <div className="vital-card">
                    <span className="vital-label">Tipo de Sangre</span>
                    <p className="vital-value"><Droplet size={14} color="#DC2626" style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> {selected.tipo_sangre || '—'}</p>
                  </div>
                </div>
              </div>

              {/* Antecedentes */}
              <div className="detail-card">
                <div className="detail-card-header">
                  <ShieldAlert size={18} color="#D97706" />
                  <span>Antecedentes Médicos</span>
                </div>
                <div className="detail-card-list">
                  <div className="detail-list-item">
                    <span className="detail-list-label">Enfermedades Base</span>
                    <span className="detail-list-value">{selected.enfermedades_base || 'Ninguna'}</span>
                  </div>
                  <div className="detail-list-item">
                    <span className="detail-list-label">Alergias</span>
                    <span className="detail-list-value">{selected.alergias || 'Ninguna'}</span>
                  </div>
                  <div className="detail-list-item">
                    <span className="detail-list-label">Lesiones Previas</span>
                    <span className="detail-list-value">{selected.lesiones || 'Ninguna'}</span>
                  </div>
                  <div className="detail-list-item">
                    <span className="detail-list-label">Visión / Audición</span>
                    <span className="detail-list-value">{selected.problemas_vision || 'Normal'} / {selected.problemas_audicion || 'Normal'}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Columna derecha */}
            <div className="detail-column">

              {/* Información General */}
              <div className="detail-card">
                <div className="detail-card-header">
                  <User size={18} color="#0F766E" />
                  <span>Información General</span>
                </div>
                <div className="detail-card-list">
                  {selected.ocupacion && (
                    <div className="detail-list-item">
                      <span className="detail-list-label"><Briefcase size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> Ocupación</span>
                      <span className="detail-list-value">{selected.ocupacion}</span>
                    </div>
                  )}
                  {selected.estado_civil && (
                    <div className="detail-list-item">
                      <span className="detail-list-label"><User size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> Estado Civil</span>
                      <span className="detail-list-value">{selected.estado_civil}</span>
                    </div>
                  )}
                  {selected.direccion && (
                    <div className="detail-list-item">
                      <span className="detail-list-label"><MapPin size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> Dirección</span>
                      <span className="detail-list-value">{selected.direccion}</span>
                    </div>
                  )}
                  {selected.atendido_por && (
                    <div className="detail-list-item">
                      <span className="detail-list-label"><User size={14} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} /> Médico Tratante</span>
                      <span className="detail-list-value">{selected.atendido_por}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Tutor y Emergencia */}
              <div className="detail-card">
                <div className="detail-card-header">
                  <Phone size={18} color="#0F766E" />
                  <span>Tutor y Emergencia</span>
                </div>
                <div className="detail-card-list">
                  <div className="detail-list-item">
                    <span className="detail-list-label">Tutor / Responsable</span>
                    <span className="detail-list-value">{selected.nombre_tutor || 'El paciente'}</span>
                  </div>
                  <div className="detail-list-item">
                    <span className="detail-list-label">Relación</span>
                    <span className="detail-list-value">{selected.relacion_paciente || '—'}</span>
                  </div>
                  {selected.tutor_fecha_nacimiento && (
                    <div className="detail-list-item">
                      <span className="detail-list-label">Nac. Tutor</span>
                      <span className="detail-list-value">{selected.tutor_fecha_nacimiento}</span>
                    </div>
                  )}
                  <div className="detail-list-item">
                    <span className="detail-list-label">Contacto Emergencia</span>
                    <span className="detail-list-value" style={{ color: '#D97706', fontWeight: 600 }}>{selected.contacto_emergencia}</span>
                  </div>
                </div>
              </div>

              {/* Trazabilidad */}
              <div className="detail-card">
                <div className="detail-card-header">
                  <Clock size={18} color="#64748B" />
                  <span>Trazabilidad</span>
                </div>
                <div className="detail-card-list">
                  <div className="detail-list-item">
                    <span className="detail-list-label">Creado</span>
                    <span className="detail-list-value">{selected.fecha_creacion} {selected.hora_creacion}</span>
                  </div>
                  <div className="detail-list-item">
                    <span className="detail-list-label">Por</span>
                    <span className="detail-list-value">{selected.creado_por}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* MODAL DE FORMULARIO (CREAR / EDITAR) */}
      <Modal
        isOpen={!!modalMode} onClose={() => setModalMode(null)}
        title={modalMode === 'create' ? 'Apertura de Historial Clínico' : 'Actualizar Historial Clínico'}
        maxWidth="1000px"
        footer={
          <>
            <div style={{ width: '140px' }}><Button variant="outline" onClick={() => setModalMode(null)} disabled={saving}>Cancelar</Button></div>
            <div style={{ width: '220px' }}><Button onClick={handleSave} isLoading={saving}>Guardar Expediente</Button></div>
          </>
        }
      >
        <div className="form-sections-grid">

          <div className="form-section-block">
            <h4 className="section-title"><User size={16} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} /> Datos Personales</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '2 1 250px' }}>
                <Input label="Nombre(s) *" icon={User} value={formData.nombre || ''} onChange={e => setFormData({ ...formData, nombre: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 180px' }}>
                <Input label="Apellidos *" value={formData.apellidos || ''} onChange={e => setFormData({ ...formData, apellidos: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 150px' }}>
                <Input label="Cédula de Identidad *" icon={Hash} value={formData.ci || ''} onChange={e => setFormData({ ...formData, ci: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 160px' }}>
                <Input type="date" label="Fecha de Nacimiento" icon={Clock} value={formData.fecha_nacimiento || ''} onChange={e => setFormData({ ...formData, fecha_nacimiento: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 140px' }}>
                <Select label="Sexo *" value={formData.sexo || ''} onChange={e => setFormData({ ...formData, sexo: e.target.value })} options={[
                  { value: 'Femenino', label: 'Femenino' }, { value: 'Masculino', label: 'Masculino' }, { value: 'Otro', label: 'Otro' }
                ]} />
              </div>
            </div>
          </div>

          <div className="form-section-block">
            <h4 className="section-title">2. Antecedentes Físicos y Médicos</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 120px' }}>
                <Input label="Peso (kg)" value={formData.peso || ''} onChange={e => setFormData({ ...formData, peso: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 120px' }}>
                <Input label="Estatura (m)" value={formData.estatura || ''} onChange={e => setFormData({ ...formData, estatura: e.target.value })} />
              </div>
              <div style={{ flex: '2 1 200px' }}>
                <Select label="T. Sangre" icon={Droplet} value={formData.tipo_sangre || ''} onChange={e => setFormData({ ...formData, tipo_sangre: e.target.value })} options={[
                  { value: 'A+', label: 'A+' }, { value: 'A-', label: 'A-' }, { value: 'B+', label: 'B+' }, { value: 'B-', label: 'B-' },
                  { value: 'AB+', label: 'AB+' }, { value: 'O+', label: 'O+' }, { value: 'O-', label: 'O-' }
                ]} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 220px' }}>
                <Input label="Enfermedades Base" icon={Activity} value={formData.enfermedades_base || ''} onChange={e => setFormData({ ...formData, enfermedades_base: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 220px' }}>
                <Input label="Alergias" icon={ShieldAlert} value={formData.alergias || ''} onChange={e => setFormData({ ...formData, alergias: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 100%' }}>
                <Input label="Lesiones Previas" value={formData.lesiones || ''} onChange={e => setFormData({ ...formData, lesiones: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 200px' }}>
                <Input label="Problemas Visión" value={formData.problemas_vision || ''} onChange={e => setFormData({ ...formData, problemas_vision: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 200px' }}>
                <Input label="Problemas Audición" value={formData.problemas_audicion || ''} onChange={e => setFormData({ ...formData, problemas_audicion: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="form-section-block" style={{ gridColumn: '1 / -1' }}>
            <h4 className="section-title"><User size={16} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} /> Tutor o Responsable</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '2 1 260px' }}>
                <Input label="Nombre del Tutor" value={formData.nombre_tutor || ''} onChange={e => setFormData({ ...formData, nombre_tutor: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 180px' }}>
                <Input type="date" label="Fecha de Nac. Tutor" icon={Clock} value={formData.tutor_fecha_nacimiento || ''} onChange={e => setFormData({ ...formData, tutor_fecha_nacimiento: e.target.value })} />
              </div>
              <div style={{ flex: '1 1 170px' }}>
                <Select label="Relación con Paciente" value={formData.relacion_paciente || ''} onChange={e => setFormData({ ...formData, relacion_paciente: e.target.value })} options={[
                  { value: 'Ninguna', label: 'Ninguna' },
                  { value: 'Madre/Padre', label: 'Madre / Padre' }, { value: 'Cónyuge', label: 'Cónyuge' }, { value: 'Hijo/a', label: 'Hijo/a' }
                ]} />
              </div>
              <div style={{ flex: '1 1 190px' }}>
                <Input label="Contacto Emergencia *" icon={Phone} value={formData.contacto_emergencia || ''} onChange={e => setFormData({ ...formData, contacto_emergencia: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 160px' }}>
                <Select label="Estado Civil" value={formData.estado_civil || ''} onChange={e => setFormData({ ...formData, estado_civil: e.target.value })} options={[
                  { value: 'Soltero/a', label: 'Soltero/a' }, { value: 'Casado/a', label: 'Casado/a' }, { value: 'Viudo/a', label: 'Viudo/a' }
                ]} />
              </div>
              <div style={{ flex: '1 1 200px' }}>
                <Input label="Ocupación" icon={Briefcase} value={formData.ocupacion || ''} onChange={e => setFormData({ ...formData, ocupacion: e.target.value })} />
              </div>
              <div style={{ flex: '2 1 280px' }}>
                <Input label="Dirección Actual" icon={MapPin} value={formData.direccion || ''} onChange={e => setFormData({ ...formData, direccion: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="form-section-block" style={{ gridColumn: '1 / -1', backgroundColor: '#FAFBFC', border: '1px dashed #CBD5E1' }}>
            <h4 className="section-title" style={{ color: '#64748B', borderBottom: 'none', marginBottom: 0 }}>
              <Info size={16} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} /> Auditoría y Trazabilidad
            </h4>
            <p style={{ fontSize: '0.8rem', color: '#94A3B8', margin: '0 0 1rem', fontStyle: 'italic' }}>
              Fechas y creador generados automáticamente. Solo lectura.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: '1 1 180px' }}>
                <Input label="Fecha de Registro" icon={Clock} value={formData.fecha_creacion || ''} readOnly disabled />
              </div>
              <div style={{ flex: '1 1 120px' }}>
                <Input label="Hora Exacta" icon={Clock} value={formData.hora_creacion || ''} readOnly disabled />
              </div>
              <div style={{ flex: '1 1 200px' }}>
                <Input label="Creado Por" icon={User} value={formData.creado_por || ''} readOnly disabled />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ flex: '1 1 350px' }}>
                <Select label="Asignar Médico Tratante" value={formData.atendido_por || ''} onChange={e => setFormData({ ...formData, atendido_por: e.target.value })} options={medicos} />
              </div>
            </div>
          </div>

        </div>
      </Modal>

      {/* MODAL DE ELIMINAR (borrado lógico) */}
      <Modal isOpen={!!archiveTarget} onClose={() => setArchiveTarget(null)} title="Eliminar Expediente" maxWidth="450px"
        footer={
          <div style={{ display: 'flex', width: '100%', gap: '1rem' }}>
            <Button variant="outline" onClick={() => setArchiveTarget(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleArchive}>Sí, Eliminar</Button>
          </div>
        }
      >
        <div className="delete-confirmation-body">
          <div className="warning-icon-wrapper" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
            <AlertTriangle size={36} />
          </div>
          <h4>¿Eliminar historial de {archiveTarget?.nombre}?</h4>
          <p>El expediente quedará en estado de solo lectura. No se eliminarán datos permanentemente por normativa de auditoría médica.</p>
        </div>
      </Modal>

    </div>
  );
}
