import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = isSignUp
      ? await signUp(email, password)
      : await signIn(email, password);

    if (authError) {
      setError(authError.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f3e9] px-4">
      <div className="w-full max-w-md">
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-8 shadow-lg">
          <h1 className="text-4xl font-bold text-[#4a453e] mb-2 text-center" style={{ fontFamily: "'Special Elite', cursive" }}>
            NAT TRACK 2026
          </h1>
          <p className="text-center text-[#4a453e] mb-6" style={{ fontFamily: "'Special Elite', cursive" }}>
            {isSignUp ? 'Crea el teu compte' : 'Inicia sessió'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[#4a453e] mb-1" style={{ fontFamily: "'Special Elite', cursive" }}>
                Correu electrònic
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#f7f3e9] border-2 border-[#4a453e] focus:outline-none focus:border-[#8b7355]"
                style={{ fontFamily: "'Special Elite', cursive" }}
                required
              />
            </div>

            <div>
              <label className="block text-[#4a453e] mb-1" style={{ fontFamily: "'Special Elite', cursive" }}>
                Contrasenya
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-[#f7f3e9] border-2 border-[#4a453e] focus:outline-none focus:border-[#8b7355]"
                style={{ fontFamily: "'Special Elite', cursive" }}
                required
              />
            </div>

            {error && (
              <p className="text-red-700 text-sm" style={{ fontFamily: "'Special Elite', cursive" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors disabled:opacity-50"
              style={{ fontFamily: "'Special Elite', cursive" }}
            >
              {loading ? '...' : isSignUp ? 'Registrar-se' : 'Entrar'}
            </button>
          </form>

          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="w-full mt-4 text-[#4a453e] hover:text-[#8b7355] transition-colors"
            style={{ fontFamily: "'Special Elite', cursive" }}
          >
            {isSignUp ? 'Ja tens compte? Inicia sessió' : 'No tens compte? Registra\'t'}
          </button>
        </div>
      </div>
    </div>
  );
}
