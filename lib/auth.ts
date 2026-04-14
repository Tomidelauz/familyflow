import { supabase } from "./supabase";

// ── Helpers ──────────────────────────────────────────────────────────────────

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Si es username puro, lo convierte en email interno */
const toInternalEmail = (username: string) =>
  `${username.toLowerCase().trim()}@familyflow.local`;

// Ref del proyecto Supabase (extraído de la URL de env)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://fjqsqrzfnrnpsomlkwem.supabase.co";
const PROJECT_REF = SUPABASE_URL.match(/\/\/([^.]+)\.supabase/)?.[1] ?? "fjqsqrzfnrnpsomlkwem";

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  email?: string;
}

// ── Mensajes de error amigables ───────────────────────────────────────────────

function friendlyError(message: string, context: "login" | "register"): string {
  const m = message.toLowerCase();

  if (m.includes("invalid login credentials") || m.includes("invalid_credentials")) {
    return context === "login"
      ? "El correo/usuario o la contraseña son incorrectos."
      : "Credenciales inválidas.";
  }
  if (m.includes("user already registered") || m.includes("already registered") || m.includes("already been registered")) {
    return "Ya existe una cuenta con ese correo o nombre de usuario.";
  }
  if (m.includes("email not confirmed")) {
    return "Revisá tu correo y confirmá tu cuenta antes de ingresar.";
  }
  if (m.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (m.includes("unable to validate email")) {
    return "El formato del correo electrónico no es válido.";
  }
  if (m.includes("too many requests") || m.includes("rate limit")) {
    return "Demasiados intentos. Esperá unos minutos e intentá de nuevo.";
  }
  if (m.includes("network") || m.includes("fetch")) {
    return "Error de conexión. Verificá tu internet e intentá de nuevo.";
  }
  return message;
}

// ── Registro ──────────────────────────────────────────────────────────────────

export async function register(
  emailOrUsername: string,
  password: string,
  displayName?: string
): Promise<AuthUser> {
  const input = emailOrUsername.trim();
  const usingEmail = isEmail(input);
  const email = usingEmail ? input : toInternalEmail(input);
  const username = usingEmail
    ? input.split("@")[0].toLowerCase()
    : input.toLowerCase();

  // Verificar si el username ya existe EN PROFILES (solo usernames, no emails reales)
  if (!usingEmail) {
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();
    if (existing) {
      throw new Error(`El usuario "${input}" ya está en uso. ¿Ya tenés cuenta? Intentá iniciar sesión.`);
    }
  }

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    // Cuenta de auth ya existe pero sin perfil — decirle que intente login
    if (error.message.toLowerCase().includes("already") || error.message.toLowerCase().includes("registered")) {
      throw new Error(`Ya existe una cuenta con ese correo/usuario. Intentá iniciar sesión con tu contraseña.`);
    }
    throw new Error(friendlyError(error.message, "register"));
  }
  if (!data.user) throw new Error("Error al crear la cuenta. Intentá de nuevo.");

  // Guardar perfil (upsert por si acaso ya existía)
  await supabase.from("profiles").upsert({
    id: data.user.id,
    username,
    display_name: displayName || (usingEmail ? input.split("@")[0] : input),
  }, { onConflict: "id" });

  return {
    id: data.user.id,
    username,
    displayName: displayName || username,
    email: usingEmail ? input : undefined,
  };
}

// ── Inicio de sesión ──────────────────────────────────────────────────────────

export async function login(
  emailOrUsername: string,
  password: string
): Promise<AuthUser> {
  const input = emailOrUsername.trim();
  const usingEmail = isEmail(input);
  const email = usingEmail ? input : toInternalEmail(input);
  const username = input.toLowerCase().replace(/@.*/, ""); // email o usuario

  // Ir directo a Supabase Auth — sin pre-chequear profiles
  // (evita el error falso de "no existe" cuando el perfil faltó)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) throw new Error(friendlyError(error.message, "login"));
  if (!data.user) throw new Error("Error al iniciar sesión. Intentá de nuevo.");

  // Obtener perfil — si no existe, crearlo automáticamente (cuenta huérfana)
  let { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile) {
    // Perfil faltante: recuperar automáticamente
    await supabase.from("profiles").upsert({
      id: data.user.id,
      username,
      display_name: username,
    }, { onConflict: "id" });
    profile = { username, display_name: username };
  }

  return {
    id: data.user.id,
    username: profile.username || username,
    displayName: profile.display_name || profile.username || username,
    email: usingEmail ? input : undefined,
  };
}

// ── Cerrar sesión ─────────────────────────────────────────────────────────────

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

// ── Sesión actual — lee directo del localStorage, 0ms, SIN red ───────────────

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    // Extraer ref del proyecto de la URL
    const key = `sb-${PROJECT_REF}-auth-token`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    const data = JSON.parse(raw);
    const user = data?.user;
    if (!user?.id) return null;

    const isInternal = user.email?.endsWith("@familyflow.local");
    const username = isInternal
      ? (user.email?.replace("@familyflow.local", "") ?? "usuario")
      : (user.email?.split("@")[0] ?? "usuario");

    return {
      id: user.id,
      username,
      displayName: username,
      email: isInternal ? undefined : (user.email ?? undefined),
    };
  } catch {
    return null;
  }
}

// ── Listener de cambios ─────────────────────────────────────────────────────────────

export function onAuthChange(callback: (user: AuthUser | null) => void): () => void {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    // Ignorar el evento inicial — el init del AuthContext ya lo procesó
    if (event === "INITIAL_SESSION") return;

    if (!session?.user) {
      callback(null);
      return;
    }

    // Derivar usuario del token sin llamadas de red
    const u = session.user;
    const isInternal = u.email?.endsWith("@familyflow.local");
    const username = isInternal
      ? (u.email?.replace("@familyflow.local", "") ?? "usuario")
      : (u.email?.split("@")[0] ?? "usuario");

    callback({
      id: u.id,
      username,
      displayName: username,
      email: isInternal ? undefined : (u.email ?? undefined),
    });
  });

  return () => subscription.unsubscribe();
}

// ── Recuperación de contraseña ────────────────────────────────────────────────

export async function sendPasswordReset(email: string): Promise<void> {
  if (!isEmail(email)) {
    throw new Error("Ingresá un correo electrónico válido para recuperar la contraseña.");
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${typeof window !== "undefined" ? window.location.origin : ""}/reset-password`,
  });
  if (error) throw new Error(friendlyError(error.message, "login"));
}
