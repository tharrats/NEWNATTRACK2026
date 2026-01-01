import { useState, useEffect } from 'react';
import { Plus, TrendingUp } from 'lucide-react';
import { supabase, Expense } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTodayBarcelona, getCurrentMonth, getMonthDates } from '../../utils/dateUtils';

const CATEGORIES = [
  'Supermercat',
  'Oci',
  'Salut',
  'Regals',
  'Tabac',
  'Transport',
  'Altres',
];

export default function ExpensesView() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [concept, setConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'dashboard'>('list');
  const [groupBy, setGroupBy] = useState<'concept' | 'category'>('category');

  useEffect(() => {
    if (user) {
      loadExpenses();
      loadSuggestions();
    }
  }, [user]);

  const loadExpenses = async () => {
    const { year, month } = getCurrentMonth();
    const monthDates = getMonthDates(year, month);

    const { data } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user!.id)
      .gte('expense_date', monthDates[0])
      .lte('expense_date', monthDates[monthDates.length - 1])
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false });

    setExpenses(data || []);
  };

  const loadSuggestions = async () => {
    const { data } = await supabase
      .from('expenses')
      .select('concept')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (data) {
      const conceptCounts = data.reduce((acc, exp) => {
        acc[exp.concept] = (acc[exp.concept] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topConcepts = Object.entries(conceptCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([concept]) => concept);

      setSuggestions(topConcepts);
    }
  };

  const addExpense = async () => {
    if (!concept.trim() || !amount) return;

    await supabase.from('expenses').insert({
      user_id: user!.id,
      expense_date: getTodayBarcelona(),
      concept: concept.trim(),
      amount: parseFloat(amount),
      category,
    });

    setConcept('');
    setAmount('');
    setShowForm(false);
    loadExpenses();
    loadSuggestions();
  };

  const deleteExpense = async (id: string) => {
    await supabase.from('expenses').delete().eq('id', id);
    loadExpenses();
  };

  const totalMonth = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);

  const groupedExpenses = expenses.reduce((acc, exp) => {
    const key = groupBy === 'category' ? exp.category : exp.concept;
    if (!acc[key]) acc[key] = [];
    acc[key].push(exp);
    return acc;
  }, {} as Record<string, Expense[]>);

  const dailyTotals = expenses.reduce((acc, exp) => {
    const date = exp.expense_date;
    acc[date] = (acc[date] || 0) + Number(exp.amount);
    return acc;
  }, {} as Record<string, number>);

  const dailyTotalsArray = Object.entries(dailyTotals)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, total]) => ({ date, total }));

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 mb-4 text-center">
        <h2 className="text-lg text-[#4a453e] mb-2">Total del Mes</h2>
        <div className="text-4xl font-bold text-[#4a453e]">
          {totalMonth.toFixed(2)} €
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setViewMode('list')}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
            viewMode === 'list'
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          Llista
        </button>
        <button
          onClick={() => setViewMode('dashboard')}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
            viewMode === 'dashboard'
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          Dashboard
        </button>
      </div>

      {viewMode === 'dashboard' && (
        <>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setGroupBy('category')}
              className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
                groupBy === 'category'
                  ? 'bg-[#4a453e] text-[#f7f3e9]'
                  : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
              }`}
            >
              Per Tipus
            </button>
            <button
              onClick={() => setGroupBy('concept')}
              className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
                groupBy === 'concept'
                  ? 'bg-[#4a453e] text-[#f7f3e9]'
                  : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
              }`}
            >
              Per Concepte
            </button>
          </div>

          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4">
            <h3 className="text-lg text-[#4a453e] mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Despeses agrupades
            </h3>
            <div className="space-y-2">
              {Object.entries(groupedExpenses)
                .map(([key, exps]) => ({
                  key,
                  total: exps.reduce((sum, e) => sum + Number(e.amount), 0),
                  count: exps.length,
                }))
                .sort((a, b) => b.total - a.total)
                .map(({ key, total, count }) => (
                  <div
                    key={key}
                    className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-bold text-[#4a453e]">{key}</div>
                      <div className="text-sm text-[#4a453e]">{count} despeses</div>
                    </div>
                    <div className="text-xl font-bold text-[#4a453e]">
                      {total.toFixed(2)} €
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4">
            <h3 className="text-lg text-[#4a453e] mb-3">Diari de Despesa</h3>
            <div className="space-y-2">
              {dailyTotalsArray.map(({ date, total }) => (
                <div
                  key={date}
                  className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 flex justify-between items-center"
                >
                  <div className="text-[#4a453e]">{date}</div>
                  <div className="font-bold text-[#4a453e]">{total.toFixed(2)} €</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {viewMode === 'list' && (
        <>
          {!showForm && suggestions.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-[#4a453e] mb-2">Conceptes freqüents:</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    onClick={() => {
                      setConcept(sug);
                      setShowForm(true);
                    }}
                    className="px-3 py-1 bg-[#e8dfc8] border-2 border-[#4a453e] text-[#4a453e] hover:bg-[#4a453e] hover:text-[#f7f3e9] transition-colors text-sm"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="w-full mb-4 p-4 border-2 border-dashed border-[#4a453e] bg-[#e8dfc8] hover:bg-[#f7f3e9] transition-colors flex items-center justify-center gap-2 text-[#4a453e]"
            >
              <Plus className="w-5 h-5" />
              <span>Afegir despesa</span>
            </button>
          )}

          {showForm && (
            <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4">
              <h3 className="text-lg text-[#4a453e] mb-3">Nova Despesa</h3>
              <input
                type="text"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                className="w-full mb-2 p-2 border-2 border-[#4a453e] bg-[#f7f3e9]"
                placeholder="Concepte"
              />
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full mb-2 p-2 border-2 border-[#4a453e] bg-[#f7f3e9]"
                placeholder="Preu (€)"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full mb-3 p-2 border-2 border-[#4a453e] bg-[#f7f3e9]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  onClick={addExpense}
                  className="flex-1 py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors"
                >
                  Afegir
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setConcept('');
                    setAmount('');
                  }}
                  className="flex-1 py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
                >
                  Cancel·lar
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-[#e8dfc8] border-2 border-[#4a453e] p-4"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-[#4a453e]">{exp.concept}</div>
                    <div className="text-sm text-[#4a453e]">
                      {exp.category} • {exp.expense_date}
                    </div>
                  </div>
                  <div className="text-xl font-bold text-[#4a453e]">
                    {Number(exp.amount).toFixed(2)} €
                  </div>
                </div>
                <button
                  onClick={() => deleteExpense(exp.id)}
                  className="text-xs text-red-700 hover:text-red-900"
                >
                  Eliminar
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
