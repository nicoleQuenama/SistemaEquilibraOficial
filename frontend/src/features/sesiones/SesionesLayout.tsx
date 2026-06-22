import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  User, Cpu, Play, LineChart, BrainCircuit, Search, Check, AlertCircle 
} from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Avatar from '../../components/ui/Avatar';

import AnalisisBiomecanico from './AnalisisBiomecanico';
import ReporteIA from './ReporteIA';

import '../../styles/sesiones.css';

// Mocks de Base de Datos
const MOCK_PACIENTES = [
  { ci: '895633', nombre: 'Lucas', apellidos: 'Orellana', edad: 8 },
  { ci: '123456', nombre: 'Ana', apellidos: 'García', edad: 24 }
];
const MOCK_HARDWARE = [
  { id: 'hw1', nombre: 'Plantillas Premium Adulto (00:1B:44:11:3A:B7)' },
  { id: 'hw2', nombre: 'Plantillas Pediátricas (A1:2C:55:77:9B:00)' }
];

const TAB_MAP: Record<string, 'biomecanico' | 'reporte'> = {
  analisis: 'biomecanico',
  reporte: 'reporte',
  evaluacion: 'biomecanico',
};

export default function SesionesLayout() {
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');

  const [sessionStarted, setSessionStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<'biomecanico' | 'reporte'>(TAB_MAP[tabFromUrl || ''] || 'biomecanico');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any | null>(tabFromUrl ? MOCK_PACIENTES[0] : null);
  const [selectedHardware, setSelectedHardware] = useState(tabFromUrl ? MOCK_HARDWARE[0].id : '');

  useEffect(() => {
    const mapped = TAB_MAP[tabFromUrl || ''];
    if (mapped) setActiveTab(mapped);
  }, [tabFromUrl]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    const found = MOCK_PACIENTES.find(p => p.ci.includes(e.target.value) || p.apellidos.toLowerCase().includes(e.target.value.toLowerCase()));
    if (e.target.value.length > 2 && found) {
      setSelectedPatient(found);
    } else {
      setSelectedPatient(null);
    }
  };

  const handleStartSession = () => {
    if (selectedPatient && selectedHardware) {
      setSessionStarted(true);
    }
  };

  // --- VISTA DE CONFIGURACIÓN PREVIA ---
  if (!sessionStarted) {
    return (
      <div className="empleados-container">
        <div className="sesiones-setup-wrapper">
          <div className="setup-card">
            <div className="setup-header">
              <h2>Nueva Sesión Clínica</h2>
              <p>Configure los parámetros antes de iniciar la telemetría.</p>
            </div>
            
            <div className="setup-body">
              <div className="setup-section">
                <h4 className="setup-section-title">1. Identificar Paciente</h4>
                <Input 
                  label="Buscar por CI o Apellido" icon={Search} 
                  value={searchQuery} onChange={handleSearch} placeholder="Ej: Orellana" 
                />
                
                {selectedPatient && (
                  <div className="patient-selected-card">
                    <Avatar nombre={selectedPatient.nombre} apellidos={selectedPatient.apellidos} />
                    <div className="p-info">
                      <span className="p-name">{selectedPatient.nombre} {selectedPatient.apellidos}</span>
                      <span className="p-meta">CI: {selectedPatient.ci} • {selectedPatient.edad} años</span>
                    </div>
                    <Check color="#10B981" />
                  </div>
                )}
              </div>

              <div className="setup-section">
                <h4 className="setup-section-title">2. Asignar Dispositivo de Hardware</h4>
                <Select 
                  label="Seleccione el par de plantillas a utilizar"
                  icon={Cpu}
                  value={selectedHardware}
                  onChange={(e) => setSelectedHardware(e.target.value)}
                  options={[
                    { value: '', label: 'Seleccionar dispositivo...' },
                    ...MOCK_HARDWARE.map(hw => ({ value: hw.id, label: hw.nombre }))
                  ]}
                />
              </div>
            </div>

            <div className="setup-footer">
              {!selectedPatient || !selectedHardware ? (
                <div className="setup-warning"><AlertCircle size={16}/> Seleccione un paciente y hardware para continuar.</div>
              ) : <div></div>}
              
              <div style={{ width: '220px' }}>
                <Button 
                  icon={Play} 
                  onClick={handleStartSession} 
                  disabled={!selectedPatient || !selectedHardware}
                >
                  Iniciar Telemetría
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- VISTA DE SESIÓN ACTIVA (El Dashboard Principal) ---
  return (
    <div className="empleados-container">
      <div className="sesiones-header">
        <div className="paciente-context">
          <Avatar nombre={selectedPatient.nombre} apellidos={selectedPatient.apellidos} size="lg" />
          <div>
            <h2>Sesión en Curso</h2>
            <p className="empleados-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={14} /> <strong>{selectedPatient.nombre} {selectedPatient.apellidos}</strong> | Dispositivo: {MOCK_HARDWARE.find(h => h.id === selectedHardware)?.nombre}
            </p>
          </div>
        </div>
        <div>
          <Button variant="outline" onClick={() => setSessionStarted(false)}>Finalizar Sesión</Button>
        </div>
      </div>

      <div className="sesiones-tabs-container">
        <button className={`sesion-tab ${activeTab === 'biomecanico' ? 'active' : ''}`} onClick={() => setActiveTab('biomecanico')}>
          <LineChart size={18} /> Análisis Biomecánico
        </button>
        <button className={`sesion-tab ${activeTab === 'reporte' ? 'active' : ''}`} onClick={() => setActiveTab('reporte')}>
          <BrainCircuit size={18} /> Reporte Clínico (Tutor)
        </button>
      </div>

      <div className="sesiones-content-area">
        {activeTab === 'biomecanico' && <AnalisisBiomecanico />}
        {activeTab === 'reporte' && <ReporteIA paciente={selectedPatient} />}
      </div>
    </div>
  );
}
