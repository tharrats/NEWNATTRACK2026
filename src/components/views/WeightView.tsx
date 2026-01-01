import { useState, useEffect } from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { supabase, WeightLog } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getTodayBarcelona, addDays, formatDisplayDate } from '../../utils/dateUtils';

export default function WeightView() {
  const { user } = useAuth();
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadWeightData();
    }
  }, [user]);

  const loadWeightData = async () => {
    setLoading(true);
    const ninetyDaysAgo = addDays(getTodayBarcelona(), -90);

    const { data } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', user!.id)
      .gte('log_date', ninetyDaysAgo)
      .order('log_date', { ascending: true });

    setWeightLogs(data || []);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="p-4 max-w-4xl mx-auto">
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-8 text-center">
          <p className="text-[#4a453e]">Carregant...</p>
        </div>
      </div>
    );
  }

  if (weightLogs.length === 0) {
    return (
      <div className="p-4 max-w-4xl mx-auto">
        <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-8 text-center">
          <p className="text-[#4a453e]">No hi ha registres de pes. Comença registrant el teu pes a la pestanya Hàbits.</p>
        </div>
      </div>
    );
  }

  const firstWeight = weightLogs[0].weight_kg;
  const lastWeight = weightLogs[weightLogs.length - 1].weight_kg;
  const weightChange = lastWeight - firstWeight;
  const percentageChange = ((weightChange / firstWeight) * 100);

  const minWeight = Math.min(...weightLogs.map(w => w.weight_kg));
  const maxWeight = Math.max(...weightLogs.map(w => w.weight_kg));
  const avgWeight = weightLogs.reduce((sum, w) => sum + w.weight_kg, 0) / weightLogs.length;

  const getTrendIcon = () => {
    if (weightChange > 0.5) return <TrendingUp className="w-6 h-6 text-red-600" />;
    if (weightChange < -0.5) return <TrendingDown className="w-6 h-6 text-green-600" />;
    return <Minus className="w-6 h-6 text-[#4a453e]" />;
  };

  const getTrendColor = () => {
    if (weightChange > 0.5) return 'text-red-600';
    if (weightChange < -0.5) return 'text-green-600';
    return 'text-[#4a453e]';
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4 mb-4">
        <h2 className="text-2xl text-[#4a453e] mb-4">Evolució del Pes</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 text-center">
            <p className="text-xs text-[#4a453e] mb-1">Pes actual</p>
            <p className="text-2xl text-[#4a453e] font-bold">{lastWeight.toFixed(2)} kg</p>
          </div>
          <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 text-center">
            <p className="text-xs text-[#4a453e] mb-1">Canvi</p>
            <div className="flex items-center justify-center gap-1">
              {getTrendIcon()}
              <p className={`text-xl font-bold ${getTrendColor()}`}>
                {weightChange > 0 ? '+' : ''}{weightChange.toFixed(2)} kg
              </p>
            </div>
          </div>
          <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 text-center">
            <p className="text-xs text-[#4a453e] mb-1">Mínim</p>
            <p className="text-2xl text-[#4a453e] font-bold">{minWeight.toFixed(2)} kg</p>
          </div>
          <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 text-center">
            <p className="text-xs text-[#4a453e] mb-1">Màxim</p>
            <p className="text-2xl text-[#4a453e] font-bold">{maxWeight.toFixed(2)} kg</p>
          </div>
        </div>

        <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-4 mb-4">
          <div className="relative h-64">
            <div className="absolute inset-0 flex items-end justify-between gap-1">
              {weightLogs.map((log, index) => {
                const height = ((log.weight_kg - minWeight) / (maxWeight - minWeight)) * 100;
                return (
                  <div
                    key={log.id}
                    className="flex-1 flex flex-col items-center justify-end group relative"
                  >
                    <div
                      className="w-full bg-[#4a453e] transition-all hover:bg-[#8b7355] cursor-pointer"
                      style={{ height: `${height}%`, minHeight: '8px' }}
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-[#4a453e] text-[#f7f3e9] px-2 py-1 text-xs whitespace-nowrap z-10">
                        {log.weight_kg.toFixed(2)} kg
                        <br />
                        {formatDisplayDate(log.log_date)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex justify-between text-xs text-[#4a453e]">
            <span>{formatDisplayDate(weightLogs[0].log_date)}</span>
            <span>{formatDisplayDate(weightLogs[weightLogs.length - 1].log_date)}</span>
          </div>
        </div>

        <div className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 text-center">
          <p className="text-xs text-[#4a453e] mb-1">Mitjana</p>
          <p className="text-2xl text-[#4a453e] font-bold">{avgWeight.toFixed(2)} kg</p>
          <p className="text-xs text-[#4a453e] mt-1">({percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(1)}% des del primer registre)</p>
        </div>
      </div>

      <div className="bg-[#e8dfc8] border-4 border-[#4a453e] p-4">
        <h3 className="text-xl text-[#4a453e] mb-3">Historial</h3>
        <div className="space-y-2">
          {[...weightLogs].reverse().map((log, index) => {
            const prevLog = index < weightLogs.length - 1 ? weightLogs[weightLogs.length - 2 - index] : null;
            const change = prevLog ? log.weight_kg - prevLog.weight_kg : 0;

            return (
              <div key={log.id} className="bg-[#f7f3e9] border-2 border-[#4a453e] p-3 flex justify-between items-center">
                <div>
                  <p className="text-[#4a453e] font-bold">{formatDisplayDate(log.log_date)}</p>
                  <p className="text-sm text-[#4a453e]">{log.weight_kg.toFixed(2)} kg</p>
                </div>
                {prevLog && (
                  <div className={`text-sm font-bold ${change > 0 ? 'text-red-600' : change < 0 ? 'text-green-600' : 'text-[#4a453e]'}`}>
                    {change > 0 ? '+' : ''}{change.toFixed(2)} kg
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
