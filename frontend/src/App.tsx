import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RodaDaVida from './pages/RodaDaVida';

// Componente para proteger rotas que precisam de autenticação
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-multiplique-primary"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

// Componente para redirecionar usuários autenticados
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-multiplique-primary"></div>
      </div>
    );
  }

  return !isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rota pública - Login */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Rotas protegidas */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="roda-da-vida" element={<RodaDaVida />} />
            
            {/* Páginas em desenvolvimento */}
            <Route path="transactions" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Transações</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
            <Route path="transactions/new" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Nova Transação</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
            <Route path="categories" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Categorias</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
            <Route path="budgets" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Orçamentos</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
            <Route path="investments" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Investimentos</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
            <Route path="goals" element={<div className="p-8 text-center"><h2 className="text-2xl font-bold text-gray-900">Metas Financeiras</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;