export const metadata = {
  title: 'TCS Score',
  description: 'Herramienta de evaluación de sellers por rol KAM y KAA',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
