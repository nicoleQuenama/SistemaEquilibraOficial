/**
 * ============================================================================
 * ARCHIVO: ReporteIA.tsx
 * DESCRIPCIÓN: Reporte amigable con conclusiones de Inteligencia Artificial.
 * ============================================================================
 */

import { BrainCircuit, Download } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function ReporteIA({ paciente }: { paciente: any }) {
  return (
    <div className="reporte-ia-container">
      
      <div className="reporte-header">
        <div>
          <h3>Interpretación Clínica y Reporte de Sesión</h3>
          <p>Resultados analizados por el Motor de IA Equilibra</p>
        </div>
        <div style={{ width: '220px' }}>
          <Button icon={Download} style={{ backgroundColor: '#0F766E' }}>Exportar Reporte PDF</Button>
        </div>
      </div>

      <div className="reporte-grid">
        
        {/* Lado Izquierdo: El Análisis */}
        <div className="reporte-card ia-insight">
          <div className="ia-header-title">
            <BrainCircuit size={24} color="#8B5CF6" />
            <h4>Conclusión Automática</h4>
          </div>
          <p className="reporte-text">
            Durante la sesión de telemetría de hoy, {paciente?.nombre} ha demostrado una <strong>estabilidad superior al 85%</strong> en su marcha. La asimetría de fuerza entre el pie izquierdo (48%) y el derecho (52%) se encuentra dentro del rango de tolerancia normal.
          </p>
          
          <div className="lecturas-box">
            <h5>Resumen de Lecturas Relevantes:</h5>
            <ul>
              <li><strong>Fuerza en Calcáneo (Talón):</strong> Distribución uniforme. Se eliminó la pisada en "garra".</li>
              <li><strong>1er Metatarso (Izquierdo):</strong> Muestra un pico de presión de 85KPa, sugiriendo un impulso correcto en la fase de despegue.</li>
              <li><strong>Desfase de Ciclo:</strong> 1150ms detectados, lo cual indica un ritmo de caminata fluido sin arrastre.</li>
            </ul>
          </div>
        </div>

        {/* Lado Derecho: Recomendaciones */}
        <div className="reporte-card reco-insight">
          <h4>Recomendaciones para el Tutor</h4>
          <p className="reporte-text" style={{ marginBottom: '1.5rem' }}>
            Basado en las lecturas de esta sesión, se sugieren las siguientes acciones para continuar con la corrección biomecánica en casa:
          </p>
          
          <div className="reco-list">
            <div className="reco-item">
              <span className="reco-number">1</span>
              <div>
                <strong>Ajuste de Calzado:</strong> Asegúrese de que el calzado escolar donde se insertan las plantillas no tenga la suela desgastada hacia adentro (pronación).
              </div>
            </div>
            <div className="reco-item">
              <span className="reco-number">2</span>
              <div>
                <strong>Ejercicios de Fortalecimiento:</strong> Realizar caminata de puntillas por 3 minutos diarios para fortalecer el arco plantar.
              </div>
            </div>
            <div className="reco-item">
              <span className="reco-number">3</span>
              <div>
                <strong>Próxima Revisión:</strong> Se recomienda agendar una sesión de control en 30 días para evaluar la adaptación a las plantillas.
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}