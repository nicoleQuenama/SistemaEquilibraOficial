import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Search, Key, Power, PowerOff, AlertTriangle, ShieldCheck, Mail, Hash, Phone, Briefcase } from 'lucide-react';
import { apiService, type UserResponse } from '../../services/api';

// Componentes UI Reutilizables
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Alert from '../../components/ui/Alerts';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import IconButton from '../../components/ui/IconButton';

import '../../styles/empleados.css';

interface EmpleadoForm {
  nombre: string; apellidos: string; correo_electronico: string; rol: string;
  ci: string; password: string; fecha_nacimiento: string; profesion: string;
  direccion: string; telefono: string; especialidad: string; turno: string;
  habilitacion_profesional: string; acreditacion_academica: string; carnet_sanitario: string; is_active: boolean;
}

type ModalMode = 'create' | 'edit' | 'credentials' | null;

const EMPTY_FORM: EmpleadoForm = {
  nombre: '', apellidos: '', correo_electronico: '', rol: '', ci: '', password: '', 
  fecha_nacimiento: '', profesion: '', direccion: '', telefono: '', especialidad: '', 
  turno: '', habilitacion_profesional: '', acreditacion_academica: '', carnet_sanitario: '',
  is_active: true,
};

export default function Empleados() {
  const [empleados, setEmpleados] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroRol, setFiltroRol] = useState('Todos');
  
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [formData, setFormData] = useState<EmpleadoForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserResponse | null>(null);
  
  const [saving, setSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    apiService.listUsers().then(setEmpleados).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      apiService.listUsers().then(setEmpleados).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const openModal = (mode: ModalMode, emp?: UserResponse) => {
    setModalMode(mode);
    setError('');
    if (mode === 'create') { setFormData(EMPTY_FORM); setEditingId(null); }
    else if (emp) {
      setEditingId(emp.id);
      setFormData({ 
        ...emp, password: '', is_active: emp.is_active,
        especialidad: emp.especialidad || '', 
        habilitacion_profesional: emp.habilitacion_profesional || '', 
        acreditacion_academica: emp.acreditacion_academica || '', 
        carnet_sanitario: emp.carnet_sanitario || '',
      });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modalMode === 'credentials' && editingId) {
        const updateData: any = { correo_electronico: formData.correo_electronico };
        if (formData.password.trim()) updateData.password = formData.password;
        const actualizado = await apiService.updateUser(editingId, updateData);
        setEmpleados(prev => prev.map(e => e.id === editingId ? actualizado : e));
      } else if (modalMode === 'create') {
        const nuevo = await apiService.createUser(formData);
        setEmpleados(prev => [...prev, nuevo]);
      } else if (modalMode === 'edit' && editingId) {
        const { password, ...updateFields } = formData;
        const dataToUpdate = password.trim() ? { ...updateFields, password } : updateFields;
        const actualizado = await apiService.updateUser(editingId, dataToUpdate);
        setEmpleados(prev => prev.map(e => e.id === editingId ? actualizado : e));
      }
      setModalMode(null);
    } catch (err) { setError(err instanceof Error ? err.message : 'Error al guardar'); } 
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try { await apiService.deleteUser(deleteTarget.id); setEmpleados(prev => prev.filter(e => e.id !== deleteTarget.id)); setDeleteTarget(null); } 
    finally { setIsDeleting(false); }
  };

  const handleToggleActive = async (emp: UserResponse) => {
    setTogglingId(emp.id);
    try { const updated = await apiService.updateUser(emp.id, { is_active: !emp.is_active }); setEmpleados(prev => prev.map(e => e.id === emp.id ? updated : e)); } 
    finally { setTogglingId(null); }
  };

  const filtered = empleados.filter(e => {
    const matchesSearch = `${e.nombre} ${e.apellidos} ${e.correo_electronico} ${e.rol} ${e.ci}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filtroRol === 'Todos' ? true : (filtroRol === 'Activos' ? e.is_active : e.rol === 'Administrativo');
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <div><h2>Gestion de Personal</h2><p className="empleados-subtitle">{empleados.length} personal existente</p></div>
        <div style={{ width: '180px' }}><Button icon={Plus} onClick={() => openModal('create')}>Crear</Button></div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="empleados-toolbar">
        <div className="toolbar-search"><Input label="" icon={Search} placeholder="Buscar empleado..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
        <div className="toolbar-filters">
          <button className={`filter-pill ${filtroRol === 'Todos' ? 'active' : ''}`} onClick={() => setFiltroRol('Todos')}>Todos <span className="pill-count">{empleados.length}</span></button>
          <button className={`filter-pill ${filtroRol === 'Activos' ? 'active' : ''}`} onClick={() => setFiltroRol('Activos')}>Activos</button>
        </div>
      </div>

      <div className="empleados-table-wrapper premium-shadow">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>Cargando directorio...</div>
        ) : (
          <table className="empleados-table bitrix-style">
            <thead><tr><th>Empleado</th><th>Especialidad / Depto.</th><th>Contacto</th><th>Estado</th><th style={{ textAlign: 'right' }}>Acciones</th></tr></thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="empty-row">No se encontraron registros.</td></tr>
              )}
              {filtered.map(emp => (
                <tr key={emp.id} className={`table-row-hover ${!emp.is_active ? 'row-inactive' : ''}`}>
                  <td>
                    <div className="cell-empleado-compound">
                      <Avatar nombre={emp.nombre} apellidos={emp.apellidos} isActive={emp.is_active} />
                      <div className="empleado-info">
                        <span className="emp-name">{emp.nombre} {emp.apellidos}</span>
                        <span className="emp-role">{emp.rol}</span>
                        {emp.rol === 'Administrativo' && <span className="emp-badge-admin"><ShieldCheck size={12}/> Admin</span>}
                      </div>
                    </div>
                  </td>
                  <td><span className="text-standard">{emp.especialidad || emp.profesion}</span></td>
                  <td><div className="cell-contact-group"><span className="text-standard">{emp.correo_electronico}</span><span className="text-muted">{emp.telefono}</span></div></td>
                  <td><Badge variant={emp.is_active ? 'success' : 'gray'}>{emp.is_active ? 'Activo' : 'Desactivado'}</Badge></td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="action-btns-right">
                      <IconButton icon={Edit3} variant="edit" onClick={() => openModal('edit', emp)} />
                      <IconButton icon={Key} variant="key" onClick={() => openModal('credentials', emp)} />
                      <IconButton icon={emp.is_active ? PowerOff : Power} variant="power" onClick={() => handleToggleActive(emp)} isLoading={togglingId === emp.id} />
                      <IconButton icon={Trash2} variant="delete" onClick={() => setDeleteTarget(emp)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={!!modalMode} onClose={() => setModalMode(null)} title={modalMode === 'create' ? 'Crear Usuario' : modalMode === 'credentials' ? 'Credenciales de Acceso' : 'Modificar Expediente'} maxWidth={modalMode === 'credentials' ? '500px' : '850px'} footer={<><div style={{ width: '130px' }}><Button variant="outline" onClick={() => setModalMode(null)} disabled={saving}>Cancelar</Button></div><div style={{ width: '200px' }}><Button onClick={handleSave} isLoading={saving}>{modalMode === 'create' ? 'Invitar' : 'Guardar'}</Button></div></>}>
        {modalMode === 'credentials' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem' }}>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', margin: 0 }}>
              Actualizando acceso para <strong>{formData.nombre} {formData.apellidos}</strong>.
            </p>
            <Input type="email" label="Correo Electrónico" icon={Mail} value={formData.correo_electronico} onChange={e => setFormData({ ...formData, correo_electronico: e.target.value })} />
            <Input type="password" label="Nueva Contraseña" icon={Key} placeholder="Dejar en blanco para mantener la actual" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
          </div>
        ) : (
          <div className="form-sections-grid">
            <div className="form-section-block">
              <h4 className="section-title">1. Datos Personales</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <Input label="Nombre(s)" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <Input label="Apellidos" value={formData.apellidos} onChange={e => setFormData({ ...formData, apellidos: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: '1 1 180px' }}>
                  <Input type="date" label="Fecha de Nacimiento" value={formData.fecha_nacimiento} onChange={e => setFormData({ ...formData, fecha_nacimiento: e.target.value })} />
                </div>
                <div style={{ flex: '1 1 180px' }}>
                  <Input label="Cédula de Identidad" icon={Hash} value={formData.ci} onChange={e => setFormData({ ...formData, ci: e.target.value })} />
                </div>
              </div>
            </div>

            <div className="form-section-block">
              <h4 className="section-title">2. Contacto y Acceso</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: '1 1 180px' }}>
                  <Input label="Teléfono" icon={Phone} value={formData.telefono} onChange={e => setFormData({ ...formData, telefono: e.target.value })} />
                </div>
                <div style={{ flex: '2 1 240px' }}>
                  <Input label="Dirección" value={formData.direccion} onChange={e => setFormData({ ...formData, direccion: e.target.value })} />
                </div>
              </div>
              {modalMode === 'create' && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <Input type="email" label="Correo Electrónico" icon={Mail} value={formData.correo_electronico} onChange={e => setFormData({ ...formData, correo_electronico: e.target.value })} />
                  </div>
                  <div style={{ flex: '1 1 200px' }}>
                    <Input type="password" label="Contraseña" placeholder="Mínimo 8 caracteres" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                  </div>
                </div>
              )}
            </div>

            <div className="form-section-block">
              <h4 className="section-title">3. Perfil Profesional</h4>
              <Input label="Profesión / Título" icon={Briefcase} value={formData.profesion} onChange={e => setFormData({ ...formData, profesion: e.target.value })} />
              <Select label="Rol" value={formData.rol} onChange={e => setFormData({ ...formData, rol: e.target.value })} options={[
                { value: 'Fisioterapeuta', label: 'Fisioterapeuta' },
                { value: 'Doctor', label: 'Médico General' }, { value: 'Enfermería', label: 'Enfermería' },
                { value: 'Administrativo', label: 'Administrativo' }
              ]} />
              <Select label="Turno" value={formData.turno} onChange={e => setFormData({ ...formData, turno: e.target.value })} options={[
                { value: 'Mañana', label: 'Mañana ' }, { value: 'Tarde', label: 'Tarde ' }
              ]} />
              <Input label="Especialidad (Opcional)" value={formData.especialidad} onChange={e => setFormData({ ...formData, especialidad: e.target.value })} />
            </div>

            <div className="form-section-block">
              <h4 className="section-title">4. Credenciales (Opcionales)</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <Input label="Matrícula / Habilitación" value={formData.habilitacion_profesional} onChange={e => setFormData({ ...formData, habilitacion_profesional: e.target.value })} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <Input label="Acreditación Académica" value={formData.acreditacion_academica} onChange={e => setFormData({ ...formData, acreditacion_academica: e.target.value })} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <Input label="Carnet Sanitario" value={formData.carnet_sanitario} onChange={e => setFormData({ ...formData, carnet_sanitario: e.target.value })} />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirmar Eliminación" maxWidth="420px" footer={<><Button variant="outline" onClick={() => setDeleteTarget(null)}>No, cancelar</Button><Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>Sí, eliminar</Button></>}>
        <div className="delete-confirmation-body">
          <div className="warning-icon-wrapper"><AlertTriangle size={36} strokeWidth={2.5} /></div>
          <h4>¿Eliminar registro de usuario?</h4>
          <p>Está a punto de eliminar permanentemente a <strong>{deleteTarget?.nombre} {deleteTarget?.apellidos}</strong>. Esta acción no se puede deshacer.</p>
        </div>
      </Modal>
    </div>
  );
}
