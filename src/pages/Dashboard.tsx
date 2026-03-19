import { useState, useEffect } from 'react';
import { Users, BookOpen, FileText } from 'lucide-react';

interface DashboardStats {
  students: number;
  subjects: number;
  marks: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-slate-500 text-center py-12">Loading dashboard...</div>;
  }

  const statCards = [
    {
      title: 'Total Students',
      value: stats?.students || 0,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      title: 'Total Subjects',
      value: stats?.subjects || 0,
      icon: BookOpen,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Marks Entered',
      value: stats?.marks || 0,
      icon: FileText,
      color: 'bg-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
        <h1 className="text-xl font-bold text-slate-800">Welcome to EduManage</h1>
        <p className="text-slate-500 mt-2">Manage student records, subjects, and academic results from one central dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
              <div className={`${card.bgColor} ${card.textColor} p-4 rounded-xl`}>
                <Icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
