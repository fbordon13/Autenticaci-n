import {
  auth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
} from './firebase.js';

// UI helpers
const $ = (sel, parent=document) => parent.querySelector(sel);
const $$ = (sel, parent=document) => Array.from(parent.querySelectorAll(sel));

function showToast(message, type = 'info') {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function switchView(targetSelector) {
  $$('.view').forEach(v => v.classList.remove('visible'));
  const target = $(targetSelector);
  if (target) target.classList.add('visible');
  $$('#nav-auth .link').forEach(b => b.classList.remove('active'));
  $$('#nav-auth .link').forEach(b => {
    if (b.dataset.target === targetSelector) b.classList.add('active');
  });
}

// Nav buttons and inline links
$$('[data-target]').forEach(el => {
  el.addEventListener('click', (e) => {
    const target = e.currentTarget.getAttribute('data-target');
    switchView(target);
  });
});

// Forms
const formLogin = $('#form-login');
const formSignup = $('#form-signup');
const formReset = $('#form-reset');

formLogin?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim();
  const password = $('#login-password').value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    showToast('Sesión iniciada');
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

formSignup?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#signup-email').value.trim();
  const password = $('#signup-password').value;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(cred.user);
    showToast('Cuenta creada. Verifica tu correo.');
    switchView('#view-login');
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

formReset?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#reset-email').value.trim();
  try {
    await sendPasswordResetEmail(auth, email);
    showToast('Enlace de recuperación enviado');
    switchView('#view-login');
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

$('#btn-google')?.addEventListener('click', async () => {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    showToast('Autenticado con Google');
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

$('#btn-logout')?.addEventListener('click', async () => {
  try {
    await signOut(auth);
    showToast('Sesión cerrada');
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

$('#btn-send-verification')?.addEventListener('click', async () => {
  try {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
      showToast('Correo de verificación enviado');
    }
  } catch (err) {
    showToast(parseAuthError(err));
  }
});

// Auth observer
onAuthStateChanged(auth, (user) => {
  const btnProfile = $('#btn-show-profile');
  if (!user) {
    btnProfile?.setAttribute('hidden', '');
    switchView('#view-login');
    return;
  }
  btnProfile?.removeAttribute('hidden');
  // Populate profile
  $('#profile-uid').textContent = user.uid;
  $('#profile-email').textContent = user.email || '-';
  $('#profile-verified').textContent = user.emailVerified ? 'Sí' : 'No';
  $('#profile-provider').textContent = user.providerData.map(p => p.providerId).join(', ');

  const verificationBanner = $('#email-verification');
  if (user.email && !user.emailVerified) {
    verificationBanner?.removeAttribute('hidden');
  } else {
    verificationBanner?.setAttribute('hidden', '');
  }

  switchView('#view-profile');
});

function parseAuthError(error) {
  const code = error?.code || 'auth/error';
  const map = {
    'auth/email-already-in-use': 'El correo ya está registrado.',
    'auth/invalid-email': 'Correo inválido.',
    'auth/weak-password': 'La contraseña es muy débil (mínimo 6).',
    'auth/user-not-found': 'Usuario no encontrado.',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/popup-closed-by-user': 'Ventana cerrada por el usuario.',
    'auth/operation-not-allowed': 'Operación no permitida.',
  };
  return map[code] || `Error: ${code}`;
}


