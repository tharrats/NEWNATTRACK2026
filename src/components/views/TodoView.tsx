import { useState, useEffect } from 'react';
import { Plus, ArrowLeftRight, Download, Trash2 } from 'lucide-react';
import { supabase, Todo } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

const QUADRANTS = [
  { id: 'urgent-important', label: 'Urgent + Important', color: 'bg-red-100', borderColor: 'border-red-600', textColor: 'text-red-900' },
  { id: 'not-urgent-important', label: 'No Urgent + Important', color: 'bg-blue-100', borderColor: 'border-blue-600', textColor: 'text-blue-900' },
  { id: 'urgent-not-important', label: 'Urgent + No Important', color: 'bg-yellow-100', borderColor: 'border-yellow-600', textColor: 'text-yellow-900' },
  { id: 'not-urgent-not-important', label: 'Ni Urgent ni Important', color: 'bg-green-100', borderColor: 'border-green-600', textColor: 'text-green-900' },
];

export default function TodoView() {
  const { user } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [showAddForm, setShowAddForm] = useState<string | null>(null);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [moveModalTodo, setMoveModalTodo] = useState<Todo | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [completedTodos, setCompletedTodos] = useState<Todo[]>([]);

  useEffect(() => {
    if (user) {
      loadTodos();
      loadCompletedTodos();
      cleanupOldCompleted();
    }
  }, [user]);

  const loadTodos = async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user!.id)
      .eq('completed', false)
      .order('created_at', { ascending: false });
    setTodos(data || []);
  };

  const loadCompletedTodos = async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user!.id)
      .eq('completed', true)
      .order('completed_at', { ascending: false });
    setCompletedTodos(data || []);
  };

  const cleanupOldCompleted = async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await supabase
      .from('todos')
      .delete()
      .eq('user_id', user!.id)
      .eq('completed', true)
      .lt('completed_at', yesterday.toISOString());

    loadCompletedTodos();
  };

  const addTodo = async (quadrant: string) => {
    if (!newTodoTitle.trim()) return;

    await supabase.from('todos').insert({
      user_id: user!.id,
      title: newTodoTitle.trim(),
      quadrant,
      completed: false,
    });

    setNewTodoTitle('');
    setShowAddForm(null);
    loadTodos();
  };

  const toggleComplete = async (todo: Todo) => {
    await supabase
      .from('todos')
      .update({
        completed: !todo.completed,
        completed_at: !todo.completed ? new Date().toISOString() : null,
      })
      .eq('id', todo.id);
    loadTodos();
    loadCompletedTodos();
  };

  const moveTodo = async (todoId: string, newQuadrant: string) => {
    await supabase
      .from('todos')
      .update({ quadrant: newQuadrant })
      .eq('id', todoId);
    setMoveModalTodo(null);
    loadTodos();
  };

  const deleteTodo = async (todoId: string) => {
    await supabase.from('todos').delete().eq('id', todoId);
    loadTodos();
    loadCompletedTodos();
  };

  const exportToCSV = () => {
    const headers = ['Títol', 'Quadrant', 'Completat', 'Data de Completació'];
    const rows = completedTodos.map(todo => [
      todo.title,
      todo.quadrant,
      'Sí',
      todo.completed_at || '',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nat-track-todos-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const clearHistory = async () => {
    if (!confirm('Estàs segur que vols esborrar tot l\'historial de tasques completades?')) return;

    await supabase
      .from('todos')
      .delete()
      .eq('user_id', user!.id)
      .eq('completed', true);

    loadCompletedTodos();
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setShowHistory(false)}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
            !showHistory
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          TO DO
        </button>
        <button
          onClick={() => setShowHistory(true)}
          className={`flex-1 py-2 border-2 border-[#4a453e] transition-colors ${
            showHistory
              ? 'bg-[#4a453e] text-[#f7f3e9]'
              : 'bg-[#e8dfc8] text-[#4a453e] hover:bg-[#f7f3e9]'
          }`}
        >
          Realitzades ({completedTodos.length})
        </button>
      </div>

      {showHistory ? (
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl text-[#4a453e]">Tasques Realitzades</h2>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                CSV
              </button>
              <button
                onClick={clearHistory}
                className="px-4 py-2 bg-red-700 text-white hover:bg-red-800 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Netejar
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {completedTodos.map((todo) => (
              <div
                key={todo.id}
                className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 flex justify-between items-center"
              >
                <div>
                  <div className="text-[#4a453e] line-through">{todo.title}</div>
                  <div className="text-sm text-[#4a453e]">
                    {new Date(todo.completed_at!).toLocaleString('ca-ES')}
                  </div>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-700 hover:text-red-900"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUADRANTS.map((quadrant) => {
            const quadrantTodos = todos.filter(t => t.quadrant === quadrant.id);

            return (
              <div
                key={quadrant.id}
                className={`${quadrant.color} border-4 ${quadrant.borderColor} p-4 rounded-lg`}
              >
                <h3 className={`text-lg font-bold ${quadrant.textColor} mb-3`}>
                  {quadrant.label}
                </h3>

                <div className="space-y-2 mb-3">
                  {quadrantTodos.map((todo) => (
                    <div
                      key={todo.id}
                      className="bg-white border-2 border-[#4a453e] p-3"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleComplete(todo)}
                          className="mt-1 w-4 h-4"
                        />
                        <div className="flex-1">
                          <p className={`text-[#4a453e] ${todo.completed ? 'line-through' : ''}`}>
                            {todo.title}
                          </p>
                        </div>
                        <button
                          onClick={() => setMoveModalTodo(todo)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Moure a un altre quadrant"
                        >
                          <ArrowLeftRight className="w-4 h-4 text-[#4a453e]" />
                        </button>
                      </div>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="text-xs text-red-700 hover:text-red-900"
                      >
                        Eliminar
                      </button>
                    </div>
                  ))}
                </div>

                {showAddForm === quadrant.id ? (
                  <div className="bg-white border-2 border-[#4a453e] p-3">
                    <input
                      type="text"
                      value={newTodoTitle}
                      onChange={(e) => setNewTodoTitle(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTodo(quadrant.id)}
                      className="w-full mb-2 p-2 border-2 border-[#4a453e] bg-[#f7f3e9]"
                      placeholder="Escriu la tasca..."
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => addTodo(quadrant.id)}
                        className="flex-1 py-1 bg-[#4a453e] text-[#f7f3e9] hover:bg-[#8b7355] transition-colors text-sm"
                      >
                        Afegir
                      </button>
                      <button
                        onClick={() => {
                          setShowAddForm(null);
                          setNewTodoTitle('');
                        }}
                        className="flex-1 py-1 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors text-sm"
                      >
                        Cancel·lar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddForm(quadrant.id)}
                    className="w-full p-2 border-2 border-dashed border-[#4a453e] bg-white hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-[#4a453e]"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm">Afegir tasca</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {moveModalTodo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-6 max-w-sm w-full">
            <h3 className="text-xl text-[#4a453e] mb-4">Moure tasca a:</h3>
            <div className="space-y-2 mb-4">
              {QUADRANTS.map((quadrant) => (
                <button
                  key={quadrant.id}
                  onClick={() => moveTodo(moveModalTodo.id, quadrant.id)}
                  className={`w-full p-3 ${quadrant.color} border-2 ${quadrant.borderColor} ${quadrant.textColor} hover:opacity-80 transition-opacity text-left font-bold`}
                >
                  {quadrant.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setMoveModalTodo(null)}
              className="w-full py-2 border-2 border-[#4a453e] bg-[#f7f3e9] hover:bg-white transition-colors"
            >
              Cancel·lar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
