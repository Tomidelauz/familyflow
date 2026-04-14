import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import ClientLayout from "@/components/layout/ClientLayout";

export const metadata: Metadata = {
  title: "FamilyFlow — Gestión de Gastos Familiares",
  description:
    "Administrá los gastos de tu familia de forma inteligente. Seguí presupuestos, gastos fijos y variables para Pehuajó y La Plata.",
  keywords: "gastos familiares, presupuesto, finanzas personales, Argentina",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <AuthProvider>
          <ClientLayout>{children}</ClientLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
