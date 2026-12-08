import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Check, ChevronDown, CircleHelp, Clock3, Command, CreditCard, Download, Ellipsis, FileText, Filter, LayoutDashboard, Menu, Search, Settings2, ShieldAlert, SlidersHorizontal, Sparkles, Users, X, Zap, RotateCcw, Eye, ThumbsUp, ThumbsDown, CircleCheck, Circle, ArrowUpRight as Open, Package } from 'lucide-react';
import './style.css';

const transactions = [
  { id: 'TX-80419', customer: 'Uditanshu Kumar', email: 'uditanshu@acme.io', amount: '$2,450.00', method: 'Visa ···· 4242', time: '2 min ago', status: 'Failed', cause: 'Insufficient funds', initials: 'UK', color: 'peach', event: 'Issuer declined the authorization after a balance check.' },
  { id: 'TX-80418', customer: 'Aarav Sharma', email: 'aarav@acme.io', amount: '$890.00', method: 'Mastercard ···· 8881', time: '8 min ago', status: 'Failed', cause: '3DS authentication', initials: 'AS', color: 'lavender', event: 'Customer opened the verification challenge but did not complete it.' },
  { id: 'TX-80417', customer: 'Ananya Patel', email: 'ananya@acme.io', amount: '$4,200.00', method: 'Amex ···· 1009', time: '14 min ago', status: 'Pending', cause: 'Bank connection timeout', initials: 'AP', color: 'mint', event: 'The issuer endpoint exceeded its response time limit.' },
  { id: 'TX-80416', customer: 'Rohan Verma', email: 'rohan@acme.io', amount: '$126.50', method: 'Visa ···· 0352', time: '21 min ago', status: 'Failed', cause: 'Card expired', initials: 'RV', color: 'blue', event: 'The expiry date on file is earlier than today.' },
  { id: 'TX-80415', customer: 'Priya Gupta', email: 'priya@acme.io', amount: '$1,890.00', method: 'Visa ···· 2094', time: '32 min ago', status: 'Failed', cause: 'Insufficient funds', initials: 'PG', color: 'rose', event: 'Issuer returned a soft decline; a later retry may succeed.' },
];
const products = [
  { id: 'p1', name: 'Orbit Headphones', category: 'Audio', price: 129, revenue: 17820, conversion: 4.8, returns: 3.2, units: 138, color: 'lavender' },
  { id: 'p2', name: 'Cascade Bottle', category: 'Lifestyle', price: 34, revenue: 12412, conversion: 6.9, returns: 1.4, units: 365, color: 'mint' },
  { id: 'p3', name: 'Daylight Lamp', category: 'Home', price: 78, revenue: 10218, conversion: 3.8, returns: 2.1, units: 131, color: 'peach' },
  { id: 'p4', name: 'Atlas Daypack', category: 'Travel', price: 96, revenue: 8736, conversion: 5.2, returns: 4.7, units: 91, color: 'blue' },
];
const teamAgendaItems = [
  { id: 'handoff', title: 'Review the checkout redesign handoff', detail: 'One item is waiting for review · Product & Design' },
  { id: 'welcome', title: 'Welcome Meera and Arjun', detail: 'Two new design teammates joined this month' },
  { id: 'updates', title: 'Share this week’s project updates', detail: 'Eight updates are ready from the Product team' },
];

const workflow = ['Failed transactions', 'Root cause', 'Related events', 'Resolution'];
const suggestions = [
  { mode: 'investigate', label: 'Investigate failed transactions', prompt: 'Investigate today’s failed transactions', icon: ShieldAlert },
  { mode: 'revenue', label: 'Review today’s revenue', prompt: 'Review today’s revenue performance', icon: Activity },
  { mode: 'team', label: 'Prepare for a team check-in', prompt: 'Prepare for a team check-in', icon: Users },
  { mode: 'report', label: 'Build a monthly report', prompt: 'Prepare a revenue report using last month’s data', icon: FileText },
  { mode: 'compare', label: 'Compare three products', prompt: 'Compare these three products by revenue and returns', icon: Package },
];

function readStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}
function getTeamAgendaText(completed) {
  return ['Review the checkout redesign handoff', 'Welcome Meera and Arjun', 'Share this week’s project updates'].map((item, index) => `${completed.includes(teamAgendaItems[index].id) ? '[x]' : '[ ]'} ${index + 1}. ${item}`).join('\n');
}

function classifyIntent(value) {
  const text = value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  const signals = {
    investigate: [
      [/\b(fail(ed|ure|ures)?|declin(ed|e|es)|error|chargeback|stuck|broken)\b/, 3],
      [/\b(investigat(e|ion)|troubleshoot|debug|root cause|not (working|processing|going through)|didn t go through)\b/, 3],
      [/\bwhy\b.*\b(payment|transaction|charge|checkout)\b/, 3],
      [/\b(payment|transaction|charge)\b/, 1],
      [/\b(kyu|kyon|masla|nahi chala|nahi hua|problem|issue)\b/, 2],
    ],
    report: [
      [/\b(report|export|spreadsheet|csv|download|monthly summary|quarterly summary)\b/, 5],
      [/\b(prepare|create|make|build|generate|banao|taiyar|nikalo)\b/, 1],
      [/\b(last month|previous month|last quarter|pichhle mahine|pichle mahine|mahine ka|quarter)\b/, 1],
    ],
    revenue: [
      [/\b(revenue|sales|income|earnings|turnover|growth|performance|aov)\b/, 3],
      [/\b(bikri|kamai|aamdani|sales)\b/, 2],
      [/\b(payment|payments|paid)\b/, 1],
    ],
    team: [
      [/\b(team|people|staff|employee|colleague|member|collaboration|handoff|check in|standup|meeting)\b/, 3],
      [/\b(taiyari|agenda|onboard|checkin|sync up)\b/, 1],
      [/\b(ki team|team ke|team ki)\b/, 1],
    ],
    compare: [
      [/\b(compare|comparison|versus|vs|rank|benchmark|evaluate)\b/, 3],
      [/\b(product|products|item|items|sku|catalog)\b/, 3],
    ],
    overview: [[/\b(overview|dashboard|everything|general|default|normal)\b/, 3]],
  };
  const ranked = Object.entries(signals).map(([mode, patterns]) => ({ mode, score: patterns.reduce((total, [pattern, weight]) => total + (pattern.test(text) ? weight : 0), 0) })).sort((a, b) => b.score - a.score);
  if (ranked[0].score < 2) return { mode: 'custom', reason: 'unclear' };
  if (ranked[1].score > 0 && ranked[0].score - ranked[1].score < 2) return { mode: 'custom', reason: 'ambiguous', choices: ranked.filter((item) => item.score > 0).slice(0, 3).map((item) => item.mode) };
  return { mode: ranked[0].mode, confidence: ranked[0].score / ranked.reduce((sum, item) => sum + item.score, 0) };
}

function App() {
  const sidebarRef = useRef(null);
  const [initialSession] = useState(() => readStored('webmorph-session', {}));
  const [mode, setMode] = useState(initialSession.mode || 'overview');
  const [query, setQuery] = useState(initialSession.query || '');
  const [tableFilter, setTableFilter] = useState(initialSession.tableFilter || '');
  const [statusFilter, setStatusFilter] = useState(initialSession.statusFilter || 'all');
  const [sortBy, setSortBy] = useState(initialSession.sortBy || 'newest');
  const [activeStep, setActiveStep] = useState(initialSession.activeStep || 0);
  const [selectedTransaction, setSelectedTransaction] = useState(initialSession.selectedTransaction || transactions[0].id);
  const [selected, setSelected] = useState([]);
  const [history, setHistory] = useState(() => readStored('webmorph-history', []));
  const [width, setWidth] = useState(() => window.innerWidth);
  const [toast, setToast] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [largeText, setLargeText] = useState(() => localStorage.getItem('webmorph-large-text') === 'true');
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('webmorph-high-contrast') === 'true');
  const [focusDensity, setFocusDensity] = useState(() => localStorage.getItem('webmorph-focus-density') === 'true');
  const [feedback, setFeedback] = useState('');
  const [resolution, setResolution] = useState(initialSession.resolution || '');
  const [resolutionAt, setResolutionAt] = useState(initialSession.resolutionAt || '');
  const [resolutionSnapshot, setResolutionSnapshot] = useState(initialSession.resolutionSnapshot || null);
  const [transactionOverrides, setTransactionOverrides] = useState(() => readStored('webmorph-transaction-overrides', {}));
  const [intentReason, setIntentReason] = useState('unclear');
  const [intentChoices, setIntentChoices] = useState([]);
  const [reportRange, setReportRange] = useState(initialSession.reportRange || 'Last month');
  const [selectedProductIds, setSelectedProductIds] = useState(initialSession.selectedProductIds || ['p1', 'p2', 'p3']);
  const [comparisonMetric, setComparisonMetric] = useState(initialSession.comparisonMetric || 'revenue');
  const [sessionRestored, setSessionRestored] = useState(Boolean(initialSession.mode && initialSession.mode !== 'overview'));
  const [actionHistory, setActionHistory] = useState(() => readStored('webmorph-actions', []));
  const [completedTeamTasks, setCompletedTeamTasks] = useState(() => readStored('webmorph-team-completed', ['welcome', 'updates']));

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    const sidebarIsOpen = width <= 760 ? mobileNav : !sidebarHidden;
    if (!sidebarIsOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (sidebarRef.current?.contains(event.target)) return;
      if (width <= 760) setMobileNav(false);
      else setSidebarHidden(true);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [width, mobileNav, sidebarHidden]);
  useEffect(() => { localStorage.setItem('webmorph-history', JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem('webmorph-actions', JSON.stringify(actionHistory)); }, [actionHistory]);
  useEffect(() => { localStorage.setItem('webmorph-team-completed', JSON.stringify(completedTeamTasks)); }, [completedTeamTasks]);
  useEffect(() => { localStorage.setItem('webmorph-transaction-overrides', JSON.stringify(transactionOverrides)); }, [transactionOverrides]);
  useEffect(() => { localStorage.setItem('webmorph-session', JSON.stringify({ mode, query, activeStep, selectedTransaction, reportRange, selectedProductIds, comparisonMetric, resolution, resolutionAt, resolutionSnapshot, tableFilter, statusFilter, sortBy })); }, [mode, query, activeStep, selectedTransaction, reportRange, selectedProductIds, comparisonMetric, resolution, resolutionAt, resolutionSnapshot, tableFilter, statusFilter, sortBy]);
  useEffect(() => { localStorage.setItem('webmorph-large-text', String(largeText)); }, [largeText]);
  useEffect(() => { localStorage.setItem('webmorph-high-contrast', String(highContrast)); }, [highContrast]);
  useEffect(() => { localStorage.setItem('webmorph-focus-density', String(focusDensity)); }, [focusDensity]);
  useEffect(() => {
    const handleShortcut = (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.getElementById('intent-input')?.focus(); } };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const isNarrow = width < 900;
  const isPhone = width < 650;
  const transactionData = useMemo(() => transactions.map((item) => ({ ...item, ...transactionOverrides[item.id] })), [transactionOverrides]);
  const failed = transactionData.filter((item) => item.status === 'Failed');
  const currentTransaction = transactionData.find((item) => item.id === selectedTransaction) || failed[0] || transactionData[0];
  const amountAtRisk = failed.reduce((total, item) => total + Number(item.amount.replace(/[^\d.]/g, '')), 0);
  const failureReasons = Object.entries(failed.reduce((counts, item) => ({ ...counts, [item.cause]: (counts[item.cause] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
  const rankedProducts = [...selectedProducts].sort((a, b) => comparisonMetric === 'returns' ? a.returns - b.returns : b[comparisonMetric] - a[comparisonMetric]);
  const comparisonLeader = rankedProducts[0] || products[0];
  const urgent = /urgent|asap|immediately|right now|critical|priority|high.?priority|due today|before end of day|as soon as possible/i.test(query);
  const deviceLabel = isPhone ? 'Phone layout' : isNarrow ? 'Compact layout' : 'Wide layout';
  const displayed = useMemo(() => transactionData.filter((item) => `${item.customer} ${item.email} ${item.id} ${item.cause} ${item.status}`.toLowerCase().includes(tableFilter.toLowerCase())).filter((item) => mode !== 'investigate' || item.status === 'Failed').filter((item) => statusFilter === 'all' || item.status.toLowerCase() === statusFilter).sort((a, b) => sortBy === 'amount' ? Number(b.amount.replace(/[^\d.]/g, '')) - Number(a.amount.replace(/[^\d.]/g, '')) : sortBy === 'oldest' ? Number(b.time.match(/\d+/)?.[0] || 0) - Number(a.time.match(/\d+/)?.[0] || 0) : Number(a.time.match(/\d+/)?.[0] || 0) - Number(b.time.match(/\d+/)?.[0] || 0)), [transactionData, tableFilter, mode, statusFilter, sortBy]);
  const suggestedPrompts = useMemo(() => [...suggestions].sort((a, b) => {
    const aCount = history.filter((item) => item.mode === a.mode).length;
    const bCount = history.filter((item) => item.mode === b.mode).length;
    if (aCount !== bCount) return bCount - aCount;
    const aRecent = history.findIndex((item) => item.mode === a.mode);
    const bRecent = history.findIndex((item) => item.mode === b.mode);
    if (aRecent !== bRecent) return (aRecent < 0 ? Infinity : aRecent) - (bRecent < 0 ? Infinity : bRecent);
    return 0;
  }), [history]);

  function notify(message) { setToast(message); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setToast(''), 2800); }
  function recordAction(description) { setActionHistory((items) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, description, at: new Date().toISOString() }, ...items].slice(0, 8)); }
  function setIntent(value, { remember = true } = {}) {
    if (!value.trim()) return;
    const result = classifyIntent(value);
    const next = result.mode;
    setSessionRestored(false);
    setIntentReason(result.reason || '');
    setIntentChoices(result.choices || []);
    setQuery(value);
    setMode(next);
    setActiveStep(0);
    setFeedback('');
    setResolution('');
    setResolutionAt('');
    setResolutionSnapshot(null);
    setTableFilter('');
    setStatusFilter('all');
    setSortBy('newest');
    if (next === 'report') {
      const normalized = value.toLowerCase();
      setReportRange(/last\s+7\s+days|past\s+week|this\s+week/.test(normalized) ? 'Last 7 days' : /this\s+month|current\s+month|iss\s+mahine/.test(normalized) ? 'This month' : 'Last month');
    }
    setSelectedTransaction(failed[0]?.id || transactions[0].id);
    if (remember && next !== 'custom') setHistory((items) => [{ text: value, mode: next, at: Date.now() }, ...items.filter((item) => item.text !== value)].slice(0, 4));
    if (next !== 'custom') recordAction(`Opened ${next === 'investigate' ? 'transaction investigation' : next === 'report' ? 'revenue report' : next === 'compare' ? 'product comparison' : next === 'team' ? 'team check-in' : 'revenue review'}`);
    notify(next === 'custom' ? result.reason === 'ambiguous' ? 'Your request could match a few tasks. Choose one to continue.' : 'I need a little more detail to shape this workspace.' : `Workspace adapted for ${next === 'investigate' ? 'investigation' : next === 'revenue' ? 'revenue review' : next === 'report' ? 'report creation' : next === 'team' ? 'your team' : next === 'compare' ? 'product comparison' : 'overview'}.`);
    setMobileNav(false);
  }
  function advanceStep(step) { if (step !== activeStep && mode === 'investigate') recordAction(`Opened ${workflow[step].toLowerCase()} for ${currentTransaction.id}`); setSessionRestored(false); setActiveStep(step); setResolution(''); setResolutionAt(''); setResolutionSnapshot(null); }
  function toggleTeamTask(id) { const wasComplete = completedTeamTasks.includes(id); setCompletedTeamTasks((items) => wasComplete ? items.filter((item) => item !== id) : [...items, id]); const task = teamAgendaItems.find((item) => item.id === id); recordAction(`${wasComplete ? 'Reopened' : 'Completed'} check-in action: ${task?.title}`); }
  function finishResolution(action) {
    const nextStatus = action === 'Retry payment' ? 'Pending' : action === 'Send payment update' ? 'Action needed' : 'Reviewed';
    setResolutionSnapshot({ id: currentTransaction.id, prior: transactionOverrides[currentTransaction.id] || null });
    setTransactionOverrides((items) => ({ ...items, [currentTransaction.id]: { ...items[currentTransaction.id], status: nextStatus, event: `${action} selected by the workspace user.` } }));
    setResolution(action);
    setResolutionAt(new Date().toISOString());
    setSessionRestored(false);
    recordAction(`${action} queued for ${currentTransaction.id} · ${currentTransaction.customer}`);
  }
  function undoResolution() {
    if (resolutionSnapshot) setTransactionOverrides((items) => { const next = { ...items }; if (resolutionSnapshot.prior) next[resolutionSnapshot.id] = resolutionSnapshot.prior; else delete next[resolutionSnapshot.id]; return next; });
    recordAction(`Undid ${resolution.toLowerCase()} for ${currentTransaction.id}`);
    setResolution('');
    setResolutionAt('');
    setResolutionSnapshot(null);
  }
  function resetWorkspace() { setSessionRestored(false); setMode('overview'); setQuery(''); setTableFilter(''); setStatusFilter('all'); setSortBy('newest'); setActiveStep(0); setResolution(''); setResolutionAt(''); setResolutionSnapshot(null); setFeedback(''); notify('Back to your full overview.'); }
  function exportReport() {
    const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const records = [
      ['Revenue report', reportRange],
      ['Total revenue', '$24,680'],
      ['Successful payments', '1,429'],
      ['Average order value', '$86.40'],
      [],
      ['Transaction ID', 'Customer', 'Amount', 'Payment method', 'Status', 'Reason'],
      ...transactionData.map((item) => [item.id, item.customer, item.amount, item.method, item.status, item.cause]),
    ];
    const csv = records.map((row) => row.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `webmorph-revenue-${reportRange.toLowerCase().replaceAll(' ', '-')}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    recordAction(`Downloaded ${reportRange.toLowerCase()} revenue report (CSV)`);
    notify('Revenue CSV downloaded. The figures are sample data.');
  }
  function exportTransactions() {
    const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const records = [
      ['Transaction ID', 'Customer', 'Email', 'Amount', 'Payment method', 'Date', 'Status', 'Reason'],
      ...displayed.map((item) => [item.id, item.customer, item.email, item.amount, item.method, item.time, item.status, item.cause]),
    ];
    const csv = records.map((row) => row.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `webmorph-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    recordAction(`Exported ${displayed.length} visible transaction${displayed.length === 1 ? '' : 's'} (CSV)`);
    notify(`Downloaded ${displayed.length} visible transaction${displayed.length === 1 ? '' : 's'} as CSV.`);
  }

  const pageTitle = mode === 'investigate' ? workflow[activeStep] : mode === 'report' ? 'Revenue report' : mode === 'compare' ? 'Product comparison' : mode === 'revenue' ? 'Revenue overview' : mode === 'team' ? 'Team activity' : mode === 'custom' ? 'Let’s narrow that down' : 'Good morning, Uditanshu';
  const pageSubtitle = mode === 'investigate' ? ['Review the failed payments that need attention.', 'Understand what caused the decline.', 'See the events around the selected payment.', 'Choose and confirm what happens next.'][activeStep] : mode === 'report' ? `Build and export a revenue report for ${reportRange.toLowerCase()}.` : mode === 'compare' ? 'Choose what matters, then compare product performance side by side.' : mode === 'revenue' ? 'A focused view of your revenue and payment trends.' : mode === 'team' ? 'A focused view of your people and team activity.' : mode === 'custom' ? 'Try a task like investigating a payment, comparing products, reviewing revenue, or preparing for a team check-in.' : 'Here’s what’s happening with your store today.';
  const metricItems = mode === 'investigate' ? activeStep === 0 ? [
    ['Failed today', failed.length, 'Needs attention', false, ShieldAlert, 'metric-red', 'Across customers'], ['Amount at risk', `$${amountAtRisk.toLocaleString()}`, `${failed.length} transactions`, false, CreditCard, 'metric-amber', 'Potential recovery'], ['Top failure reason', failureReasons[0]?.[0] || 'None', `${failureReasons[0]?.[1] || 0} transactions`, false, Activity, 'metric-purple', 'Most common cause'], ['Recovery rate', '68.4%', '+4.2%', true, ArrowUpRight, 'metric-green', 'This week'],
  ] : [
    ['Selected payment', currentTransaction.amount, currentTransaction.id, false, CreditCard, 'metric-purple', currentTransaction.customer], ['Current status', currentTransaction.status, currentTransaction.cause, false, ShieldAlert, 'metric-red', currentTransaction.time], ['Similar events', currentTransaction.cause === 'Insufficient funds' ? '2' : '1', 'Today', false, Activity, 'metric-amber', 'Same root cause'], ['Next action', activeStep === 3 ? resolution || 'Choose one' : workflow[activeStep + 1], 'Investigation step', true, ArrowRight, 'metric-blue', 'Guided workflow'],
  ] : mode === 'compare' ? [
    ['Top performer', comparisonLeader.name, comparisonMetric === 'revenue' ? `$${comparisonLeader.revenue.toLocaleString()}` : `${comparisonLeader[comparisonMetric]}${comparisonMetric === 'returns' || comparisonMetric === 'conversion' ? '%' : ''}`, true, Package, 'metric-purple', `by ${comparisonMetric}`], ['Products selected', `${selectedProducts.length} of 3`, 'Comparison set', false, Package, 'metric-blue', 'Up to 3 at once'], ['Top conversion', `${Math.max(...selectedProducts.map((item) => item.conversion), 0)}%`, 'Conversion rate', true, Activity, 'metric-green', 'Selected products'], ['Lowest returns', `${selectedProducts.length ? Math.min(...selectedProducts.map((item) => item.returns)) : 0}%`, 'Lower is better', true, Check, 'metric-amber', 'Selected products'],
  ] : mode === 'team' ? [
    ['Team members', '12', '2 joined', true, Users, 'metric-purple', 'This month'], ['Active today', '9', '75%', true, Activity, 'metric-green', 'Team activity'], ['Open agenda items', `${teamAgendaItems.length - completedTeamTasks.length}`, 'Check-in actions', false, ArrowRight, 'metric-amber', 'Team prep'], ['Agenda readiness', `${Math.round(completedTeamTasks.length / teamAgendaItems.length * 100)}%`, `${completedTeamTasks.length} of ${teamAgendaItems.length} ready`, completedTeamTasks.length > 0, Check, 'metric-blue', 'Check-in prep'],
  ] : [
    ['Total revenue', '$24,680', '+12.8%', true, CreditCard, 'metric-purple', 'vs. last month'], ['Successful payments', '1,429', '+8.2%', true, Check, 'metric-green', 'vs. last month'], ['Avg. order value', '$86.40', '+3.1%', true, ArrowUpRight, 'metric-amber', 'vs. last month'], ['Returning customers', '32.8%', '+5.4%', true, Users, 'metric-blue', 'vs. last month'],
  ];

  return <div className={`app-shell ${largeText ? 'large-text' : ''} ${highContrast ? 'high-contrast' : ''} ${isNarrow ? 'compact-mode' : ''} ${focusDensity ? 'focus-density' : ''} ${sidebarHidden ? 'sidebar-hidden' : ''}`}>
    <aside ref={sidebarRef} className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand-row"><a href="#home" className="brand" aria-label="Morph home"><span className="brand-mark"><span/><span/><span/><span/></span><span>morph</span><span className="brand-pill">workspace</span></a><button className="sidebar-toggle icon-button sidebar-inner-toggle" aria-label={width <= 760 ? 'Close navigation' : 'Hide sidebar'} title={width <= 760 ? 'Close navigation' : 'Hide sidebar'} onClick={() => {if (width <= 760) setMobileNav(false); else setSidebarHidden(true);}}><Menu size={18}/></button></div>
      <button className="workspace-switch" aria-expanded={workspaceMenuOpen} onClick={() => setWorkspaceMenuOpen(!workspaceMenuOpen)}><span className="workspace-icon">S</span><span className="workspace-label"><b>Studio North</b><small>Free plan</small></span><ChevronDown size={15}/></button>
      {workspaceMenuOpen && <div className="workspace-menu"><button onClick={() => {setWorkspaceMenuOpen(false);notify('Studio North is your active workspace.');}}><span className="workspace-icon">S</span><span><b>Studio North</b><small>Current workspace</small></span><Check size={14}/></button><button onClick={() => {setWorkspaceMenuOpen(false);notify('Workspace management is a demo action.');}}><Settings2 size={15}/>Manage workspace</button></div>}
      <div className="side-caption">YOUR WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <NavButton active={mode === 'overview'} icon={LayoutDashboard} onClick={resetWorkspace}>Overview</NavButton>
        <NavButton active={mode === 'investigate'} icon={CreditCard} badge={mode === 'investigate' ? failed.length : null} onClick={() => setIntent('Investigate today’s failed transactions')}>Transactions</NavButton>
        <NavButton active={mode === 'team'} icon={Users} onClick={() => setIntent('Prepare for a team check-in')}>Customers</NavButton>
        <NavButton active={mode === 'revenue' || mode === 'report'} icon={FileText} onClick={() => setIntent('Prepare a revenue report using last month’s data')}>Reports</NavButton>
        <NavButton active={mode === 'compare'} icon={Package} onClick={() => setIntent('Compare these three products by revenue and returns')}>Products</NavButton>
      </nav>
      {mode === 'investigate' && <><div className="side-caption side-caption-spaced">INVESTIGATION</div><nav className="side-nav" aria-label="Investigation steps">{workflow.map((step, index) => <button key={step} className={`nav-item sub-nav ${activeStep === index ? 'nav-active' : ''}`} onClick={() => advanceStep(index)}><span className="nav-step-number">{index < activeStep ? <Check size={12}/> : index + 1}</span>{step}</button>)}</nav></>}
      <div className="side-caption side-caption-spaced">PREFERENCES</div>
      <nav className="side-nav"><NavButton icon={Settings2} onClick={() => {setLargeText(!largeText);notify(`Large text ${largeText ? 'off' : 'on'}.`);}}>Text size: {largeText ? 'Large' : 'Default'}</NavButton><NavButton icon={Eye} onClick={() => {setHighContrast(!highContrast);notify(`High contrast ${highContrast ? 'off' : 'on'}.`);}}>Contrast: {highContrast ? 'High' : 'Default'}</NavButton><NavButton icon={CircleHelp} onClick={() => notify('Use ⌘/Ctrl + K to focus the intent bar.')}>Help & shortcuts</NavButton></nav>
      <div className="side-bottom"><div className="usage-card"><div className="usage-top"><span>Monthly volume</span><button className="sidebar-action-icon" aria-label="Monthly usage details" onClick={() => notify('$18,420 of $25,000 used this month (73.6%).')}><Ellipsis size={16}/></button></div><b>$18,420 <span>of $25,000</span></b><div className="usage-bar"><span/></div><small>73.6% of your plan used</small></div><button className="profile-row" onClick={() => notify('Account settings for Uditanshu Kumar.')}><span className="profile-avatar">UK</span><span className="profile-name"><b>Uditanshu Kumar</b><small>uditanshu@acme.io</small></span><Ellipsis size={16}/></button></div>
    </aside>

    <main className="main-area">
        <header className="topbar">{(sidebarHidden || (width <= 760 && !mobileNav)) && <button className="sidebar-toggle icon-button" aria-label={width <= 760 ? 'Open navigation' : 'Show sidebar'} title={width <= 760 ? 'Open navigation' : 'Show sidebar'} onClick={() => {if (width <= 760) setMobileNav(true); else setSidebarHidden(false);}}><Menu size={19}/></button>}<div className="breadcrumbs"><span>Studio North</span><span className="crumb-slash">/</span><b>{mode === 'investigate' ? 'Investigate' : mode === 'revenue' ? 'Revenue' : mode === 'report' ? 'Reports' : mode === 'compare' ? 'Products' : mode === 'team' ? 'Team' : mode === 'custom' ? 'Workspace' : 'Overview'}</b></div><div className="top-actions"><span className="device-chip"><span/>{deviceLabel}</span><div className="live-indicator"><span/> All systems operational</div><button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify('You’re all caught up.')}><Bell size={17}/><i/></button><span className="top-divider"/><button className="top-avatar" aria-label="Uditanshu Kumar’s profile">UK</button></div></header>
      <div className="content-wrap">
        <section className="heading-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> MONDAY, OCTOBER 21, 2024 <span className="layout-caption">· {deviceLabel}</span></div><h1>{pageTitle}</h1><p>{pageSubtitle}</p></div><button className="date-button" onClick={() => notify('Showing data for today.')}><Clock3 size={15}/>{isPhone ? 'Today' : 'Today'}<ChevronDown size={14}/></button></section>

        {sessionRestored && <section className="restore-banner" role="status"><span><RotateCcw size={14}/></span><div><b>Workspace restored</b><small>{mode === 'investigate' ? `${workflow[activeStep]} · ${currentTransaction.id}` : mode === 'report' ? `Revenue report · ${reportRange}` : mode === 'compare' ? `Product comparison · ranked by ${comparisonMetric}` : mode === 'team' ? 'Team check-in preparation' : mode === 'revenue' ? 'Revenue review' : 'Your last workspace'}</small></div><button onClick={() => setSessionRestored(false)}>Dismiss</button></section>}

        <section className={`intent-panel ${mode !== 'overview' ? 'intent-panel-active' : ''}`}><div className="intent-orb"><Sparkles size={18}/></div><div className="intent-content"><div className="intent-heading">What are you working on? <span>YOUR WORKSPACE ADAPTS TO YOU</span></div><form className="intent-form" onSubmit={(event) => {event.preventDefault();setIntent(query)}}><Search size={17}/><input id="intent-input" aria-label="Describe your goal" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘Investigate today’s failed transactions’"/><kbd><Command size={10}/> K</kbd><button type="submit" aria-label="Adapt workspace" className="intent-submit"><ArrowRight size={16}/></button></form><div className="suggestions"><span>{history.length ? 'For you:' : 'Try:'}</span>{suggestedPrompts.map((item) => <button key={item.label} onClick={() => setIntent(item.prompt)}>{item.label}</button>)}</div></div></section>

        {mode === 'custom' && <section className="clarify-card"><Sparkles size={17}/><div><b>{intentReason === 'ambiguous' ? 'Which task did you mean?' : 'What kind of work is this?'}</b><span>{intentReason === 'ambiguous' ? `“${query}” could mean a few things. Choose the workspace you want:` : `I couldn’t confidently map “${query}” to a workspace yet. Choose a starting point:`}</span></div><div className="clarify-actions">{(intentReason === 'ambiguous' ? suggestions.filter((item) => intentChoices.includes(item.mode)) : suggestions).map((item) => <button key={item.label} onClick={() => setIntent(item.prompt)}>{item.label}<ArrowRight size={13}/></button>)}</div></section>}

        {mode !== 'overview' && mode !== 'custom' && <section className="adaptation-banner"><div className="adaptation-icon"><Sparkles size={15}/></div><div><b>{urgent ? 'Urgent focus enabled' : 'Workspace adapted to your intent'}</b><span>{urgent ? 'High priority items and the next action are surfaced first.' : mode === 'investigate' ? 'The investigation path is ready. Move through causes, events, and resolution.' : mode === 'revenue' ? 'Revenue trends and payment outcomes are prioritized.' : mode === 'report' ? 'A report workspace is ready with a selectable period and downloadable CSV.' : mode === 'compare' ? 'Choose up to three products, then switch the ranking metric to change what stands out.' : 'Team changes and recent activity are prioritized.'}</span></div><button onClick={resetWorkspace}>Reset view <X size={13}/></button></section>}

        {mode === 'investigate' && <section className="workflow-panel" aria-label="Transaction investigation workflow"><div className="workflow-heading"><div><span className="workflow-kicker">YOUR WORKFLOW</span><h2>Investigate a failed payment</h2></div><span className="workflow-progress">STEP {activeStep + 1} OF {workflow.length}</span></div><div className="workflow-track">{workflow.map((step, index) => <button key={step} onClick={() => advanceStep(index)} className={`workflow-step ${index === activeStep ? 'step-current' : ''} ${index < activeStep ? 'step-done' : ''}`} aria-current={index === activeStep ? 'step' : undefined}><span className="step-node">{index < activeStep ? <Check size={13}/> : index + 1}</span><span>{step}</span>{index < workflow.length - 1 && <i/>}</button>)}</div></section>}

        {urgent && mode !== 'overview' && mode !== 'custom' && <section className="urgent-banner"><span className="urgent-icon"><Zap size={16}/></span><div><b>Priority view</b><span>Showing the most time-sensitive information first based on “{query}”.</span></div><button onClick={() => setQuery(query.replace(/urgent|asap|immediately|right now|critical|priority|high.?priority|due today|before end of day|as soon as possible/ig, '').trim())}>Clear urgency</button></section>}

        <section className="metrics-grid" aria-label="Key metrics">{metricItems.map(([label, value, change, trend, icon, color, note]) => <Metric key={label} label={label} value={value} change={change} trend={trend} icon={icon} color={color} note={note}/>)}</section>

        <section className={`primary-grid ${mode === 'investigate' ? 'investigation-grid' : ''} ${mode === 'compare' ? 'compare-grid' : ''}`}>
          {mode === 'investigate' ? <>
            {activeStep === 0 && <article className="panel transactions-panel workflow-main"><PanelHeading title="Failed transactions" subtitle="Select a payment to trace its cause and related events." action={<button className="filter-button" onClick={() => setTableFilter(tableFilter ? '' : 'Insufficient funds')}><Filter size={14}/>{tableFilter ? 'Clear filter' : 'Filter by cause'}</button>}/><TransactionToolbar query={tableFilter} setQuery={setTableFilter} status={statusFilter} setStatus={(value) => {setStatusFilter(value);recordAction(`Filtered transactions by ${value === 'all' ? 'all statuses' : value}`);}} sort={sortBy} setSort={(value) => {setSortBy(value);recordAction(`Sorted transactions by ${value}`);}} investigation/><TransactionTable rows={displayed} selected={selectedTransaction} onSelect={(id) => {setSelectedTransaction(id);setSessionRestored(false);}} urgent={urgent}/><div className="workflow-footer"><span>Step 1 · Select a failed payment to begin.</span><button className="primary-action" onClick={() => advanceStep(1)}>Investigate selected <ArrowRight size={14}/></button></div></article>}
            {activeStep === 1 && <article className="panel workflow-main focus-panel"><PanelHeading title="Root cause" subtitle={`Why ${currentTransaction.customer}’s ${currentTransaction.amount} payment failed.`}/><div className="root-cause-card"><div className="cause-symbol"><ShieldAlert size={20}/></div><div><span className="cause-label">MOST LIKELY CAUSE</span><h3>{currentTransaction.cause}</h3><p>{currentTransaction.event}</p></div><span className="confidence-pill">High confidence</span></div><div className="cause-context"><b>What this means</b><p>{currentTransaction.cause === 'Insufficient funds' ? 'The card issuer declined the payment because the available balance could not cover the charge. This is a soft decline; the customer may have another payment method.' : currentTransaction.cause === '3DS authentication' ? 'The customer did not finish the bank verification step. The payment cannot proceed until authentication is completed.' : currentTransaction.cause === 'Card expired' ? 'The saved card has expired. The customer needs to update their payment details before retrying.' : 'The bank did not respond in time. This may be temporary, so a later retry could succeed.'}</p></div><div className="workflow-footer"><button className="secondary-action" onClick={() => advanceStep(0)}>← Back to transactions</button><button className="primary-action" onClick={() => advanceStep(2)}>See related events <ArrowRight size={14}/></button></div></article>}
            {activeStep === 2 && <article className="panel workflow-main focus-panel"><PanelHeading title="Related events" subtitle={`Timeline surrounding ${currentTransaction.id}.`}/><div className="event-timeline"><TimelineEvent time="Today · 9:41:12 AM" title="Payment attempt created" detail={`${currentTransaction.customer} started a ${currentTransaction.amount} payment.`} tone="event-purple"/><TimelineEvent time="Today · 9:41:14 AM" title="Payment method checked" detail={`${currentTransaction.method} was verified and sent to the issuer.`} tone="event-blue"/><TimelineEvent time="Today · 9:41:18 AM" title={currentTransaction.cause} detail={currentTransaction.event} tone="event-red"/><TimelineEvent time="Today · 9:42 AM" title="Customer notified" detail="A payment update email is ready to send after you choose a resolution." tone="event-green" last/></div><div className="workflow-footer"><button className="secondary-action" onClick={() => advanceStep(1)}>← Back to root cause</button><button className="primary-action" onClick={() => advanceStep(3)}>Choose a resolution <ArrowRight size={14}/></button></div></article>}
            {activeStep === 3 && <article className="panel workflow-main focus-panel"><PanelHeading title="Choose a resolution" subtitle={`Select what to do next for ${currentTransaction.customer}’s payment.`}/>{resolution ? <div className="resolution-success"><span><CircleCheck size={20}/></span><div><b>{resolution} queued</b><p>The transaction status was updated in this local demo.</p></div><button onClick={undoResolution}>Undo</button></div> : <div className="resolution-options"><button onClick={() => finishResolution('Retry payment')}><span className="resolution-icon"><RotateCcw size={17}/></span><span><b>Retry payment</b><small>{currentTransaction.cause === 'Insufficient funds' ? 'Schedule a retry for later today.' : 'Try processing this payment again.'}</small></span><ArrowRight size={15}/></button><button onClick={() => finishResolution('Send payment update')}><span className="resolution-icon"><Bell size={17}/></span><span><b>Ask customer to update payment</b><small>Send a secure payment update link to {currentTransaction.customer}.</small></span><ArrowRight size={15}/></button><button onClick={() => finishResolution('Mark as reviewed')}><span className="resolution-icon"><Check size={17}/></span><span><b>Mark as reviewed</b><small>Close this investigation without taking payment action.</small></span><ArrowRight size={15}/></button></div>}<div className="audit-trail"><span className="audit-icon"><Clock3 size={14}/></span><div><b>Action history</b><p>{resolution ? `${new Date(resolutionAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${resolution} for ${currentTransaction.id}` : 'No actions taken yet. Your choices will appear here.'}</p></div></div><div className="workflow-footer"><button className="secondary-action" onClick={() => advanceStep(2)}>← Back to related events</button><button className="primary-action" onClick={resetWorkspace}>Finish investigation <Check size={14}/></button></div></article>}
            <aside className="panel context-panel"><PanelHeading title="Investigation context" subtitle="Details stay with you as you move through the workflow."/><div className="context-person"><span className={`customer-avatar ${currentTransaction.color}`}>{currentTransaction.initials}</span><span><b>{currentTransaction.customer}</b><small>{currentTransaction.email}</small></span></div><div className="context-details"><span>Transaction<b>{currentTransaction.id}</b></span><span>Amount<b>{currentTransaction.amount}</b></span><span>Payment method<b>{currentTransaction.method}</b></span><span>Attempted<b>{currentTransaction.time}</b></span><span>Status<b className="status-text-failed">{currentTransaction.status}</b></span></div><div className="context-note"><ShieldAlert size={15}/><span><b>Suggested next step</b><small>{activeStep < 3 ? workflow[activeStep + 1] : 'Review and finish this investigation.'}</small></span></div><button className="context-link" onClick={() => advanceStep(Math.min(activeStep + 1, 3))}>Continue workflow <ArrowRight size={13}/></button></aside>
          </> : mode === 'compare' ? <CompareWorkspace metric={comparisonMetric} setMetric={(value) => {if (value !== comparisonMetric) recordAction(`Ranked product comparison by ${value}`);setComparisonMetric(value);setSessionRestored(false);}} selectedIds={selectedProductIds} setSelectedIds={(value) => {if (value.length !== selectedProductIds.length || value.some((id) => !selectedProductIds.includes(id))) recordAction(`Updated product comparison to ${value.length} selected products`);setSelectedProductIds(value);setSessionRestored(false);}} ranked={rankedProducts} onNotify={notify}/> : <>
            <article className="panel chart-panel"><PanelHeading title={mode === 'team' ? 'Team activity' : 'Revenue over time'} subtitle={mode === 'team' ? 'A look at collaboration this week' : 'Track your revenue performance'} action={<button className="select-button" onClick={() => notify('Showing the last 7 days.')}>Last 7 days<ChevronDown size={13}/></button>}/><div className="chart-legend"><span><i className="legend-purple"/> {mode === 'team' ? 'Active members' : 'Revenue'}</span><span><i className="legend-gray"/> Previous period</span><span className="chart-total">{mode === 'team' ? '9 active' : '$24,680'} <small>+12.8%</small></span></div><div className="chart-wrap"><div className="y-labels">{(mode === 'team' ? ['12','9','6','3','0'] : ['$8k','$6k','$4k','$2k','$0']).map((label) => <span key={label}>{label}</span>)}</div><div className="chart-area"><div className="grid-lines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 700 190" preserveAspectRatio="none" className="chart-svg" role="img" aria-label={mode === 'team' ? 'Team activity trend chart' : 'Revenue trend chart'}><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#8464ed" stopOpacity=".2"/><stop offset="100%" stopColor="#8464ed" stopOpacity=".01"/></linearGradient></defs><path d="M0,144 C30,135 55,112 88,121 S140,144 175,100 S230,88 265,98 S310,75 350,88 S405,70 440,80 S490,44 528,63 S575,28 615,45 S660,19 700,24 L700,190 L0,190Z" fill="url(#fill)"/><path d="M0,144 C30,135 55,112 88,121 S140,144 175,100 S230,88 265,98 S310,75 350,88 S405,70 440,80 S490,44 528,63 S575,28 615,45 S660,19 700,24" fill="none" stroke="#8464ed" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/><path d="M0,161 C35,149 58,151 88,155 S140,140 175,149 S227,133 265,143 S314,130 350,138 S405,116 440,128 S488,108 528,120 S577,92 615,108 S660,88 700,98" fill="none" stroke="#c9cdd8" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke"/></svg><div className="x-labels"><span>Oct 15</span><span>Oct 16</span><span>Oct 17</span><span>Oct 18</span><span>Oct 19</span><span>Oct 20</span><span>Oct 21</span></div></div></div></article>
            <article className="panel activity-panel"><PanelHeading title={mode === 'team' ? 'Team updates' : 'Recent activity'} subtitle={mode === 'team' ? 'What your team has been working on' : 'The latest updates from your store'} action={<button className="more-button" aria-label="More activity options" onClick={() => notify('Showing recent activity.')}><Ellipsis size={19}/></button>}/>{mode === 'team' ? <div className="activity-list"><ActivityItem icon={Users} color="activity-purple" title="New team members joined" detail="Meera and Arjun · Design" time="2h"/><ActivityItem icon={Check} color="activity-green" title="Weekly check-in completed" detail="Product team · 8 updates" time="4h"/><ActivityItem icon={FileText} color="activity-blue" title="Project brief updated" detail="Website refresh · by Uditanshu" time="1d"/><ActivityItem icon={ArrowRight} color="activity-orange" title="Handoff needs review" detail="Checkout redesign · 1 open" time="1d"/></div> : <div className="activity-list"><ActivityItem icon={CreditCard} color="activity-purple" title="Payment received" detail="Uditanshu Kumar · $240.00" time="2m"/><ActivityItem icon={Users} color="activity-blue" title="New customer signed up" detail="Kabir Singh" time="18m"/><ActivityItem icon={ArrowDownRight} color="activity-green" title="Refund processed" detail="Rohan Verma · $64.00" time="42m"/><ActivityItem icon={CreditCard} color="activity-orange" title="Payment received" detail="Priya Gupta · $1,290.00" time="1h"/></div>}</article>
            {mode === 'team' ? <article className="panel team-followups"><PanelHeading title="Check-in preparation" subtitle="A short agenda based on open team activity." action={<button className="select-button" onClick={async () => { const agenda = getTeamAgendaText(completedTeamTasks); try { await navigator.clipboard.writeText(agenda);recordAction('Copied team check-in agenda');notify('Team check-in agenda copied.'); } catch { notify('Clipboard access is unavailable in this browser.'); } }}>Copy agenda <ArrowRight size={13}/></button>}/><div className="team-agenda">{teamAgendaItems.map((item, index) => {const done = completedTeamTasks.includes(item.id);return <div key={item.id}><span className="agenda-number">{String(index + 1).padStart(2, '0')}</span><span><b>{item.title}</b><small>{item.detail}</small></span><button className={`agenda-priority ${done ? 'agenda-done' : ''}`} aria-pressed={done} onClick={() => toggleTeamTask(item.id)}>{done ? 'Ready · reopen' : 'Mark ready'}</button></div>;})}</div><p className="agenda-progress-note">{completedTeamTasks.length} of {teamAgendaItems.length} check-in actions are ready.</p></article> : mode === 'report' ? <article className="panel report-builder"><PanelHeading title="Report setup" subtitle="Choose the period, then export the current sample data."/><div className="report-controls"><span>REPORT PERIOD</span><div className="report-ranges">{['Last month', 'This month', 'Last 7 days'].map((range) => <button key={range} className={reportRange === range ? 'range-active' : ''} onClick={() => {setReportRange(range);setSessionRestored(false);recordAction(`Changed report period to ${range.toLowerCase()}`);}}>{range}</button>)}</div><div className="report-summary"><span><b>4</b><small>Summary metrics</small></span><span><b>{transactions.length}</b><small>Sample transactions</small></span><span><b>CSV</b><small>Export format</small></span></div><button className="primary-action report-download" onClick={exportReport}><Download size={14}/>Download report</button></div></article> : <article className="panel transactions-panel general-transactions"><PanelHeading title={mode === 'revenue' ? 'Recent payments' : 'Recent transactions'} subtitle="A breakdown of your latest transactions." action={<button className="export-button" onClick={exportTransactions}><Download size={14}/>Export</button>}/><TransactionToolbar query={tableFilter} setQuery={setTableFilter} status={statusFilter} setStatus={(value) => {setStatusFilter(value);recordAction(`Filtered transactions by ${value === 'all' ? 'all statuses' : value}`);}} sort={sortBy} setSort={(value) => {setSortBy(value);recordAction(`Sorted transactions by ${value}`);}}/><TransactionTable rows={displayed} selected={selectedTransaction} onSelect={(id) => {setSelectedTransaction(id);setSessionRestored(false);}} urgent={false}/></article>}
          </>}
        </section>

        {actionHistory.length > 0 && <section className="action-history-panel"><div className="action-history-head"><div><Clock3 size={14}/><b>Recent workspace actions</b><small>Saved in this browser</small></div><button onClick={() => {setActionHistory([]);notify('Action history cleared.');}}>Clear history</button></div><div className="action-history-list">{actionHistory.slice(0, 5).map((item) => <div key={item.id}><span className="action-history-dot"/><span>{item.description}</span><time>{new Date(item.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time></div>)}</div></section>}

        {mode !== 'overview' && mode !== 'custom' && <section className="feedback-panel"><div><Sparkles size={15}/><span><b>Is this workspace helping?</b><small>Your feedback changes what stays visible.</small></span></div><button className={feedback === 'yes' ? 'feedback-selected' : ''} aria-label="This workspace is helpful" onClick={() => {setFeedback('yes');setFocusDensity(false);notify('Thanks — keeping the full workspace visible.')}}><ThumbsUp size={14}/> Helpful</button><button className={feedback === 'no' ? 'feedback-selected' : ''} aria-label="This workspace is not helpful" onClick={() => {setFeedback('no');setFocusDensity(true);notify('Got it — reduced the workspace to the main task.')}}><ThumbsDown size={14}/> Needs work</button>{feedback === 'no' && <div className="feedback-adjustment"><span>Focus view is on.</span><button onClick={() => {setFocusDensity(false);notify('Full workspace details restored.')}}>Show more details</button></div>}</section>}

        {history.length > 0 && <section className="history-panel"><div><Clock3 size={14}/><b>Pick up where you left off</b></div><div className="history-items">{history.slice(0, 3).map((item) => <button key={item.text} onClick={() => setIntent(item.text, { remember: false })}><span>{item.text}</span><ArrowUpRight size={13}/></button>)}</div></section>}
        <footer className="footer"><span>© 2024 Morph Workspace · Intent-aware demo</span><span><button onClick={() => notify('Use ⌘/Ctrl + K to open the intent bar. Preferences include larger text and high contrast.')}>Keyboard shortcuts</button><i/><span>Made for your flow <Sparkles size={12}/></span></span></footer>
      </div>
    </main>
    {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}{toast && <div className="toast" role="status"><span><Check size={14}/></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={14}/></button></div>}
  </div>;
}

function NavButton({ active, icon: Icon, badge, onClick, children }) { return <button className={`nav-item ${active ? 'nav-active' : ''}`} onClick={onClick}><Icon size={17}/>{children}{badge && <span className="nav-count">{badge}</span>}</button>; }
function PanelHeading({ title, subtitle, action }) { return <div className="panel-head"><div><h2>{title}</h2><p>{subtitle}</p></div>{action}</div>; }
function Metric({ label, value, change, trend, icon: Icon, color, note }) { return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${color}`}><Icon size={16}/></span></div><div className="metric-value">{value}</div><div className="metric-foot"><span className={trend ? 'change-up' : 'change-down'}>{trend ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {change}</span><span>{note}</span></div></article>; }
function TransactionToolbar({ query, setQuery, status, setStatus, sort, setSort, investigation = false }) {
  return <div className="transaction-tools"><label className="transaction-search"><Search size={14}/><input type="search" aria-label="Search transactions" placeholder="Search customer, ID, or cause" value={query} onChange={(event) => setQuery(event.target.value)}/></label><label className="transaction-select-label"><span>STATUS</span><select aria-label="Filter transactions by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">{investigation ? 'All failures' : 'All statuses'}</option><option value="failed">Failed</option>{!investigation && <><option value="pending">Pending</option><option value="action needed">Action needed</option><option value="reviewed">Reviewed</option></>}</select></label><label className="transaction-select-label"><span>SORT</span><select aria-label="Sort transactions" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount">Largest amount</option></select></label></div>;
}
function CompareWorkspace({ metric, setMetric, selectedIds, setSelectedIds, ranked, onNotify }) {
  const metrics = [{ id: 'revenue', label: 'Revenue' }, { id: 'conversion', label: 'Conversion' }, { id: 'returns', label: 'Returns' }, { id: 'units', label: 'Units sold' }];
  function toggleProduct(id) {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) { onNotify('Select at least two products to compare.'); return; }
      setSelectedIds(selectedIds.filter((item) => item !== id));
      return;
    }
    if (selectedIds.length >= 3) { onNotify('Choose up to three products at a time. Remove one to add another.'); return; }
    setSelectedIds([...selectedIds, id]);
  }
  const winner = ranked[0];
  return <article className="panel product-comparison"><div className="compare-title"><div><span className="workflow-kicker">PRODUCT WORKSPACE</span><h2>Compare products</h2><p>Select two or three products. The table and recommendation update when you change the ranking.</p></div><span className="workflow-progress">{selectedIds.length} OF 3 SELECTED</span></div><div className="compare-control-row"><span>RANK BY</span><div className="compare-metric-tabs" role="group" aria-label="Rank products by metric">{metrics.map((item) => <button key={item.id} className={metric === item.id ? 'metric-tab-active' : ''} aria-pressed={metric === item.id} onClick={() => setMetric(item.id)}>{item.label}</button>)}</div><button className="reset-products" onClick={() => {setSelectedIds(['p1','p2','p3']);setMetric('revenue');}}>Reset comparison</button></div><div className="product-pickers" aria-label="Choose products">{products.map((product) => <label key={product.id} className={`product-choice ${selectedIds.includes(product.id) ? 'product-choice-selected' : ''}`}><input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => toggleProduct(product.id)}/><span className={`product-thumb product-${product.color}`}><Package size={20}/></span><span className="product-info"><b>{product.name}</b><small>{product.category} · ${product.price}</small></span>{selectedIds.includes(product.id) && <Check size={15} className="product-check"/>}</label>)}</div><div className="recommendation-card"><span className="recommend-icon"><Sparkles size={17}/></span><div><span className="cause-label">TOP PICK · {metrics.find((item) => item.id === metric)?.label.toUpperCase()}</span><b>{winner?.name || 'Select products'}</b><small>{winner ? metric === 'returns' ? `Lowest return rate at ${winner.returns}%. Lower is better.` : metric === 'revenue' ? `Leading selected products with $${winner.revenue.toLocaleString()} in revenue.` : metric === 'conversion' ? `Highest conversion among selected products at ${winner.conversion}%.` : `Most units sold among selected products: ${winner.units}.` : 'Choose at least two products to compare.'}</small></div><span className="winner-value">{winner && (metric === 'revenue' ? `$${winner.revenue.toLocaleString()}` : metric === 'conversion' || metric === 'returns' ? `${winner[metric]}%` : winner.units)}</span></div><div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th>RANK</th><th>PRODUCT</th><th>PRICE</th><th>REVENUE</th><th>CONVERSION</th><th>RETURNS</th><th>UNITS SOLD</th></tr></thead><tbody>{ranked.map((product, index) => <tr key={product.id} className={index === 0 ? 'comparison-winner' : ''}><td><span className="rank-number">{index + 1}</span></td><td><b>{product.name}</b><small>{product.category}</small></td><td>${product.price}</td><td className={metric === 'revenue' ? 'rank-highlight' : ''}>${product.revenue.toLocaleString()}</td><td className={metric === 'conversion' ? 'rank-highlight' : ''}>{product.conversion}%</td><td className={metric === 'returns' ? 'rank-highlight' : ''}>{product.returns}%</td><td className={metric === 'units' ? 'rank-highlight' : ''}>{product.units}</td></tr>)}</tbody></table></div><div className="compare-note"><CircleHelp size={14}/><span>Recommendation uses the selected metric only. All product figures are illustrative sample data.</span></div></article>;
}
function ActivityItem({ icon: Icon, color, title, detail, time }) { return <div className="activity-item"><span className={`activity-icon ${color}`}><Icon size={14}/></span><span className="activity-copy"><b>{title}</b><small>{detail}</small></span><time>{time}</time></div>; }
function TimelineEvent({ time, title, detail, tone, last }) { return <div className={`timeline-event ${last ? 'timeline-last' : ''}`}><div className={`timeline-marker ${tone}`}><Circle size={9}/></div><div><time>{time}</time><b>{title}</b><p>{detail}</p></div></div>; }
function TransactionTable({ rows, selected, onSelect, urgent }) { return <div className="table-scroll"><table><thead><tr><th>TRANSACTION</th><th>AMOUNT</th><th>PAYMENT METHOD</th><th>DATE</th><th>STATUS</th><th/></tr></thead><tbody>{rows.map((item) => <tr key={item.id} className={`${selected === item.id ? 'row-selected' : ''} ${urgent && item.status === 'Failed' ? 'row-urgent' : ''}`} onClick={() => onSelect(item.id)}><td><div className="customer-cell"><span className={`customer-avatar ${item.color}`}>{item.initials}</span><span><b>{item.customer}</b><small>{item.id}</small></span></div></td><td className="amount-cell">{item.amount}</td><td className="method-cell">{item.method}</td><td className="time-cell">{item.time}</td><td><span className={`status-pill status-${item.status.toLowerCase().replaceAll(' ', '-')}`}><i/>{item.status}</span></td><td><button className="row-more" aria-label={`Open ${item.id}`} onClick={(event) => {event.stopPropagation();onSelect(item.id)}}><Open size={14}/></button></td></tr>)}</tbody></table>{!rows.length && <p className="empty-state">No transactions match that filter.</p>}</div>; }

export default App;

