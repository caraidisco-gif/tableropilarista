import { Link } from "wouter";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <p className="text-7xl font-bold text-primary mb-4">404</p>
        <h1 className="text-xl font-semibold text-foreground mb-2">Página no encontrada</h1>
        <p className="text-muted-foreground mb-6">La página que buscas no existe.</p>
        <Link href="/">
          <a className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium">
            <Home size={16} /> Volver al inicio
          </a>
        </Link>
      </div>
    </div>
  );
}
