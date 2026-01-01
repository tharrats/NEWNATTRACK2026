import { useState, useEffect } from 'react';
import { Printer, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, Habit, DailyLog, Mood, JournalEntry } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getCurrentMonth, getMonthDates, parseBarcelonaDate } from '../../utils/dateUtils';

type ViewStyle = 'icons' | 'heatmap' | 'detail';

export default function CalendarView() {
  const { user } = useAuth();
  const [viewStyle, setViewStyle] = useState<ViewStyle>('icons');
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonth());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);

  useEffect(() => {
    if (user) {
      loadMonthData();
    }
  }, [user, currentMonth]);

  const loadMonthData = async () => {
    const monthDates = getMonthDates(currentMonth.year, currentMonth.month);

    const { data: habitsData } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user!.id)
      .order('order_index');

    const { data: logsData } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', user!.id)
      .gte('log_date', monthDates[0])
      .lte('log_date', monthDates[monthDates.length - 1]);

    const { data: moodsData } = await supabase
      .from('moods')
      .select('*')
      .eq('user_id', user!.id)
      .gte('log_date', monthDates[0])
      .lte('log_date', monthDates[monthDates.length - 1]);

    const { data: journalsData } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user!.id)
      .gte('entry_date', monthDates[0])
      .lte('entry_date', monthDates[monthDates.length - 1]);

    setHabits(habitsData || []);
    setLogs(logsData || []);
    setMoods(moodsData || []);
    setJournals(journalsData || []);
  };

  const goToPrevMonth = () => {
    const newMonth = currentMonth.month === 0 ? 11 : currentMonth.month - 1;
    const newYear = currentMonth.month === 0 ? currentMonth.year - 1 : currentMonth.year;
    setCurrentMonth({ year: newYear, month: newMonth });
  };

  const goToNextMonth = () => {
    const newMonth = currentMonth.month === 11 ? 0 : currentMonth.month + 1;
    const newYear = currentMonth.month === 11 ? currentMonth.year + 1 : currentMonth.year;
    setCurrentMonth({ year: newYear, month: newMonth });
  };

  const handlePrint = () => {
    window.print();
  };

  const monthDates = getMonthDates(currentMonth.year, currentMonth.month);

  const getDayCompletion = (date: string): number => {
    const dayLogs = logs.filter(l => l.log_date === date && l.completed);
    if (habits.length === 0) return 0;
    return Math.round((dayLogs.length / habits.length) * 100);
  };

  const getDayHabits = (date: string) => {
    const dayLogs = logs.filter(l => l.log_date === date && l.completed);
    return dayLogs.map(log => {
      const habit = habits.find(h => h.id === log.habit_id);
      return habit?.icon || '✓';
    });
  };

  const getDayMood = (date: string) => {
    const mood = moods.find(m => m.log_date === date);
    return mood?.mood_morning || mood?.mood_evening || null;
  };

  const getDayJournal = (date: string) => {
    return journals.find(j => j.entry_date === date);
  };

  const monthName = new Date(currentMonth.year, currentMonth.month).toLocaleDateString('ca-ES', {
    month: 'long',
    year: 'numeric',
  }).toLowerCase();

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4 no-print">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={goToPrevMonth}
            className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
          >
            <ChevronLeft className="w-6 h-6 text-[#4a453e]" />
          </button>

          <h2 className="text-2xl text-[#4a453e]">{monthName}</h2>

          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
          >
            <ChevronRight className="w-6 h-6 text-[#4a453e]" />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setViewStyle('icons')}
            className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
              viewStyle === 'icons'
                ? 'bg-[#4a453e] text-[#f7f3e9]'
                : 'bg-[#f7f3e9] text-[#4a453e] hover:bg-white'
            }`}
          >
            Icones
          </button>
          <button
            onClick={() => setViewStyle('heatmap')}
            className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
              viewStyle === 'heatmap'
                ? 'bg-[#4a453e] text-[#f7f3e9]'
                : 'bg-[#f7f3e9] text-[#4a453e] hover:bg-white'
            }`}
          >
            Heatmap
          </button>
          <button
            onClick={() => setViewStyle('detail')}
            className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
              viewStyle === 'detail'
                ? 'bg-[#4a453e] text-[#f7f3e9]'
                : 'bg-[#f7f3e9] text-[#4a453e] hover:bg-white'
            }`}
          >
            Detall
          </button>
        </div>

        <button
          onClick={handlePrint}
          className="w-full py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors flex items-center justify-center gap-2"
        >
          <Printer className="w-5 h-5" />
          Imprimir / Exportar PDF
        </button>
      </div>

      {viewStyle === 'icons' && (
        <div className="grid grid-cols-7 gap-2">
          {['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'].map((day) => (
            <div
              key={day}
              className="bg-[#e8dfc8] border-2 border-[#4a453e] p-2 text-center font-bold text-[#4a453e]"
            >
              {day}
            </div>
          ))}

          {monthDates.map((date) => {
            const icons = getDayHabits(date);
            const mood = getDayMood(date);

            return (
              <div
                key={date}
                className="bg-[#f7f3e9] border-2 border-[#4a453e] p-2 min-h-24"
              >
                <div className="text-sm text-[#4a453e] font-bold mb-1">
                  {parseBarcelonaDate(date).getDate()}
                </div>
                {mood && <div className="text-2xl mb-1">{mood}</div>}
                <div className="flex flex-wrap gap-1">
                  {icons.map((icon, i) => (
                    <span key={i} className="text-lg">
                      {icon}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewStyle === 'heatmap' && (
        <div className="grid grid-cols-7 gap-2">
          {['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'].map((day) => (
            <div
              key={day}
              className="bg-[#e8dfc8] border-2 border-[#4a453e] p-2 text-center font-bold text-[#4a453e]"
            >
              {day}
            </div>
          ))}

          {monthDates.map((date) => {
            const completion = getDayCompletion(date);
            const opacity = completion === 0 ? 0.1 : completion / 100;
            const bgColor = `rgba(34, 197, 94, ${opacity})`;

            return (
              <div
                key={date}
                className="border-2 border-[#4a453e] p-4 min-h-24 flex flex-col items-center justify-center"
                style={{ backgroundColor: bgColor }}
              >
                <div className="text-sm text-[#4a453e] font-bold mb-1">
                  {parseBarcelonaDate(date).getDate()}
                </div>
                <div className="text-lg font-bold text-[#4a453e]">{completion}%</div>
              </div>
            );
          })}
        </div>
      )}

      {viewStyle === 'detail' && (
        <div className="space-y-4">
          {monthDates.map((date) => {
            const icons = getDayHabits(date);
            const mood = getDayMood(date);
            const journal = getDayJournal(date);
            const dayLogs = logs.filter(l => l.log_date === date && l.completed);

            if (icons.length === 0 && !mood && !journal) return null;

            return (
              <div
                key={date}
                className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4"
              >
                <h3 className="text-xl text-[#4a453e] font-bold mb-3">
                  {parseBarcelonaDate(date).toLocaleDateString('ca-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h3>

                {mood && (
                  <div className="mb-3">
                    <span className="text-sm text-[#4a453e]">Ànim: </span>
                    <span className="text-2xl">{mood}</span>
                  </div>
                )}

                {icons.length > 0 && (
                  <div className="mb-3">
                    <span className="text-sm text-[#4a453e] block mb-2">
                      Hàbits completats ({icons.length}):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {dayLogs.map((log) => {
                        const habit = habits.find(h => h.id === log.habit_id);
                        return (
                          <div
                            key={log.id}
                            className="bg-[#f7f3e9] border-2 border-[#4a453e] px-3 py-1 flex items-center gap-2"
                          >
                            <span className="text-lg">{habit?.icon}</span>
                            <span className="text-sm text-[#4a453e]">{habit?.name}</span>
                            {log.note && (
                              <span className="text-xs text-[#4a453e] italic">
                                ({log.note})
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {journal && (
                  <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3">
                    <span className="text-sm text-[#4a453e] block mb-2">Diari:</span>
                    <p className="text-[#4a453e] whitespace-pre-wrap">
                      {journal.content.length > 200
                        ? journal.content.substring(0, 200) + '...'
                        : journal.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
