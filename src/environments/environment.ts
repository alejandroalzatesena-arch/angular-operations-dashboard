export const environment = {
  production: false,
  /**
   * URL base de la API real.
   * Para desarrollo local con el mock server incluido: http://localhost:3001
   * Para apuntar a tu backend real, cambia este valor (ej: https://api.miempresa.com)
   */
  apiUrl: 'http://localhost:3001',
  /**
   * Ruta del endpoint de autenticación (se concatena a apiUrl).
   * Ajusta si tu API usa otra ruta, por ejemplo: '/api/auth/login'
   */
  authLoginPath: '/login',
  /** Ruta del recurso de registros (se concatena a apiUrl). */
  recordsPath: '/records',
};
