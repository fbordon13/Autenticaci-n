# Autenticación con Firebase (Vanilla HTML/CSS/JS)

Aplicación mínima pero completa usando Firebase Authentication con correo/contraseña, Google, verificación de correo, recuperación de contraseña y observador de estado de sesión.

## Requisitos
- Cuenta de Firebase y un proyecto creado
- Habilitar proveedor Email/Password y Google en Authentication
- Orígenes autorizados (Authorized domains): añade `localhost` si usas servidor local

## Configuración
1. En la consola de Firebase crea una app Web y copia la configuración.
2. Edita `firebase.js` y reemplaza:
```js
export const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  appId: "TU_APP_ID",
};
```
3. Inicia un servidor estático (recomendado) y abre `http://localhost:3000` o el puerto indicado.
   - PowerShell: `npx serve -s . -l 3000`
   - Python 3: `python -m http.server 3000`

Nota: Google Sign-In requiere contexto seguro (http/https). Abrir el archivo directamente puede fallar para Google.

## Funcionalidades
- Registro con email/contraseña + envío de verificación
- Inicio de sesión con email/contraseña
- Inicio de sesión con Google (popup)
- Envío de enlace para restablecer contraseña
- Observador `onAuthStateChanged` para proteger la vista de perfil
- Persistencia automática (IndexedDB → LocalStorage → SessionStorage)

## Estructura
- `index.html`: vistas y formularios
- `styles.css`: estilos
- `firebase.js`: inicialización SDK (modular v10)
- `app.js`: lógica de UI y flujos de auth

## Notas
- Añade tu dominio/origen en Authentication > Settings > Authorized domains para Google.
- Si usas varias pestañas, la sesión se comparte por el mismo origen.

## Licencia
MIT
