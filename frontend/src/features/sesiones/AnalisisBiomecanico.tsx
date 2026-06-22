import { useState, useEffect, useRef } from 'react';
import { Play, Square, FastForward, Rewind, Activity, WifiOff, Stethoscope, Save } from 'lucide-react';
import Button from '../../components/ui/Button';
import imgPlantillas from '../../assets/plantillas_base.png';

interface TelemetryData {
  izq: { force: number; max: number; avg: number; surf: number };
  der: { force: number; max: number; avg: number; surf: number };
}

interface GaitWave {
  red: string;
  green: string;
}

// --- HELPERS ---

const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));

const generateWave = (): GaitWave => {
  const makePath = (base: number, amp: number, phase: number): string => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = (i / 40) * 500;
      const a = (i / 40) * Math.PI * 6 + phase;
      const y = base + Math.sin(a) * amp + (Math.random() - 0.5) * amp * 0.3;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
    }
    return pts.join(' ');
  };
  const phase = Math.random() * Math.PI * 2;
  return {
    red: makePath(70, 18, phase),
    green: makePath(40, 15, phase + 0.8),
  };
};

const generateMockData = (): TelemetryData => ({
  izq: { force: rand(45, 88), max: rand(60, 92), avg: rand(35, 70), surf: rand(50, 85) },
  der: { force: rand(40, 80), max: rand(55, 85), avg: rand(30, 65), surf: rand(45, 80) },
});

// --- SUB-COMPONENTES ---

const CircleStat = ({ label, value, subValue }: { label: string, value: number, subValue: string }) => {
  const strokeDasharray = `${value} 100`;
  const uid = `glow-${label.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <div className="circle-stat-box">
      <span className="c-label">{label}</span>
      <div className="c-indicator-wrapper">
        <svg viewBox="0 0 36 36" className="c-svg">
          <filter id={uid}><feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#E5E7EB" floodOpacity="0.5" /></filter>
          <path className="c-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path className="c-fill" filter={`url(#${uid})`} strokeDasharray={strokeDasharray} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
        </svg>
        <div className="c-content">
          <span className="c-val">{value}<span style={{fontSize: '0.6rem'}}>%</span></span>
          <span className="c-sub">{subValue}</span>
        </div>
      </div>
    </div>
  );
};

const GaitGraph = ({ title, wave }: { title: string, wave: GaitWave }) => (
  <div className="gait-panel">
    <div className="gait-header">
      <span className="gait-title">{title}</span>
    </div>
    <div className="gait-svg-wrapper">
      <svg viewBox="0 0 500 100" preserveAspectRatio="none" className="gait-svg">
        <line x1="0" y1="25" x2="500" y2="25" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="0" y1="50" x2="500" y2="50" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="0" y1="75" x2="500" y2="75" stroke="#334155" strokeWidth="1" strokeDasharray="4 4" />
        <path d={wave.red} fill="none" stroke="#EF4444" strokeWidth="2.5" style={{ filter: 'drop-shadow(0px 2px 4px rgba(239, 68, 68, 0.4))' }} />
        <path d={wave.green} fill="none" stroke="#10B981" strokeWidth="2.5" style={{ filter: 'drop-shadow(0px 2px 4px rgba(16, 185, 129, 0.4))' }} />
      </svg>
    </div>
  </div>
);

interface Props {
  hardwareId?: string;
}

export default function AnalisisBiomecanico({ hardwareId }: Props) {
  const [isLive, setIsLive] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error' | 'offline'>('connecting');
  const [data, setData] = useState<TelemetryData>({
    izq: { force: 0, max: 0, avg: 0, surf: 0 },
    der: { force: 0, max: 0, avg: 0, surf: 0 }
  });
  const [waveA, setWaveA] = useState<GaitWave>(generateWave());
  const [waveB, setWaveB] = useState<GaitWave>(generateWave());

  const mockTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Mock real-time data when WS is not connected
  useEffect(() => {
    const tick = () => {
      setData(generateMockData());
      setWaveA(generateWave());
      setWaveB(generateWave());
    };
    tick();
    mockTimer.current = setInterval(tick, 400);
    return () => { if (mockTimer.current) clearInterval(mockTimer.current); };
  }, []);

  // WebSocket real connection
  useEffect(() => {
    let ws: WebSocket;

    if (isLive) {
      setConnectionStatus('connecting');
      const wsUrl = import.meta.env.VITE_WS_TELEMETRIA_URL || 'ws://localhost:8080/ws/telemetria';
      ws = new WebSocket(`${wsUrl}?dispositivo=${hardwareId || 'default'}`);

      ws.onopen = () => setConnectionStatus('connected');

      ws.onmessage = (event) => {
        try {
          const telemetryData: TelemetryData = JSON.parse(event.data);
          setData({
            izq: { force: telemetryData.izq.force || 0, max: telemetryData.izq.max || 0, avg: telemetryData.izq.avg || 0, surf: telemetryData.izq.surf || 0 },
            der: { force: telemetryData.der.force || 0, max: telemetryData.der.max || 0, avg: telemetryData.der.avg || 0, surf: telemetryData.der.surf || 0 }
          });
        } catch (error) {
          console.error("Error parseando JSON de telemetría:", error);
        }
      };

      ws.onerror = () => setConnectionStatus('error');
      ws.onclose = () => setConnectionStatus('offline');
    } else {
      setConnectionStatus('offline');
    }

    return () => {
      if (ws && ws.readyState === WebSocket.OPEN) ws.close();
    };
  }, [isLive, hardwareId]);

  return (
    <div className="dark-biomechanic-dashboard">

      {/* HEADER */}
      <div className="dark-header">
        <div className="dark-toggle-group">
          <button className={`dark-toggle-btn ${isLive ? 'active' : ''}`} onClick={() => setIsLive(true)}>
            <Activity size={16} /> EN VIVO
          </button>
          <button className={`dark-toggle-btn ${!isLive ? 'active' : ''}`} onClick={() => setIsLive(false)}>
            HISTÓRICO / SESIÓN PASADA
          </button>
        </div>

        <div className="ws-status-badge">
          {connectionStatus === 'connected' && <><Activity size={14} color="#10B981" /> <span>Recibiendo datos ESP32</span></>}
          {connectionStatus === 'connecting' && <><Activity size={14} color="#F59E0B" /> <span>Conectando al microservicio...</span></>}
          {connectionStatus === 'error' && <><WifiOff size={14} color="#EF4444" /> <span style={{ color: '#EF4444' }}>Error de conexión WS</span></>}
          {connectionStatus === 'offline' && <><Square size={14} /> <span>Transmisión en pausa</span></>}
        </div>
      </div>

      {/* ÁREA PRINCIPAL */}
      <div className="dark-main-workspace">

        {/* PANEL IZQUIERDO: Plantillas y Círculos */}
        <div className="dark-visualizer-panel">

          <div className="dark-col-circles">
            <CircleStat label="Force" value={Math.round(data.izq.force)} subValue={(data.izq.force * 0.012).toFixed(2)} />
            <CircleStat label="Max Pressure" value={Math.round(data.izq.max)} subValue={(data.izq.max * 0.021).toFixed(2)} />
            <CircleStat label="Avg. Pressure" value={Math.round(data.izq.avg)} subValue={(data.izq.avg * 0.015).toFixed(2)} />
            <CircleStat label="Surface" value={Math.round(data.izq.surf)} subValue={(data.izq.surf * 0.025).toFixed(2)} />
          </div>

          <div className="dark-col-center">
              <div className="dark-image-container">
              <img src={imgPlantillas} alt="Plantillas" className="dark-plantillas-img" />
              {/* Pie Izquierdo — 4 sensores */}
              <div className="sensor-dot-real talon-izq" style={{ opacity: data.izq.force / 100 }} />
              <div className="sensor-dot-real arco-izq" style={{ opacity: data.izq.avg / 100 }} />
              <div className="sensor-dot-real meta-int-izq" style={{ opacity: data.izq.max / 100 }} />
              <div className="sensor-dot-real meta-ext-izq" style={{ opacity: data.izq.surf / 100 }} />
              {/* Pie Derecho — 4 sensores */}
              <div className="sensor-dot-real talon-der" style={{ opacity: data.der.force / 100 }} />
              <div className="sensor-dot-real arco-der" style={{ opacity: data.der.avg / 100 }} />
              <div className="sensor-dot-real meta-int-der" style={{ opacity: data.der.max / 100 }} />
              <div className="sensor-dot-real meta-ext-der" style={{ opacity: data.der.surf / 100 }} />
            </div>

            <div className={`dark-playback-controls ${isLive ? 'disabled' : ''}`}>
              <button className="pb-btn"><Play size={16} fill="currentColor" /></button>
              <button className="pb-btn"><Square size={14} fill="currentColor" /></button>
              <button className="pb-btn"><Rewind size={16} fill="currentColor" /></button>
              <button className="pb-btn"><FastForward size={16} fill="currentColor" /></button>
            </div>
          </div>

          <div className="dark-col-circles">
            <CircleStat label="Force" value={Math.round(data.der.force)} subValue={(data.der.force * 0.012).toFixed(2)} />
            <CircleStat label="Max Pressure" value={Math.round(data.der.max)} subValue={(data.der.max * 0.021).toFixed(2)} />
            <CircleStat label="Avg. Pressure" value={Math.round(data.der.avg)} subValue={(data.der.avg * 0.015).toFixed(2)} />
            <CircleStat label="Surface" value={Math.round(data.der.surf)} subValue={(data.der.surf * 0.025).toFixed(2)} />
          </div>
        </div>

        {/* PANEL DERECHO: Gráficas de Ondas */}
        <div className="dark-graphs-panel">
          <div className="graphs-legend-top">
            <span className="l-item"><span className="l-color red"></span> Left</span>
            <span className="l-item"><span className="l-color green"></span> Right</span>
          </div>
          <GaitGraph title="FORCE (Kgf)" wave={waveA} />
          <GaitGraph title="PRESSURE (KPa)" wave={waveB} />
        </div>

      </div>

      {/* ANOTACIONES MÉDICAS */}
      <div className="dark-annotations-panel">
        <div className="ann-header">
          <h4 className="ann-title"><Stethoscope size={18} color="#14B8A6" /> Anotaciones Clínicas del Especialista</h4>
        </div>
        <textarea
          className="dark-textarea"
          placeholder="Escriba sus observaciones clínicas de esta sesión aquí..."
          defaultValue="Se observa una corrección favorable en la pronación del pie izquierdo. El ciclo de marcha muestra un leve desfase en la fase de apoyo medio del pie derecho. Mantener el tratamiento actual."
          rows={3}
        />
        <div className="ann-footer">
          <Button icon={Save} style={{ backgroundColor: '#14B8A6', color: '#111827', fontWeight: 800, border: 'none' }}>
            Guardar Observaciones
          </Button>
        </div>
      </div>

    </div>
  );
}
