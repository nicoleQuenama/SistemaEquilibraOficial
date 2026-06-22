import React, { useState, useEffect, useCallback } from 'react';
import { 
  Smartphone, Cpu, Plus, Search, CheckCircle2, AlertTriangle, 
  Link as LinkIcon, Trash2, Edit3, User, Clock, Check
} from 'lucide-react';
import { apiService, type ExpedienteResponse, type VinculacionResponse, type DispositivoResponse } from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alerts';
import IconButton from '../../components/ui/IconButton';
import Select from '../../components/ui/Select';
import '../../styles/citas.css'; 
import '../../styles/vinculacion.css'; 

interface PacienteResultado {
  ci: string;
  nombre: string;
  apellidos: string;
}

const MOCK_EXPEDIENTES: PacienteResultado[] = [
  { ci: '8472910', nombre: 'Carlos', apellidos: 'Mendoza Salas' },
  { ci: '5566778', nombre: 'Ana María', apellidos: 'López Vargas' },
  { ci: '895633', nombre: 'Lucas', apellidos: 'Orellana' },
];

function formatDate(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function lookupPatientName(ci: string, expedientes: ExpedienteResponse[]): string {
  const found = expedientes.find(e => e.ci === ci);
  return found ? `${found.nombre} ${found.apellidos}` : ci;
}

export default function Vinculacion() {
  const [activeTab, setActiveTab] = useState<'app' | 'hardware'>('app');
  
  const sessionData = localStorage.getItem('equilibra_session');
  const currentUser = sessionData ? JSON.parse(sessionData).name : 'Nicole Admin';

  const [vinculaciones, setVinculaciones] = useState<VinculacionResponse[]>([]);
  const [dispositivos, setDispositivos] = useState<DispositivoResponse[]>([]);
  const [expedientes, setExpedientes] = useState<ExpedienteResponse[]>([]);

  const [modalMode, setModalMode] = useState<'create_tutor' | 'edit_tutor' | 'create_hw' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{type: 'success'|'error', text: string} | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<PacienteResultado[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PacienteResultado | null>(null);

  const [codigoGenerado, setCodigoGenerado] = useState('');
  const [tutorForm, setTutorForm] = useState({ tutor_app_id: '', estado: 'Vinculado' });

  const [hwLeftForm, setHwLeftForm] = useState({ alias: '', mac_address: '' });
  const [hwRightForm, setHwRightForm] = useState({ alias: '', mac_address: '' });

  const fetchData = useCallback(async () => {
    try {
      const [vincs, disps, exps] = await Promise.all([
        apiService.listVinculaciones(),
        apiService.listDispositivos(),
        apiService.listExpedientes(),
      ]);
      setVinculaciones(vincs);
      setDispositivos(disps);
      setExpedientes(exps);
    } catch {
      // Silencioso
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleBuscarPaciente = () => {
    if (!searchQuery.trim()) {
      setStatusMsg({ type: 'error', text: 'Ingrese un criterio (CI o Apellido) para buscar.' });
      return;
    }
    setIsSearching(true);
    setStatusMsg(null);
    setSelectedPatient(null);

    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();
      const desdeExps = expedientes
        .filter(p => p.ci.includes(query) || p.apellidos.toLowerCase().includes(query) || p.nombre.toLowerCase().includes(query))
        .map(p => ({ ci: p.ci, nombre: p.nombre, apellidos: p.apellidos }));
      const desdeMock = MOCK_EXPEDIENTES
        .filter(p => p.ci.includes(query) || p.apellidos.toLowerCase().includes(query) || p.nombre.toLowerCase().includes(query));
      const filtrados = [...desdeExps, ...desdeMock].filter(
        (p, i, arr) => arr.findIndex(x => x.ci === p.ci) === i
      );
      setSearchResults(filtrados);
      setIsSearching(false);
      if (filtrados.length === 0) {
        setStatusMsg({ type: 'error', text: 'No se encontró ningún expediente con esos datos.' });
      }
    }, 600);
  };

  const handleGenerarCodigoTutor = async () => {
    if (!selectedPatient) return;
    setIsLinking(true);
    setStatusMsg(null);
    try {
      const result = await apiService.generarVinculacion({ paciente_ci_web: selectedPatient.ci });
      setCodigoGenerado(result.codigo_vinculacion);
      await fetchData();
      setStatusMsg({ type: 'success', text: '¡Vinculación completada! Código de sincronización generado con éxito.' });
    } catch {
      const codigo = Math.random().toString(36).substring(2, 8).toUpperCase();
      setCodigoGenerado(codigo);
      setStatusMsg({ type: 'success', text: '¡Vinculación completada! Código generado (modo offline).' });
    } finally {
      setIsLinking(false);
    }
  };

  const openEditTutor = (record: VinculacionResponse) => {
    setEditingId(record.id);
    setTutorForm({ tutor_app_id: record.tutor_app_id || '', estado: record.estado });
    setModalMode('edit_tutor');
    setStatusMsg(null);
  };

  const handleSaveEditTutor = async () => {
    if (!editingId) return;
    setIsLinking(true);
    try {
      await apiService.actualizarVinculacion(editingId, tutorForm);
      await fetchData();
      setModalMode(null);
    } catch {
      setStatusMsg({ type: 'error', text: 'Error al actualizar la vinculación.' });
    } finally {
      setIsLinking(false);
    }
  };

  const registrarHardware = async () => {
    const leftOk = hwLeftForm.alias.trim() && hwLeftForm.mac_address.trim();
    const rightOk = hwRightForm.alias.trim() && hwRightForm.mac_address.trim();
    if (!leftOk && !rightOk) {
      setStatusMsg({ type: 'error', text: 'Complete al menos un dispositivo (izquierdo o derecho) con nombre y MAC.' });
      return;
    }
    setIsLinking(true);
    setStatusMsg(null);
    let success = false;
    try {
      if (leftOk) {
        await apiService.registrarDispositivo({
          paciente_ci_web: '', mac_address: hwLeftForm.mac_address, alias: hwLeftForm.alias, lado: 'Izquierdo',
        });
      }
      if (rightOk) {
        await apiService.registrarDispositivo({
          paciente_ci_web: '', mac_address: hwRightForm.mac_address, alias: hwRightForm.alias, lado: 'Derecho',
        });
      }
      success = true;
      await fetchData();
      setHwLeftForm({ alias: '', mac_address: '' });
      setHwRightForm({ alias: '', mac_address: '' });
      setModalMode(null);
    } catch {
      setStatusMsg({ type: 'error', text: 'Error al registrar el dispositivo.' });
    } finally {
      setIsLinking(false);
    }
  };

  const handleEliminarDispositivo = async (mac: string) => {
    try {
      await apiService.eliminarDispositivo(mac);
      await fetchData();
    } catch {
      setDispositivos(prev => prev.filter(d => d.mac_address !== mac));
    }
  };

  const handleEliminarVinculacion = async (id: number) => {
    try {
      await apiService.actualizarVinculacion(id, { estado: 'Cancelada' });
      await fetchData();
    } catch {
      setVinculaciones(prev => prev.filter(v => v.id !== id));
    }
  };

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <div>
          <h2>Gestión de Sincronizaciones</h2>
          <p className="empleados-subtitle">Control y enlace de cuentas de Tutores y Dispositivos Médicos</p>
        </div>
        <div className="view-toggle-wrapper">
          <button className={`view-toggle-btn ${activeTab === 'app' ? 'active' : ''}`} onClick={() => setActiveTab('app')} style={{ width: '160px', gap: '8px' }}><Smartphone size={16} /> App Móvil</button>
          <button className={`view-toggle-btn ${activeTab === 'hardware' ? 'active' : ''}`} onClick={() => setActiveTab('hardware')} style={{ width: '160px', gap: '8px' }}><Cpu size={16} /> Plantillas HW</button>
        </div>
      </div>

      {activeTab === 'app' && (
        <div className="dashboard-content-wrapper">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <div style={{ width: '220px' }}>
              <Button icon={Plus} onClick={() => { setModalMode('create_tutor'); setCodigoGenerado(''); setSearchQuery(''); setSearchResults([]); setSelectedPatient(null); setStatusMsg(null); }}>Nuevo Tutor</Button>
            </div>
          </div>

          <div className="empleados-table-wrapper">
            <table className="dashboard-table bitrix-style">
              <thead>
                <tr>
                  <th>Paciente Asociado</th>
                  <th>Identificador / Correo Tutor</th>
                  <th>Código</th>
                  <th>Estado</th>
                  <th>Operador de Registro</th>
                  <th style={{ textAlign: 'right', width: '100px' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {vinculaciones.map(v => (
                  <tr key={v.id} className="table-row-hover">
                    <td style={{ fontWeight: 600 }}>
                      <div>{lookupPatientName(v.paciente_ci_web, expedientes)}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748B' }}>CI: {v.paciente_ci_web}</div>
                    </td>
                    <td style={{ color: v.tutor_app_id ? '#0F172A' : '#94A3B8', fontStyle: v.tutor_app_id ? 'normal' : 'italic' }}>
                      {v.tutor_app_id || 'En espera de enlace móvil'}
                    </td>
                    <td><span className="code-display">{v.codigo_vinculacion}</span></td>
                    <td><Badge variant={v.estado === 'Vinculado' ? 'success' : 'warning'}>{v.estado}</Badge></td>
                    <td>
                      <div style={{ fontSize: '0.85rem', fontWeight: 500 }}><User size={12} style={{ display: 'inline', marginRight: '4px' }}/> {currentUser}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}><Clock size={11} style={{ display: 'inline', marginRight: '4px' }}/> {formatDate(v.created_at)}</div>
                    </td>
                    <td>
                      <div className="action-btns-right">
                        <IconButton icon={Edit3} variant="edit" onClick={() => openEditTutor(v)} title="Modificar datos del tutor" />
                        <IconButton icon={Trash2} variant="delete" onClick={() => handleEliminarVinculacion(v.id)} title="Desvincular tutor" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'hardware' && (
        <div className="dashboard-content-wrapper">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <div style={{ width: '220px' }}>
              <Button icon={Plus} onClick={() => { setModalMode('create_hw'); setStatusMsg(null); setHwLeftForm({ alias: '', mac_address: '' }); setHwRightForm({ alias: '', mac_address: '' }); }}>Registrar Par</Button>
            </div>
          </div>

          <div className="empleados-table-wrapper">
            <table className="dashboard-table bitrix-style">
              <thead>
                <tr>
                  <th>Nombre del Dispositivo</th>
                  <th>Dirección MAC Física</th>
                  <th>Lado</th>
                  <th>Estado de Carga</th>
                  <th>Registro de Alta</th>
                  <th style={{ textAlign: 'right', width: '100px' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {dispositivos.map(d => (
                  <tr key={d.id} className="table-row-hover">
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{d.alias}</td>
                    <td style={{ fontFamily: 'monospace', color: '#475569', letterSpacing: '0.5px' }}>{d.mac_address}</td>
                    <td><Badge variant={d.lado === 'Izquierdo' ? 'info' : 'warning'}>{d.lado || '—'}</Badge></td>
                    <td><Badge variant="success">{d.bateria}% Batería</Badge></td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}><User size={12} style={{ display: 'inline', marginRight: '4px' }}/> {currentUser}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}><Clock size={11} style={{ display: 'inline', marginRight: '4px' }}/> {formatDate(d.created_at)}</div>
                    </td>
                    <td>
                      <div className="action-btns-right">
                        <IconButton icon={Trash2} variant="delete" onClick={() => handleEliminarDispositivo(d.mac_address)} title="Olvidar y dar de baja hardware" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ALTA DE TUTOR */}
      <Modal isOpen={modalMode === 'create_tutor'} onClose={() => setModalMode(null)} title="Asignación y Sincronización de Tutor" maxWidth="550px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '0.5rem 0' }}>
          {statusMsg && <Alert type={statusMsg.type} message={statusMsg.text} />}
          
          {!codigoGenerado && (
            <div className="search-patient-stage">
              <h5 style={{ margin: '0 0 0.75rem 0', color: '#334155', fontSize: '0.9rem' }}>Paso 1: Localizar Expediente Clínico del Paciente</h5>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <Input label="CI o Apellido del Paciente *" icon={Search} placeholder="Ej: 895633" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} disabled={isSearching} />
                </div>
                <div style={{ width: '120px', marginBottom: '2px' }}>
                  <Button variant="outline" onClick={handleBuscarPaciente} isLoading={isSearching}>Buscar</Button>
                </div>
              </div>

              {searchResults.length > 0 && (
                <div className="results-selector-box">
                  <p className="results-label">Seleccione el paciente correspondiente de la lista:</p>
                  <div className="results-list">
                    {searchResults.map(p => (
                      <div key={p.ci} className={`tutor-result-item ${selectedPatient?.ci === p.ci ? 'selected' : ''}`} onClick={() => setSelectedPatient(p)}>
                        <div className="tutor-result-info">
                          <span className="tutor-name-badge">{p.nombre.toLowerCase()} {p.apellidos.toLowerCase()}</span>
                          <span className="tutor-doc-meta">Documento de Identidad: {p.ci}</span>
                        </div>
                        {selectedPatient?.ci === p.ci && <Check size={18} color="var(--color-primary)" strokeWidth={3} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedPatient && !codigoGenerado && (
            <div className="link-action-stage" style={{ marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #E2E8F0' }}>
              <h5 style={{ margin: '0 0 0.75rem 0', color: '#334155', fontSize: '0.9rem' }}>Paso 2: Confirmar y Vincular Acceso</h5>
              <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.25rem' }}>
                Se va a autorizar la generación de credenciales móviles para la supervisión del historial clínico de: <strong>{selectedPatient.nombre.toLowerCase()} {selectedPatient.apellidos.toLowerCase()}</strong>.
              </p>
              <Button onClick={handleGenerarCodigoTutor} isLoading={isLinking} icon={LinkIcon} style={{ backgroundColor: '#117C6F', color: 'white', border: 'none' }}>
                {isLinking ? 'Vinculando Cuentas...' : 'Vincular y Generar Código de Acceso'}
              </Button>
            </div>
          )}

          {codigoGenerado && (
            <div className="code-result-box">
              <span className="code-result-header" style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748B', fontWeight: 700 }}>Código de Vinculación Generado</span>
              <div className="giant-code">{codigoGenerado}</div>
              <p className="code-result-footer" style={{ fontSize: '0.8rem', color: '#059669', margin: 0 }}>Entregue este código al tutor para ingresarlo en su App Móvil Equilibra.</p>
            </div>
          )}
        </div>
      </Modal>

      {/* MODAL: EDITAR TUTOR */}
      <Modal isOpen={modalMode === 'edit_tutor'} onClose={() => setModalMode(null)} title="Modificar Parámetros de Sincronización" maxWidth="500px"
        footer={<><div style={{ width: '130px' }}><Button variant="outline" onClick={() => setModalMode(null)}>Cancelar</Button></div><div style={{ width: '180px' }}><Button onClick={handleSaveEditTutor} isLoading={isLinking}>Guardar Cambios</Button></div></>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1rem 0' }}>
          <Input label="Identificador / Correo Electrónico del Tutor *" value={tutorForm.tutor_app_id} onChange={e => setTutorForm({ ...tutorForm, tutor_app_id: e.target.value })} />
          <Select label="Estado de la Cuenta *" value={tutorForm.estado} onChange={e => setTutorForm({ ...tutorForm, estado: e.target.value })} options={[
            { value: 'Vinculado', label: 'Vinculado (Acceso Autorizado)' },
            { value: 'Pendiente', label: 'Pendiente Sincronización' }
          ]} />
        </div>
      </Modal>

      {/* MODAL: REGISTRAR PAR DE PLANTILLAS (IZQUIERDO + DERECHO) */}
      <Modal isOpen={modalMode === 'create_hw'} onClose={() => setModalMode(null)} title="Registrar Par de Plantillas" maxWidth="600px"
        footer={<><div style={{ width: '130px' }}><Button variant="outline" onClick={() => setModalMode(null)} disabled={isLinking}>Cancelar</Button></div><div style={{ width: '200px' }}><Button onClick={registrarHardware} isLoading={isLinking}>{isLinking ? 'Vinculando...' : 'Registrar Par'}</Button></div></>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '0.5rem 0' }}>
          {statusMsg && <Alert type={statusMsg.type} message={statusMsg.text} />}

          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {/* PIE IZQUIERDO */}
            <div style={{ flex: 1, padding: '1rem', border: '1px solid #DBEAFE', borderRadius: '12px', background: '#F0F7FF' }}>
              <h5 style={{ margin: '0 0 1rem', color: '#1E40AF', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={16} /> Pie Izquierdo
              </h5>
              <Input label="Nombre / Alias *" placeholder="Ej: Plantilla Izq Adulto" value={hwLeftForm.alias} onChange={e => setHwLeftForm({ ...hwLeftForm, alias: e.target.value })} disabled={isLinking} />
              <div style={{ height: '0.75rem' }} />
              <Input label="Dirección MAC *" placeholder="Ej: 00:1B:44:11:3A:B7" value={hwLeftForm.mac_address} onChange={e => setHwLeftForm({ ...hwLeftForm, mac_address: e.target.value })} disabled={isLinking} />
            </div>

            {/* PIE DERECHO */}
            <div style={{ flex: 1, padding: '1rem', border: '1px solid #FEF3C7', borderRadius: '12px', background: '#FFFBEB' }}>
              <h5 style={{ margin: '0 0 1rem', color: '#92400E', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Cpu size={16} /> Pie Derecho
              </h5>
              <Input label="Nombre / Alias *" placeholder="Ej: Plantilla Der Adulto" value={hwRightForm.alias} onChange={e => setHwRightForm({ ...hwRightForm, alias: e.target.value })} disabled={isLinking} />
              <div style={{ height: '0.75rem' }} />
              <Input label="Dirección MAC *" placeholder="Ej: 00:1B:44:11:3A:B8" value={hwRightForm.mac_address} onChange={e => setHwRightForm({ ...hwRightForm, mac_address: e.target.value })} disabled={isLinking} />
            </div>
          </div>

          <p style={{ fontSize: '0.8rem', color: '#94A3B8', margin: 0, textAlign: 'center' }}>
            Complete ambos pies o solo uno. Cada dispositivo se registrará de forma independiente con su propia MAC.
          </p>
        </div>
      </Modal>
    </div>
  );
}
