import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, MessageSquare, Flame, BarChart3 } from 'lucide-react';
import { supabase, Habit, DailyLog, Mood, Expense, JournalEntry, WeightLog } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTodayBarcelona, addDays, formatDisplayDate } from '../../utils/dateUtils';

const DEFAULT_HABITS = [
  { name: 'Dutxa', icon: '🚿' },
  { name: 'Maquillatge', icon: '💄' },
  { name: 'Desmaquillar', icon: '😶‍🌫️' },
  { name: 'Sex', icon: '🫦' },
  { name: 'Beure aigua', icon: '💧' },
  { name: 'Caca', icon: '💩' },
  { name: 'Pills', icon: '💊' },
  { name: 'Pes', icon: '⚖️' },
  { name: 'Sleep', icon: '😴' },
  { name: 'Ulleres', icon: '👓' },
  { name: 'Migranya', icon: '🤕' },
  { name: 'Tea', icon: '🍵' },
  { name: 'Coca-Cola', icon: '🥤' },
  { name: 'Llegir', icon: '📖' },
  { name: 'Audiobook', icon: '🎧' },
  { name: 'Escriure', icon: '✍️' },
  { name: 'Journal', icon: '📓' },
  { name: 'Foto diària', icon: '📸' },
  { name: 'Vídeo diari', icon: '🎥' },
  { name: 'TV', icon: '📺' },
  { name: 'Rentadora', icon: '🧺' },
  { name: 'Catch up amics', icon: '☎️' },
  { name: 'Braindump', icon: '☁️' },
];

const MOODS = [
  { label: 'Content', emoji: '😊' },
  { label: 'Feliç', emoji: '🥳' },
  { label: 'Trist', emoji: '😔' },
  { label: 'Ploramiques', emoji: '😭' },
  { label: 'Malalt', emoji: '🤒' },
  { label: 'Cansat', emoji: '😴' },
  { label: 'Enfadat', emoji: '😤' },
  { label: 'Neutre', emoji: '🤍' },
];

const EXPENSE_CATEGORIES = ['Supermercat', 'Oci', 'Salut', 'Regals', 'Tabac', 'Transport', 'Altres'];

export default function HabitsView() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(getTodayBarcelona());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [mood, setMood] = useState<Mood | null>(null);
  const [showMoodPicker, setShowMoodPicker] = useState<'morning' | 'evening' | null>(null);
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState('✅');
  const [noteModalHabit, setNoteModalHabit] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [dailyExpenses, setDailyExpenses] = useState<Expense[]>([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseConcept, setExpenseConcept] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [journalEntry, setJournalEntry] = useState<JournalEntry | null>(null);
  const [reflection, setReflection] = useState('');
  const [showStats, setShowStats] = useState(false);
  const [habitStats, setHabitStats] = useState<{ habit: Habit; count: number; percentage: number }[]>([]);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightKg, setWeightKg] = useState('');
  const [weightGrams, setWeightGrams] = useState('');
  const [currentWeight, setCurrentWeight] = useState<WeightLog | null>(null);
  const [showBraindumpModal, setShowBraindumpModal] = useState(false);
  const [braindumpText, setBraindumpText] = useState('');

  useEffect(() => {
    if (user) {
      initializeHabits();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadDailyData();
    }
  }, [user, currentDate]);

  useEffect(() => {
    if (user && showStats) {
      loadStatistics();
    }
  }, [user, showStats, habits]);

  const initializeHabits = async () => {
    const { data: existingHabits } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user!.id)
      .order('order_index');

    if (existingHabits && existingHabits.length === 0) {
      const defaultHabits = DEFAULT_HABITS.map((h, i) => ({
        user_id: user!.id,
        name: h.name,
        icon: h.icon,
        is_default: true,
        order_index: i,
      }));

      await supabase.from('habits').insert(defaultHabits);
      loadHabits();
    } else {
      setHabits(existingHabits || []);
    }
  };

  const loadHabits = async () => {
    const { data } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user!.id)
      .order('order_index');
    setHabits(data || []);
  };

  const loadDailyData = async () => {
    const { data: logsData } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user!.id)
      .eq('log_date', currentDate);
    setLogs(logsData || []);

    const { data: moodData } = await supabase
      .from('moods')
      .select('*')
      .eq('user_id', user!.id)
      .eq('log_date', currentDate)
      .maybeSingle();
    setMood(moodData);

    const { data: expensesData } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user!.id)
      .eq('expense_date', currentDate);
    setDailyExpenses(expensesData || []);

    const { data: journalData } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user!.id)
      .eq('entry_date', currentDate)
      .maybeSingle();
    setJournalEntry(journalData);
    setReflection(journalData?.content || '');

    const { data: weightData } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', user!.id)
      .eq('log_date', currentDate)
      .maybeSingle();
    setCurrentWeight(weightData);

    if (weightData) {
      const kg = Math.floor(weightData.weight_kg);
      const grams = Math.round((weightData.weight_kg - kg) * 1000);
      setWeightKg(kg.toString());
      setWeightGrams(grams.toString());
    } else {
      setWeightKg('');
      setWeightGrams('');
    }
  };

  const loadStatistics = async () => {
    const thirtyDaysAgo = addDays(getTodayBarcelona(), -30);

    const { data: allLogs } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user!.id)
      .eq('completed', true)
      .gte('log_date', thirtyDaysAgo);

    const stats = habits.map(habit => {
      const count = (allLogs || []).filter(log => log.habit_id === habit.id).length;
      const percentage = (count / 30) * 100;
      return { habit, count, percentage };
    });

    stats.sort((a, b) => b.count - a.count);
    setHabitStats(stats);
  };

  const toggleHabit = async (habitId: string) => {
    const existingLog = logs.find(l => l.habit_id === habitId);

    if (existingLog) {
      await supabase
        .from('daily_logs')
        .update({
          completed: !existingLog.completed,
          completed_at: !existingLog.completed ? new Date().toISOString() : null,
        })
        .eq('id', existingLog.id);
    } else {
      await supabase.from('daily_logs').insert({
        user_id: user!.id,
        log_date: currentDate,
        habit_id: habitId,
        completed: true,
        completed_at: new Date().toISOString(),
      });
    }
    loadDailyData();
  };

  const addCustomHabit = async () => {
    if (!newHabitName.trim()) return;

    await supabase.from('habits').insert({
      user_id: user!.id,
      name: newHabitName,
      icon: newHabitIcon,
      is_default: false,
      order_index: habits.length,
    });

    setNewHabitName('');
    setNewHabitIcon('✅');
    setShowAddHabit(false);
    loadHabits();
  };

  const saveMood = async (type: 'morning' | 'evening', emoji: string) => {
    const updateData = type === 'morning' ? { mood_morning: emoji } : { mood_evening: emoji };

    if (mood) {
      await supabase
        .from('moods')
        .update(updateData)
        .eq('id', mood.id);
    } else {
      await supabase.from('moods').insert({
        user_id: user!.id,
        log_date: currentDate,
        ...updateData,
      });
    }
    setShowMoodPicker(null);
    loadDailyData();
  };

  const saveNote = async () => {
    if (!noteModalHabit) return;

    const existingLog = logs.find(l => l.habit_id === noteModalHabit);

    if (existingLog) {
      await supabase
        .from('daily_logs')
        .update({ note: noteText })
        .eq('id', existingLog.id);
    } else {
      await supabase.from('daily_logs').insert({
        user_id: user!.id,
        log_date: currentDate,
        habit_id: noteModalHabit,
        completed: false,
        note: noteText,
      });
    }

    setNoteModalHabit(null);
    setNoteText('');
    loadDailyData();
  };

  const addExpense = async () => {
    if (!expenseConcept.trim() || !expenseAmount) return;

    await supabase.from('expenses').insert({
      user_id: user!.id,
      expense_date: currentDate,
      concept: expenseConcept.trim(),
      amount: parseFloat(expenseAmount),
      category: expenseCategory,
    });

    setExpenseConcept('');
    setExpenseAmount('');
    setShowExpenseModal(false);
    loadDailyData();
  };

  const saveReflection = async () => {
    if (!reflection.trim()) return;

    if (journalEntry) {
      await supabase
        .from('journal_entries')
        .update({
          content: reflection.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', journalEntry.id);
    } else {
      await supabase.from('journal_entries').insert({
        user_id: user!.id,
        entry_date: currentDate,
        content: reflection.trim(),
      });
    }
    loadDailyData();
  };

  const openWeightModal = async () => {
    const { data: lastWeight } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', user!.id)
      .order('log_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lastWeight && !currentWeight) {
      const kg = Math.floor(lastWeight.weight_kg);
      const grams = Math.round((lastWeight.weight_kg - kg) * 1000);
      setWeightKg(kg.toString());
      setWeightGrams(grams.toString());
    }

    setShowWeightModal(true);
  };

  const saveWeight = async () => {
    const kg = parseFloat(weightKg) || 0;
    const grams = parseFloat(weightGrams) || 0;
    const totalWeight = kg + (grams / 1000);

    if (totalWeight <= 0) return;

    if (currentWeight) {
      await supabase
        .from('weight_logs')
        .update({
          weight_kg: totalWeight,
          updated_at: new Date().toISOString(),
        })
        .eq('id', currentWeight.id);
    } else {
      await supabase.from('weight_logs').insert({
        user_id: user!.id,
        log_date: currentDate,
        weight_kg: totalWeight,
      });
    }

    setShowWeightModal(false);
    loadDailyData();
  };

  const saveBraindump = async () => {
    if (!braindumpText.trim()) return;

    const braindumpPrefix = `[Braindump ${new Date().toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' })}]\n`;
    const newContent = journalEntry
      ? `${journalEntry.content}\n\n${braindumpPrefix}${braindumpText.trim()}`
      : `${braindumpPrefix}${braindumpText.trim()}`;

    if (journalEntry) {
      await supabase
        .from('journal_entries')
        .update({
          content: newContent,
          updated_at: new Date().toISOString(),
        })
        .eq('id', journalEntry.id);
    } else {
      await supabase.from('journal_entries').insert({
        user_id: user!.id,
        entry_date: currentDate,
        content: newContent,
      });
    }

    setBraindumpText('');
    setShowBraindumpModal(false);
    loadDailyData();
  };

  const calculateStreak = (habitId: string): number => {
    return 0;
  };

  const isToday = currentDate === getTodayBarcelona();
  const totalExpenses = dailyExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  const sortedHabits = [...habits].sort((a, b) => {
    const aLog = logs.find(l => l.habit_id === a.id);
    const bLog = logs.find(l => l.habit_id === b.id);
    const aCompleted = aLog?.completed || false;
    const bCompleted = bLog?.completed || false;

    if (aCompleted === bCompleted) return 0;
    return aCompleted ? 1 : -1;
  });

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setShowStats(false)}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
            !showStats
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          Diari
        </button>
        <button
          onClick={() => setShowStats(true)}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors flex items-center justify-center gap-2 ${
            showStats
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Estadístiques
        </button>
      </div>

      {showStats ? (
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4">
          <h2 className="text-xl text-[#4a453e] mb-4">Hàbits més comuns (últims 30 dies)</h2>
          <div className="space-y-3">
            {habitStats.map(({ habit, count, percentage }) => (
              <div key={habit.id} className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{habit.icon}</span>
                  <span className="text-[#4a453e] font-bold">{habit.name}</span>
                  <span className="ml-auto text-[#4a453e]">{count} vegades</span>
                </div>
                <div className="w-full h-8 bg-white border-2 border-[#4a453e] relative overflow-hidden">
                  <div
                    className="h-full bg-[#4a453e] transition-all duration-500"
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-sm text-[#4a453e] font-bold">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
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
          </div>

      <div className="space-y-2">
        {sortedHabits.map((habit) => {
          const log = logs.find(l => l.habit_id === habit.id);
          const completed = log?.completed || false;
          const streak = calculateStreak(habit.id);
          const isPesHabit = habit.name === 'Pes';
          const isBraindumpHabit = habit.name === 'Braindump';

          return (
            <div
              key={habit.id}
              className={`bg-[#e8dfc8] border-2 border-[#4a453e] p-4 flex items-center gap-3 transition-all ${
                completed ? 'opacity-60' : ''
              }`}
            >
              <button
                onClick={() => {
                  if (isPesHabit) {
                    openWeightModal();
                  } else if (isBraindumpHabit) {
                    setShowBraindumpModal(true);
                  } else {
                    toggleHabit(habit.id);
                  }
                }}
                className={`w-8 h-8 flex items-center justify-center border-2 border-[#4a453e] ${
                  (isPesHabit && currentWeight) || completed ? 'bg-[#4a453e] text-[#f7f3e9]' : 'bg-[#f7f3e9]'
                }`}
              >
                {((isPesHabit && currentWeight) || completed) && '✓'}
              </button>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{habit.icon}</span>
                  <span className={`text-lg text-[#4a453e] ${completed ? 'line-through' : ''}`}>
                    {habit.name}
                  </span>
                  {streak > 0 && (
                    <div className="flex items-center gap-1 text-orange-600">
                      <Flame className="w-4 h-4" />
                      <span className="font-bold">{streak}</span>
                    </div>
                  )}
                </div>
                {isPesHabit && currentWeight && (
                  <p className="text-sm text-[#4a453e] mt-1">{currentWeight.weight_kg.toFixed(2)} kg</p>
                )}
                {log?.note && (
                  <p className="text-sm text-[#4a453e] mt-1 italic">{log.note}</p>
                )}
              </div>

              <button
                onClick={() => {
                  setNoteModalHabit(habit.id);
                  setNoteText(log?.note || '');
                }}
                className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
              >
                <MessageSquare className="w-5 h-5 text-[#4a453e]" />
              </button>
            </div>
          );
        })}

        <div className="bg-[#e8dfc8] border-2 border-[#4a453e] p-4 flex items-center gap-3">
          <button
            onClick={() => setShowMoodPicker('morning')}
            className="w-8 h-8 flex items-center justify-center border-2 border-[#4a453e] bg-[#f7f3e9]"
          >
            🅰️
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{mood?.mood_morning || '❓'}</span>
              <span className="text-lg text-[#4a453e]">A</span>
            </div>
          </div>
        </div>

        <div className="bg-[#e8dfc8] border-2 border-[#4a453e] p-4 flex items-center gap-3">
          <button
            onClick={() => setShowMoodPicker('evening')}
            className="w-8 h-8 flex items-center justify-center border-2 border-[#4a453e] bg-[#f7f3e9]"
          >
            🇫
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{mood?.mood_evening || '❓'}</span>
              <span className="text-lg text-[#4a453e]">F</span>
            </div>
          </div>
        </div>

        <div
          onClick={() => setShowExpenseModal(true)}
          className="bg-[#e8dfc8] border-2 border-[#4a453e] p-4 flex items-center gap-3 cursor-pointer hover:bg-[#f7f3e9] transition-colors"
        >
          <div className="w-8 h-8 flex items-center justify-center border-2 border-[#4a453e] bg-[#f7f3e9]">
            💸
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-lg text-[#4a453e]">Despeses</span>
            </div>
            <p className="text-sm text-[#4a453e]">Total: {totalExpenses.toFixed(2)}€</p>
          </div>
        </div>

        <div className="bg-[#e8dfc8] border-2 border-[#4a453e] p-4 flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center border-2 border-[#4a453e] bg-[#f7f3e9]">
            ☁️
          </div>
          <div className="flex-1">
            <span className="text-lg text-[#4a453e]">Braindump</span>
          </div>
        </div>
      </div>

      {!showAddHabit && (
        <button
          onClick={() => setShowAddHabit(true)}
          className="w-full mt-4 p-4 border-2 border-dashed border-[#4a453e] bg-[#e8dfc8] hover:bg-[#f7f3e9] transition-colors flex items-center justify-center gap-2 text-[#4a453e]"
        >
          <Plus className="w-5 h-5" />
          <span>Afegir hàbit personalitzat</span>
        </button>
      )}

      {showAddHabit && (
        <div className="mt-4 bg-[#e8dfc8] border-2 border-[#4a453e] p-4">
          <input
            type="text"
            value={newHabitIcon}
            onChange={(e) => setNewHabitIcon(e.target.value)}
            className="w-full mb-2 p-2 border-2 border-[#4a453e] bg-[#f7f3e9] text-center text-2xl"
            placeholder="📝"
            maxLength={2}
          />
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            className="w-full mb-2 p-2 border-2 border-[#4a453e] bg-[#f7f3e9]"
            placeholder="Nom de l'hàbit"
          />
          <div className="flex gap-2">
            <button
              onClick={addCustomHabit}
              className="flex-1 py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
            >
              Afegir
            </button>
            <button
              onClick={() => {
                setShowAddHabit(false);
                setNewHabitName('');
                setNewHabitIcon('✅');
              }}
              className="flex-1 py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
            >
              Cancel·lar
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 bg-[#e8dfc8] border-4 border-[#4a453e] p-4">
        <h3 className="text-lg text-[#4a453e] mb-3">Reflexió del dia</h3>
        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          onBlur={saveReflection}
          className="w-full min-h-32 p-3 border-2 border-[#4a453e] bg-[#f7f3e9] text-[#4a453e]"
          placeholder="Com ha anat el dia d'avui?"
        />
        <p className="text-xs text-[#4a453e] mt-2 opacity-60">Es guarda automàticament al diari</p>
      </div>
        </>
      )}

      {showMoodPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-sm w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">
              Com et sents? ({showMoodPicker === 'morning' ? 'Matí' : 'Tarda'})
            </h3>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {MOODS.map((m) => (
                <button
                  key={m.emoji}
                  onClick={() => saveMood(showMoodPicker, m.emoji)}
                  className="p-4 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors text-3xl"
                >
                  {m.emoji}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowMoodPicker(null)}
              className="w-full py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-[#4a453e] hover:text-[#f7f3e9] transition-colors"
            >
              Cancel·lar
            </button>
          </div>
        </div>
      )}

      {showExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-md w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">Nova Despesa</h3>
            <input
              type="text"
              value={expenseConcept}
              onChange={(e) => setExpenseConcept(e.target.value)}
              className="w-full mb-3 p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
              placeholder="Concepte"
            />
            <input
              type="number"
              step="0.01"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              className="w-full mb-3 p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
              placeholder="Import (€)"
            />
            <select
              value={expenseCategory}
              onChange={(e) => setExpenseCategory(e.target.value)}
              className="w-full mb-4 p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={addExpense}
                className="flex-1 py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
              >
                Afegir
              </button>
              <button
                onClick={() => {
                  setShowExpenseModal(false);
                  setExpenseConcept('');
                  setExpenseAmount('');
                }}
                className="flex-1 py-3 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
              >
                Cancel·lar
              </button>
            </div>
          </div>
        </div>
      )}

      {noteModalHabit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-md w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">Afegir nota</h3>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full p-3 border-2 border-[#4a453e] bg-[#f7f3e9] min-h-32"
              placeholder="Escriu una nota..."
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={saveNote}
                className="flex-1 py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setNoteModalHabit(null);
                  setNoteText('');
                }}
                className="flex-1 py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
              >
                Cancel·lar
              </button>
            </div>
          </div>
        </div>
      )}

      {showWeightModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-md w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">Registrar Pes</h3>
            <div className="flex gap-3 mb-4">
              <div className="flex-1">
                <label className="block text-sm text-[#4a453e] mb-2">Kilogrames</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full p-3 border-2 border-[#4a453e] bg-[#f7f3e9] text-center text-2xl"
                  placeholder="70"
                  min="0"
                  max="300"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm text-[#4a453e] mb-2">Grams</label>
                <input
                  type="number"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  className="w-full p-3 border-2 border-[#4a453e] bg-[#f7f3e9] text-center text-2xl"
                  placeholder="500"
                  min="0"
                  max="999"
                />
              </div>
            </div>
            {weightKg && (
              <p className="text-center text-lg text-[#4a453e] mb-4">
                Total: {(parseFloat(weightKg) + (parseFloat(weightGrams) || 0) / 1000).toFixed(2)} kg
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={saveWeight}
                className="flex-1 py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
              >
                Guardar
              </button>
              <button
                onClick={() => setShowWeightModal(false)}
                className="flex-1 py-3 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
              >
                Cancel·lar
              </button>
            </div>
          </div>
        </div>
      )}

      {showBraindumpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-md w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">Braindump</h3>
            <p className="text-sm text-[#4a453e] mb-3">Escriu el que necessites treure't del cap:</p>
            <input
              type="text"
              value={braindumpText}
              onChange={(e) => setBraindumpText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && braindumpText.trim()) {
                  saveBraindump();
                }
              }}
              className="w-full p-3 border-2 border-[#4a453e] bg-[#f7f3e9]"
              placeholder="Ex: Comprar llet, trucar a la mare..."
              autoFocus
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={saveBraindump}
                className="flex-1 py-3 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setShowBraindumpModal(false);
                  setBraindumpText('');
                }}
                className="flex-1 py-3 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
              >
                Cancel·lar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
