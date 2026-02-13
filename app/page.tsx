'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, DollarSign, Users, Target, Activity, Filter, Layers, Smartphone, Globe, TvMinimal, AlertTriangle, CheckCircle, XCircle, TrendingDown } from 'lucide-react';

interface ShowData {
  showName: string;
  spend: number;
  trials: number;
  cac: number;
  tcr: number;
  ir: number;
  tr: number;
  channel: string;
  platform: string;
}

interface DashboardData {
  meta_app: ShowData[];
  meta_web: ShowData[];
  google_app: ShowData[];
}

const THRESHOLDS = {
  TCR: { GOOD: 30, WARNING: 33 },
  IR: { GOOD: 10, WARNING: 9 },
  TR: { GOOD: 20, WARNING: 18 }
};

// STAGE Brand Colors
const STAGE_COLORS = {
  primary: '#DC143C',      // STAGE Red
  primaryDark: '#B01030',  // Darker Red
  black: '#1A1A1A',        // STAGE Black
  darkGray: '#2D2D2D',     // Dark Gray
  lightGray: '#F5F5F5',    // Light Background
  white: '#FFFFFF'         // White
};

const CHART_COLORS = ['#DC143C', '#B01030', '#8B0000', '#FF1744', '#C62828', '#D32F2F', '#E53935', '#F44336'];

type ViewMode = 'overall' | 'channel' | 'platform' | 'show';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('overall');
  const [selectedShow, setSelectedShow] = useState<string | null>(null);

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: STAGE_COLORS.lightGray }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 mx-auto" style={{ borderColor: STAGE_COLORS.primary }}></div>
          <p className="mt-4 text-xl font-bold" style={{ color: STAGE_COLORS.black }}>Loading STAGE Dashboard...</p>
        </div>
      </div>
    );
  }

  const allShows = [...data.meta_app, ...data.google_app, ...data.meta_web];

  const getThresholdStatus = (metricName: string, value: number) => {
    const thresholds = THRESHOLDS[metricName as keyof typeof THRESHOLDS];
    if (!thresholds) return 'unknown';
    if (metricName === 'TCR') {
      if (value < thresholds.GOOD) return 'good';
      if (value < thresholds.WARNING) return 'warning';
      return 'bad';
    }
    if (value > thresholds.GOOD) return 'good';
    if (value > thresholds.WARNING) return 'warning';
    return 'bad';
  };

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${Math.round(value).toLocaleString('en-IN')}`;
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const calculateMetrics = (shows: ShowData[]) => {
    const totalSpend = shows.reduce((sum, show) => sum + show.spend, 0);
    const totalTrials = shows.reduce((sum, show) => sum + show.trials, 0);
    const blendedCAC = totalTrials > 0 ? Math.round(totalSpend / totalTrials) : 0;

    const weightedTCR = totalTrials > 0 ? shows.reduce((sum, show) => sum + show.tcr * show.trials, 0) / totalTrials : 0;
    const weightedIR = totalTrials > 0 ? shows.reduce((sum, show) => sum + show.ir * show.trials, 0) / totalTrials : 0;
    const weightedTR = totalTrials > 0 ? shows.reduce((sum, show) => sum + show.tr * show.trials, 0) / totalTrials : 0;

    return {
      totalSpend,
      totalTrials,
      blendedCAC,
      averageTCR: Math.round(weightedTCR * 10) / 10,
      averageIR: Math.round(weightedIR * 10) / 10,
      averageTR: Math.round(weightedTR * 10) / 10,
      showCount: shows.length
    };
  };

  const StatusIcon = ({ status }: { status: string }) => {
    if (status === 'good') return <span className="text-emerald-600 text-base">✅</span>;
    if (status === 'warning') return <span className="text-amber-600 text-base">⚠️</span>;
    return <span className="text-base" style={{ color: STAGE_COLORS.primary }}>❌</span>;
  };

  const overallMetrics = calculateMetrics(allShows);
  const metaShows = allShows.filter(s => s.channel === 'Meta');
  const googleShows = allShows.filter(s => s.channel === 'Google');
  const appShows = allShows.filter(s => s.platform === 'App');
  const webShows = allShows.filter(s => s.platform === 'Web');

  const metaMetrics = calculateMetrics(metaShows);
  const googleMetrics = calculateMetrics(googleShows);
  const appMetrics = calculateMetrics(appShows);
  const webMetrics = calculateMetrics(webShows);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-xl border-2" style={{ borderColor: STAGE_COLORS.primary }}>
          <p className="font-bold mb-1" style={{ color: STAGE_COLORS.black }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const TabNavigation = () => (
    <div className="mb-8 bg-white rounded-xl shadow-md p-1.5 flex gap-2 overflow-x-auto">
      <button
        onClick={() => setViewMode('overall')}
        className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm ${
          viewMode === 'overall' ? 'text-white shadow-md' : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={viewMode === 'overall' ? { backgroundColor: STAGE_COLORS.primary } : {}}
      >
        <Layers className="w-4 h-4" />
        <span>Overall</span>
      </button>
      <button
        onClick={() => setViewMode('channel')}
        className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm ${
          viewMode === 'channel' ? 'text-white shadow-md' : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={viewMode === 'channel' ? { backgroundColor: STAGE_COLORS.primary } : {}}
      >
        <Filter className="w-4 h-4" />
        <span>By Channel</span>
      </button>
      <button
        onClick={() => setViewMode('platform')}
        className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm ${
          viewMode === 'platform' ? 'text-white shadow-md' : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={viewMode === 'platform' ? { backgroundColor: STAGE_COLORS.primary } : {}}
      >
        <Smartphone className="w-4 h-4" />
        <span>By Platform</span>
      </button>
      <button
        onClick={() => setViewMode('show')}
        className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 text-sm ${
          viewMode === 'show' ? 'text-white shadow-md' : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={viewMode === 'show' ? { backgroundColor: STAGE_COLORS.primary } : {}}
      >
        <TvMinimal className="w-4 h-4" />
        <span>By Show</span>
      </button>
    </div>
  );

  const KPICards = ({ metrics, title }: { metrics: ReturnType<typeof calculateMetrics>; title?: string }) => {
    const tcrStatus = getThresholdStatus('TCR', metrics.averageTCR);
    const irStatus = getThresholdStatus('IR', metrics.averageIR);
    const trStatus = getThresholdStatus('TR', metrics.averageTR);

    return (
      <div>
        {title && <h3 className="text-xl font-bold mb-4" style={{ color: STAGE_COLORS.black }}>{title}</h3>}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-4 border-2" style={{ borderColor: STAGE_COLORS.primary }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: STAGE_COLORS.primary }}>Spend</h3>
              <DollarSign className="w-6 h-6" style={{ color: STAGE_COLORS.primary }} />
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: STAGE_COLORS.black }}>{formatCurrency(metrics.totalSpend)}</p>
            <p className="text-xs text-gray-600">{metrics.showCount} shows</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-2" style={{ borderColor: STAGE_COLORS.darkGray }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wide" style={{ color: STAGE_COLORS.darkGray }}>Trials</h3>
              <Users className="w-6 h-6" style={{ color: STAGE_COLORS.darkGray }} />
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: STAGE_COLORS.black }}>{metrics.totalTrials.toLocaleString()}</p>
            <p className="text-xs text-gray-600">Acquisitions</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-2 border-gray-300">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">CAC</h3>
              <Target className="w-6 h-6 text-gray-700" />
            </div>
            <p className="text-2xl font-bold mb-1" style={{ color: STAGE_COLORS.black }}>{formatCurrency(metrics.blendedCAC)}</p>
            <p className="text-xs text-gray-600">Per trial</p>
          </div>

          <div className={`rounded-xl shadow-md p-4 border-2 ${
            tcrStatus === 'good' ? 'bg-emerald-50 border-emerald-500' :
            tcrStatus === 'warning' ? 'bg-amber-50 border-amber-500' :
            'border-2'
          }`} style={tcrStatus === 'bad' ? { borderColor: STAGE_COLORS.primary, backgroundColor: '#FFF5F5' } : {}}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-xs font-bold uppercase tracking-wide ${
                tcrStatus === 'good' ? 'text-emerald-700' : tcrStatus === 'warning' ? 'text-amber-700' : ''
              }`} style={tcrStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>D0 TCR</h3>
              <StatusIcon status={tcrStatus} />
            </div>
            <p className={`text-2xl font-bold mb-1 ${
              tcrStatus === 'good' ? 'text-emerald-900' : tcrStatus === 'warning' ? 'text-amber-900' : ''
            }`} style={tcrStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>{metrics.averageTCR}%</p>
            <p className={`text-xs ${
              tcrStatus === 'good' ? 'text-emerald-600' : tcrStatus === 'warning' ? 'text-amber-600' : ''
            }`} style={tcrStatus === 'bad' ? { color: STAGE_COLORS.primaryDark } : {}}>Target: &lt;30%</p>
          </div>

          <div className={`rounded-xl shadow-md p-4 border-2 ${
            irStatus === 'good' ? 'bg-emerald-50 border-emerald-500' :
            irStatus === 'warning' ? 'bg-amber-50 border-amber-500' :
            'border-2'
          }`} style={irStatus === 'bad' ? { borderColor: STAGE_COLORS.primary, backgroundColor: '#FFF5F5' } : {}}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-xs font-bold uppercase tracking-wide ${
                irStatus === 'good' ? 'text-emerald-700' : irStatus === 'warning' ? 'text-amber-700' : ''
              }`} style={irStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>IR%</h3>
              <StatusIcon status={irStatus} />
            </div>
            <p className={`text-2xl font-bold mb-1 ${
              irStatus === 'good' ? 'text-emerald-900' : irStatus === 'warning' ? 'text-amber-900' : ''
            }`} style={irStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>{metrics.averageIR}%</p>
            <p className={`text-xs ${
              irStatus === 'good' ? 'text-emerald-600' : irStatus === 'warning' ? 'text-amber-600' : ''
            }`} style={irStatus === 'bad' ? { color: STAGE_COLORS.primaryDark } : {}}>Target: &gt;10%</p>
          </div>

          <div className={`rounded-xl shadow-md p-4 border-2 ${
            trStatus === 'good' ? 'bg-emerald-50 border-emerald-500' :
            trStatus === 'warning' ? 'bg-amber-50 border-amber-500' :
            'border-2'
          }`} style={trStatus === 'bad' ? { borderColor: STAGE_COLORS.primary, backgroundColor: '#FFF5F5' } : {}}>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`text-xs font-bold uppercase tracking-wide ${
                trStatus === 'good' ? 'text-emerald-700' : trStatus === 'warning' ? 'text-amber-700' : ''
              }`} style={trStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>TR%</h3>
              <StatusIcon status={trStatus} />
            </div>
            <p className={`text-2xl font-bold mb-1 ${
              trStatus === 'good' ? 'text-emerald-900' : trStatus === 'warning' ? 'text-amber-900' : ''
            }`} style={trStatus === 'bad' ? { color: STAGE_COLORS.primary } : {}}>{metrics.averageTR}%</p>
            <p className={`text-xs ${
              trStatus === 'good' ? 'text-emerald-600' : trStatus === 'warning' ? 'text-amber-600' : ''
            }`} style={trStatus === 'bad' ? { color: STAGE_COLORS.primaryDark } : {}}>Target: &gt;20%</p>
          </div>
        </div>
      </div>
    );
  };

  const ChannelComparisonView = () => {
    const comparisonData = [
      { metric: 'Spend (L)', Meta: metaMetrics.totalSpend / 100000, Google: googleMetrics.totalSpend / 100000 },
      { metric: 'Trials', Meta: metaMetrics.totalTrials, Google: googleMetrics.totalTrials },
      { metric: 'CAC', Meta: metaMetrics.blendedCAC, Google: googleMetrics.blendedCAC },
      { metric: 'TCR%', Meta: metaMetrics.averageTCR, Google: googleMetrics.averageTCR },
      { metric: 'IR%', Meta: metaMetrics.averageIR, Google: googleMetrics.averageIR },
      { metric: 'TR%', Meta: metaMetrics.averageTR, Google: googleMetrics.averageTR }
    ];

    return (
      <div>
        <h2 className="text-2xl font-bold mb-6" style={{ color: STAGE_COLORS.black }}>Channel Comparison: Meta vs Google</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="rounded-xl shadow-lg p-6 text-white" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.primary} 0%, ${STAGE_COLORS.primaryDark} 100%)` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Meta</h3>
              <Globe className="w-10 h-10 opacity-80" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-red-100">Shows:</span>
                <span className="text-2xl font-bold">{metaShows.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">Spend:</span>
                <span className="text-2xl font-bold">{formatCurrency(metaMetrics.totalSpend)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">Trials:</span>
                <span className="text-2xl font-bold">{metaMetrics.totalTrials.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">CAC:</span>
                <span className="text-2xl font-bold">{formatCurrency(metaMetrics.blendedCAC)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl shadow-lg p-6 text-white" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.black} 0%, ${STAGE_COLORS.darkGray} 100%)` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Google</h3>
              <Globe className="w-10 h-10 opacity-80" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Shows:</span>
                <span className="text-2xl font-bold">{googleShows.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Spend:</span>
                <span className="text-2xl font-bold">{formatCurrency(googleMetrics.totalSpend)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Trials:</span>
                <span className="text-2xl font-bold">{googleMetrics.totalTrials.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">CAC:</span>
                <span className="text-2xl font-bold">{formatCurrency(googleMetrics.blendedCAC)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Metric Comparison</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="Meta" fill={STAGE_COLORS.primary} radius={[8, 8, 0, 0]} />
              <Bar dataKey="Google" fill={STAGE_COLORS.black} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Meta Shows ({metaShows.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {metaShows.map((show, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-lg hover:bg-red-50 transition-colors cursor-pointer" style={{ backgroundColor: '#FFF5F5' }} onClick={() => { setSelectedShow(show.showName); setViewMode('show'); }}>
                  <span className="font-semibold truncate max-w-[60%]" style={{ color: STAGE_COLORS.black }}>{show.showName}</span>
                  <div className="text-right">
                    <div className="text-sm font-medium" style={{ color: STAGE_COLORS.black }}>{show.trials} trials</div>
                    <div className="text-xs text-gray-600">{formatCurrency(show.cac)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Google Shows ({googleShows.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {googleShows.map((show, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer" onClick={() => { setSelectedShow(show.showName); setViewMode('show'); }}>
                  <span className="font-semibold truncate max-w-[60%]" style={{ color: STAGE_COLORS.black }}>{show.showName}</span>
                  <div className="text-right">
                    <div className="text-sm font-medium" style={{ color: STAGE_COLORS.black }}>{show.trials} trials</div>
                    <div className="text-xs text-gray-600">{formatCurrency(show.cac)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const PlatformComparisonView = () => {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-6" style={{ color: STAGE_COLORS.black }}>Platform Comparison: App vs Web</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="rounded-xl shadow-lg p-6 text-white" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.primary} 0%, ${STAGE_COLORS.primaryDark} 100%)` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">App</h3>
              <Smartphone className="w-10 h-10 opacity-80" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-red-100">Shows:</span>
                <span className="text-2xl font-bold">{appShows.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">Spend:</span>
                <span className="text-2xl font-bold">{formatCurrency(appMetrics.totalSpend)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">Trials:</span>
                <span className="text-2xl font-bold">{appMetrics.totalTrials.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-100">CAC:</span>
                <span className="text-2xl font-bold">{formatCurrency(appMetrics.blendedCAC)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl shadow-lg p-6 text-white" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.black} 0%, ${STAGE_COLORS.darkGray} 100%)` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Web</h3>
              <Globe className="w-10 h-10 opacity-80" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Shows:</span>
                <span className="text-2xl font-bold">{webShows.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Spend:</span>
                <span className="text-2xl font-bold">{formatCurrency(webMetrics.totalSpend)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Trials:</span>
                <span className="text-2xl font-bold">{webMetrics.totalTrials.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">CAC:</span>
                <span className="text-2xl font-bold">{formatCurrency(webMetrics.blendedCAC)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>App Shows ({appShows.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {appShows.map((show, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-lg hover:bg-red-50 transition-colors cursor-pointer" style={{ backgroundColor: '#FFF5F5' }} onClick={() => { setSelectedShow(show.showName); setViewMode('show'); }}>
                  <span className="font-semibold truncate max-w-[50%]" style={{ color: STAGE_COLORS.black }}>{show.showName}</span>
                  <div className="text-right">
                    <div className="text-xs text-gray-600 mb-1">{show.channel}</div>
                    <div className="text-sm font-medium" style={{ color: STAGE_COLORS.black }}>{show.trials} trials</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Web Shows ({webShows.length})</h3>
            <div className="space-y-2">
              {webShows.map((show, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer" onClick={() => { setSelectedShow(show.showName); setViewMode('show'); }}>
                  <span className="font-semibold truncate max-w-[50%]" style={{ color: STAGE_COLORS.black }}>{show.showName}</span>
                  <div className="text-right">
                    <div className="text-xs text-gray-600 mb-1">{show.channel}</div>
                    <div className="text-sm font-medium" style={{ color: STAGE_COLORS.black }}>{show.trials} trials</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ShowDetailView = () => {
    const showOptions = Array.from(new Set(allShows.map(s => s.showName))).sort();
    const selectedShowData = allShows.filter(s => s.showName === selectedShow);

    if (!selectedShow || selectedShowData.length === 0) {
      return (
        <div>
          <h2 className="text-2xl font-bold mb-6" style={{ color: STAGE_COLORS.black }}>Select a Show to Analyze</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {showOptions.map(showName => (
              <button
                key={showName}
                onClick={() => setSelectedShow(showName)}
                className="bg-white rounded-xl p-4 hover:shadow-lg transition-all text-left border-2"
                style={{ borderColor: STAGE_COLORS.primary }}
              >
                <h4 className="font-bold text-sm mb-2 truncate" style={{ color: STAGE_COLORS.black }}>{showName}</h4>
                <p className="text-xs text-gray-600">
                  {allShows.filter(s => s.showName === showName).reduce((sum, s) => sum + s.trials, 0)} trials
                </p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    const showMetrics = calculateMetrics(selectedShowData);

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold" style={{ color: STAGE_COLORS.black }}>Show: {selectedShow}</h2>
          <button
            onClick={() => setSelectedShow(null)}
            className="px-4 py-2 rounded-lg font-semibold text-sm transition-colors text-white"
            style={{ backgroundColor: STAGE_COLORS.primary }}
          >
            ← Back
          </button>
        </div>

        <KPICards metrics={showMetrics} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Channel & Platform Breakdown</h3>
            <div className="space-y-3">
              {selectedShowData.map((show, idx) => (
                <div key={idx} className="rounded-lg p-4 border-2" style={{ backgroundColor: '#FFF5F5', borderColor: STAGE_COLORS.primary }}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold" style={{ color: STAGE_COLORS.black }}>{show.channel} - {show.platform}</span>
                    <span className="text-xs px-2 py-1 rounded-full font-semibold text-white" style={{ backgroundColor: STAGE_COLORS.primary }}>
                      {show.trials} trials
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Spend:</span>
                      <span className="font-semibold" style={{ color: STAGE_COLORS.black }}>{formatCurrency(show.spend)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">CAC:</span>
                      <span className="font-semibold" style={{ color: STAGE_COLORS.black }}>{formatCurrency(show.cac)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">TCR:</span>
                      <span className={`font-semibold ${getThresholdStatus('TCR', show.tcr) === 'good' ? 'text-emerald-600' : ''}`} style={getThresholdStatus('TCR', show.tcr) !== 'good' ? { color: STAGE_COLORS.primary } : {}}>
                        {show.tcr}% <StatusIcon status={getThresholdStatus('TCR', show.tcr)} />
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">IR:</span>
                      <span className={`font-semibold ${getThresholdStatus('IR', show.ir) === 'good' ? 'text-emerald-600' : ''}`} style={getThresholdStatus('IR', show.ir) !== 'good' ? { color: STAGE_COLORS.primary } : {}}>
                        {show.ir}% <StatusIcon status={getThresholdStatus('IR', show.ir)} />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Performance Radar</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={[
                { metric: 'Volume', value: Math.min(100, (showMetrics.totalTrials / 50)) },
                { metric: 'TCR', value: Math.max(0, 100 - showMetrics.averageTCR) },
                { metric: 'IR%', value: showMetrics.averageIR * 5 },
                { metric: 'TR%', value: showMetrics.averageTR * 3 },
                { metric: 'CAC', value: Math.max(0, 100 - (showMetrics.blendedCAC / 10)) }
              ]}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: '#4B5563' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name={selectedShow} dataKey="value" stroke={STAGE_COLORS.primary} fill={STAGE_COLORS.primary} fillOpacity={0.5} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const OverallView = () => {
    const topShows = [...allShows].sort((a, b) => b.spend - a.spend).slice(0, 6);

    return (
      <div>
        <KPICards metrics={overallMetrics} title="Overall Performance" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Spend by Show (Top 6)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={topShows}
                  dataKey="spend"
                  nameKey="showName"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={false}
                >
                  {topShows.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  wrapperStyle={{ fontSize: '12px', paddingLeft: '10px' }}
                  formatter={(value) => truncateText(value, 15)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: STAGE_COLORS.black }}>Trials by Show (Top 8)</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={[...allShows].sort((a, b) => b.trials - a.trials).slice(0, 8)}
                margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="showName"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                  tick={{ fontSize: 10, fill: '#6B7280' }}
                  tickFormatter={(value) => truncateText(value, 8)}
                />
                <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="trials" fill={STAGE_COLORS.primary} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strategic Insights */}
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
          <h2 className="text-2xl font-bold mb-6" style={{ color: STAGE_COLORS.primary }}>
            Strategic Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-red-50 border-2 border-red-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-red-600 mt-1" />
                <div>
                  <h3 className="font-bold text-red-900 mb-2">Portfolio Over-Concentration</h3>
                  <p className="text-sm text-red-800">
                    Saanwari dominates with <strong>73% of total spend</strong> (₹15.4L). High risk if performance drops.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border-2 border-blue-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-bold text-blue-900 mb-2">Meta vs Google Performance</h3>
                  <p className="text-sm text-blue-800">
                    Meta delivers <strong>₹321 CAC</strong> vs Google's <strong>₹434 CAC</strong>. Meta is 35% more efficient.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-6 h-6 text-yellow-600 mt-1" />
                <div>
                  <h3 className="font-bold text-yellow-900 mb-2">Budget Wastage on Zombie Shows</h3>
                  <p className="text-sm text-yellow-800">
                    BewafaDarling & VideshiBahu: <strong>₹22K spent, 17 trials</strong>. Pause immediately.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border-2 border-red-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <XCircle className="w-6 h-6 text-red-600 mt-1" />
                <div>
                  <h3 className="font-bold text-red-900 mb-2">Web Platform Disaster</h3>
                  <p className="text-sm text-red-800">
                    Meta Web: <strong>₹151K spent, 0% IR, 0% TR</strong>. Zero conversion despite high TCR.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border-2 border-orange-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-orange-600 mt-1" />
                <div>
                  <h3 className="font-bold text-orange-900 mb-2">TCR Crisis</h3>
                  <p className="text-sm text-orange-800">
                    Portfolio avg <strong>32.1% TCR vs &lt;30% target</strong>. Losing ₹3.2L in refunds.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border-2 border-green-200 p-5 rounded-lg">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-bold text-green-900 mb-2">31st Show Scaling Opportunity</h3>
                  <p className="text-sm text-green-800">
                    Best IR% (21.1%), TR% (28.4%). <strong>Scale to ₹1.5L/day</strong> for +870 trials/month.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Action Plan */}
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
          <h2 className="text-2xl font-bold mb-6" style={{ color: STAGE_COLORS.primary }}>
            7-Day Action Plan
          </h2>

          <div className="space-y-6">
            <div className="border-l-4 border-red-500 pl-6">
              <h3 className="font-bold text-lg text-red-900 mb-3">DAY 1-2: Emergency Measures</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">▶</span>
                  <span>Pause BewafaDarling, VideshiBahu, Akshar, Punarjanam (Meta &amp; Google)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">▶</span>
                  <span>Kill Meta Web campaign for Saanwari immediately</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">▶</span>
                  <span>Reduce Saanwari Meta App spend from ₹35K/day to ₹20K/day</span>
                </li>
              </ul>
              <p className="text-sm font-semibold text-red-700 mt-3">Expected Impact: Save ₹22K/day, reduce portfolio risk</p>
            </div>

            <div className="border-l-4 border-blue-500 pl-6">
              <h3 className="font-bold text-lg text-blue-900 mb-3">DAY 3-5: Optimization</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">▶</span>
                  <span>Scale 31st Show Meta App from ₹21K/day to ₹50K/day</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">▶</span>
                  <span>Launch new creatives for JholaChhap (current IR 6.8% too low)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">▶</span>
                  <span>Test Google for 31st Show (₹10K/day budget)</span>
                </li>
              </ul>
              <p className="text-sm font-semibold text-blue-700 mt-3">Expected Impact: +870 trials/month from 31st, improve JholaChhap ROI</p>
            </div>

            <div className="border-l-4 border-green-500 pl-6">
              <h3 className="font-bold text-lg text-green-900 mb-3">DAY 6-7: Monitoring &amp; Iteration</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">▶</span>
                  <span>Track TCR daily for Saanwari, 31st, JholaChhap</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">▶</span>
                  <span>Monitor 31st Google test campaign (pause if CAC &gt; ₹400)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">▶</span>
                  <span>Review new JholaChhap creatives' IR% (target &gt; 12%)</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-400 p-6 rounded-lg mt-6">
              <h3 className="font-bold text-xl text-green-900 mb-4">Projected 30-Day Impact</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">₹308K</p>
                  <p className="text-sm text-gray-700">Savings</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">+1,870</p>
                  <p className="text-sm text-gray-700">Additional Trials</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-purple-600">+42%</p>
                  <p className="text-sm text-gray-700">ROI Improvement</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: STAGE_COLORS.lightGray }}>
      <header className="text-white shadow-xl" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.primary} 0%, ${STAGE_COLORS.black} 100%)` }}>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">STAGE OTT</h1>
              <p className="text-lg md:text-xl text-red-100 font-medium">Performance Marketing Dashboard</p>
              <p className="text-sm text-red-200 mt-1">Week: Feb 1-7, 2026 · Multi-Dimensional Analysis</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4">
              <p className="text-red-200 text-xs uppercase tracking-wide mb-1">Total Shows</p>
              <p className="text-4xl font-bold">{allShows.length}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <TabNavigation />

        {viewMode === 'overall' && <OverallView />}
        {viewMode === 'channel' && <ChannelComparisonView />}
        {viewMode === 'platform' && <PlatformComparisonView />}
        {viewMode === 'show' && <ShowDetailView />}
      </div>

      <footer className="text-white py-6 mt-12" style={{ background: `linear-gradient(135deg, ${STAGE_COLORS.black} 0%, ${STAGE_COLORS.darkGray} 100%)` }}>
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm font-semibold">STAGE OTT Performance Marketing Dashboard</p>
          <p className="text-xs text-gray-400 mt-1">Multi-Dimensional Analytics · Real-Time Insights</p>
        </div>
      </footer>
    </div>
  );
}
