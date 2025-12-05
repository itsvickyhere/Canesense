import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, CaneHealthReport } from '../lib/supabase';
import { Leaf, LogOut, Activity, Droplets, Sparkles, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [currentReport, setCurrentReport] = useState<CaneHealthReport | null>(null);
  const [historyReports, setHistoryReports] = useState<CaneHealthReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadReports();
      subscribeToReports();
    }
  }, [user]);

  const loadReports = async () => {
    if (!user) return;

    const { data: current } = await supabase
      .from('cane_health_reports')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_current', true)
      .maybeSingle();

    setCurrentReport(current);

    const { data: history } = await supabase
      .from('cane_health_reports')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_current', false)
      .order('created_at', { ascending: false })
      .limit(10);

    setHistoryReports(history || []);
    setLoading(false);
  };

  const subscribeToReports = () => {
    const channel = supabase
      .channel('cane_health_updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'cane_health_reports',
          filter: `user_id=eq.${user?.id}`,
        },
        () => {
          loadReports();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const getHealthColor = (health: string) => {
    const lowerHealth = health.toLowerCase();
    if (lowerHealth.includes('excellent') || lowerHealth.includes('good')) return 'text-green-600';
    if (lowerHealth.includes('fair') || lowerHealth.includes('moderate')) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthBgColor = (health: string) => {
    const lowerHealth = health.toLowerCase();
    if (lowerHealth.includes('excellent') || lowerHealth.includes('good')) return 'bg-green-50 border-green-200';
    if (lowerHealth.includes('fair') || lowerHealth.includes('moderate')) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="text-green-600 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-green-600 p-2 rounded-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Cane Health Monitor</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">{profile?.full_name || profile?.email}</span>
              <button
                onClick={signOut}
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Current Health Report</h1>
          <p className="text-gray-600">Real-time monitoring of your cane health metrics</p>
        </div>

        {currentReport ? (
          <div className={`bg-white rounded-2xl shadow-lg p-8 mb-8 border-2 ${getHealthBgColor(currentReport.overall_health)}`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Latest Reading</h2>
              <span className="text-sm text-gray-500">{formatDate(currentReport.created_at)}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 font-medium">BRIX</span>
                  <Sparkles className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{currentReport.brix}</p>
                <p className="text-sm text-gray-500 mt-1">Sugar content</p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 font-medium">POL</span>
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{currentReport.pol}</p>
                <p className="text-sm text-gray-500 mt-1">Polarization</p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 font-medium">PURITY</span>
                  <Activity className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{currentReport.purity}%</p>
                <p className="text-sm text-gray-500 mt-1">Purity level</p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 font-medium">MOISTURE</span>
                  <Droplets className="w-5 h-5 text-cyan-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800">{currentReport.moisture}%</p>
                <p className="text-sm text-gray-500 mt-1">Moisture content</p>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Overall Health Status</h3>
              <p className={`text-2xl font-bold ${getHealthColor(currentReport.overall_health)}`}>
                {currentReport.overall_health}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center mb-8">
            <Leaf className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Data Available</h3>
            <p className="text-gray-500 mb-4">Waiting for your first health report...</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
              <p className="text-sm text-blue-800 font-medium mb-2">API Endpoint</p>
              <code className="text-xs text-blue-900 bg-blue-100 px-3 py-2 rounded block">
                POST {import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-cane-health
              </code>
              <p className="text-xs text-blue-700 mt-3">
                Your UID: <span className="font-mono font-semibold">{user?.id}</span>
              </p>
            </div>
          </div>
        )}

        {historyReports.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Report History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">BRIX</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">POL</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Purity</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Moisture</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Health Status</th>
                  </tr>
                </thead>
                <tbody>
                  {historyReports.map((report) => (
                    <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4 text-gray-600">{formatDate(report.created_at)}</td>
                      <td className="py-3 px-4 text-gray-800 font-medium">{report.brix}</td>
                      <td className="py-3 px-4 text-gray-800 font-medium">{report.pol}</td>
                      <td className="py-3 px-4 text-gray-800 font-medium">{report.purity}%</td>
                      <td className="py-3 px-4 text-gray-800 font-medium">{report.moisture}%</td>
                      <td className={`py-3 px-4 font-semibold ${getHealthColor(report.overall_health)}`}>
                        {report.overall_health}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
