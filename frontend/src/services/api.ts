// ─────────────────────────────────────────────
//  api.ts — Servicio central de comunicación
//  con el backend a través del API Gateway.
// ─────────────────────────────────────────────

const GATEWAY_URL = 'http://localhost:8000';

interface FetchOptions {
  method: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: FetchOptions = { method: 'GET' }): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.auth) {
    const token = localStorage.getItem('equilibra_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${GATEWAY_URL}${path}`, {
    method: options.method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  // Si la respuesta es 204 No Content, devolver null
  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || `Error ${response.status}: ${response.statusText}`);
  }

  return data as T;
}

// ─────────── INTERFACES DE USUARIO ───────────
export interface UserResponse {
  id: number;
  nombre: string;
  apellidos: string;
  fecha_nacimiento: string;
  profesion: string;
  rol: string;
  direccion: string;
  telefono: string;
  correo_electronico: string;
  especialidad: string;
  turno: string;
  ci: string;
  habilitacion_profesional: string;
  acreditacion_academica: string;
  carnet_sanitario: string;
  is_active: boolean;
  password?: string;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
  user: UserResponse;
}

interface LoginCredentials {
  correo_electronico: string;
  password: string;
}

interface CreateUserData {
  nombre: string;
  apellidos: string;
  fecha_nacimiento: string;
  profesion: string;
  rol: string;
  direccion: string;
  telefono: string;
  correo_electronico: string;
  especialidad: string;
  turno: string;
  ci: string;
  habilitacion_profesional: string;
  acreditacion_academica: string;
  carnet_sanitario: string;
  password: string;
}

interface UpdateUserData {
  nombre?: string;
  apellidos?: string;
  fecha_nacimiento?: string;
  profesion?: string;
  rol?: string;
  direccion?: string;
  telefono?: string;
  correo_electronico?: string;
  especialidad?: string;
  turno?: string;
  ci?: string;
  habilitacion_profesional?: string;
  acreditacion_academica?: string;
  carnet_sanitario?: string;
  is_active?: boolean;
}

// ─────────── INTERFACES DE HISTORIAL MÉDICO ───────────
export interface ExpedienteData {
  nombre: string;
  apellidos: string;
  ci: string;
  sexo: string;
  fecha_nacimiento?: string;
  estado_civil?: string;
  ocupacion?: string;
  direccion?: string;
  peso?: string;
  estatura?: string;
  tipo_sangre?: string;
  enfermedades_base: string;
  alergias: string;
  lesiones: string;
  problemas_vision: string;
  problemas_audicion: string;
  nombre_tutor?: string;
  relacion_paciente?: string;
  tutor_fecha_nacimiento?: string;
  contacto_emergencia: string;
  creado_por: string;
  atendido_por?: string;
}

export interface ExpedienteResponse extends ExpedienteData {
  id: number;
  fecha_creacion: string;
  hora_creacion: string;
  is_active: boolean;
}
// ─────────── INTERFACES DE CITAS MÉDICAS ───────────
export interface CitaData {
  paciente_ci: string;
  paciente_nombre: string;
  especialidad: string;
  medico_nombre: string;
  fecha: string; // Formato YYYY-MM-DD
  hora: string;  // Formato HH:MM o HH:MM:SS
  lugar_consulta: string;
  motivo?: string;
  origen?: string;
}

export type CitaEstado = "Pendiente" | "Confirmada" | "En Sala de Espera" | "En Proceso" | "Concluida" | "Cancelada";

export interface CitaResponse extends CitaData {
  id: number;
  estado: CitaEstado;
  fecha_registro: string;
  hora_registro: string;
} 
// ─────────── INTERFACES DE VINCULACIÓN ───────────
export interface VinculacionResponse {
  id: number;
  paciente_ci_web: string;
  codigo_vinculacion: string;
  estado: string;
  tutor_app_id?: string;
  paciente_app_id?: string;
  created_at: string;
}

export interface DispositivoResponse {
  id: number;
  paciente_ci_web: string;
  mac_address: string;
  alias: string;
  lado?: string;
  estado: string;
  bateria: number;
  precision_sensores?: Record<string, number>;
  ultima_conexion: string;
  created_at: string;
}

export interface VinculacionGenerar {
  paciente_ci_web: string;
}

export interface DispositivoCreate {
  paciente_ci_web: string;
  mac_address: string;
  alias: string;
  lado?: string;
}

// ─────────── SERVICIO API PRINCIPAL ───────────
export const apiService = {
  
  // ─────────── AUTH ───────────
  login: async (credentials: LoginCredentials): Promise<TokenResponse> => {
    const data = await request<TokenResponse>('/users/auth/login', {
      method: 'POST',
      body: credentials,
    });
    localStorage.setItem('equilibra_token', data.access_token);
    return data;
  },

  // ─────────── USERS CRUD ───────────
  listUsers: async (): Promise<UserResponse[]> => {
    return request<UserResponse[]>('/users/users/', { method: 'GET', auth: true });
  },

  getUser: async (id: number): Promise<UserResponse> => {
    return request<UserResponse>(`/users/users/${id}`, { method: 'GET', auth: true });
  },

  createUser: async (userData: CreateUserData): Promise<UserResponse> => {
    return request<UserResponse>('/users/users/', {
      method: 'POST',
      body: userData,
      auth: true,
    });
  },

  updateUser: async (id: number, userData: UpdateUserData): Promise<UserResponse> => {
    return request<UserResponse>(`/users/users/${id}`, {
      method: 'PUT',
      body: userData,
      auth: true,
    });
  },

  deleteUser: async (id: number): Promise<void> => {
    return request<void>(`/users/users/${id}`, { method: 'DELETE', auth: true });
  },

  // ─────────── HISTORIAL MÉDICO CRUD ───────────
  listExpedientes: async (): Promise<ExpedienteResponse[]> => {
    // El Gateway atrapará "/history/" y lo enviará al puerto 8002
    return request<ExpedienteResponse[]>('/history/api/v1/expedientes/', { method: 'GET', auth: true });
  },

  getExpediente: async (id: number): Promise<ExpedienteResponse> => {
    return request<ExpedienteResponse>(`/history/api/v1/expedientes/${id}`, { method: 'GET', auth: true });
  },

  createExpediente: async (data: ExpedienteData): Promise<ExpedienteResponse> => {
    return request<ExpedienteResponse>('/history/api/v1/expedientes/', {
      method: 'POST',
      body: data,
      auth: true,
    });
  },

  updateExpediente: async (id: number, data: Partial<ExpedienteData>): Promise<ExpedienteResponse> => {
    return request<ExpedienteResponse>(`/history/api/v1/expedientes/${id}`, {
      method: 'PUT',
      body: data,
      auth: true,
    });
  },

  archiveExpediente: async (id: number): Promise<void> => {
    return request<void>(`/history/api/v1/expedientes/${id}`, { method: 'DELETE', auth: true });
  },

  // ─────────── CITAS MÉDICAS CRUD ───────────
  listCitas: async (estado?: CitaEstado): Promise<CitaResponse[]> => {
    const url = estado ? `/appointments/api/v1/citas/?estado=${encodeURIComponent(estado)}` : '/appointments/api/v1/citas/';
    return request<CitaResponse[]>(url, { method: 'GET', auth: true });
  },

  getCita: async (id: number): Promise<CitaResponse> => {
    return request<CitaResponse>(`/appointments/api/v1/citas/${id}`, { method: 'GET', auth: true });
  },

  createCita: async (data: CitaData): Promise<CitaResponse> => {
    return request<CitaResponse>('/appointments/api/v1/citas/', {
      method: 'POST',
      body: data,
      auth: true,
    });
  },

  updateCita: async (id: number, data: Partial<CitaData>): Promise<CitaResponse> => {
    return request<CitaResponse>(`/appointments/api/v1/citas/${id}`, {
      method: 'PUT',
      body: data,
      auth: true,
    });
  },

  changeCitaStatus: async (id: number, estado: CitaEstado): Promise<CitaResponse> => {
    return request<CitaResponse>(`/appointments/api/v1/citas/${id}/estado`, {
      method: 'PATCH',
      body: { estado },
      auth: true,
    });
  },

  // ─────────── VINCULACIÓN (TUTORES APP) ───────────
  listVinculaciones: async (): Promise<VinculacionResponse[]> => {
    return request<VinculacionResponse[]>('/vinculacion/api/v1/app/', { method: 'GET', auth: true });
  },

  generarVinculacion: async (data: VinculacionGenerar): Promise<VinculacionResponse> => {
    return request<VinculacionResponse>('/vinculacion/api/v1/app/generar', {
      method: 'POST', body: data, auth: true,
    });
  },

  actualizarVinculacion: async (id: number, data: { tutor_app_id?: string; estado?: string }): Promise<VinculacionResponse> => {
    return request<VinculacionResponse>(`/vinculacion/api/v1/app/${id}`, {
      method: 'PUT', body: data, auth: true,
    });
  },

  // ─────────── DISPOSITIVOS (HARDWARE PLANTILLAS) ───────────
  listDispositivos: async (): Promise<DispositivoResponse[]> => {
    return request<DispositivoResponse[]>('/vinculacion/api/v1/dispositivos/', { method: 'GET', auth: true });
  },

  registrarDispositivo: async (data: DispositivoCreate): Promise<DispositivoResponse> => {
    return request<DispositivoResponse>('/vinculacion/api/v1/dispositivos/registrar', {
      method: 'POST', body: data, auth: true,
    });
  },

  eliminarDispositivo: async (macAddress: string): Promise<void> => {
    return request<void>(`/vinculacion/api/v1/dispositivos/${macAddress}`, { method: 'DELETE', auth: true });
  },

  // ─────────── LECTURAS (TELEMETRÍA) ───────────
  getAnalisisBiomecanico: async (ci: string): Promise<any> => {
    return request<any>(`/lecturas/api/v1/telemetria/paciente/${ci}/analisis-biomecanico`, { method: 'GET', auth: true });
  },

  getHistorialIzquierdo: async (ci: string, limite: number = 100): Promise<any[]> => {
    return request<any[]>(`/lecturas/api/v1/telemetria/paciente/${ci}/historial/izquierdo?limite=${limite}`, { method: 'GET', auth: true });
  },

  getHistorialDerecho: async (ci: string, limite: number = 100): Promise<any[]> => {
    return request<any[]>(`/lecturas/api/v1/telemetria/paciente/${ci}/historial/derecho?limite=${limite}`, { method: 'GET', auth: true });
  },

  // ─────────── REPORTES CLÍNICOS ───────────
  listReportes: async (ci: string): Promise<any[]> => {
    return request<any[]>(`/reportes/api/v1/reportes/paciente/${ci}`, { method: 'GET', auth: true });
  },

  generarReporte: async (data: { paciente_ci_web: string; notas_doctor?: string; recomendaciones?: string }): Promise<any> => {
    return request<any>('/reportes/api/v1/reportes/generar', {
      method: 'POST', body: data, auth: true,
    });
  },

  // ─────────── UTILIDAD ───────────
  logout: (): void => {
    localStorage.removeItem('equilibra_token');
  },

  getToken: (): string | null => {
    return localStorage.getItem('equilibra_token');
  },
};