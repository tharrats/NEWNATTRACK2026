import { useState } from 'react';
import { CheckSquare, DollarSign, ListTodo, BookOpen, Calendar, LogOut, Scale } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import HabitsView from './views/HabitsView';
import ExpensesView from './views/ExpensesView';
import TodoView from './views/TodoView';
import JournalView from './views/JournalView';
import CalendarView from './views/CalendarView';
import WeightView from './views/WeightView';

type Tab = 'habits' | 'expenses' | 'todo' | 'journal' | 'calendar' | 'weight';

export default function MainApp() {
  const [activeTab, setActiveTab] = useState<Tab>('habits');
  const { signOut } = useAuth();

  const tabs = [
    { id: 'habits' as Tab, icon: CheckSquare, label: 'Hàbits' },
    { id: 'expenses' as Tab, icon: DollarSign, label: 'Despeses' },
    { id: 'todo' as Tab, icon: ListTodo, label: 'TODO' },
    { id: 'journal' as Tab, icon: BookOpen, label: 'Diari' },
    { id: 'calendar' as Tab, icon: Calendar, label: 'Calendari' },
    { id: 'weight' as Tab, icon: Scale, label: 'Pes' },
  ];

  const renderView = () => {
    switch (activeTab) {
      case 'habits':
        return <HabitsView />;
      case 'expenses':
        return <ExpensesView />;
      case 'todo':
        return <TodoView />;
      case 'journal':
        return <JournalView />;
      case 'calendar':
        return <CalendarView />;
      case 'weight':
        return <WeightView />;
      default:
        return <HabitsView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f3e9] pb-20" style={{ fontFamily: "'Special Elite', cursive" }}>
      <header className="bg-[#e8dfc8] border-b-4 border-[#4a453e] p-4 flex justify-between items-center sticky top-0 z-10 no-print">
        <h1 className="text-2xl font-bold text-[#4a453e]">nat track 2026</h1>
        <button
          onClick={signOut}
          className="p-2 hover:bg-[#f7f3e9] transition-colors rounded"
          title="Tancar sessió"
        >
          <LogOut className="w-5 h-5 text-[#4a453e]" />
        </button>
      </header>

      <main className="pb-4">
        {renderView()}
      </main>

      <nav className="no-print fixed bottom-0 left-0 right-0 bg-[#e8dfc8] border-t-4 border-[#4a453e] flex justify-around items-center h-16 z-20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              activeTab === tab.id
                ? 'bg-[#4a453e] text-[#f7f3e9]'
                : 'text-[#4a453e] hover:bg-[#f7f3e9]'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-xs mt-1">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
