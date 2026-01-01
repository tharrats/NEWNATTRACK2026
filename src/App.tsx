import { AuthProvider, useAuth } from './contexts/AuthContext';
import Auth from './components/Auth';
import MainApp from './components/MainApp';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f3e9] flex items-center justify-center">
        <div className="text-[#4a453e] text-2xl" style={{ fontFamily: "'Special Elite', cursive" }}>
          Carregant...
        </div>
      </div>
    );
  }

  return user ? <MainApp /> : <Auth />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
