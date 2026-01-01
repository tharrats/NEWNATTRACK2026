import { useState, useEffect } from 'react';
import { Lock, ChevronLeft, ChevronRight, Mail, Lightbulb } from 'lucide-react';
import { supabase, JournalEntry } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTodayBarcelona, addDays, formatDisplayDate } from '../../utils/dateUtils';

export default function JournalView() {
  const { user } = useAuth();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [currentDate, setCurrentDate] = useState(getTodayBarcelona());
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showAdviceModal, setShowAdviceModal] = useState(false);
  const [advice, setAdvice] = useState('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  useEffect(() => {
    if (user) {
      checkPasswordExists();
    }
  }, [user]);

  useEffect(() => {
    if (isUnlocked) {
      loadEntry();
    }
  }, [currentDate, isUnlocked]);

  const checkPasswordExists = async () => {
    const { data } = await supabase
      .from('journal_password')
      .select('*')
      .eq('user_id', user!.id)
      .maybeSingle();

    setHasPassword(!!data);
    if (data) {
      setRecoveryEmail(data.recovery_email);
    }
  };

  const createPassword = async () => {
    if (password.length < 4) {
      setError('La contrasenya ha de tenir almenys 4 caràcters');
      return;
    }
    if (!recoveryEmail.includes('@')) {
      setError('Introdueix un correu electrònic vàlid');
      return;
    }

    const passwordHash = btoa(password);

    await supabase.from('journal_password').insert({
      user_id: user!.id,
      password_hash: passwordHash,
      recovery_email: recoveryEmail,
    });

    setHasPassword(true);
    setIsUnlocked(true);
    setError('');
  };

  const unlockJournal = async () => {
    const { data } = await supabase
      .from('journal_password')
      .select('*')
      .eq('user_id', user!.id)
      .maybeSingle();

    if (!data) {
      setError('No s\'ha trobat cap contrasenya');
      return;
    }

    const passwordHash = btoa(password);

    if (passwordHash === data.password_hash) {
      setIsUnlocked(true);
      setError('');
    } else {
      setError('Contrasenya incorrecta');
    }
  };

  const loadEntry = async () => {
    const { data } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user!.id)
      .eq('entry_date', currentDate)
      .maybeSingle();

    setEntry(data);
    setContent(data?.content || '');
  };

  const saveEntry = async () => {
    if (!content.trim()) return;

    setIsSaving(true);

    if (entry) {
      await supabase
        .from('journal_entries')
        .update({
          content: content.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', entry.id);
    } else {
      await supabase.from('journal_entries').insert({
        user_id: user!.id,
        entry_date: currentDate,
        content: content.trim(),
      });
    }

    setIsSaving(false);
    loadEntry();
  };

  const sendBackup = async () => {
    alert('Aquesta funcionalitat requereix integració amb un servei de correu. Exportació en desenvolupament.');
  };

  const getAdvice = async () => {
    setIsLoadingAdvice(true);
    setShowAdviceModal(true);
    setAdvice('');

    try {
      const thirtyDaysAgo = addDays(getTodayBarcelona(), -30);
      const { data: entries } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user!.id)
        .gte('entry_date', thirtyDaysAgo)
        .order('entry_date', { ascending: true });

      if (!entries || entries.length === 0) {
        setAdvice('No hi ha prou entrades al diari per analitzar. Escriu més reflexions i braindumps per obtenir consells personalitzats.');
        setIsLoadingAdvice(false);
        return;
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/journal-advice`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ entries }),
      });

      const data = await response.json();

      if (response.ok) {
        setAdvice(data.advice);
      } else {
        setAdvice(data.error || 'Error obtenint consells. Assegura\'t que tens configurada una API key d\'OpenAI.');
      }
    } catch (error) {
      setAdvice('Error connectant amb el servidor. Intenta-ho més tard.');
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  const isToday = currentDate === getTodayBarcelona();

  if (!isUnlocked) {
    return (
      <div className="p-4 max-w-md mx-auto mt-8">
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6">
          <div className="flex items-center justify-center mb-6">
            <Lock className="w-12 h-12 text-[#4a453e]" />
          </div>

          <h2 className="text-2xl text-[#4a453e] text-center mb-6">
            {hasPassword ? 'Diari Privat' : 'Crear Contrasenya'}
          </h2>

          {error && (
            <p className="text-red-700 text-sm mb-4 text-center">{error}</p>
          )}

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (hasPassword ? unlockJournal() : createPassword())}
            className="w-full mb-3 p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
            placeholder="Contrasenya"
          />

          {!hasPassword && (
            <input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              className="w-full mb-3 p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
              placeholder="Correu de recuperació"
            />
          )}

          <button
            onClick={hasPassword ? unlockJournal : createPassword}
            className="w-full py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
          >
            {hasPassword ? 'Desbloquejar' : 'Crear Contrasenya'}
          </button>

          {hasPassword && (
            <button
              onClick={sendBackup}
              className="w-full mt-3 py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Recuperar contrasenya
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => setCurrentDate(addDays(currentDate, -1))}
            className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
          >
            <ChevronLeft className="w-6 h-6 text-[#4a453e]" />
          </button>

          <div className="text-center flex-1">
            <h2 className="text-xl text-[#4a453e]">{formatDisplayDate(currentDate)}</h2>
            {!isToday && (
              <button
                onClick={() => setCurrentDate(getTodayBarcelona())}
                className="mt-2 px-4 py-1 bg-[#4a453e] text-[#f7f3e9] text-sm hover:bg-[#8b7355] transition-colors"
              >
                AVUI
              </button>
            )}
          </div>

          <button
            onClick={() => setCurrentDate(addDays(currentDate, 1))}
            className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
          >
            <ChevronRight className="w-6 h-6 text-[#4a453e]" />
          </button>
        </div>

        <div className="flex justify-between items-center flex-wrap gap-2">
          <button
            onClick={() => {
              setIsUnlocked(false);
              setPassword('');
            }}
            className="px-3 py-1 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors flex items-center gap-2 text-sm"
          >
            <Lock className="w-4 h-4" />
            Bloquejar
          </button>

          <button
            onClick={getAdvice}
            className="px-3 py-1 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors flex items-center gap-2 text-sm"
          >
            <Lightbulb className="w-4 h-4" />
            Consells IA
          </button>

          <button
            onClick={sendBackup}
            className="px-3 py-1 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors flex items-center gap-2 text-sm"
          >
            <Mail className="w-4 h-4" />
            Backup per email
          </button>
        </div>
      </div>

      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={saveEntry}
          className="w-full min-h-96 p-4 border-2 border-[#4a453e] bg-[#f7f3e9] text-[#4a453e] resize-y"
          placeholder="Comença a escriure el teu diari..."
          style={{ fontFamily: "'Special Elite', cursive" }}
        />

        <div className="flex justify-between items-center mt-3">
          <p className="text-sm text-[#4a453e]">
            {isSaving ? 'Guardant...' : 'Es guarda automàticament'}
          </p>
          <button
            onClick={saveEntry}
            className="px-4 py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
          >
            Guardar
          </button>
        </div>
      </div>

      {showAdviceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl text-[#4a453e] flex items-center gap-2">
                <Lightbulb className="w-6 h-6" />
                Consells Personalitzats
              </h3>
              <button
                onClick={() => setShowAdviceModal(false)}
                className="text-[#4a453e] hover:text-[#8b7355] text-2xl"
              >
                ×
              </button>
            </div>

            {isLoadingAdvice ? (
              <div className="text-center py-8">
                <p className="text-[#4a453e] mb-2">Analitzant les teves reflexions...</p>
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#4a453e]"></div>
              </div>
            ) : (
              <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-4">
                <p className="text-[#4a453e] whitespace-pre-wrap">{advice}</p>
              </div>
            )}

            <button
              onClick={() => setShowAdviceModal(false)}
              className="w-full mt-4 py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
            >
              Tancar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
