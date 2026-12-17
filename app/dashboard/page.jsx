'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import DashboardEmailWidget from '@/components/email-marketing/DashboardEmailWidget';
import {
  Wallet,
  Users,
  FolderGit2,
  Calendar,
  PhoneCall,
  MessageSquare,
  Activity,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  Zap,
  DollarSign,
  Percent,
  ShoppingBag,
  MousePointerClick,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ComposedChart,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111114]/95 border border-[#F7F5F0]/15 p-3.5 rounded-2xl shadow-2xl z-50 backdrop-blur-xl">
        <p className="text-[#F7F5F0]/50 text-[10px] font-bold uppercase tracking-wider mb-2.5">
          {label}
        </p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-5 mb-1.5 last:mb-0">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-[#F7F5F0]/80 text-xs font-medium">{entry.name}</span>
            </div>
            <span className="text-[#F7F5F0] font-bold text-xs">
              {['Revenue', 'Expenses', 'Profit'].includes(entry.name)
                ? `MAD ${Number(entry.value).toLocaleString()}`
                : entry.name.includes('%')
                  ? `${entry.value}%`
                  : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const TrendBadge = ({ value }) => {
  if (value === 0 || isNaN(value)) return null;
  const isPositive = value > 0;
  return (
    <div
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
        isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
      }`}
    >
      {isPositive ? (
        <ArrowUpRight className="w-3 h-3" />
      ) : (
        <ArrowDownRight className="w-3 h-3" />
      )}
      {Math.abs(value).toFixed(1)}%
    </div>
  );
};

const BentoCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  chartData,
  chartColor,
  highlight,
}) => (
  <div
    className={`rounded-3xl border relative overflow-hidden group flex flex-col transition-all duration-300 p-6 ${
      highlight
        ? 'bg-gradient-to-br from-[#C2496B]/25 via-[#18141A] to-[#111114] border-[#C2496B]/40 hover:border-[#C2496B]/70'
        : 'bg-[#141418] border-[#F7F5F0]/[0.07] hover:border-[#F7F5F0]/15'
    }`}
  >
    <div className="flex justify-between items-start z-10 relative mb-5">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#F7F5F0]/[0.05] border border-[#F7F5F0]/[0.08] flex items-center justify-center">
          <Icon className="w-4 h-4 text-[#C2496B]" />
        </div>
        <span className="text-[#F7F5F0]/70 font-medium text-xs sm:text-sm">{title}</span>
      </div>
      {trend !== undefined && <TrendBadge value={trend} />}
    </div>

    <div className="mt-auto z-10 relative">
      <div className="text-2xl sm:text-3xl font-bold text-[#F7F5F0] tracking-tight">{value}</div>
      {subtitle && <div className="text-xs text-[#F7F5F0]/45 mt-1.5">{subtitle}</div>}
    </div>

    {chartData && chartData.length > 0 && (
      <div className="absolute bottom-0 left-0 right-0 h-[52%] opacity-25 group-hover:opacity-45 transition-opacity pointer-events-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient
                id={`grad-${title.replace(/[^a-zA-Z0-9]/g, '-')}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={chartColor || '#C2496B'} stopOpacity={0.75} />
                <stop offset="100%" stopColor={chartColor || '#C2496B'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={chartColor || '#C2496B'}
              strokeWidth={2.5}
              fill={`url(#grad-${title.replace(/[^a-zA-Z0-9]/g, '-')})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )}
  </div>
);

const ChannelRow = ({ name, icon: Icon, color, weeklyPerfData }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!weeklyPerfData || weeklyPerfData.length === 0) return null;

  const current = weeklyPerfData[0];
  let volKey, respKey, meetKey, closedKey;
  let labelVol = 'Attempts',
    labelResp = 'Response Rate';

  if (name === 'Direct Messages') {
    volKey = 'dmsSent';
    respKey = 'dmReplies';
    meetKey = 'dmMeetings';
    closedKey = 'dmClosed';
    labelResp = 'Reply Rate';
  } else if (name === 'Cold Calls') {
    volKey = 'callsMade';
    respKey = 'callResponses';
    meetKey = 'callMeetings';
    closedKey = 'callClosed';
  } else {
    volKey = 'adsLeads';
    respKey = 'adsMeetings';
    meetKey = 'adsMeetings';
    closedKey = 'adsClosed';
    labelVol = 'Leads';
    labelResp = 'Booking Rate';
  }

  const vol = current[volKey];
  const resp = current[respKey];
  const meet = current[meetKey];
  const closed = current[closedKey];

  const rate = vol > 0 ? (resp / vol) * 100 : 0;
  const closeRate = meet > 0 ? (closed / meet) * 100 : 0;

  const trendData = [...weeklyPerfData]
    .reverse()
    .map((w, idx) => ({ name: `Week ${idx + 1}`, value: w[meetKey] }));

  return (
    <>
      <tr
        className="border-b border-[#F7F5F0]/[0.05] hover:bg-[#F7F5F0]/[0.03] transition-colors cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <td className="py-4 pl-4">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#F7F5F0]/[0.04]"
              style={{ color }}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span className="font-semibold text-[#F7F5F0] text-sm">{name}</span>
          </div>
        </td>
        <td className="py-4 text-[#F7F5F0] font-semibold text-sm">
          {vol} <span className="text-[#F7F5F0]/40 text-xs font-normal ml-1">{labelVol}</span>
        </td>
        <td className="py-4 text-[#F7F5F0]/90 font-semibold text-sm">
          {rate.toFixed(1)}%{' '}
          <span className="text-[#F7F5F0]/40 text-xs font-normal ml-1">{labelResp}</span>
        </td>
        <td className="py-4 text-[#F7F5F0] font-semibold text-sm">
          {meet} <span className="text-[#F7F5F0]/40 text-xs font-normal ml-1">Meetings</span>
        </td>
        <td className="py-4 text-[#F7F5F0]/90 font-semibold text-sm">
          {closeRate.toFixed(1)}%{' '}
          <span className="text-[#F7F5F0]/40 text-xs font-normal ml-1">Close Rate</span>
        </td>
        <td className="py-4 w-28">
          <div className="h-9 w-full opacity-75 group-hover:opacity-100 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: color, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </td>
        <td className="py-4 pr-4 text-right">
          <div className="text-[#F7F5F0]/40 group-hover:text-[#F7F5F0] transition-colors inline-flex bg-[#F7F5F0]/5 p-1.5 rounded-lg">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan="7" className="p-0 border-b border-[#F7F5F0]/[0.05] bg-[#0B0B0D]/60">
            <div className="px-6 py-4">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[#F7F5F0]/40 uppercase tracking-wider text-[10px]">
                    <th className="pb-2.5 font-semibold">Weekly Timeline</th>
                    <th className="pb-2.5 font-semibold">Volume</th>
                    <th className="pb-2.5 font-semibold">{labelResp}</th>
                    <th className="pb-2.5 font-semibold">Meetings Booked</th>
                    <th className="pb-2.5 font-semibold">Close Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {weeklyPerfData.map((w, idx) => {
                    const wVol = w[volKey];
                    const wResp = w[respKey];
                    const wMeet = w[meetKey];
                    const wClosed = w[closedKey];
                    const wRate = wVol > 0 ? (wResp / wVol) * 100 : 0;
                    const wCloseRate = wMeet > 0 ? (wClosed / wMeet) * 100 : 0;
                    return (
                      <tr
                        key={idx}
                        className="border-t border-[#F7F5F0]/[0.04] text-[#F7F5F0]/70"
                      >
                        <td className="py-2.5 font-medium text-xs">
                          {idx === 0 ? 'This Week' : `${idx} Week${idx > 1 ? 's' : ''} Ago`}
                        </td>
                        <td className="py-2.5 text-xs font-semibold">{wVol}</td>
                        <td className="py-2.5 text-xs font-semibold">{wRate.toFixed(1)}%</td>
                        <td className="py-2.5 text-xs font-semibold">{wMeet}</td>
                        <td className="py-2.5 text-xs font-semibold">{wCloseRate.toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

export default function DashboardOverview() {
  const [loading, setLoading] = useState(true);

  const [metrics, setMetrics] = useState({
    collectedRevenueTM: 0,
    collectedRevenueTrend: 0,
    totalRevenueAllTime: 0,
    agencyBudgetAllTime: 0,
    netProfitTM: 0,
    netProfitAllTime: 0,
    netProfitTrend: 0,
    grossMargin: 0,
    aov: 0,
    paidInvoicesCount: 0,
    lpCvr: 0,
    lpViewsCount: 0,
    lpLeadsCount: 0,
    pipelineValue: 0,
    activeProjects: 0,
    totalProspects: 0,
    meetingsBooked: 0,
    dmsSent: 0,
    dmsSentTrend: 0,
    replyRate: 0,
    responseRate: 0,
    cac: 0,
    arpc: 0,
    closeRate: 0,
    showupRate: 0,
    roas: 0,
  });

  const [topPerformers, setTopPerformers] = useState([]);
  const [financeData, setFinanceData] = useState([]);
  const [outreachData, setOutreachData] = useState([]);
  const [meetingsSourceData, setMeetingsSourceData] = useState([]);
  const [closeRateData, setCloseRateData] = useState([]);
  const [weeklyPerfData, setWeeklyPerfData] = useState([]);

  const [budgetTrendData, setBudgetTrendData] = useState([]);
  const [revenueTrendData, setRevenueTrendData] = useState([]);
  const [profitTrendData, setProfitTrendData] = useState([]);

  const COLORS = ['#C2496B', '#3b82f6', '#C8A464', '#10b981', '#8b5cf6'];

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      const supabase = createClient();

      const fetchAll = async (table, select = '*') => {
        let all = [];
        let from = 0;
        const step = 1000;
        while (true) {
          const { data, error } = await supabase
            .from(table)
            .select(select)
            .range(from, from + step - 1);
          if (error || !data || data.length === 0) break;
          all = [...all, ...data];
          if (data.length < step) break;
          from += step;
        }
        return all;
      };

      try {
        const now = new Date();
        const nowTime = now.getTime();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
        const lastMonth = lastMonthDate.getMonth();
        const lastMonthYear = lastMonthDate.getFullYear();

        const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const daysInLastMonth = new Date(lastMonthYear, lastMonth + 1, 0).getDate();
        const maxDays = Math.max(daysInCurrentMonth, daysInLastMonth);

        const toMonthKey = (dateString) => {
          if (!dateString) return null;
          const d = new Date(dateString);
          if (isNaN(d.getTime())) return null;
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        };

        const isThisMonth = (dateString) => {
          if (!dateString) return false;
          const d = new Date(dateString);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        };
        const isLastMonth = (dateString) => {
          if (!dateString) return false;
          const d = new Date(dateString);
          return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
        };

        const getWeekIndex = (dateString) => {
          if (!dateString) return -1;
          const dTime = new Date(dateString).getTime();
          const diffDays = Math.floor((nowTime - dTime) / (1000 * 60 * 60 * 24));
          if (diffDays < 0) return -1;
          return Math.floor(diffDays / 7);
        };

        // Fetch Core Tables
        const [invoices, expenses, projects, leads, appointments, prospects, automations, lpViews] =
          await Promise.all([
            fetchAll('invoices'),
            fetchAll('expenses'),
            fetchAll('projects', '*, leads(agency_name)'),
            fetchAll('leads'),
            fetchAll('appointments'),
            fetchAll('prospects'),
            fetchAll('dm_automations', 'sent, created_at'),
            fetchAll('lp_views', 'id, created_at'),
          ]);

        // 1. Financials (Revenue, Profit, Gross Margin, AOV, Agency Budget)
        const paidInvoices = invoices.filter((i) => (i.status || '').toLowerCase() === 'paid');
        const totalRevenueAllTime = paidInvoices.reduce((sum, i) => sum + Number(i.amount || 0), 0);

        const collectedRevTM = paidInvoices
          .filter((i) => isThisMonth(i.created_at))
          .reduce((sum, i) => sum + Number(i.amount || 0), 0);
        const collectedRevLM = paidInvoices
          .filter((i) => isLastMonth(i.created_at))
          .reduce((sum, i) => sum + Number(i.amount || 0), 0);
        const colRevTrend = collectedRevLM
          ? ((collectedRevTM - collectedRevLM) / collectedRevLM) * 100
          : collectedRevTM > 0
            ? 100
            : 0;

        const agencyBudgetAllTime = totalRevenueAllTime * 0.13;
        const totalExpensesAllTime = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

        const agencyCutsTM = collectedRevTM * 0.13;
        const expTM = expenses
          .filter((e) => isThisMonth(e.expense_date))
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);
        const netProfitTM = collectedRevTM - agencyCutsTM - expTM;
        const netProfitAllTime = totalRevenueAllTime - agencyBudgetAllTime - totalExpensesAllTime;

        const agencyCutsLM = collectedRevLM * 0.13;
        const expLM = expenses
          .filter((e) => isLastMonth(e.expense_date))
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);
        const netProfitLM = collectedRevLM - agencyCutsLM - expLM;
        const netProfitTrend =
          netProfitLM !== 0
            ? ((netProfitTM - netProfitLM) / Math.abs(netProfitLM)) * 100
            : netProfitTM > 0
              ? 100
              : 0;

        const grossMarginVal =
          totalRevenueAllTime > 0
            ? ((totalRevenueAllTime - totalExpensesAllTime) / totalRevenueAllTime) * 100
            : 0;

        const aovVal = paidInvoices.length > 0 ? totalRevenueAllTime / paidInvoices.length : 0;

        // 2. Landing Pages CVR
        const lpLeadsCount = leads.filter((l) => l.landing_page_id != null).length;
        const lpViewsCount = lpViews.length;
        const lpCvrVal = lpViewsCount > 0 ? (lpLeadsCount / lpViewsCount) * 100 : 0;

        // 3. Projects & Won Deals
        const activeProjects = projects.filter((p) => (p.status || '').toLowerCase() === 'active');
        const pipelineValue = activeProjects.reduce((sum, p) => sum + Number(p.value || 0), 0);

        const wonLeads = leads.filter((l) =>
          ['CLOSED_WON', 'WON', 'CLOSED'].includes((l.status || '').toUpperCase())
        );
        const wonProspects = prospects.filter(
          (p) => (p.pipeline_status || '').toLowerCase() === 'closed'
        );
        const totalWonDeals = wonLeads.length + wonProspects.length;

        // 4. Outreach & Automations
        const isCallAttemptFn = (p) => {
          const out = (p.outreach_status || '').toLowerCase();
          const follow = (p.followup_status || '').toLowerCase();
          return (
            out.includes('voice mail') ||
            out.includes('voicemail') ||
            out.includes('no answer') ||
            out.includes('not interested') ||
            out.includes('follow up') ||
            out.includes('meeting booked') ||
            out.includes('called') ||
            out.includes('callback') ||
            follow.includes('voice mail') ||
            follow.includes('voicemail') ||
            follow.includes('no answer') ||
            follow.includes('not interested') ||
            follow.includes('meeting booked') ||
            follow.includes('do not contact')
          );
        };

        const isCallRespondedFn = (p) => {
          const out = (p.outreach_status || '').toLowerCase();
          const follow = (p.followup_status || '').toLowerCase();
          return (
            out.includes('not interested') ||
            out.includes('follow up') ||
            out.includes('meeting booked') ||
            follow.includes('not interested') ||
            follow.includes('meeting booked') ||
            follow.includes('do not contact')
          );
        };

        let callsMadeCount = 0;
        let responsesCount = 0;
        let dmRepliedCount = 0;

        const dmsSentTM = automations
          .filter((a) => isThisMonth(a.created_at))
          .reduce((sum, a) => sum + (a.sent || 0), 0);
        const dmsSentLM = automations
          .filter((a) => isLastMonth(a.created_at))
          .reduce((sum, a) => sum + (a.sent || 0), 0);
        const dmsSentTrend = dmsSentLM ? ((dmsSentTM - dmsSentLM) / dmsSentLM) * 100 : 0;
        const totalDmsSent = automations.reduce((sum, a) => sum + (a.sent || 0), 0);

        prospects.forEach((p) => {
          const pipe = (p.pipeline_status || '').toLowerCase();
          if (isCallAttemptFn(p)) callsMadeCount++;
          if (isCallRespondedFn(p)) responsesCount++;
          if (['replied', 'booked', 'closed', 'meeting scheduled'].includes(pipe)) {
            dmRepliedCount++;
          }
        });

        const responseRate = callsMadeCount > 0 ? (responsesCount / callsMadeCount) * 100 : 0;
        const replyRate = totalDmsSent > 0 ? (dmRepliedCount / totalDmsSent) * 100 : 0;

        // 5. Showup Rate & Closing Rate (Fixed!)
        const isAttendedAppt = (a) => {
          const st = (a.status || '').toUpperCase();
          if (['COMPLETED', 'ATTENDED', 'HELD', 'SHOWED', 'DONE'].includes(st)) return true;
          if (['CANCELLED', 'NO_SHOW', 'NOSHOW'].includes(st)) return false;
          const sched = new Date(a.scheduled_at || a.created_at);
          return !isNaN(sched.getTime()) && sched.getTime() < nowTime;
        };

        const attendedMeetings = appointments.filter(isAttendedAppt).length;
        const nonCancelledMeetings = appointments.filter(
          (a) => (a.status || '').toUpperCase() !== 'CANCELLED'
        ).length;
        const showupRateVal =
          nonCancelledMeetings > 0 ? (attendedMeetings / nonCancelledMeetings) * 100 : 0;

        const closeDenom = attendedMeetings > 0 ? attendedMeetings : nonCancelledMeetings;
        const closeRateVal = closeDenom > 0 ? Math.min(100, (totalWonDeals / closeDenom) * 100) : 0;

        const cacVal = totalWonDeals > 0 ? totalExpensesAllTime / totalWonDeals : 0;
        const arpcVal = totalWonDeals > 0 ? totalRevenueAllTime / totalWonDeals : 0;
        const roasVal = totalExpensesAllTime > 0 ? totalRevenueAllTime / totalExpensesAllTime : 0;

        setMetrics({
          collectedRevenueTM: collectedRevTM,
          collectedRevenueTrend: colRevTrend,
          totalRevenueAllTime,
          agencyBudgetAllTime,
          netProfitTM,
          netProfitAllTime,
          netProfitTrend,
          grossMargin: grossMarginVal,
          aov: aovVal,
          paidInvoicesCount: paidInvoices.length,
          lpCvr: lpCvrVal,
          lpViewsCount,
          lpLeadsCount,
          pipelineValue,
          activeProjects: activeProjects.length,
          totalProspects: prospects.length,
          meetingsBooked: appointments.length,
          responseRate,
          dmsSent: totalDmsSent,
          dmsSentTrend,
          replyRate,
          cac: cacVal,
          arpc: arpcVal,
          closeRate: closeRateVal,
          showupRate: showupRateVal,
          roas: roasVal,
        });

        // 6. Weekly Performance Data
        const weeklyDataRaw = Array(4)
          .fill(0)
          .map((_, i) => ({
            week: i,
            dmsSent: 0,
            dmReplies: 0,
            dmMeetings: 0,
            dmClosed: 0,
            callsMade: 0,
            callResponses: 0,
            callMeetings: 0,
            callClosed: 0,
            adsLeads: 0,
            adsMeetings: 0,
            adsClosed: 0,
          }));

        automations.forEach((a) => {
          const w = getWeekIndex(a.created_at);
          if (w >= 0 && w < 4) weeklyDataRaw[w].dmsSent += a.sent || 0;
        });

        prospects.forEach((p) => {
          const wUpdated = getWeekIndex(p.updated_at || p.created_at);
          if (wUpdated >= 0 && wUpdated < 4) {
            const pipe = (p.pipeline_status || '').toLowerCase();
            const isDmAttempt = [
              'contacted',
              'replied',
              'booked',
              'meeting scheduled',
              'closed',
            ].includes(pipe);
            const isCall = isCallAttemptFn(p);
            const isRespCall = isCallRespondedFn(p);

            if (isDmAttempt) {
              if (['replied', 'booked', 'meeting scheduled', 'closed'].includes(pipe)) {
                weeklyDataRaw[wUpdated].dmReplies++;
              }
              if (pipe === 'closed') weeklyDataRaw[wUpdated].dmClosed++;
            } else if (isCall) {
              weeklyDataRaw[wUpdated].callsMade++;
              if (isRespCall) weeklyDataRaw[wUpdated].callResponses++;
              if (pipe === 'closed') weeklyDataRaw[wUpdated].callClosed++;
            }
          }
        });

        appointments.forEach((a) => {
          const w = getWeekIndex(a.created_at);
          if (w >= 0 && w < 4) {
            if (a.lead_id && !a.prospect_id) {
              weeklyDataRaw[w].adsMeetings++;
            } else if (a.prospect_id) {
              const p = prospects.find((pr) => pr.id === a.prospect_id);
              const pipe = (p?.pipeline_status || '').toLowerCase();
              if (['contacted', 'replied', 'booked', 'meeting scheduled', 'closed'].includes(pipe)) {
                weeklyDataRaw[w].dmMeetings++;
              } else {
                weeklyDataRaw[w].callMeetings++;
              }
            } else {
              weeklyDataRaw[w].adsMeetings++;
            }
          }
        });

        leads.forEach((l) => {
          const wCreated = getWeekIndex(l.created_at);
          if (wCreated >= 0 && wCreated < 4) weeklyDataRaw[wCreated].adsLeads++;
          if (['CLOSED_WON', 'WON', 'CLOSED'].includes((l.status || '').toUpperCase())) {
            const wUpdated = getWeekIndex(l.updated_at || l.created_at);
            if (wUpdated >= 0 && wUpdated < 4) weeklyDataRaw[wUpdated].adsClosed++;
          }
        });

        setWeeklyPerfData(weeklyDataRaw);

        // 7. Mini Sparklines
        const rTrend = [];
        const pTrend = [];
        let rRev = 0;
        let rProfit = 0;

        for (let i = 1; i <= daysInCurrentMonth; i++) {
          const dRev = paidInvoices
            .filter((inv) => isThisMonth(inv.created_at) && new Date(inv.created_at).getDate() === i)
            .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
          const dExp = expenses
            .filter((e) => isThisMonth(e.expense_date) && new Date(e.expense_date).getDate() === i)
            .reduce((sum, e) => sum + Number(e.amount || 0), 0);

          rRev += dRev;
          rTrend.push({ day: i, value: rRev });

          rProfit += dRev - dRev * 0.13 - dExp;
          pTrend.push({ day: i, value: rProfit });
        }
        setRevenueTrendData(rTrend);
        setProfitTrendData(pTrend);

        // Last 6 Months Keyed Map (YYYY-MM)
        const last6Months = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(currentYear, currentMonth - i, 1);
          last6Months.push({
            key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
            label: d.toLocaleString('default', { month: 'short' }).toUpperCase(),
          });
        }

        const monthlyBudgetHistory = {};
        last6Months.forEach((m) => (monthlyBudgetHistory[m.key] = 0));
        paidInvoices.forEach((inv) => {
          const k = toMonthKey(inv.created_at);
          if (k && monthlyBudgetHistory[k] !== undefined) {
            monthlyBudgetHistory[k] += Number(inv.amount || 0) * 0.13;
          }
        });

        let runningAgencyBudget = 0;
        const first6MonthStart = new Date(currentYear, currentMonth - 5, 1);
        paidInvoices.forEach((inv) => {
          const date = new Date(inv.created_at);
          if (date < first6MonthStart) {
            runningAgencyBudget += Number(inv.amount || 0) * 0.13;
          }
        });

        setBudgetTrendData(
          last6Months.map((m) => {
            runningAgencyBudget += monthlyBudgetHistory[m.key];
            return { month: m.label, value: runningAgencyBudget };
          })
        );

        // 8. Meetings Source
        let onlineMeetings = 0;
        let dmMeetings = 0;
        let coldCallMeetings = 0;

        appointments.forEach((a) => {
          if (a.lead_id && !a.prospect_id) {
            onlineMeetings++;
          } else if (a.prospect_id) {
            const p = prospects.find((pr) => pr.id === a.prospect_id);
            const pipe = (p?.pipeline_status || '').toLowerCase();
            if (['contacted', 'replied', 'booked', 'meeting scheduled', 'closed'].includes(pipe)) {
              dmMeetings++;
            } else {
              coldCallMeetings++;
            }
          } else {
            onlineMeetings++;
          }
        });

        setMeetingsSourceData([
          { name: 'Online / LPs', value: onlineMeetings },
          { name: 'DMs', value: dmMeetings },
          { name: 'Cold Calls', value: coldCallMeetings },
        ]);

        // 9. Top Performers
        const [profiles, pmData] = await Promise.all([
          fetchAll('profiles', 'id, full_name'),
          fetchAll('project_members', 'user_id, split_percentage, project_id'),
        ]);

        if (profiles && invoices && pmData) {
          const perf = profiles
            .map((user) => {
              let rev = 0;
              paidInvoices.forEach((inv) => {
                const member =
                  pmData.find(
                    (pm) => pm.project_id === inv.projects?.id && pm.user_id === user.id
                  ) ||
                  pmData.find((pm) => pm.project_id === inv.project_id && pm.user_id === user.id);
                if (member) {
                  const split = member.split_percentage != null ? member.split_percentage : 100;
                  const teamPool = Number(inv.amount || 0) * 0.87;
                  rev += teamPool * (split / 100);
                }
              });
              return { ...user, revenue: rev };
            })
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
          setTopPerformers(perf);
        }

        // 10. Closing Rate Analysis (Fixed with YYYY-MM + attended/booked fallback + won prospects)
        const monthlyCloseRate = {};
        last6Months.forEach((m) => {
          monthlyCloseRate[m.key] = {
            month: m.label,
            Booked: 0,
            Attended: 0,
            Won: 0,
          };
        });

        appointments.forEach((a) => {
          const k = toMonthKey(a.scheduled_at || a.created_at);
          if (k && monthlyCloseRate[k]) {
            if ((a.status || '').toUpperCase() !== 'CANCELLED') {
              monthlyCloseRate[k].Booked++;
            }
            if (isAttendedAppt(a)) {
              monthlyCloseRate[k].Attended++;
            }
          }
        });

        wonLeads.forEach((l) => {
          const k = toMonthKey(l.updated_at || l.created_at);
          if (k && monthlyCloseRate[k]) monthlyCloseRate[k].Won++;
        });

        wonProspects.forEach((p) => {
          const k = toMonthKey(p.updated_at || p.created_at);
          if (k && monthlyCloseRate[k]) monthlyCloseRate[k].Won++;
        });

        setCloseRateData(
          last6Months.map((m) => {
            const d = monthlyCloseRate[m.key];
            const denom = d.Attended > 0 ? d.Attended : d.Booked;
            const rate = denom > 0 ? Math.min(100, (d.Won / denom) * 100) : 0;
            return {
              month: d.month,
              'Close Rate %': parseFloat(rate.toFixed(1)),
              Attended: d.Attended,
              Booked: d.Booked,
              Won: d.Won,
            };
          })
        );

        // 11. Cashflow Timeline
        const monthlyFinance = {};
        last6Months.forEach((m) => {
          monthlyFinance[m.key] = { month: m.label, Revenue: 0, Expenses: 0, Profit: 0 };
        });

        paidInvoices.forEach((inv) => {
          const k = toMonthKey(inv.created_at);
          if (k && monthlyFinance[k]) {
            monthlyFinance[k].Revenue += Number(inv.amount || 0);
          }
        });

        expenses.forEach((exp) => {
          const k = toMonthKey(exp.expense_date);
          if (k && monthlyFinance[k]) {
            monthlyFinance[k].Expenses += Number(exp.amount || 0);
          }
        });

        setFinanceData(
          last6Months.map((m) => {
            const item = monthlyFinance[m.key];
            item.Profit = Math.max(0, item.Revenue - item.Revenue * 0.13 - item.Expenses);
            return item;
          })
        );

        // 12. Outreach & Conversion Pipeline (Fixed daily tracking using updated_at || created_at)
        const dailyOutreach = [];
        for (let i = 1; i <= maxDays; i++) {
          dailyOutreach.push({
            day: i,
            'DMs Sent': 0,
            'DMs Sent (Last Month)': 0,
            'Calls Made': 0,
            'Calls Made (Last Month)': 0,
            'Meetings Booked': 0,
            'Meetings Booked (Last Month)': 0,
          });
        }

        automations.forEach((a) => {
          const d = new Date(a.created_at);
          const m = d.getMonth();
          const y = d.getFullYear();
          const dayOfMonth = d.getDate();
          if (m === currentMonth && y === currentYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['DMs Sent'] += a.sent || 0;
          } else if (m === lastMonth && y === lastMonthYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['DMs Sent (Last Month)'] += a.sent || 0;
          }
        });

        prospects.forEach((p) => {
          if (!isCallAttemptFn(p)) return;
          const d = new Date(p.updated_at || p.created_at);
          const m = d.getMonth();
          const y = d.getFullYear();
          const dayOfMonth = d.getDate();
          if (m === currentMonth && y === currentYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['Calls Made']++;
          } else if (m === lastMonth && y === lastMonthYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['Calls Made (Last Month)']++;
          }
        });

        appointments.forEach((a) => {
          const d = new Date(a.created_at);
          const m = d.getMonth();
          const y = d.getFullYear();
          const dayOfMonth = d.getDate();
          if (m === currentMonth && y === currentYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['Meetings Booked']++;
          } else if (m === lastMonth && y === lastMonthYear && dailyOutreach[dayOfMonth - 1]) {
            dailyOutreach[dayOfMonth - 1]['Meetings Booked (Last Month)']++;
          }
        });

        setOutreachData(dailyOutreach);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-12 pt-2">
        <div className="h-10 bg-[#F7F5F0]/5 rounded-xl w-72 mb-6" />
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 lg:col-span-4 h-[180px] bg-[#F7F5F0]/5 rounded-3xl" />
          <div className="col-span-12 lg:col-span-4 h-[180px] bg-[#F7F5F0]/5 rounded-3xl" />
          <div className="col-span-12 lg:col-span-4 h-[180px] bg-[#F7F5F0]/5 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F7F5F0] tracking-tight">
            Command Center
          </h1>
          <p className="text-xs sm:text-sm text-[#F7F5F0]/50 mt-1">
            Real-time revenue, unit economics, landing page CVR &amp; outreach pipeline.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#141418] border border-[#F7F5F0]/10 text-xs font-semibold text-[#F7F5F0]/80 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Sync Active</span>
        </div>
      </div>

      {/* ROW 1: Core Financial KPIs (Revenue, Profit, Gross Margin, AOV) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <BentoCard
          title="Revenue (This Month)"
          value={`MAD ${metrics.collectedRevenueTM.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`All-Time: MAD ${metrics.totalRevenueAllTime.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          icon={DollarSign}
          trend={metrics.collectedRevenueTrend}
          chartData={revenueTrendData}
          chartColor="#C2496B"
          highlight
        />
        <BentoCard
          title="Net Profit (This Month)"
          value={`MAD ${metrics.netProfitTM.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`All-Time: MAD ${metrics.netProfitAllTime.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          icon={Wallet}
          trend={metrics.netProfitTrend}
          chartData={profitTrendData}
          chartColor="#10b981"
        />
        <BentoCard
          title="Gross Margin"
          value={`${metrics.grossMargin.toFixed(1)}%`}
          subtitle={`Agency Reserve (13%): MAD ${metrics.agencyBudgetAllTime.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          icon={Percent}
          chartData={budgetTrendData}
          chartColor="#C8A464"
        />
        <BentoCard
          title="AOV (Avg Order Value)"
          value={`MAD ${metrics.aov.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`Across ${metrics.paidInvoicesCount} paid invoice${metrics.paidInvoicesCount === 1 ? '' : 's'}`}
          icon={ShoppingBag}
        />
      </div>

      {/* ROW 2: Business Model Funnel KPIs (Closing Rate, LP's CVR, Showup Rate, Pipeline Value) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <BentoCard
          title="Closing Rate"
          value={`${metrics.closeRate.toFixed(1)}%`}
          subtitle="Closed Won vs Attended Meetings"
          icon={Target}
        />
        <BentoCard
          title="LP's CVR"
          value={`${metrics.lpCvr.toFixed(2)}%`}
          subtitle={`${metrics.lpLeadsCount} LP leads / ${metrics.lpViewsCount} views`}
          icon={MousePointerClick}
        />
        <BentoCard
          title="Showup Rate"
          value={`${metrics.showupRate.toFixed(1)}%`}
          subtitle={`${metrics.meetingsBooked} total meetings booked`}
          icon={Calendar}
        />
        <BentoCard
          title="Active Pipeline Value"
          value={`MAD ${metrics.pipelineValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtitle={`${metrics.activeProjects} active projects • ARPC MAD ${metrics.arpc.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          icon={Activity}
        />
      </div>

      {/* ROW 3: Secondary Unit Economics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#141418] border border-[#F7F5F0]/[0.07] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#F7F5F0]/50 font-medium">Total Prospects</div>
            <div className="text-lg font-bold text-[#F7F5F0] mt-0.5">{metrics.totalProspects}</div>
          </div>
          <Users className="w-4 h-4 text-[#C2496B]" />
        </div>
        <div className="rounded-2xl bg-[#141418] border border-[#F7F5F0]/[0.07] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#F7F5F0]/50 font-medium">DMs Sent (All Time)</div>
            <div className="text-lg font-bold text-[#F7F5F0] mt-0.5">{metrics.dmsSent}</div>
          </div>
          <MessageSquare className="w-4 h-4 text-sky-400" />
        </div>
        <div className="rounded-2xl bg-[#141418] border border-[#F7F5F0]/[0.07] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#F7F5F0]/50 font-medium">CAC (Cost / Deal)</div>
            <div className="text-lg font-bold text-[#F7F5F0] mt-0.5">
              MAD {metrics.cac.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
          <Zap className="w-4 h-4 text-[#C8A464]" />
        </div>
        <div className="rounded-2xl bg-[#141418] border border-[#F7F5F0]/[0.07] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#F7F5F0]/50 font-medium">ROAS</div>
            <div className="text-lg font-bold text-[#F7F5F0] mt-0.5">{metrics.roas.toFixed(2)}x</div>
          </div>
          <FolderGit2 className="w-4 h-4 text-emerald-400" />
        </div>
      </div>

      {/* ROW 4: Outreach & Conversion Pipeline (Fixed Data + Dual Axis) */}
      <div className="bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col min-h-[420px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0]">
              Outreach &amp; Conversion Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-[#F7F5F0]/45 mt-1">
              Daily tracking of automated DMs, manual calls (left axis) and meetings booked (right
              axis).
            </p>
          </div>
          <div className="bg-[#F7F5F0]/[0.04] border border-[#F7F5F0]/[0.08] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#F7F5F0]/70 self-start sm:self-auto">
            Daily (This vs Last Month)
          </div>
        </div>

        <div className="w-full h-[320px]">
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={outreachData} margin={{ top: 10, right: 0, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorDMs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C2496B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#C2496B" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
              />
              <YAxis
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'rgba(200,164,100,0.7)', fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: 'rgba(247,245,240,0.6)' }}
              />

              <Area
                yAxisId="left"
                type="monotone"
                dataKey="DMs Sent"
                name="DMs Sent (This Month)"
                stroke="#C2496B"
                strokeWidth={2.5}
                fill="url(#colorDMs)"
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="DMs Sent (Last Month)"
                stroke="#C2496B"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />

              <Area
                yAxisId="left"
                type="monotone"
                dataKey="Calls Made"
                name="Calls Made (This Month)"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fill="url(#colorCalls)"
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="Calls Made (Last Month)"
                stroke="#3b82f6"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />

              <Bar
                yAxisId="right"
                dataKey="Meetings Booked"
                name="Meetings Booked (This Month)"
                fill="#C8A464"
                radius={[4, 4, 0, 0]}
                barSize={10}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROW 5: Channel Performance Comparison */}
      <div className="bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col">
        <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0] mb-1">
          Channel Performance Comparison
        </h2>
        <p className="text-xs sm:text-sm text-[#F7F5F0]/45 mb-6">
          Weekly breakdown of volume, conversions, and meetings across all channels.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[#F7F5F0]/[0.08] text-[#F7F5F0]/45 text-[11px] uppercase tracking-wider">
                <th className="pb-3.5 pl-4 font-semibold">Acquisition Channel</th>
                <th className="pb-3.5 font-semibold">Weekly Volume</th>
                <th className="pb-3.5 font-semibold">Response / Reply</th>
                <th className="pb-3.5 font-semibold">Meetings Booked</th>
                <th className="pb-3.5 font-semibold">Close Rate</th>
                <th className="pb-3.5 font-semibold">Trend (4W)</th>
                <th className="pb-3.5 font-semibold pr-4 text-right">History</th>
              </tr>
            </thead>
            <tbody>
              <ChannelRow name="Direct Messages" icon={MessageSquare} color="#C2496B" weeklyPerfData={weeklyPerfData} />
              <ChannelRow name="Cold Calls" icon={PhoneCall} color="#3b82f6" weeklyPerfData={weeklyPerfData} />
              <ChannelRow name="Ads / Online" icon={Target} color="#10b981" weeklyPerfData={weeklyPerfData} />
            </tbody>
          </table>
        </div>
      </div>

      {/* ROW 6: Closing Rate Analysis (Fixed!) & Meetings Source */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-8 bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col min-h-[420px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0]">
                Closing Rate Analysis
              </h2>
              <p className="text-xs sm:text-sm text-[#F7F5F0]/45 mt-1">
                Monthly Close Rate % alongside Attended Meetings and Closed Won deals.
              </p>
            </div>
            <div className="bg-[#F7F5F0]/[0.04] border border-[#F7F5F0]/[0.08] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#F7F5F0]/70 self-start sm:self-auto">
              Last 6 Months
            </div>
          </div>

          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={closeRateData} margin={{ top: 10, right: 0, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
                  tickFormatter={(val) => `${val}%`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(247,245,240,0.35)', fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: 'rgba(247,245,240,0.6)' }}
                />
                <Bar
                  yAxisId="right"
                  dataKey="Attended"
                  name="Attended Meetings"
                  fill="rgba(247,245,240,0.12)"
                  radius={[4, 4, 0, 0]}
                  barSize={16}
                />
                <Bar
                  yAxisId="right"
                  dataKey="Won"
                  name="Closed Won"
                  fill="#C2496B"
                  radius={[4, 4, 0, 0]}
                  barSize={16}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="Close Rate %"
                  stroke="#10b981"
                  strokeWidth={3}
                  fill="url(#colorClose)"
                  activeDot={{ r: 5, fill: '#10b981' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4 bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col min-h-[420px]">
          <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0] mb-1">Meetings Source</h2>
          <p className="text-xs sm:text-sm text-[#F7F5F0]/45 mb-6">
            Distribution across acquisition channels.
          </p>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={meetingsSourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={105}
                  paddingAngle={6}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={8}
                >
                  {meetingsSourceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '12px', color: 'rgba(247,245,240,0.65)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ROW 7: Cashflow Analysis & Top Performers */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-8 bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col min-h-[420px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0]">Cashflow Analysis</h2>
              <p className="text-xs sm:text-sm text-[#F7F5F0]/45 mt-1">
                Collected Revenue, Profit, and Expenses over the last 6 months.
              </p>
            </div>
            <div className="bg-[#F7F5F0]/[0.04] border border-[#F7F5F0]/[0.08] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#F7F5F0]/70 self-start sm:self-auto">
              6 Months
            </div>
          </div>

          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financeData} margin={{ top: 10, right: 0, left: -15, bottom: 0 }} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'rgba(247,245,240,0.4)', fontSize: 11 }}
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: 'rgba(247,245,240,0.6)' }}
                />
                <Bar dataKey="Revenue" fill="#C2496B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4 bg-[#141418] rounded-3xl border border-[#F7F5F0]/[0.07] p-6 sm:p-8 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#F7F5F0]">Top Performers</h2>
            <MoreHorizontal className="w-5 h-5 text-[#F7F5F0]/25" />
          </div>

          <div className="space-y-3 flex-1">
            {topPerformers.length === 0 ? (
              <div className="text-[#F7F5F0]/30 text-sm h-full flex items-center justify-center font-medium">
                No performance data yet.
              </div>
            ) : (
              topPerformers.map((user, idx) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#F7F5F0]/[0.03] border border-[#F7F5F0]/[0.04] hover:border-[#C2496B]/30 transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      idx === 0
                        ? 'bg-gradient-to-br from-[#C2496B] to-[#9B2F4E] text-[#F7F5F0]'
                        : 'bg-[#F7F5F0]/5 text-[#F7F5F0]/65'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#F7F5F0] truncate text-sm">
                      {user.full_name || 'Team Member'}
                    </p>
                    <p className="text-xs text-[#F7F5F0]/45 mt-0.5">
                      MAD {user.revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}{' '}
                      generated
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Email Marketing Performance */}
      <DashboardEmailWidget />
    </div>
  );
}
