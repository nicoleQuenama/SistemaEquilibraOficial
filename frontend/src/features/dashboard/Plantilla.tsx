/**
 * ============================================================================
 * ARCHIVO: Plantilla.tsx (TelemetriaPlantillas)
 * DESCRIPCIÓN: Panel de Telemetría Biomecánica en tiempo real.
 * LAYOUT: 3 Columnas -> (Listado) | (Visor de Imagen) | (Panel de Datos Lateral)
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import { Cpu, Search, BatteryFull, BatteryMedium, BatteryLow, Activity, Wifi } from 'lucide-react';
import Input from '../../components/ui/Input';
import '../../styles/telemetria.css';

// IMPORTAMOS LA IMAGEN REAL 
import imgPlantillas from '../../assets/plantillas_base.png';

interface Sensores {
  FSR_talon: number;
  FSR_arco: number;           
  FSR_metatarso_int: number;
  FSR_metatarso_ext: number;
}

interface PlantillaIndividual {
  mac_address: string;
  bateria: number;
  sensores: Sensores;
  ultima_conexion: string;
}

interface ParPlantillas {
  id: number;
  modelo: string;
  izquierdo: PlantillaIndividual;
  derecho: PlantillaIndividual;
}

export default function TelemetriaPlantillas() {
  const [pares, setPares] = useState<ParPlantillas[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPar, setSelectedPar] = useState<ParPlantillas | null>(null);

  useEffect(() => {
    const mockPares: ParPlantillas[] = [
      {
        id: 1,
        modelo: 'Plantilla Ortopédica Adulto Premium',
        izquierdo: {
          mac_address: 'A1:2C:55:77:9B:00', bateria: 58,
          sensores: { FSR_talon: 42, FSR_arco: 71, FSR_metatarso_int: 85, FSR_metatarso_ext: 30 }, ultima_conexion: 'Hace 4 min',
        },
        derecho: {
          mac_address: '00:1B:44:11:3A:B7', bateria: 89,
          sensores: { FSR_talon: 94, FSR_arco: 39, FSR_metatarso_int: 64, FSR_metatarso_ext: 50 }, ultima_conexion: 'En vivo',
        },
      }
    ];
    setPares(mockPares);
    setSelectedPar(mockPares[0]);
  }, []);

  const filtered = pares.filter(p =>
    p.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.izquierdo.mac_address.includes(searchTerm) ||
    p.derecho.mac_address.includes(searchTerm)
  );

  const renderBattery = (level: number) => {
    if (level > 60) return <span className="battery-badge success"><BatteryFull size={14} /> {level}%</span>;
    if (level > 20) return <span className="battery-badge warning"><BatteryMedium size={14} /> {level}%</span>;
    return <span className="battery-badge danger"><BatteryLow size={14} /> {level}%</span>;
  };

  return (
    <div className="empleados-container">
      <div className="empleados-header">
        <div>
          <h2>Diagnóstico y Telemetría Hardware</h2>
          <p className="empleados-subtitle">Monitoreo en tiempo real de pares de plantillas inteligentes</p>
        </div>
      </div>

      <div className="telemetria-layout">
        
        {/* =========================================================
            COLUMNA 1: LISTADO (IZQUIERDA)
        ========================================================= */}
        <aside className="telemetria-sidebar">
          <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #E2E8F0', marginBottom: '1rem' }}>
            <Input label="" icon={Search} placeholder="Buscar por modelo o MAC..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>

          <div className="hw-list">
            {filtered.map(par => (
              <div key={par.id} className={`hw-list-item ${selectedPar?.id === par.id ? 'active' : ''}`} onClick={() => setSelectedPar(par)}>
                <div className="hw-list-icon"><Cpu size={18} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="hw-list-title">{par.modelo}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Par completo (2 plantillas)</div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="empty-search-text">No se encontraron pares registrados.</div>}
          </div>
        </aside>

        {/* =========================================================
            COLUMNA 2: VISUALIZADOR CENTRAL (IMAGEN)
        ========================================================= */}
        <main className="telemetria-main-panel">
          {selectedPar ? (
            <div className="hw-large-view">
              
              <div className="hw-large-header">
                <h3><Activity size={22} color="var(--color-primary)" /> {selectedPar.modelo}</h3>
                <div className="hw-connection-status"><Wifi size={14} /> Transmisión: <strong>En vivo</strong></div>
              </div>

              <div className="pair-visualizer-body">
                <div className="real-image-container">
                  <img src={imgPlantillas} alt="Plantillas MedKo" className="plantillas-base-img" />
                  
                  {/* SENSORES PIE IZQUIERDO */}
                  <div className="sensor-dot-real talon-izq" style={{ opacity: Math.max(selectedPar.izquierdo.sensores.FSR_talon / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.izquierdo.sensores.FSR_talon}%</span>
                  </div>
                  <div className="sensor-dot-real arco-izq" style={{ opacity: Math.max(selectedPar.izquierdo.sensores.FSR_arco / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.izquierdo.sensores.FSR_arco}%</span>
                  </div>
                  <div className="sensor-dot-real meta-int-izq" style={{ opacity: Math.max(selectedPar.izquierdo.sensores.FSR_metatarso_int / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.izquierdo.sensores.FSR_metatarso_int}%</span>
                  </div>
                  <div className="sensor-dot-real meta-ext-izq" style={{ opacity: Math.max(selectedPar.izquierdo.sensores.FSR_metatarso_ext / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.izquierdo.sensores.FSR_metatarso_ext}%</span>
                  </div>

                  {/* SENSORES PIE DERECHO */}
                  <div className="sensor-dot-real talon-der" style={{ opacity: Math.max(selectedPar.derecho.sensores.FSR_talon / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.derecho.sensores.FSR_talon}%</span>
                  </div>
                  <div className="sensor-dot-real arco-der" style={{ opacity: Math.max(selectedPar.derecho.sensores.FSR_arco / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.derecho.sensores.FSR_arco}%</span>
                  </div>
                  <div className="sensor-dot-real meta-int-der" style={{ opacity: Math.max(selectedPar.derecho.sensores.FSR_metatarso_int / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.derecho.sensores.FSR_metatarso_int}%</span>
                  </div>
                  <div className="sensor-dot-real meta-ext-der" style={{ opacity: Math.max(selectedPar.derecho.sensores.FSR_metatarso_ext / 100, 0.15) }}>
                    <span className="sensor-value">{selectedPar.derecho.sensores.FSR_metatarso_ext}%</span>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="empty-state-large">Seleccione un par de plantillas del catálogo lateral.</div>
          )}
        </main>

        {/* =========================================================
            COLUMNA 3: PANEL LATERAL DE DATOS (DERECHA)
        ========================================================= */}
        {selectedPar && (
          <aside className="telemetria-right-sidebar">
            
            {/* --- SECCIÓN PIE IZQUIERDO --- */}
            <div className="pair-side-data">
              <div className="pair-side-label izquierdo">Pie Izquierdo</div>
              
              <div className="telemetry-data-card">
                <div className="data-row"><span className="data-label">Dirección MAC</span> <span className="data-mono">{selectedPar.izquierdo.mac_address}</span></div>
                <div className="data-row"><span className="data-label">Batería</span> <span>{renderBattery(selectedPar.izquierdo.bateria)}</span></div>
                <div className="data-row"><span className="data-label">Conexión</span> <span style={{color: '#64748B'}}>{selectedPar.izquierdo.ultima_conexion}</span></div>
              </div>
              
              <div className="sensor-stats-wrapper">
                <div className="stat-mini-box border-blue">
                  <span className="sl">Precisión<br/>Calcáneo</span>
                  <span className="sv">{selectedPar.izquierdo.sensores.FSR_talon}%</span>
                </div>
                <div className="stat-mini-box border-red">
                  <span className="sl">Precisión<br/>Arco Plantar</span>
                  <span className="sv">{selectedPar.izquierdo.sensores.FSR_arco}%</span>
                </div>
                <div className="stat-mini-box border-orange">
                  <span className="sl">Precisión<br/>1er Metatarso</span>
                  <span className="sv">{selectedPar.izquierdo.sensores.FSR_metatarso_int}%</span>
                </div>
                <div className="stat-mini-box border-teal">
                  <span className="sl">Precisión<br/>5to Metatarso</span>
                  <span className="sv">{selectedPar.izquierdo.sensores.FSR_metatarso_ext}%</span>
                </div>
              </div>
            </div>

            <hr style={{ borderTop: '2px dashed #E2E8F0', margin: '0.5rem 0', borderBottom: 'none' }} />

            {/* --- SECCIÓN PIE DERECHO --- */}
            <div className="pair-side-data">
              <div className="pair-side-label derecho">Pie Derecho</div>
              
              <div className="telemetry-data-card">
                <div className="data-row"><span className="data-label">Dirección MAC</span> <span className="data-mono">{selectedPar.derecho.mac_address}</span></div>
                <div className="data-row"><span className="data-label">Batería</span> <span>{renderBattery(selectedPar.derecho.bateria)}</span></div>
                <div className="data-row"><span className="data-label">Conexión</span> <span style={{color: '#64748B'}}>{selectedPar.derecho.ultima_conexion}</span></div>
              </div>

              <div className="sensor-stats-wrapper">
                <div className="stat-mini-box border-blue">
                  <span className="sl">Precisión<br/>Calcáneo</span>
                  <span className="sv">{selectedPar.derecho.sensores.FSR_talon}%</span>
                </div>
                <div className="stat-mini-box border-red">
                  <span className="sl">Precisión<br/>Arco Plantar</span>
                  <span className="sv">{selectedPar.derecho.sensores.FSR_arco}%</span>
                </div>
                <div className="stat-mini-box border-orange">
                  <span className="sl">Precisión<br/>1er Metatarso</span>
                  <span className="sv">{selectedPar.derecho.sensores.FSR_metatarso_int}%</span>
                </div>
                <div className="stat-mini-box border-teal">
                  <span className="sl">Precisión<br/>5to Metatarso</span>
                  <span className="sv">{selectedPar.derecho.sensores.FSR_metatarso_ext}%</span>
                </div>
              </div>
            </div>

          </aside>
        )}
      </div>
    </div>
  );
}