import React, { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import { apiService } from '../../services/api';

export default function EvolucionComparativa({ ci }: { ci: string }) {
  const [reportes, setReportes] = useState<any[]>([]);
  const [anterior, setAnterior] = useState('');
  const [actual, setActual] = useState('');

  useEffect(() => {
    if (!ci || ci === '—') return;
    apiService.listReportes(ci)
      .then((reports: any[]) => {
        setReportes(reports);
        if (reports.length >= 2) {
          setAnterior(String(reports[reports.length - 1].id));
          setActual(String(reports[0].id));
        } else if (reports.length === 1) {
          setAnterior(String(reports[0].id));
          setActual(String(reports[0].id));
        }
      })
      .catch(() => setReportes([]));
  }, [ci]);

  const reporteAnt = reportes.find(r => String(r.id) === anterior);
  const reporteAct = reportes.find(r => String(r.id) === actual);

  const opts = reportes.map(r => ({
    value: String(r.id),
    label: `${new Date(r.fecha_sesion).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })} — ${r.indicador_progreso || 'Sin dato'}`,
  }));

  if (reportes.length < 2) {
    return (
      <div className="sesion-grid-comparativa">
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
          <ChevronRight size={48} color="#CBD5E1" style={{ marginBottom: '1rem' }} />
          <h3>Se necesitan al menos 2 sesiones</h3>
          <p>Genere más reportes clínicos para poder ver la evolución comparativa entre sesiones.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sesion-grid-comparativa">
      <div className="comp-controls">
        <div style={{ flex: 1 }}>
          <Select label="Punto Base (Pasado)" value={anterior} onChange={(e) => setAnterior(e.target.value)} options={opts} />
        </div>
        <div className="comp-arrow"><ChevronRight size={28} color="#94A3B8" strokeWidth={3} /></div>
        <div style={{ flex: 1 }}>
          <Select label="Punto Actual" value={actual} onChange={(e) => setActual(e.target.value)} options={opts} />
        </div>
      </div>

      <div className="comp-visualizer">
        <div className="comp-side border-right">
          <Badge variant="warning">Pasado</Badge>
          <div style={{ padding: '1rem' }}>
            <p><strong>Izquierdo:</strong> {reporteAnt?.estado_izquierdo || '—'}</p>
            <p><strong>Derecho:</strong> {reporteAnt?.estado_derecho || '—'}</p>
            <p><strong>Simetría:</strong> {reporteAnt?.simetria || '—'}</p>
            <p><strong>Progreso:</strong> {reporteAnt?.indicador_progreso || '—'}</p>
            <p><strong>Recomendaciones:</strong> {reporteAnt?.recomendaciones || '—'}</p>
          </div>
          <div className="comp-stats danger-text">{reporteAnt?.indicador_progreso?.includes('Mejora') ? 'Mejorando' : reporteAnt?.indicador_progreso?.includes('Empeora') ? 'Empeorando' : 'Estable'}</div>
        </div>

        <div className="comp-side">
          <Badge variant="success">Actual</Badge>
          <div style={{ padding: '1rem' }}>
            <p><strong>Izquierdo:</strong> {reporteAct?.estado_izquierdo || '—'}</p>
            <p><strong>Derecho:</strong> {reporteAct?.estado_derecho || '—'}</p>
            <p><strong>Simetría:</strong> {reporteAct?.simetria || '—'}</p>
            <p><strong>Progreso:</strong> {reporteAct?.indicador_progreso || '—'}</p>
            <p><strong>Recomendaciones:</strong> {reporteAct?.recomendaciones || '—'}</p>
          </div>
          <div className={`comp-stats ${reporteAct?.indicador_progreso?.includes('Mejora') ? 'success-text' : reporteAct?.indicador_progreso?.includes('Empeora') ? 'danger-text' : ''}`}>
            {reporteAct?.indicador_progreso || 'Estable'}
          </div>
        </div>
      </div>
    </div>
  );
}
