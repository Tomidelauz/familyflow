"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Send,
  AtSign,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

// ── Tipos de pantalla ─────────────────────────────────────────────────────────
type Screen = "login" | "register" | "forgot";

// ── Validaciones ──────────────────────────────────────────────────────────────
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function passwordStrength(password: string): { score: number; label: string; color: string } {
  if (password.length === 0) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const levels = [
    { score: 0, label: "Muy débil", color: "#ef4444" },
    { score: 1, label: "Débil", color: "#f97316" },
    { score: 2, label: "Regular", color: "#f59e0b" },
    { score: 3, label: "Buena", color: "#84cc16" },
    { score: 4, label: "Muy segura", color: "#10b981" },
  ];
  return levels[score] ?? levels[4];
}

// ── Sub-componente: Input con ícono ───────────────────────────────────────────
function AuthInput({
  label,
  id,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  icon: Icon,
  rightElement,
  autoFocus,
}: {
  label: string;
  id: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  icon: React.ElementType;
  rightElement?: React.ReactNode;
  autoFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const hasError = !!error;

  return (
    <div>
      <label
        htmlFor={id}
        style={{
          display: "block",
          fontSize: 13,
          fontWeight: 600,
          color: hasError ? "#fca5a5" : focused ? "#a5b4fc" : "#94a3b8",
          marginBottom: 8,
          transition: "color 0.2s",
          letterSpacing: "-0.1px",
        }}
      >
        {label}
      </label>
      <div style={{ position: "relative" }}>
        {/* Ícono izquierdo */}
        <Icon
          size={16}
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: hasError ? "#f87171" : focused ? "#818cf8" : "#475569",
            transition: "color 0.2s",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        <input
          id={id}
          type={type}
          value={value}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: rightElement ? "13px 46px 13px 42px" : "13px 14px 13px 42px",
            background: hasError
              ? "rgba(239,68,68,0.06)"
              : focused
              ? "rgba(99,102,241,0.07)"
              : "rgba(255,255,255,0.04)",
            border: `1.5px solid ${
              hasError
                ? "rgba(239,68,68,0.5)"
                : focused
                ? "rgba(99,102,241,0.6)"
                : "rgba(255,255,255,0.08)"
            }`,
            borderRadius: 12,
            color: "#f1f5f9",
            fontSize: 14,
            fontFamily: "'Inter', sans-serif",
            outline: "none",
            boxSizing: "border-box",
            transition: "all 0.2s",
            boxShadow: focused && !hasError ? "0 0 0 3px rgba(99,102,241,0.12)" : "none",
          }}
        />

        {/* Elemento derecho (ej: mostrar contraseña) */}
        {rightElement && (
          <div
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 1,
              display: "flex",
            }}
          >
            {rightElement}
          </div>
        )}
      </div>

      {/* Mensaje de error */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              marginTop: 6,
              fontSize: 12,
              color: "#fca5a5",
              fontWeight: 500,
            }}
          >
            <AlertCircle size={12} style={{ flexShrink: 0 }} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sub-componente: Botón principal ───────────────────────────────────────────
function PrimaryButton({
  children,
  loading,
  disabled,
  onClick,
  type = "submit",
}: {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "submit" | "button";
}) {
  return (
    <motion.button
      type={type}
      disabled={loading || disabled}
      onClick={onClick}
      whileHover={!loading && !disabled ? { scale: 1.01 } : {}}
      whileTap={!loading && !disabled ? { scale: 0.99 } : {}}
      style={{
        width: "100%",
        padding: "14px 0",
        background:
          loading || disabled
            ? "rgba(99,102,241,0.35)"
            : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
        border: "none",
        borderRadius: 12,
        color: "white",
        fontSize: 15,
        fontWeight: 700,
        fontFamily: "'Inter', sans-serif",
        cursor: loading || disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        boxShadow:
          loading || disabled ? "none" : "0 4px 20px rgba(99,102,241,0.4)",
        transition: "background 0.2s, box-shadow 0.2s",
        letterSpacing: "-0.1px",
      }}
    >
      {loading ? (
        <>
          <span
            style={{
              width: 17,
              height: 17,
              border: "2px solid rgba(255,255,255,0.3)",
              borderTopColor: "white",
              borderRadius: "50%",
              display: "inline-block",
              animation: "spin 0.75s linear infinite",
            }}
          />
          <span>Procesando...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}

// ── Pantalla: Login ───────────────────────────────────────────────────────────
function LoginScreen({
  onSwitch,
  onForgot,
}: {
  onSwitch: (s: Screen) => void;
  onForgot: () => void;
}) {
  const { login } = useAuth();
  const [credential, setCredential] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ credential?: string; password?: string }>({});

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!credential.trim()) errors.credential = "Ingresá tu correo o nombre de usuario.";
    if (!password) errors.password = "Ingresá tu contraseña.";
    else if (password.length < 6) errors.password = "La contraseña debe tener al menos 6 caracteres.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await login(credential, password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const credentialIcon = isEmail(credential) ? Mail : credential ? User : AtSign;

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <AuthInput
        label="Correo electrónico o usuario"
        id="credential"
        type="text"
        value={credential}
        onChange={(v) => { setCredential(v); setFieldErrors((p) => ({ ...p, credential: undefined })); setError(""); }}
        placeholder="hola@ejemplo.com o tu_usuario"
        autoComplete="email username"
        autoFocus
        icon={credentialIcon}
        error={fieldErrors.credential}
      />

      <div>
        <AuthInput
          label="Contraseña"
          id="password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(v) => { setPassword(v); setFieldErrors((p) => ({ ...p, password: undefined })); setError(""); }}
          placeholder="Tu contraseña"
          autoComplete="current-password"
          icon={Lock}
          error={fieldErrors.password}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 2, display: "flex" }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
        <button
          type="button"
          onClick={onForgot}
          style={{
            marginTop: 8,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#6366f1",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
            padding: 0,
            float: "right",
          }}
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>

      {/* Error global */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "12px 14px",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 10,
              color: "#fca5a5",
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 2 }}>
        <PrimaryButton loading={loading}>
          <span>Ingresar</span>
          <ArrowRight size={16} />
        </PrimaryButton>

        <p style={{ textAlign: "center", fontSize: 13, color: "#475569" }}>
          ¿No tenés cuenta?{" "}
          <button
            type="button"
            onClick={() => onSwitch("register")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#818cf8",
              fontWeight: 600,
              fontSize: 13,
              fontFamily: "'Inter', sans-serif",
              padding: 0,
            }}
          >
            Crear cuenta gratis
          </button>
        </p>
      </div>
    </form>
  );
}

// ── Pantalla: Registro ────────────────────────────────────────────────────────
function RegisterScreen({ onSwitch }: { onSwitch: (s: Screen) => void }) {
  const { register } = useAuth();
  const [credential, setCredential] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    credential?: string;
    displayName?: string;
    password?: string;
  }>({});

  const strength = passwordStrength(password);

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!credential.trim()) {
      errors.credential = "Ingresá un correo o nombre de usuario.";
    } else if (credential.includes("@") && !isEmail(credential)) {
      errors.credential = "El formato del correo no es válido.";
    } else if (!credential.includes("@") && credential.trim().length < 3) {
      errors.credential = "El nombre de usuario debe tener al menos 3 caracteres.";
    }
    if (!password) errors.password = "Elegí una contraseña.";
    else if (password.length < 6) errors.password = "Mínimo 6 caracteres.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await register(credential, password, displayName || undefined);
      // Si usó email real, puede necesitar confirmación
      if (isEmail(credential)) {
        setSuccess(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ textAlign: "center", padding: "24px 0" }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "rgba(16,185,129,0.12)",
            border: "2px solid rgba(16,185,129,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <CheckCircle2 size={28} color="#10b981" />
        </div>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>
          ¡Cuenta creada!
        </h3>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginBottom: 24 }}>
          Revisá <strong style={{ color: "#94a3b8" }}>{credential}</strong> y confirmá
          tu dirección de correo para poder ingresar.
        </p>
        <button
          onClick={() => onSwitch("login")}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 10,
            cursor: "pointer",
            color: "#a5b4fc",
            fontWeight: 600,
            fontSize: 14,
            fontFamily: "'Inter', sans-serif",
            padding: "10px 20px",
          }}
        >
          Ir al inicio de sesión
        </button>
      </motion.div>
    );
  }

  const credentialIcon = isEmail(credential) ? Mail : credential ? User : AtSign;

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AuthInput
        label="Correo electrónico o nombre de usuario"
        id="reg-credential"
        type="text"
        value={credential}
        onChange={(v) => { setCredential(v); setFieldErrors((p) => ({ ...p, credential: undefined })); setError(""); }}
        placeholder="hola@ejemplo.com o mi_usuario"
        autoComplete="email username"
        autoFocus
        icon={credentialIcon}
        error={fieldErrors.credential}
      />

      <AuthInput
        label="Nombre para mostrar (opcional)"
        id="displayName"
        type="text"
        value={displayName}
        onChange={(v) => setDisplayName(v)}
        placeholder="¿Cómo te llamamos?"
        autoComplete="name"
        icon={User}
        error={fieldErrors.displayName}
      />

      <div>
        <AuthInput
          label="Contraseña"
          id="reg-password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(v) => { setPassword(v); setFieldErrors((p) => ({ ...p, password: undefined })); setError(""); }}
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
          icon={Lock}
          error={fieldErrors.password}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 2, display: "flex" }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        {/* Indicador de fuerza */}
        {password.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginTop: 10 }}
          >
            <div style={{ display: "flex", gap: 4, marginBottom: 5 }}>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    background: i <= strength.score ? strength.color : "rgba(255,255,255,0.08)",
                    transition: "background 0.3s",
                  }}
                />
              ))}
            </div>
            <p style={{ fontSize: 11, color: strength.color, fontWeight: 600 }}>
              Contraseña {strength.label}
            </p>
          </motion.div>
        )}
      </div>

      {/* Error global */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "12px 14px",
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 10,
              color: "#fca5a5",
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 4 }}>
        <PrimaryButton loading={loading}>
          <span>Crear cuenta</span>
          <ArrowRight size={16} />
        </PrimaryButton>

        <p style={{ textAlign: "center", fontSize: 13, color: "#475569" }}>
          ¿Ya tenés cuenta?{" "}
          <button
            type="button"
            onClick={() => onSwitch("login")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#818cf8",
              fontWeight: 600,
              fontSize: 13,
              fontFamily: "'Inter', sans-serif",
              padding: 0,
            }}
          >
            Iniciá sesión
          </button>
        </p>
      </div>
    </form>
  );
}

// ── Pantalla: Recuperar contraseña ────────────────────────────────────────────
function ForgotScreen({ onBack }: { onBack: () => void }) {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          alignSelf: "flex-start",
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#64748b",
          fontSize: 13,
          fontWeight: 600,
          fontFamily: "'Inter', sans-serif",
          padding: 0,
          marginBottom: -4,
        }}
      >
        <ChevronLeft size={16} />
        Volver al inicio
      </button>

      {sent ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ textAlign: "center", padding: "16px 0" }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.12)",
              border: "2px solid rgba(99,102,241,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <Send size={22} color="#818cf8" />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>
            ¡Correo enviado!
          </h3>
          <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>
            Revisá tu bandeja de entrada en{" "}
            <strong style={{ color: "#94a3b8" }}>{email}</strong>. Puede tardar
            unos minutos.
          </p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>
            Ingresá tu correo y te enviaremos un enlace para restablecer tu contraseña.
          </p>

          <AuthInput
            label="Correo electrónico"
            id="reset-email"
            type="email"
            value={email}
            onChange={(v) => { setEmail(v); setError(""); }}
            placeholder="hola@ejemplo.com"
            autoComplete="email"
            autoFocus
            icon={Mail}
            error={error}
          />

          <PrimaryButton loading={loading}>
            <Mail size={16} />
            <span>Enviar enlace de recuperación</span>
          </PrimaryButton>
        </form>
      )}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function LoginPage() {
  const [screen, setScreen] = useState<Screen>("login");

  const screenConfig = {
    login: { title: "Bienvenido de nuevo", subtitle: "Ingresá a tu espacio familiar" },
    register: { title: "Crear una cuenta", subtitle: "Tu historial financiero, en un solo lugar" },
    forgot: { title: "Recuperar contraseña", subtitle: "Te ayudamos a volver a entrar" },
  };

  const { title, subtitle } = screenConfig[screen];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #060b18 0%, #0a0f1e 60%, #080c14 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        fontFamily: "'Inter', -apple-system, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Orbs decorativos */}
      <div
        style={{
          position: "fixed",
          top: "15%",
          left: "8%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 65%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "10%",
          right: "5%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 65%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Card principal */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        style={{
          width: "100%",
          maxWidth: 440,
          background: "rgba(10,15,30,0.88)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 24,
          padding: "40px 40px 36px",
          boxShadow: "0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32 }}>
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 32px rgba(99,102,241,0.45)",
              marginBottom: 16,
            }}
          >
            <Wallet size={26} color="white" />
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              style={{ textAlign: "center" }}
            >
              <h1
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#f1f5f9",
                  letterSpacing: "-0.4px",
                  lineHeight: 1.2,
                  marginBottom: 6,
                }}
              >
                {title}
              </h1>
              <p
                style={{
                  fontSize: 13,
                  color: "#475569",
                  fontWeight: 400,
                  lineHeight: 1.4,
                }}
              >
                {subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Contenido de pantalla */}
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, x: screen === "login" ? -16 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: screen === "login" ? 16 : -16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {screen === "login" && (
              <LoginScreen
                onSwitch={setScreen}
                onForgot={() => setScreen("forgot")}
              />
            )}
            {screen === "register" && <RegisterScreen onSwitch={setScreen} />}
            {screen === "forgot" && <ForgotScreen onBack={() => setScreen("login")} />}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <p
          style={{
            textAlign: "center",
            marginTop: 28,
            fontSize: 11,
            color: "#1e293b",
            lineHeight: 1.5,
          }}
        >
          Tus datos son privados y seguros · FamilyFlow
        </p>
      </motion.div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #334155 !important; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 100px rgba(10,15,30,0.95) inset !important;
          -webkit-text-fill-color: #f1f5f9 !important;
        }
      `}</style>
    </div>
  );
}
