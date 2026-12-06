import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { ArrowLeft, ArrowRight, ArrowUpRight, FileSpreadsheet, Upload, Moon, Sun, Bell, BarChart3, CalendarDays, CheckCircle2, CreditCard, Database, Download, Eye, EyeOff, Layers, LockKeyhole, Mail, Menu, Plus, Search, ShieldCheck, Sparkles, TrendingUp, Users, Workflow, X, XCircle, AlertTriangle, Clock, IndianRupee, Zap, House, Settings, CircleHelp, Crown } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const examples = [
  'Find failed transactions today and summarize the main reasons.',
  'Generate a sales report for last month.',
  'Show pending orders above ₹5,000.'
];

function AuthScreen({ onContinue }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => {
    try { return localStorage.getItem('webintentos_saved_email') || ''; } catch { return ''; }
  });
  const [rememberEmail, setRememberEmail] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }
    if (password.length < 8) { setError('Password must contain at least 8 characters.'); return; }
    if (mode === 'register' && name.trim().length < 2) { setError('Please enter your full name.'); return; }
    setSubmitting(true);
    try {
      const response = await fetch(API_BASE + '/api/auth/' + (mode === 'register' ? 'register' : 'login'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Authentication failed.');
      try { if (rememberEmail) localStorage.setItem('webintentos_saved_email', email.trim()); else localStorage.removeItem('webintentos_saved_email'); } catch {}
      onContinue(data.user, data.token);
    } catch (requestError) { setError(requestError.message || 'Unable to connect to the authentication server.'); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand"><span className="brand-mark">W</span><span>WebIntent<span className="brand-blue">OS</span></span></div>
        <div className="visual-copy">
          <span className="visual-tag"><Sparkles size={14}/> INTENT-BASED WORK AUTOMATION</span>
          <h1>Turn your intent<br/>into <span>action.</span></h1>
          <p>One clear objective. A smarter workflow. Built with safety at every step.</p>
          <div className="visual-workflow">
            <div className="visual-node"><span className="node-icon"><Mail size={17}/></span><div><b>Understand your request</b><small>Natural language intent</small></div><CheckCircle2 size={17}/></div>
            <div className="node-line"/>
            <div className="visual-node"><span className="node-icon"><Workflow size={17}/></span><div><b>Plan the workflow</b><small>Structured action sequence</small></div><CheckCircle2 size={17}/></div>
            <div className="node-line"/>
            <div className="visual-node"><span className="node-icon"><ShieldCheck size={17}/></span><div><b>Review permissions</b><small>Safety-first execution</small></div><span className="secure-label">SECURE</span></div>
          </div>
        </div>
        <div className="visual-footer">© 2026 WebIntentOS <span>Built for better workflows</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-mobile-brand"><span className="brand-mark">W</span><b>WebIntent<span className="brand-blue">OS</span></b></div>
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-icon"><LockKeyhole size={20}/></span>
            <p className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p>
            <h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
            <p>{mode === 'login' ? 'Enter your details to access your workspace.' : 'Set up your workspace and start building workflows.'}</p>
          </div>

          <div className="auth-tabs">
            <button type="button" className={mode === 'login' ? 'selected' : ''} onClick={() => {setMode('login');setError('');}}>Sign in</button>
            <button type="button" className={mode === 'register' ? 'selected' : ''} onClick={() => {setMode('register');setError('');}}>Create account</button>
          </div>

          <form className="auth-form" onSubmit={submit} autoComplete="on">
            {mode === 'register' && <label>Full name<div className="auth-input"><input name="name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" required/><span className="input-symbol">✦</span></div></label>}
            <label>Email address<div className="auth-input"><Mail size={17}/><input name="username" autoComplete="username" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div></label>
            <label>Password<div className="auth-input"><LockKeyhole size={17}/><input name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" minLength={8} required/><button className="password-toggle" type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
            {mode === 'login' && <label className="remember-email"><input type="checkbox" checked={rememberEmail} onChange={e=>setRememberEmail(e.target.checked)}/> <span>Remember my email on this device</span></label>}
            {mode === 'register' && <label>Confirm password<div className="auth-input"><LockKeyhole size={17}/><input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required/></div></label>}
            {error && <p className="auth-error">{error}</p>}
            <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in to workspace' : 'Create account'} {!submitting && <ArrowRight size={17}/>}</button>
          </form>
          <p className="auth-switch">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button type="button" onClick={()=>{setMode(mode === 'login' ? 'register' : 'login');setError('');}}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
          <div className="auth-notice"><ShieldCheck size={15}/><span>Secure account authentication · Passwords are hashed on the server.</span></div>
        </div>
        <p className="auth-panel-footer">By continuing, you agree to use WebIntentOS responsibly.</p>
      </section>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [command,setCommand] = useState('');
  const [assistantReply,setAssistantReply] = useState(null);
  const [assistantError,setAssistantError] = useState('');
  const [assistantSearch,setAssistantSearch] = useState('');
  const [assistantConversations,setAssistantConversations] = useState([]);
  const [assistantWritingStyle,setAssistantWritingStyle] = useState('Professional');
  const [assistantAttachment,setAssistantAttachment] = useState(null);
  const [assistantModel,setAssistantModel] = useState('WebIntentOS Planner · Preview');

  const [result,setResult] = useState(null);
  const [dataResults,setDataResults] = useState(null);
  const [paymentSearch,setPaymentSearch] = useState('');
  const [paymentPeriod,setPaymentPeriod] = useState('3');
  const [uploadHeaders,setUploadHeaders] = useState([]);
  const [uploadRows,setUploadRows] = useState([]);
  const [uploadMapping,setUploadMapping] = useState({});
  const [uploadedDataset,setUploadedDataset] = useState(null);
  const [uploadError,setUploadError] = useState('');
  const [uploadName,setUploadName] = useState('');
  const [loading,setLoading] = useState(false);
  const [page,setPage] = useState('overview');
  const [pageHistory,setPageHistory] = useState([]);
  const [workflows,setWorkflows] = useState([]);
  const [activity,setActivity] = useState([]);
  const [sidebarOpen,setSidebarOpen] = useState(false);
  const [profileOpen,setProfileOpen] = useState(false);
  const [notificationsOpen,setNotificationsOpen] = useState(false);
  const [consoleOpen,setConsoleOpen] = useState(false);
  const [darkMode,setDarkMode] = useState(() => window.localStorage.getItem('webintentos-theme') === 'dark');

  useEffect(() => {
    window.localStorage.setItem('webintentos-theme', darkMode ? 'dark' : 'light');
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  useEffect(() => {
    if (result || dataResults) {
      requestAnimationFrame(() => document.getElementById('search-results')?.scrollIntoView({behavior:'smooth',block:'start'}));
    }
  }, [result,dataResults]);

  const uploadFields = [
    {key:'id',label:'Transaction ID',aliases:['transaction id','payment id','id','txn id','order id']},
    {key:'customer',label:'Customer',aliases:['customer','customer name','name','payer','buyer']},
    {key:'email',label:'Email',aliases:['email','customer email','payer email']},
    {key:'amount',label:'Amount',aliases:['amount','transaction amount','payment amount','total','value']},
    {key:'status',label:'Payment Status',aliases:['status','payment status','transaction status','payment state']},
    {key:'method',label:'Payment Method',aliases:['method','payment method','mode','channel']},
    {key:'provider',label:'Provider',aliases:['provider','gateway','payment gateway']},
    {key:'reason',label:'Failure Reason',aliases:['reason','failure reason','error','error message','description']},
    {key:'createdAt',label:'Date / Time',aliases:['date','created at','timestamp','transaction date','payment date']}
  ];

  function autoMapColumns(headers) {
    const normalized = headers.map(h=>String(h).trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\\s+/g,' '));
    return Object.fromEntries(uploadFields.map(field=>{
      const index = normalized.findIndex(h=>field.aliases.includes(h) || field.aliases.some(alias=>h.includes(alias)));
      return [field.key,index>=0?headers[index]:''];
    }));
  }

  async function handleUploadFile(file) {
    setUploadError(''); setUploadedDataset(null);
    if (!file) return;
    const ext=file.name.split('.').pop().toLowerCase();
    if (!['csv','xlsx','xls'].includes(ext)) {setUploadError('Please upload a CSV or Excel file (.csv, .xlsx, .xls).');return;}
    try {
      const buffer=await file.arrayBuffer();
      const workbook=XLSX.read(buffer,{type:'array',cellDates:true});
      const sheet=workbook.Sheets[workbook.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(sheet,{defval:'',raw:false});
      if (!rows.length) {setUploadError('The selected file has no data rows.');return;}
      const headers=Object.keys(rows[0]);
      setUploadHeaders(headers); setUploadRows(rows); setUploadMapping(autoMapColumns(headers)); setUploadName(file.name);
    } catch(e) {setUploadError('Could not read this file. Check that it is a valid CSV or Excel workbook.');}
  }

  function applyUploadMapping() {
    const missing=['amount','status'].filter(key=>!uploadMapping[key]);
    if (missing.length) {setUploadError('Map the required columns: Amount and Payment Status.');return;}
    const errors=[];
    const records=uploadRows.map((row,index)=>{
      const read=key=>uploadMapping[key]?row[uploadMapping[key]]:'';
      const amount=Number(String(read('amount')).replace(/[₹,$]/g,'').replace(/\\s/g,'').replace(/,/g,''));
      const rawStatus=String(read('status')).trim().toLowerCase();
      const statusMap={success:'Successful',successful:'Successful',paid:'Successful',completed:'Successful',failed:'Failed',failure:'Failed',declined:'Failed',pending:'Pending',processing:'Pending',refunded:'Refunded',refund:'Refunded',cancelled:'Cancelled',canceled:'Cancelled'};
      const status=statusMap[rawStatus];
      if (!Number.isFinite(amount) || amount<0) errors.push(`Row ${index+2}: invalid amount`);
      if (!status) errors.push(`Row ${index+2}: unsupported status "${rawStatus || 'blank'}"`);
      const rawDate=read('createdAt');
      const parsedDate=rawDate?new Date(rawDate):new Date();
      return {id:String(read('id')||`UPLOAD-${index+1}`),customer:String(read('customer')||'Unknown customer'),email:String(read('email')||''),amount:Number.isFinite(amount)?amount:0,status:status||'Unknown',method:String(read('method')||'Not specified'),provider:String(read('provider')||'Not specified'),reason:String(read('reason')||(status==='Failed'?'Not provided':'—')),reference:'',createdAt:Number.isNaN(parsedDate.getTime())?new Date().toISOString():parsedDate.toISOString()};
    });
    if (errors.length) {setUploadError(`${errors.length} validation issue(s). ${errors.slice(0,3).join(' · ')}`);return;}
    if (!records.length) {setUploadError('No valid records found.');return;}
    setUploadedDataset({name:uploadName,records,importedAt:new Date().toISOString()});
    setUploadError('');
  }

  function navigate(nextPage) {
    if (nextPage !== page) setPageHistory(prev => [...prev, page]);
    setPage(nextPage);
    setResult(null);
    setDataResults(null);
  }


  function goBack() {
    if (!pageHistory.length) {
      navigate('command');
      return;
    }
    const previousPage = pageHistory[pageHistory.length - 1];
    setPageHistory(prev => prev.slice(0, -1));
    setPage(previousPage);
    setResult(null);
    setDataResults(null);
    setSidebarOpen(false);
    setProfileOpen(false);
    setNotificationsOpen(false);
  }

  async function preview(value=command) {
    if (!value.trim() || loading) return;
    setCommand(value); setLoading(true); setResult(null); setDataResults(null);
    const startedAt = new Date();
    try {
      const r = await fetch(API_BASE + '/api/workflows/preview', {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer ' + (localStorage.getItem('webintentos-auth-token') || '')}, body:JSON.stringify({command:value})
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Request failed');
      const workflow = data.workflow;
      setResult({...workflow, intent:data.intent});
      setDataResults(data.results || null);
      setWorkflows(prev => [{...workflow, id:Date.now(), command:value, createdAt:startedAt.toLocaleString()}, ...prev]);
      setActivity(prev => [{id:Date.now(), title:workflow?.title || 'Workflow preview', command:value, status:'Preview created', createdAt:startedAt.toLocaleString()}, ...prev]);
      return data;
    } catch(e) {
      setResult({error:e.message});
      setActivity(prev => [{id:Date.now(), title:'Workflow preview failed', command:value, status:e.message, createdAt:startedAt.toLocaleString()}, ...prev]);
      return {error:e.message};
    } finally { setLoading(false); }
  }

  async function runAssistantQuestion(question) {
    const paymentIntentPattern = /\b(payment|payments|transaction|transactions|txn|pending|successful|success|failed|failure|refunded|refund|cancelled|canceled|paid|declined|processing|awaiting)\b/i;
    if (!paymentIntentPattern.test(question)) {
      const reply = {question, error: "Didn't match a payment-related request. Please ask about pending, successful, failed, refunded, cancelled or all transactions."};
      setAssistantReply(reply);
      setAssistantConversations(prev => [{id:Date.now(), title:question, reply}, ...prev]);
      return reply;
    }
    if (!assistantAttachment || !/\.(csv|xlsx|xls)$/i.test(assistantAttachment.name)) {
      const reply = {question, error: "Please attach a payment CSV or Excel file before requesting transaction results."};
      setAssistantReply(reply);
      return reply;
    }
    if (assistantAttachment && /\.(csv|xlsx|xls)$/i.test(assistantAttachment.name)) {
      setLoading(true);
      try {
        const buffer = await assistantAttachment.arrayBuffer();
        const workbook = XLSX.read(buffer, {type:'array', cellDates:true});
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, {defval:'', raw:false});
        if (!rows.length) throw new Error('The attached file has no transaction rows.');
        const headers = Object.keys(rows[0]);
        const normalized = headers.map(h=>String(h).trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' '));
        const findColumn = aliases => {
          const index = normalized.findIndex(h=>aliases.some(alias=>h===alias || h.includes(alias)));
          return index >= 0 ? headers[index] : '';
        };
        const columns = {
          id:findColumn(['transaction id','payment id','txn id','order id','id']),
          customer:findColumn(['customer name','customer','payer','buyer','name']),
          email:findColumn(['customer email','payer email','email']),
          amount:findColumn(['transaction amount','payment amount','amount','total','value']),
          status:findColumn(['payment status','transaction status','payment state','status']),
          method:findColumn(['payment method','method','mode','channel']),
          date:findColumn(['created at','transaction date','payment date','date','timestamp'])
        };
        if (!columns.amount || !columns.status) throw new Error('CSV must contain Amount and Status columns. Please check the column headings.');
        const statusMap = {success:'Successful',successful:'Successful',paid:'Successful',completed:'Successful',complete:'Successful',failed:'Failed',failure:'Failed',declined:'Failed',pending:'Pending',processing:'Pending',awaiting:'Pending',refunded:'Refunded',refund:'Refunded',cancelled:'Cancelled',canceled:'Cancelled'};
        const records = rows.map((row,index)=>{
          const rawAmount = String(row[columns.amount] ?? '').replace(/[₹,$\s]/g,'').replace(/,/g,'');
          const amount = Number(rawAmount);
          const rawStatus = String(row[columns.status] ?? '').trim().toLowerCase();
          return {
            id:String(columns.id ? row[columns.id] : `ROW-${index+1}`),
            customer:String(columns.customer ? row[columns.customer] : 'Customer name not provided'),
            email:String(columns.email ? row[columns.email] : ''),
            amount,
            status:statusMap[rawStatus] || rawStatus,
            method:String(columns.method ? row[columns.method] : '—'),
            createdAt:String(columns.date ? row[columns.date] : '—')
          };
        }).filter(r=>Number.isFinite(r.amount) && r.status);
        if (!records.length) throw new Error('No valid payment rows found. Check Amount and Status values in the CSV.');
        const q = question.toLowerCase();
        let selectedStatus = 'All';
        if (/\b(pending|processing|awaiting)\b/.test(q)) selectedStatus='Pending';
        else if (/\b(success|successful|paid|completed)\b/.test(q)) selectedStatus='Successful';
        else if (/\b(failed|failure|declined)\b/.test(q)) selectedStatus='Failed';
        else if (/\b(refunded|refund)\b/.test(q)) selectedStatus='Refunded';
        else if (/\b(cancelled|canceled)\b/.test(q)) selectedStatus='Cancelled';
        const matching = records.filter(r=>selectedStatus==='All' || r.status.toLowerCase()===selectedStatus.toLowerCase());
        const moneyTotal = list=>list.reduce((sum,r)=>sum+r.amount,0);
        const statusBreakdown = Object.entries(records.reduce((acc,r)=>{acc[r.status]=(acc[r.status]||0)+1;return acc;},{})).map(([status,count])=>({status,count,amount:moneyTotal(records.filter(r=>r.status===status))}));
        const reply = {
          question,
          summary:`Filtered ${matching.length} ${selectedStatus==='All'?'transaction':selectedStatus.toLowerCase()+' payment'} records from ${records.length} rows in ${assistantAttachment.name}. All totals are calculated from the uploaded file.`,
          results:{source:assistantAttachment.name,selectedStatus,totalCount:matching.length,totalAmount:moneyTotal(matching),allCount:records.length,allAmount:moneyTotal(records),statusBreakdown,records:matching},
          style:assistantWritingStyle,
          attachment:assistantAttachment.name
        };
        setAssistantReply(reply);
        setAssistantConversations(prev=>[{id:Date.now(),title:question,reply},...prev]);
        return reply;
      } catch(error) {
        const reply={question,error:error.message,attachment:assistantAttachment.name};
        setAssistantReply(reply);
        return reply;
      } finally { setLoading(false); }
    }
    const data = await preview(question);
    const reply={question,...(data||{error:'No response received.'}),style:assistantWritingStyle,attachment:assistantAttachment?.name};
    setAssistantReply(reply);
    setAssistantConversations(prev=>[{id:Date.now(),title:question,reply},...prev]);
    return reply;
  }

  const pageTitles = {overview:'Overview',command:'Command Center',workflows:'Workflow Automation',payments:'Transactions',analytics:'Payment Analytics',failures:'Failure Intelligence',ai:'AI Assistant',revenue:'Revenue Insights',reconciliation:'Reconciliation',integrations:'Integrations',reports:'Reports',security:'Settings',activity:'Activity History',guide:'How it works'};
  const pageTitle = pageTitles[page] || 'Workspace';

  return (
    <div className={`app ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'} ${darkMode ? 'theme-dark' : 'theme-light'}`}>
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={()=>setSidebarOpen(false)}/>}
      <aside className="sidebar">
        <div className="logo"><span>W</span> WebIntent<span className="violet">OS</span></div>
        <div className="sidebar-brand-copy"><small>AI Workflow Platform</small></div>
        <button type="button" className={`nav ${page === 'overview' ? 'active' : ''}`} onClick={()=>{navigate('overview');setSidebarOpen(false);}}><span><i><House size={19}/></i>Overview</span></button>
        <button type="button" className={`nav ${page === 'command' ? 'active' : ''}`} onClick={()=>{navigate('command');setSidebarOpen(false);}}><span><i><House size={19}/></i>Command Center</span></button>
        <button type="button" className={`nav ${page === 'payments' ? 'active' : ''}`} onClick={()=>{navigate('payments');setSidebarOpen(false);}}><span><i><CreditCard size={19}/></i>Transactions</span></button>
        <button type="button" className={`nav ${page === 'analytics' ? 'active' : ''}`} onClick={()=>{navigate('analytics');setSidebarOpen(false);}}><span><i><BarChart3 size={19}/></i>Payment Analytics</span></button>
        <button type="button" className={`nav ${page === 'failures' ? 'active' : ''}`} onClick={()=>{navigate('failures');setSidebarOpen(false);}}><span><i><AlertTriangle size={19}/></i>Failure Intelligence</span></button>
        <button type="button" className={`nav ${page === 'ai' ? 'active' : ''}`} onClick={()=>{navigate('ai');setSidebarOpen(false);}}><span><i><Sparkles size={19}/></i>AI Assistant</span></button>
        <button type="button" className={`nav ${page === 'workflows' ? 'active' : ''}`} onClick={()=>{navigate('workflows');setSidebarOpen(false);}}><span><i><Workflow size={19}/></i>Workflow Automation</span><small>{workflows.length}</small></button>
        <button type="button" className={`nav ${page === 'revenue' ? 'active' : ''}`} onClick={()=>{navigate('revenue');setSidebarOpen(false);}}><span><i><TrendingUp size={19}/></i>Revenue Insights</span></button>
        <button type="button" className={`nav ${page === 'reconciliation' ? 'active' : ''}`} onClick={()=>{navigate('reconciliation');setSidebarOpen(false);}}><span><i><Layers size={19}/></i>Reconciliation</span></button>
        <button type="button" className={`nav ${page === 'integrations' ? 'active' : ''}`} onClick={()=>{navigate('integrations');setSidebarOpen(false);}}><span><i><Database size={19}/></i>Integrations</span></button>
        <button type="button" className={`nav ${page === 'reports' ? 'active' : ''}`} onClick={()=>{navigate('reports');setSidebarOpen(false);}}><span><i><Download size={19}/></i>Reports</span></button>
        <div className="sidebar-divider"/>
        <button type="button" className={`nav ${page === 'security' ? 'active' : ''}`} onClick={()=>{navigate('security');setSidebarOpen(false);}}><span><i><Settings size={19}/></i>Settings</span></button>
        <div className="side-bottom upgrade-card">
          <span className="upgrade-crown"><Crown size={20}/></span>
          <h3>Upgrade to Pro</h3>
          <p>Unlock advanced workflows, more actions, and AI insights.</p>
          <button type="button" className="upgrade-button" onClick={()=>window.alert('Pro upgrade is not available in this demo yet.')}>Upgrade Now <ArrowRight size={16}/></button>
          <button type="button" className="sidebar-signout" onClick={onLogout}>Sign out · {user}</button>
        </div>
      </aside>
      <main>
        <header className="workspace-header" style={{background:"#eafbf1",color:"#17324d",minHeight:"96px",height:"auto",overflow:"visible",borderBottom:"1px solid #cfe9dc",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 28px",boxSizing:"border-box"}}>
          <div className="header-left">
            <div className="header-brand-toggle">
              <button type="button" className="sidebar-toggle" onClick={()=>setSidebarOpen(v=>!v)} aria-label={sidebarOpen?'Close sidebar':'Open sidebar'} title={sidebarOpen?'Close sidebar':'Open sidebar'}>{sidebarOpen?<X size={19}/>:<Menu size={19}/>}</button>
              <div className="header-brand" style={{color:"#17324d",opacity:1,visibility:"visible",fontSize:"15px",fontWeight:850,display:"flex",alignItems:"center",gap:"8px"}}><span className="header-brand-mark">W</span><span style={{color:"#17324d",opacity:1,visibility:"visible"}}>WebIntent<strong style={{color:"#2869d8"}}>OS</strong></span></div>
            </div>
            <span className="breadcrumb" style={{display:"flex",alignItems:"center",gap:"12px",color:"#29445f",opacity:1,visibility:"visible",fontSize:"13px",fontWeight:800}}><b style={{color:"#29445f",opacity:1,visibility:"visible"}}>Workspace</b><span className="breadcrumb-separator" style={{color:"#527d9c"}}>›</span><b className="breadcrumb-current" style={{color:"#142b45",opacity:1,visibility:"visible",fontWeight:900}}>{pageTitle}</b></span>
          </div>
          <div className="header-actions">
            <div className="header-notification-wrap">
              <button type="button" className={`header-icon-button ${notificationsOpen?'is-open':''}`} aria-label="Notifications" onClick={()=>{setNotificationsOpen(v=>!v);setProfileOpen(false);}}><span className="notification-dot"/><Bell size={19}/></button>
              {notificationsOpen && <div className="header-popover notification-popover"><b>Notifications</b><p><span className="popover-status-dot"/> Workspace API is running locally.</p><p><ShieldCheck size={14}/> Workflow previews require review before execution.</p><small>No new alerts</small></div>}
            </div>
            <button type="button" className="theme-toggle" onClick={()=>setDarkMode(v=>!v)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
              {darkMode ? <Sun size={18}/> : <Moon size={18}/>}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>
            <span className="header-online-indicator" title="Local demo environment is active"/>
            <div className="profile-wrap">
              <button type="button" className={`profile-trigger ${profileOpen?'is-open':''}`} onClick={()=>{setProfileOpen(v=>!v);setNotificationsOpen(false);}}>
                <span className="profile-avatar">{(user||'W').trim().charAt(0).toUpperCase()}</span>
                <span className="profile-copy" style={{display:"flex",flexDirection:"column",gap:"4px",opacity:1,visibility:"visible"}}><b style={{display:"block",color:"#17324d",fontSize:"12px",fontWeight:850,opacity:1,visibility:"visible"}}>{user}</b><small style={{display:"block",color:"#526b83",fontSize:"10px",fontWeight:700,opacity:1,visibility:"visible"}}>Workspace Admin</small></span>
                <span className="profile-chevron" style={{color:"#29445f",opacity:1}}>⌄</span>
              </button>
              {profileOpen && <div className="header-popover profile-popover"><div className="profile-popover-user"><span className="profile-avatar">{(user||'W').trim().charAt(0).toUpperCase()}</span><span><b>{user}</b><small>Workspace Admin</small></span></div><button type="button" onClick={()=>{setProfileOpen(false);navigate('security');}}>Security & permissions</button><button type="button" onClick={onLogout}>Sign out <ArrowRight size={14}/></button></div>}
            </div>
            <button type="button" className="open-console-button" style={{display:"flex",alignItems:"center",justifyContent:"space-between",minWidth:"180px",minHeight:"44px",color:"#ffffff",background:"linear-gradient(110deg,#347df1,#5148ed 55%,#702de1)",fontSize:"12px",fontWeight:850,opacity:1,visibility:"visible"}} onClick={()=>{setConsoleOpen(true);setProfileOpen(false);setNotificationsOpen(false);}}>Open Console <ArrowRight size={18}/></button>
          </div>
        </header>
        <section className="content">
          {pageHistory.length > 0 && <div className="section-backbar"><button type="button" className="section-back-button" onClick={goBack}><ArrowLeft size={17}/> <span>Back</span></button><span className="section-back-context">Back to previous section</span></div>}
          {page === 'overview' && <section className="overview-dashboard">
            <div className="overview-welcome">
              <span className="overview-eyebrow">WEBINTENT OS · PAYMENT OPERATIONS</span>
              <h1>Good Morning, Admin</h1>
              <p>Here's what's happening with your payments today.</p>
              <span className="overview-demo-tag">ILLUSTRATIVE DEMO METRICS · NOT LIVE PAYMENT DATA</span>
            </div>
            <div className="overview-section-heading"><div><span>PERFORMANCE SNAPSHOT</span><h2>Key performance indicators</h2></div><span className="overview-period">Today</span></div>
            <div className="overview-kpi-grid">
              <article className="overview-kpi kpi-transactions"><span className="overview-kpi-label">Total Transactions</span><strong>12,450</strong><small><TrendingUp size={16}/> +12.5%</small></article>
              <article className="overview-kpi kpi-failed"><span className="overview-kpi-label">Failed Payments</span><strong>384</strong><small><TrendingUp size={16}/> +4.2%</small></article>
              <article className="overview-kpi kpi-success"><span className="overview-kpi-label">Success Rate</span><strong>96.9%</strong><small><TrendingUp size={16}/> +2.1%</small></article>
              <article className="overview-kpi kpi-risk"><span className="overview-kpi-label">Revenue at Risk</span><strong>₹42.5K</strong><small>Estimated</small></article>
            </div>
          </section>}
          {page === 'command' && <>
            <section className="command-landing">
              <div className="command-hero">
                <span className="hero-kicker"><Sparkles size={14}/> YOUR INTELLIGENT WORKFLOW ASSISTANT</span>
                <h1>Your AI-powered workflow assistant,<br/><span>ready to get things done.</span></h1>
                <p>Describe a goal, build a workflow, and understand every step before action is taken.</p>
              </div>
              <div className="composer-stage">
                <section className="composer">
                  <div className="composer-stage-heading">
                    <Sparkles size={19}/>
                    <h2>What are we doing today?</h2>
                    <p>Describe a workflow your team runs. WebIntentOS turns your intent into a reviewable plan.</p>
                  </div>
                  <div className="composer-input-wrap">
                    <textarea aria-label="Describe your objective" value={command} onChange={e=>setCommand(e.target.value)} placeholder="Tell WebIntentOS what you want to accomplish..." />
                    <button type="button" className="composer-add" title="Focus prompt" onClick={()=>document.querySelector('.composer textarea')?.focus()}><Plus size={17}/></button>
                    <button type="button" className="composer-send" onClick={()=>preview()} disabled={!command.trim()||loading} aria-label="Build workflow">{loading?'…':<ArrowRight size={18}/>}</button>
                  </div>
                  <div className="composer-action-chips">
                    <button type="button" onClick={()=>setCommand('Create an agent to review payment activity and summarize key findings.')}><Sparkles size={13}/> Create Agent</button>
                    <button type="button" onClick={()=>setCommand('Create an approved workflow action for payment analysis.')}><Zap size={13}/> Create Action</button>
                    <button type="button" onClick={()=>setCommand('Show the available workflow actions and their parameters.')}><Eye size={13}/> Show calls</button>
                    <button type="button" onClick={()=>setCommand('Create a knowledge base from the uploaded business documents.')}><Database size={13}/> Create Knowledge Base</button>
                    <button type="button" onClick={()=>setCommand('Create a safe workflow simulation for payment analysis.')}><Layers size={13}/> Create simulation</button>
                    <button type="button" onClick={()=>preview('Run a safe simulation of the failed payment analysis workflow.')}><ArrowRight size={13}/> Run Simulation</button>
                  </div>
                  <div className="composer-bottom"><span>Intent mode · Workflow planner</span><span>{command.length}/2000 characters</span></div>
                </section>
              </div>
              <div className="starter-grid">
                <button className="starter-card" onClick={()=>preview('Explore the database schema and identify key table relationships.')}><Search size={18}/><b>Explore schema</b><p>Browse tables and relationships in your data sources</p><span>Explore data <ArrowUpRight size={13}/></span></button>
                <button className="starter-card" onClick={()=>preview('Generate a monthly revenue report and chart the trends.')}><BarChart3 size={18}/><b>Revenue insights</b><p>Create a report showing monthly revenue trends</p><span>Build report <ArrowUpRight size={13}/></span></button>
                <button className="starter-card" onClick={()=>preview('Create a customer segmentation analysis based on purchase behavior.')}><Users size={18}/><b>Segment customers</b><p>Plan a customer segmentation analysis workflow</p><span>Build segment <ArrowUpRight size={13}/></span></button>
                <button className="starter-card" onClick={()=>preview('Find the top customers by total purchase value.')}><Database size={18}/><b>Top customers</b><p>Identify high-value customers from sales data</p><span>Find customers <ArrowUpRight size={13}/></span></button>
              </div>
              <section className="recent-prompts">
                <div className="recent-prompts-heading"><h2><Clock size={17}/> Recent prompts</h2><button type="button" onClick={()=>navigate('activity')}>View all <ArrowRight size={14}/></button></div>
                <div className="recent-prompts-grid">
                  <button type="button" onClick={()=>preview('Show failed payments of last 3 days')}><BarChart3 size={17}/>Show failed payments of last 3 days</button>
                  <button type="button" onClick={()=>preview('Get top 10 customers by revenue')}><Users size={17}/>Get top 10 customers by revenue</button>
                  <button type="button" onClick={()=>preview('Create a monthly sales report')}><Layers size={17}/>Create a monthly sales report</button>
                </div>
              </section>
              <div className="landing-footnote"><span className="online-dot"/> AI Assistant Online <i/> <Zap size={15}/> Workflow Execution (Preview) <i/> <ShieldCheck size={15}/> Secure & Private</div>
            </section>
            {result && <section className="result"><div className="result-head"><div><p className="eyebrow">WORKFLOW PREVIEW</p><h2>{result.error?'Service unavailable':result.title}</h2></div><span className="pill">{result.error?'Not connected':'Preview only'}</span></div>{result.error?<p>{result.error}. Start the backend and retry.</p>:<><p className="muted">{result.summary}</p>{result.intent && <div className="intent-interpretation" style={{margin:"18px 0",padding:"18px",border:"1px solid #8bb8f5",borderRadius:"14px",background:"rgba(59,130,246,.07)"}}><div className="intent-interpretation-heading" style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"12px",marginBottom:"14px"}}><span className="eyebrow">UNDERSTOOD INTENT</span><strong>{Math.round(result.intent.confidence*100)}% confidence</strong></div><div className="intent-fields" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:"10px"}}><span style={{display:"grid",gap:"5px",padding:"10px",borderRadius:"9px",background:"rgba(59,130,246,.09)"}}><small>DOMAIN</small><b>{result.intent.domain}</b></span><span style={{display:"grid",gap:"5px",padding:"10px",borderRadius:"9px",background:"rgba(59,130,246,.09)"}}><small>ACTION</small><b>{result.intent.action}</b></span><span style={{display:"grid",gap:"5px",padding:"10px",borderRadius:"9px",background:"rgba(59,130,246,.09)"}}><small>EXPECTED OUTCOME</small><b>{result.intent.expectedOutcome || "Needs clarification"}</b></span></div><div className="intent-filters" style={{display:"flex",flexWrap:"wrap",gap:"8px",alignItems:"center",marginTop:"14px"}}><b>Detected filters</b><span>Status: {result.intent.filters.status || "Any"}</span><span>Date: {result.intent.filters.dateRange || "Not specified"}</span><span>Minimum: {result.intent.filters.minAmount == null ? "—" : "₹"+result.intent.filters.minAmount.toLocaleString("en-IN")}</span><span>Maximum: {result.intent.filters.maxAmount == null ? "—" : "₹"+result.intent.filters.maxAmount.toLocaleString("en-IN")}</span></div>{result.intent.needsClarification && <p className="safe">{result.intent.clarificationQuestion}</p>}</div>}{result.actions?.map((a,i)=><div className="action" key={a.id}><span>{i+1}</span><div><b>{a.label}</b><small>{a.description}</small></div><em>Planned</em></div>)}<p className="safe">🛡️ Preview only — no business data has been changed.</p></>}</section>}
            {dataResults && (() => {
              const visiblePayments = dataResults.records.filter(record => {
                const q = paymentSearch.trim().toLowerCase();
                const matchesSearch = !q || [record.id,record.customer,record.email,String(record.amount),record.method,record.reason,record.reference].some(value=>String(value).toLowerCase().includes(q));
                const matchesPeriod = Date.now() - new Date(record.createdAt).getTime() <= Number(paymentPeriod) * 86400000;
                return matchesSearch && matchesPeriod;
              });
              const totalAmount = visiblePayments.reduce((sum,record)=>sum+record.amount,0);
              const exportPayments = () => {
                const headers=['Transaction ID','Reference','Customer','Email','Amount (INR)','Payment Method','Provider','Failure Reason','Date & Time','Status'];
                const rows=visiblePayments.map(r=>[r.id,r.reference,r.customer,r.email,r.amount,r.method,r.provider,r.reason,r.createdAt,r.status]);
                const csv=[headers,...rows].map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\\n');
                const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
                const link=document.createElement('a');link.href=url;link.download='webintentos-transactions.csv';link.click();URL.revokeObjectURL(url);
              };
              const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
              const failedCount=visiblePayments.filter(r=>r.status==='Failed').length;
              const failureRate=visiblePayments.length ? Math.round(failedCount/visiblePayments.length*100) : 0;
              return <section id="search-results" className={`transaction-dashboard status-${dataResults.selectedStatus.toLowerCase()}`}>
                <div className="transaction-toolbar">
                  <div className="transaction-title"><span className="transaction-title-icon"><CreditCard size={25}/></span><div><h2>{dataResults.title || 'Transaction Details'}</h2><p>Showing {visiblePayments.length} matching records</p></div></div>
                  <div className="transaction-controls">
                    <label className="transaction-search"><Search size={17}/><input value={paymentSearch} onChange={e=>setPaymentSearch(e.target.value)} placeholder="Search by ID, customer or amount..."/>{paymentSearch&&<button onClick={()=>setPaymentSearch('')} aria-label="Clear search"><X size={15}/></button>}</label>
                    <label className="period-select"><CalendarDays size={17}/><select value={paymentPeriod} onChange={e=>setPaymentPeriod(e.target.value)}><option value="1">Last 24 Hours</option><option value="3">Last 3 Days</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option></select></label>
                    <button className="export-payments" onClick={exportPayments}><Download size={17}/> Export</button>
                  </div>
                </div>
                <div className="transaction-kpis">
                  <article className="kpi-total"><span className="kpi-icon"><CreditCard size={22}/></span><div><small>Total Transactions</small><b>{visiblePayments.length}</b></div></article>
                  <article className="kpi-failed"><span className="kpi-icon"><XCircle size={23}/></span><div><small>Failed Transactions</small><b>{failedCount}</b></div></article>
                  <article className="kpi-amount"><span className="kpi-icon"><IndianRupee size={23}/></span><div><small>Total Amount</small><b>{money(totalAmount)}</b></div></article>
                  <article className="kpi-rate"><span className="kpi-icon"><TrendingUp size={22}/></span><div><small>Failure Rate</small><b>{failureRate}%</b></div></article>
                </div>
                <section className="payment-insights">
                  <div className="insights-heading"><div><span className="eyebrow">PAYMENT INTELLIGENCE</span><h3>Payment performance</h3><p>Revenue and transaction health for the selected records</p></div><span className="insights-live">● DEMO ANALYTICS</span></div>
                  <div className="insights-grid">
                    <article><small>Successful revenue</small><b>{money(visiblePayments.filter(r=>r.status==='Successful').reduce((sum,r)=>sum+r.amount,0))}</b><span className="insight-green">{visiblePayments.filter(r=>r.status==='Successful').length} successful payments</span></article>
                    <article><small>Pending value</small><b>{money(visiblePayments.filter(r=>r.status==='Pending').reduce((sum,r)=>sum+r.amount,0))}</b><span className="insight-amber">{visiblePayments.filter(r=>r.status==='Pending').length} awaiting confirmation</span></article>
                    <article><small>Refunded value</small><b>{money(visiblePayments.filter(r=>r.status==='Refunded').reduce((sum,r)=>sum+r.amount,0))}</b><span className="insight-violet">{visiblePayments.filter(r=>r.status==='Refunded').length} refunded payments</span></article>
                  </div>
                  <div className="status-breakdown">
                    <h4>Transaction status breakdown</h4>
                    {['Successful','Failed','Pending','Refunded','Cancelled'].map(status=>{const count=visiblePayments.filter(r=>r.status===status).length;const percent=visiblePayments.length?Math.round(count/visiblePayments.length*100):0;return <div className="status-breakdown-row" key={status}><span>{status}</span><div><i className={`bar-${status.toLowerCase()}`} style={{width:percent+'%'}}/></div><b>{count} <small>({percent}%)</small></b></div>;})}
                  </div>
                </section>
                {dataResults.isAnomalyAnalysis && (() => {
                  const anomaly = dataResults.anomalyAnalysis;
                  const moneyFmt=value=>money(value);
                  return <section className="anomaly-panel">
                    <div className="anomaly-heading"><div><span className="eyebrow">PAYMENT RISK MONITOR</span><h3>Unusual payment activity</h3><p>Pattern checks across the selected demo transaction window</p></div><span className="anomaly-ready"><Sparkles size={13}/> Scan complete</span></div>
                    <div className="anomaly-kpis"><article><small>Flagged records</small><b>{anomaly.totalFlagged}</b><span>Need review</span></article><article><small>Dataset median</small><b>{moneyFmt(anomaly.medianAmount)}</b><span>Reference amount</span></article><article><small>Pattern categories</small><b>{anomaly.summary.filter(item=>item.count>0).length}</b><span>With detections</span></article></div>
                    <div className="anomaly-summary">{anomaly.summary.map(item=><div key={item.label}><span>{item.label}</span><b>{item.count}</b></div>)}</div>
                    <div className="anomaly-list"><h4>Flagged transactions and patterns</h4>{anomaly.anomalies.length?anomaly.anomalies.map(item=><article key={item.paymentId}><div className="anomaly-record-head"><div><b>{item.paymentId}</b><small>{item.customer} · {item.provider}</small></div><strong className={item.severity==='Review'?'severity-review':'severity-watch'}>{item.severity}</strong></div><div className="anomaly-record-meta"><b>{moneyFmt(item.amount)}</b><span>{item.status}</span><span>{new Date(item.createdAt).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span></div>{item.signals.map(signal=><div className="anomaly-signal" key={signal.type}><AlertTriangle size={13}/><div><b>{signal.type}</b><p>{signal.detail}</p></div></div>)}</article>):<div className="anomaly-empty"><CheckCircle2 size={22}/><b>No unusual patterns detected</b><span>No records crossed the current demo detection rules.</span></div>}</div>
                    <p className="analysis-disclaimer"><ShieldCheck size={14}/> Rule-based anomaly flags from demo data only. These are review signals, not proof of fraud. Validate against real gateway and customer context.</p>
                  </section>;
                })()}
                {dataResults.isFailureAnalysis && (() => {
                  const failed = visiblePayments.filter(record=>record.status==='Failed');
                  const grouped = Object.values(failed.reduce((acc,record)=>{if(!acc[record.reason])acc[record.reason]={reason:record.reason,count:0,amount:0,methods:{}};acc[record.reason].count++;acc[record.reason].amount+=record.amount;acc[record.reason].methods[record.method]=(acc[record.reason].methods[record.method]||0)+1;return acc;},{})).sort((a,b)=>b.count-a.count);
                  const advice = {
                    'Insufficient funds':{priority:'Customer action',text:'Ask the customer to check their available balance or choose another payment method.',action:'Offer an alternate payment method'},
                    'Card declined by issuer':{priority:'Issuer review',text:'The card issuer declined the attempt. Ask the customer to contact their bank or use another card.',action:'Suggest another card or issuer confirmation'},
                    'Bank server unavailable':{priority:'Provider / bank',text:'Check bank and gateway availability. Retry only after the provider is healthy.',action:'Review provider health and retry later'},
                    'Incorrect CVV':{priority:'Customer action',text:'Ask the customer to re-enter their card security code securely.',action:'Prompt secure card-detail re-entry'},
                    'Payment timed out':{priority:'Technical review',text:'Inspect gateway latency and timeout logs to find where the payment request stalled.',action:'Review gateway latency and timeout settings'},
                    'Card expired':{priority:'Customer action',text:'Ask the customer to use an unexpired card or a different payment method.',action:'Request an updated payment method'}
                  };
                  return <section className="failure-analysis-panel">
                    <div className="failure-analysis-heading"><div><span className="eyebrow">AI-ASSISTED PAYMENT INTELLIGENCE</span><h3>Why payments are failing</h3><p>Patterns detected from the matching failed demo transactions</p></div><span className="analysis-chip"><Sparkles size={13}/> Analysis ready</span></div>
                    <div className="failure-summary-grid"><article><small>Failed transactions</small><b>{failed.length}</b><span>In selected period</span></article><article><small>Amount at risk</small><b>{money(failed.reduce((sum,r)=>sum+r.amount,0))}</b><span>Failed payment value</span></article><article><small>Top failure reason</small><b className="top-reason-value">{grouped[0]?.reason || 'No failures'}</b><span>{grouped[0]?.count || 0} matching transactions</span></article></div>
                    <div className="failure-analysis-columns">
                      <div className="failure-reasons-card"><h4>Most common failure reasons</h4>{grouped.length?grouped.map(item=><div className="failure-analysis-row" key={item.reason}><div className="failure-analysis-row-title"><b>{item.reason}</b><span>{item.count} · {money(item.amount)}</span></div><div className="failure-analysis-track"><i style={{width:(item.count/failed.length*100)+'%'}}/></div></div>):<p className="failure-empty">No failed payments found for this period.</p>}</div>
                      <div className="failure-advice-card"><h4>Recommended next steps</h4>{grouped.length?grouped.map(item=>{const tip=advice[item.reason]||{priority:'Investigation',text:'Review the gateway response and transaction logs for this failure reason.',action:'Investigate gateway response details'};return <article key={item.reason}><span className="advice-priority">{tip.priority}</span><b>{item.reason}</b><p>{tip.text}</p><small>Suggested action: {tip.action}</small></article>}):<p className="failure-empty">No recommendations needed.</p>}</div>
                    </div>
                    <p className="analysis-disclaimer"><ShieldCheck size={14}/> Recommendations are rule-based suggestions from demo records, not a live AI diagnosis. Verify gateway logs before taking action.</p>
                  </section>;
                })()}
                <div className="transaction-table-card">
                  <div className="transaction-table-wrap"><table className="transaction-table"><thead><tr><th><Layers size={14}/> Transaction</th><th><Users size={14}/> Customer</th><th><IndianRupee size={14}/> Amount</th><th><CreditCard size={14}/> Payment Method</th><th><AlertTriangle size={14}/> Failure Reason</th><th><Clock size={14}/> Date & Time</th><th><Layers size={14}/> Status</th></tr></thead>
                  <tbody>{visiblePayments.map(record=><tr key={record.id}><td><span className="transaction-id-bar"/><div><b>{record.id}</b><small>{record.reference}</small></div></td><td><div className="customer-cell"><span>{record.customer.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</span><div><b>{record.customer}</b><small>{record.email}</small></div></div></td><td><b className="transaction-amount">{money(record.amount)}</b></td><td><b>{record.method}</b><small>{record.provider}</small></td><td><span className="failure-reason">{record.reason}</span></td><td><span className="date-cell"><CalendarDays size={14}/>{new Date(record.createdAt).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})}</span></td><td><span className={`transaction-status-pill status-${record.status.toLowerCase()}`}>{record.status==='Failed'?<X size={13}/>:record.status==='Successful'?<CheckCircle2 size={13}/>:record.status==='Pending'?<Clock size={13}/>:record.status==='Refunded'?<IndianRupee size={13}/>:<XCircle size={13}/>} {record.status}</span></td></tr>)}</tbody></table>
                  {visiblePayments.length===0&&<div className="transaction-empty"><Search size={25}/><b>No matching transactions</b><span>Try another search term or expand the date range.</span></div>}
                  </div>
                </div>
                <div className="transaction-demo-note"><span><AlertTriangle size={16}/></span><p>These are sample records for the hackathon demo. Connect a real payment database to display live transactions.</p></div>
              </section>;
            })()}
            <section className="how"><p className="eyebrow">HOW IT WORKS</p><h2>From intent to outcome</h2><div className="grid">{[['01','✦','Understand intent','Identify the goal and required data'],['02','◇','Build workflow','Select the smallest valid action sequence'],['03','♧','Check permissions','Validate access before every action'],['04','✓','Execute and verify','Run approved tools and confirm results']].map(x=><article key={x[0]}><span className="num">{x[0]}</span><div className="ico">{x[1]}</div><h3>{x[2]}</h3><p>{x[3]}</p></article>)}</div></section>
            <section className="platform-section capability-section">
              <div className="section-heading"><p className="eyebrow">ONE INTERFACE · MANY OUTCOMES</p><h2>Less tab-hopping. More getting things done.</h2><p>WebIntentOS turns a plain-language objective into a structured plan that is easier to review, understand and act on.</p></div>
              <div className="capability-grid">
                <article className="capability-card"><span className="capability-icon">✧</span><h3>Speak naturally</h3><p>Describe the outcome you need instead of hunting through menus, filters and separate tools.</p><small>INTENT FIRST</small></article>
                <article className="capability-card"><span className="capability-icon">⌘</span><h3>See the plan</h3><p>Turn an open-ended request into clear steps, with a title, summary and action-by-action preview.</p><small>STRUCTURED WORKFLOWS</small></article>
                <article className="capability-card"><span className="capability-icon">⛨</span><h3>Keep control</h3><p>Make permissions and approval boundaries part of the workflow design—not an afterthought.</p><small>HUMAN OVERSIGHT</small></article>
                <article className="capability-card"><span className="capability-icon">◷</span><h3>Review activity</h3><p>See the workflow previews and attempts created during your current session.</p><small>VISIBLE HISTORY</small></article>
              </div>
            </section>

            <section className="platform-section usecase-section">
              <div className="section-heading"><p className="eyebrow">BUILT AROUND REAL OPERATIONS</p><h2>Start with the outcome. Not the menu.</h2><p>Try an example below to populate the command composer and build a workflow preview.</p></div>
              <div className="usecase-grid">
                <button className="usecase-card" onClick={()=>{setCommand('Find failed transactions today and summarize the main reasons.');window.scrollTo({top:0,behavior:'smooth'});}}><span>01 / PAYMENTS</span><b>Investigate failed transactions</b><p>Surface failed payments and organize the investigation into reviewable steps.</p><i>Try this objective ↗</i></button>
                <button className="usecase-card" onClick={()=>{setCommand('Generate a sales report for last month.');window.scrollTo({top:0,behavior:'smooth'});}}><span>02 / ANALYTICS</span><b>Prepare a sales report</b><p>Turn a reporting request into a clear plan for gathering and summarizing sales data.</p><i>Try this objective ↗</i></button>
                <button className="usecase-card" onClick={()=>{setCommand('Show pending orders above ₹5,000.');window.scrollTo({top:0,behavior:'smooth'});}}><span>03 / OPERATIONS</span><b>Review pending orders</b><p>Define a focused review of high-value orders that still need attention.</p><i>Try this objective ↗</i></button>
              </div>
            </section>

            <section className="platform-section safety-section">
              <div className="safety-copy"><p className="eyebrow">SAFETY IS PART OF THE DESIGN</p><h2>AI proposes. Your system stays in control.</h2><p>WebIntentOS is designed around a controlled execution boundary. The AI should interpret intent and choose from approved actions—not generate arbitrary code or access your database directly.</p>
                <ul><li><CheckCircle2 size={17}/> Allowlisted actions instead of arbitrary code</li><li><CheckCircle2 size={17}/> Server-side validation before execution</li><li><CheckCircle2 size={17}/> Permission checks and approval gates</li><li><CheckCircle2 size={17}/> Results that can be reviewed and audited</li></ul>
              </div>
              <div className="safety-visual"><div className="safety-step"><span>01</span><div><b>Natural-language request</b><small>User describes the intended outcome</small></div></div><div className="safety-connector"/><div className="safety-step"><span>02</span><div><b>Intent and workflow plan</b><small>AI proposes structured approved actions</small></div></div><div className="safety-connector"/><div className="safety-step approval-step"><span>03</span><div><b>Validation and permission gate</b><small>Backend checks the request and access</small></div></div><div className="safety-connector"/><div className="safety-step"><span>04</span><div><b>Approved execution and audit</b><small>Only after execution is implemented and authorized</small></div></div><div className="preview-stamp">CURRENT MVP: PREVIEW ONLY</div></div>
            </section>

            <section className="platform-section architecture-section">
              <div className="section-heading"><p className="eyebrow">UNDER THE HOOD</p><h2>A clear path from request to result.</h2><p>A modular architecture keeps the interface, planning logic and controlled action layer separate.</p></div>
              <div className="architecture-flow"><div><span>01</span><b>React interface</b><small>Capture user intent</small></div><i>→</i><div><span>02</span><b>Express API</b><small>Validate request</small></div><i>→</i><div><span>03</span><b>Workflow planner</b><small>Build action preview</small></div><i>→</i><div><span>04</span><b>Policy layer</b><small>Check permissions</small></div></div>
              <p className="architecture-note"><ShieldCheck size={16}/> The current hackathon MVP demonstrates intent parsing and workflow preview. Connected business systems and live action execution are future implementation stages.</p>
            </section>

            <section className="platform-section faq-section">
              <div className="section-heading"><p className="eyebrow">GOOD QUESTIONS</p><h2>What to know about WebIntentOS</h2></div>
              <div className="faq-grid">
                <details><summary>Does it execute real business actions right now?</summary><p>No. The current MVP interprets supported requests and generates workflow previews. It does not modify business data or execute live actions.</p></details>
                <details><summary>Can I write requests in natural language?</summary><p>Yes. Enter an objective in the command composer. The current planner recognizes a set of supported payment, sales-report and order-review requests.</p></details>
                <details><summary>How is execution intended to stay safe?</summary><p>The design calls for allowlisted backend actions, server-side validation, permission checks and explicit approval boundaries before real execution is enabled.</p></details>
                <details><summary>Are workflows and activity saved permanently?</summary><p>Not yet. In this MVP, workflow previews and activity history are held in the browser session and are not persisted to a database.</p></details>
              </div>
            </section>

            <section className="closing-cta"><span className="cta-orb">✦</span><p className="eyebrow">YOUR WORKFLOW STARTS HERE</p><h2>Have a task in mind?</h2><p>Describe the outcome. Get a workflow plan you can inspect before taking action.</p><button onClick={()=>{window.scrollTo({top:0,behavior:'smooth'});document.querySelector('.composer textarea')?.focus();}}>Build your first workflow <ArrowRight size={16}/></button></section>
          </>}
          {page === 'workflows' && <section className="workspace-page">
            <div className="page-intro"><p className="eyebrow">YOUR AUTOMATION PLANS</p><h1>Workflows</h1><p>Review the workflow previews you have created in this session.</p><button className="page-primary" onClick={()=>navigate('command')}>＋ Create workflow</button></div>
            {workflows.length === 0 ? <div className="empty-state"><span>◇</span><h2>No workflows yet</h2><p>Your generated workflow previews will appear here.</p><button onClick={()=>navigate('command')}>Build your first workflow <ArrowRight size={15}/></button></div> :
              <div className="record-list">{workflows.map(w=><article className="record-card" key={w.id}><div className="record-icon"><Workflow size={18}/></div><div className="record-main"><h3>{w.title || 'Workflow preview'}</h3><p>{w.command}</p><small>{w.createdAt} · {w.actions?.length || 0} planned actions</small></div><span className="record-status">Preview</span><button className="record-open" onClick={()=>{setResult(w);setCommand(w.command);setPage('command');}}>View</button></article>)}</div>}
            <p className="page-note">These are session-only previews. No business actions have been executed.</p>
          </section>}
          {page === 'activity' && <section className="workspace-page">
            <div className="page-intro"><p className="eyebrow">WORKSPACE AUDIT TRAIL</p><h1>Activity history</h1><p>See what you have tried in this browser session.</p></div>
            {activity.length === 0 ? <div className="empty-state"><span>◷</span><h2>No activity yet</h2><p>When you create a workflow preview, its activity will be listed here.</p><button onClick={()=>navigate('command')}>Go to command center <ArrowRight size={15}/></button></div> :
              <div className="record-list">{activity.map(item=><article className="record-card" key={item.id}><div className="record-icon"><Zap size={18}/></div><div className="record-main"><h3>{item.title}</h3><p>{item.command}</p><small>{item.createdAt}</small></div><span className={item.status === 'Preview created' ? 'record-status' : 'record-status failed'}>{item.status}</span></article>)}</div>}
            <p className="page-note">Activity is stored in React state only and clears when you sign out or reload.</p>
          </section>}
          {page === 'payments' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">PHASE 1 · PAYMENT DATA FOUNDATION</p><h1>Payment Intelligence</h1><p>Upload your payment export, map columns automatically, validate records and inspect analytics plus failure reasons.</p><span className="module-demo-tag">CSV / EXCEL · COLUMN MAPPING · VALIDATION</span></div>
            <section className="upload-panel">
              <div className="upload-panel-heading"><span className="upload-icon"><FileSpreadsheet size={22}/></span><div><h2>Import payment data</h2><p>Supported formats: CSV, XLSX and XLS · First worksheet is used for Excel files</p></div></div>
              <label className="upload-dropzone"><Upload size={25}/><b>Choose CSV or Excel file</b><span>Browse your device to upload a payment export</span><input type="file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" onChange={e=>handleUploadFile(e.target.files?.[0])}/></label>
              {uploadName && <p className="upload-file-name"><FileSpreadsheet size={15}/> {uploadName} · {uploadRows.length} rows detected</p>}
              {uploadHeaders.length>0 && <div className="mapping-panel"><div className="mapping-title"><div><h3>Automatic column mapping</h3><p>We matched your file headers. Change any field that was mapped incorrectly.</p></div><span>{Object.values(uploadMapping).filter(Boolean).length}/{uploadFields.length} mapped</span></div>
                <div className="mapping-grid">{uploadFields.map(field=><label key={field.key}><span>{field.label}{['amount','status'].includes(field.key)?' *':''}</span><select value={uploadMapping[field.key]||''} onChange={e=>setUploadMapping(prev=>({...prev,[field.key]:e.target.value}))}><option value="">Not mapped</option>{uploadHeaders.map(header=><option key={header} value={header}>{header}</option>)}</select></label>)}</div>
                <button type="button" className="page-primary" onClick={applyUploadMapping}>Validate and import <ArrowRight size={15}/></button>
              </div>}
              {uploadError && <p className="upload-error"><AlertTriangle size={16}/>{uploadError}</p>}
            </section>
            {uploadedDataset && <section className="uploaded-results">
              <div className="uploaded-success"><CheckCircle2 size={19}/><div><b>Import successful</b><span>{uploadedDataset.name} · {uploadedDataset.records.length} validated transactions</span></div><button type="button" onClick={()=>{const rows=uploadedDataset.records;const csv=[['Transaction ID','Customer','Amount','Status','Method','Provider','Failure Reason','Date'],...rows.map(r=>[r.id,r.customer,r.amount,r.status,r.method,r.provider,r.reason,r.createdAt])].map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='validated-payments.csv';link.click();URL.revokeObjectURL(url);}}><Download size={15}/> Export</button></div>
              <div className="upload-kpis"><article><small>Total transactions</small><b>{uploadedDataset.records.length}</b></article><article><small>Successful revenue</small><b>{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(uploadedDataset.records.filter(r=>r.status==='Successful').reduce((s,r)=>s+r.amount,0))}</b></article><article><small>Failed transactions</small><b>{uploadedDataset.records.filter(r=>r.status==='Failed').length}</b></article><article><small>Failure rate</small><b>{Math.round(uploadedDataset.records.filter(r=>r.status==='Failed').length/uploadedDataset.records.length*100)}%</b></article></div>
              <div className="uploaded-analysis"><div><h3>Failure reason analysis</h3><p>Breakdown from the imported file</p>{Object.entries(uploadedDataset.records.filter(r=>r.status==='Failed').reduce((acc,r)=>{const k=r.reason||'Not provided';acc[k]=(acc[k]||0)+1;return acc;},{})).sort((a,b)=>b[1]-a[1]).map(([reason,count])=><div className="uploaded-reason" key={reason}><span>{reason}</span><b>{count}</b></div>)}{uploadedDataset.records.every(r=>r.status!=='Failed')&&<p className="upload-empty">No failed transactions were found in this file.</p>}</div>
                <div><h3>Transaction preview</h3><p>First 8 validated records</p><div className="uploaded-table-wrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Reason</th></tr></thead><tbody>{uploadedDataset.records.slice(0,8).map(r=><tr key={r.id}><td>{r.id}</td><td>{r.customer}</td><td>₹{r.amount.toLocaleString('en-IN')}</td><td>{r.status}</td><td>{r.reason}</td></tr>)}</tbody></table></div></div>
              </div>
              <p className="upload-disclaimer">Phase 1 processes the uploaded file in your browser. The data is not sent to a payment gateway or stored on the server.</p>
            </section>}
            <div className="module-card-grid"><article className="module-card"><span>₹</span><h3>Payment analytics</h3><p>Successful revenue, transaction totals and failure rate from your uploaded records.</p></article><article className="module-card"><span>▤</span><h3>Automatic mapping</h3><p>Detect common payment column names and let you correct mappings before import.</p></article><article className="module-card"><span>✓</span><h3>Data validation</h3><p>Reject invalid amounts and unsupported payment statuses before analysis.</p></article></div>
          </section>}
          {page === 'failures' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">ROOT-CAUSE INSIGHTS</p><h1>Failure Analysis</h1><p>Group failed payments by reason, identify recurring issues and review recommended next steps.</p><span className="module-demo-tag">RULE-BASED DEMO ANALYSIS</span></div>
            <div className="module-card-grid"><article className="module-card"><span>⌕</span><h3>Failure reasons</h3><p>Find common declines, insufficient funds, timeouts and other failure patterns.</p></article><article className="module-card"><span>▥</span><h3>Impact assessment</h3><p>Review failed transaction count and the amount currently at risk in the sample.</p></article><article className="module-card"><span>✓</span><h3>Recommended actions</h3><p>See practical suggestions mapped to each known failure reason.</p></article></div>
            <div className="module-action-panel"><div><h2>Investigate failed payments</h2><p>Run the failure analysis against the sample transactions.</p></div><button className="page-primary" onClick={()=>preview('Analyze payment failures and suggest solutions today.')}>Run failure analysis <ArrowRight size={15}/></button></div>
          </section>}
          {page === 'analytics' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">TRANSACTION RISK SIGNALS</p><h1>Anomaly Detection</h1><p>Surface unusual transaction amounts and repeated provider or failure patterns for human review.</p><span className="module-demo-tag">RULE-BASED SIGNALS · NOT FRAUD PROOF</span></div>
            <div className="module-card-grid"><article className="module-card"><span>↗</span><h3>High-value outliers</h3><p>Flag transactions that are unusually large compared with the dataset median.</p></article><article className="module-card"><span>⌁</span><h3>Provider clusters</h3><p>Spot repeated failures associated with the same payment provider.</p></article><article className="module-card"><span>◎</span><h3>Repeated patterns</h3><p>Highlight recurring failure reasons that may need operational attention.</p></article></div>
            <div className="module-action-panel"><div><h2>Scan for unusual activity</h2><p>Review rule-based anomaly signals from the sample payment dataset.</p></div><button className="page-primary" onClick={()=>preview('Find payment anomalies and unusual transactions in last 3 days.')}>Detect anomalies <ArrowRight size={15}/></button></div>
          </section>}
          {page === 'security' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">TRUST & GOVERNANCE</p><h1>Security & Permissions</h1><p>WebIntentOS is designed to plan actions safely and keep approval boundaries explicit.</p></div>
            <div className="module-card-grid"><article className="module-card"><span>⌑</span><h3>Allowlisted actions</h3><p>The AI planner should select only predefined backend actions—not generate arbitrary executable code.</p></article><article className="module-card"><span>✓</span><h3>Server-side validation</h3><p>Validate every requested action and its parameters on the backend before any execution.</p></article><article className="module-card"><span>♧</span><h3>Human approval</h3><p>Require explicit approval for sensitive or state-changing operations.</p></article></div>
            <div className="module-action-panel"><div><h2>Current MVP safety status</h2><p>Workflow preview only. No live payment action or business data mutation is performed.</p></div><span className="module-status">PREVIEW MODE</span></div>
          </section>}
          {page === 'guide' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">PRODUCT GUIDE</p><h1>How WebIntentOS works</h1><p>Turn a natural-language objective into a structured, reviewable workflow.</p></div>
            <div className="guide-steps"><article><b>01</b><div><h3>Understand intent</h3><p>Interpret the user's objective and identify the requested outcome.</p></div></article><article><b>02</b><div><h3>Plan actions</h3><p>Build an ordered workflow using supported action definitions.</p></div></article><article><b>03</b><div><h3>Validate permissions</h3><p>Check action allowlists, parameters and approval requirements on the server.</p></div></article><article><b>04</b><div><h3>Execute and verify</h3><p>Future execution layer: run approved actions, verify results and record an audit trail.</p></div></article></div>
            <div className="module-action-panel"><div><h2>Try your first intent</h2><p>Open Command Center and describe a task in plain language.</p></div><button className="page-primary" onClick={()=>navigate('command')}>Go to Command Center <ArrowRight size={15}/></button></div>
          </section>}
          {page === 'ai' && <section className="workspace-page module-page ai-workspace">
            <div className="assistant-app">
              <aside className="assistant-sidebar">
                <div className="assistant-brand"><span className="assistant-brand-mark"><Layers size={17}/></span><b>WebIntent<span>OS</span></b></div>
                <label className="assistant-search"><Search size={14}/><input value={assistantSearch} onChange={e=>setAssistantSearch(e.target.value)} placeholder="Search conversations"/></label>
                <div className="assistant-side-links">
                  <button type="button" className="active"><Sparkles size={15}/> Agents</button>
                  <button type="button" onClick={()=>navigate('workflows')}><Workflow size={15}/> Workflows</button>
                  <button type="button" onClick={()=>navigate('security')}><Settings size={15}/> Settings</button>
                </div>
                <small className="assistant-history-label">HISTORY</small>
                <div className="assistant-history">
                  {assistantConversations.filter(item=>item.title.toLowerCase().includes(assistantSearch.toLowerCase())).map(item=><button type="button" key={item.id} onClick={()=>setAssistantReply(item.reply)}>{item.title}</button>)}
                  {assistantConversations.length===0 && <span className="assistant-empty-history">Your conversations will appear here</span>}
                </div>
                <div className="assistant-sidebar-foot"><span className="assistant-user-avatar">{String(user||'U').slice(0,1).toUpperCase()}</span><span>{user||'Workspace user'}<small>Personal Plan</small></span><button type="button" aria-label="Profile options" onClick={onLogout}><X size={13}/></button></div>
              </aside>
              <div className="assistant-chat-area">
                <div className="assistant-chat-topbar">
                  <button type="button" className="assistant-top-new-chat" onClick={()=>{setAssistantReply(null);setAssistantError('');setCommand('');setAssistantAttachment(null);}}><Plus size={13}/> New Chat</button>
                  <label className="assistant-model-select"><Sparkles size={13}/><select value={assistantModel} onChange={e=>setAssistantModel(e.target.value)}><option>WebIntentOS Planner · Preview</option></select></label>
                </div>
                <div className="assistant-chat-content">
                  <div className="assistant-welcome assistant-welcome-persistent">
                    <h2>Welcome back, Alexa 👋</h2>
                    <p>What would you like to work on today?</p>
                  </div>
                  {!assistantReply && <div className="assistant-welcome assistant-start-content">
                    <form className="assistant-composer" onSubmit={async e=>{e.preventDefault();const question=command.trim();if(!question||loading)return;setAssistantError('');await runAssistantQuestion(question);}}>
                      <textarea maxLength={2000} value={command} onChange={e=>setCommand(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form?.requestSubmit();}}} placeholder="Ask AI a question or make a request..." rows={4}/>
                      <div className="assistant-composer-footer">
                        <div className="assistant-tools">
                          <label className="assistant-attach"><Upload size={13}/> Attach<input type="file" onChange={e=>setAssistantAttachment(e.target.files?.[0]||null)} accept=".csv,.xlsx,.xls,.txt,.pdf,.doc,.docx" /></label>
                          <label className="assistant-style-select"><select value={assistantWritingStyle} onChange={e=>setAssistantWritingStyle(e.target.value)}><option>Professional</option><option>Friendly</option><option>Concise</option><option>Creative</option></select></label>
                          {assistantAttachment && <span className="assistant-file-name">{assistantAttachment.name}</span>}
                        </div>
                        <span className="assistant-counter">{command.length}/2000</span>
                        <button type="submit" disabled={!command.trim()||loading} aria-label="Send message">{loading?<span className="assistant-loading-dots">•••</span>:<ArrowRight size={17}/>}</button>
                      </div>
                    </form>
                    {assistantError && <p className="assistant-error">{assistantError}</p>}
                    <div className="assistant-try-label">OR TRY ONE OF THESE</div>
                    <div className="assistant-prompts">
                      {['Write a to-do list for a personal project','Generate an email to reply to a job offer','Summarize this article in one paragraph','How does AI work in a technical capacity?'].map((prompt,i)=><button type="button" key={prompt} onClick={()=>setCommand(prompt)}><span>{prompt}</span><i>{[<CheckCircle2 size={15}/>,<Mail size={15}/>,<FileSpreadsheet size={15}/>,<Zap size={15}/>][i]}</i></button>)}
                    </div>
                  </div>}
                  {assistantReply && <div className="assistant-response assistant-chat-response">
                    <div className="assistant-user-message"><b>You</b><p>{assistantReply.question}</p></div>
                    <div className="assistant-bot-message"><span className="assistant-bot-icon"><Sparkles size={16}/></span><div><b>WebIntentOS Planner</b><p className={assistantReply.error ? "assistant-validation-error" : ""}>{assistantReply.error || assistantReply.summary || assistantReply.workflow?.summary || 'I prepared a workflow preview for your request.'}</p>
                      {assistantReply.workflow && <div className="assistant-workflow-result"><h3>{assistantReply.workflow.title}</h3><span className="assistant-preview-label">PREVIEW · NOT EXECUTED</span><ol>{assistantReply.workflow.actions?.map((action,index)=><li key={action.id}><b>{index+1}. {action.label}</b><small>{action.description}</small></li>)}</ol></div>}
                      {assistantReply.results && <section className={`assistant-data-result ${assistantReply.results.selectedStatus==='All'?'is-overall':'is-filtered'}`}>
                        <div className="assistant-result-heading"><div><span className="assistant-result-eyebrow">{assistantReply.results.selectedStatus==='All'?'PAYMENT OVERVIEW':'FILTERED PAYMENT RESULTS'}</span><h3>{assistantReply.results.selectedStatus==='All'?'All transactions':assistantReply.results.selectedStatus+' payments'}</h3><p>{assistantReply.results.totalCount} {assistantReply.results.selectedStatus==='All'?'total transactions':'matching transactions'} found in uploaded file</p></div><span className="assistant-source-tag"><FileSpreadsheet size={13}/>{assistantReply.results.source || 'Uploaded file'}</span></div>
                        <div className="assistant-result-metrics">
                          <article><small>{assistantReply.results.selectedStatus==='All'?'Total transactions':'Number of '+assistantReply.results.selectedStatus.toLowerCase()+' payments'}</small><b>{assistantReply.results.totalCount ?? 0}</b></article>
                          <article><small>{assistantReply.results.selectedStatus==='All'?'Total payment amount':'Total '+assistantReply.results.selectedStatus.toLowerCase()+' amount'}</small><b>₹{Number(assistantReply.results.totalAmount || 0).toLocaleString('en-IN')}</b></article>
                          {assistantReply.results.selectedStatus==='All' && assistantReply.results.statusBreakdown?.length>0 && <article className="assistant-result-statuses"><small>Status-wise summary</small><div>{assistantReply.results.statusBreakdown.map(item=><span key={item.status}><b>{item.status}</b><strong>{item.count}</strong><em>₹{Number(item.amount).toLocaleString('en-IN')}</em></span>)}</div></article>}
                        </div>
                        <div className="assistant-table-heading"><div><h4>{assistantReply.results.selectedStatus==='All'?'Transaction details':assistantReply.results.selectedStatus+' payment details'}</h4><span>{assistantReply.results.records?.length || 0} records</span></div><button type="button" className="assistant-download-btn" onClick={()=>{const rows=assistantReply.results.records||[];const headers=['Customer','Email','Transaction ID','Amount','Status','Date'];const csv=[headers,...rows.map(r=>[r.customer,r.email,r.id,r.amount,r.status,r.createdAt])].map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\n');const blob=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='webintentos-'+String(assistantReply.results.selectedStatus||'all').toLowerCase()+'-payments.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);}}><Download size={14}/> Download CSV</button></div>
                        {assistantReply.results.records?.length>0 ? <div className="uploaded-table-wrap assistant-record-table"><table><thead><tr><th>Customer</th><th>Transaction ID</th><th>Amount</th>{assistantReply.results.selectedStatus==='All'&&<th>Status</th>}<th>Date</th></tr></thead><tbody>{assistantReply.results.records.map((record,index)=><tr key={record.id || index}><td><b>{record.customer || '—'}</b>{record.email&&<small>{record.email}</small>}</td><td>{record.id || '—'}</td><td className="assistant-amount-cell">₹{Number(record.amount||0).toLocaleString('en-IN')}</td>{assistantReply.results.selectedStatus==='All'&&<td><span className={`assistant-status-pill status-${String(record.status||'').toLowerCase()}`}>{record.status}</span></td>}<td>{record.createdAt==='—'?'—':new Date(record.createdAt).toLocaleDateString('en-IN')}</td></tr>)}</tbody></table></div> : <div className="assistant-no-records"><Search size={20}/><b>No matching transactions</b><span>There are no {assistantReply.results.selectedStatus.toLowerCase()} payments in this uploaded file.</span></div>}
                      </section>}
                      {!assistantReply.workflow && !assistantReply.error && !assistantReply.results && <p className="assistant-capability-note">This workspace is connected to the WebIntentOS workflow preview API, not a general-purpose LLM. General writing and article-summary prompts need an AI provider integration before real generated answers can be returned.</p>}
                    </div></div>
                    <form className="assistant-composer assistant-followup-composer" onSubmit={async e=>{e.preventDefault();const question=command.trim();if(!question||loading)return;await runAssistantQuestion(question);}}>
                      <textarea value={command} onChange={e=>setCommand(e.target.value)} placeholder="Ask a follow-up…" rows={2}/>
                      <div className="assistant-composer-footer"><small>Enter to send · Shift + Enter for new line</small><button type="submit" disabled={!command.trim()||loading}>{loading?'…':<ArrowRight size={16}/>}</button></div>
                    </form>
                    <button type="button" className="assistant-start-over" onClick={()=>{setAssistantReply(null);setCommand('');}}>＋ New conversation</button>
                  </div>}
                  <p className="assistant-disclaimer"><ShieldCheck size={14}/> Demo payment data only. Workflow previews do not execute payment actions.</p>
                </div>
              </div>
            </div>
          </section>}
          {page === 'revenue' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">REVENUE PERFORMANCE</p><h1>Revenue Insights</h1><p>Explore successful payment value, refunds and pending revenue using the sample dataset.</p><span className="module-demo-tag">DEMO DATASET · NOT LIVE FINANCIAL DATA</span></div>
            <div className="module-card-grid"><article className="module-card"><span>₹</span><h3>Collected revenue</h3><p>Summarize successful payments and total collected value.</p></article><article className="module-card"><span>↗</span><h3>Pending revenue</h3><p>Identify payment value that has not reached a final status.</p></article><article className="module-card"><span>↩</span><h3>Refund exposure</h3><p>Review refunded amounts alongside successful collections.</p></article></div>
            <div className="module-action-panel"><div><h2>Generate revenue summary</h2><p>Load payment data and build a revenue-focused workflow preview.</p></div><button className="page-primary" onClick={()=>{setCommand('Generate a revenue insights report for all payment transactions today.');navigate('command');preview('Generate a revenue insights report for all payment transactions today.');}}>Analyze revenue <ArrowRight size={15}/></button></div>
          </section>}
          {page === 'reconciliation' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">SETTLEMENT CONTROL</p><h1>Reconciliation</h1><p>Prepare a reconciliation review between internal transactions and settlement records.</p><span className="module-demo-tag">WORKFLOW PREVIEW · NO BANK SETTLEMENT CONNECTION</span></div>
            <div className="module-card-grid"><article className="module-card"><span>01</span><h3>Internal transactions</h3><p>Collect payment records for the selected reconciliation period.</p></article><article className="module-card"><span>02</span><h3>Settlement matching</h3><p>Plan matching by reference, amount, status and settlement date.</p></article><article className="module-card"><span>03</span><h3>Exception review</h3><p>Identify unmatched, duplicate or amount-mismatch records for review.</p></article></div>
            <div className="module-action-panel"><div><h2>Start reconciliation preview</h2><p>This creates a proposed checklist only. No external settlement file is currently connected.</p></div><button className="page-primary" onClick={()=>{const q='Prepare a payment reconciliation workflow and identify unmatched or duplicate settlement records.';setCommand(q);navigate('command');preview(q);}}>Prepare reconciliation <ArrowRight size={15}/></button></div>
          </section>}
          {page === 'integrations' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">CONNECTED WORKSPACE</p><h1>Integrations</h1><p>Manage the systems that can supply data to WebIntentOS workflows.</p><span className="module-demo-tag">CONNECTORS NOT CONFIGURED</span></div>
            <div className="module-card-grid"><article className="module-card"><span><CreditCard size={19}/></span><h3>Payment gateway</h3><p>Connect a gateway to retrieve payment status and provider references.</p><small>Not connected</small></article><article className="module-card"><span><Database size={19}/></span><h3>Database / CSV</h3><p>Connect transaction tables or upload exports for analysis.</p><small>Demo data active</small></article><article className="module-card"><span><Mail size={19}/></span><h3>Email & alerts</h3><p>Configure notifications for reports and operational exceptions.</p><small>Not connected</small></article></div>
            <p className="page-note">Integration cards are currently informational. No API keys or credentials are collected on this page.</p>
          </section>}
          {page === 'reports' && <section className="workspace-page module-page">
            <div className="page-intro"><p className="eyebrow">BUSINESS OUTPUTS</p><h1>Reports</h1><p>Create structured summaries for transaction health, failures and revenue.</p><span className="module-demo-tag">REPORT WORKFLOWS · DEMO DATA</span></div>
            <div className="module-card-grid"><article className="module-card"><span><Download size={19}/></span><h3>Transaction report</h3><p>Summarize payment counts, statuses and values.</p></article><article className="module-card"><span><AlertTriangle size={19}/></span><h3>Failure report</h3><p>Group failure reasons and highlight the amount at risk.</p></article><article className="module-card"><span><TrendingUp size={19}/></span><h3>Revenue report</h3><p>Summarize collected, pending and refunded payment value.</p></article></div>
            <div className="module-action-panel"><div><h2>Build a report</h2><p>Generate a report workflow preview from the current demo payment dataset.</p></div><button className="page-primary" onClick={()=>{const q='Generate a comprehensive payment transactions, failures and revenue report for the last 3 days.';setCommand(q);navigate('command');preview(q);}}>Generate report <ArrowRight size={15}/></button></div>
          </section>}
          <footer>WebIntentOS · Hackathon MVP <span>Safe by design</span></footer>
        </section>
        {consoleOpen && <div className="console-overlay" role="dialog" aria-modal="true" aria-labelledby="console-title" onMouseDown={e=>{if(e.target===e.currentTarget)setConsoleOpen(false);}}>
          <section className="console-window">
            <header className="console-window-header">
              <div><span className="console-live-dot"/><div><h2 id="console-title">WebIntentOS Console</h2><p>Intent command interface · Preview mode</p></div></div>
              <button type="button" className="console-close" onClick={()=>setConsoleOpen(false)} aria-label="Close console"><X size={19}/></button>
            </header>
            <div className="console-status"><span>WORKSPACE READY</span><span>SAFE PREVIEW · NO LIVE ACTIONS</span></div>
            <label className="console-input-label" htmlFor="console-command">Enter a command</label>
            <textarea id="console-command" className="console-command-input" autoFocus value={command} onChange={e=>setCommand(e.target.value)} placeholder="e.g. Show failed payments from the last 3 days"/>
            <div className="console-examples"><span>Try:</span><button type="button" onClick={()=>setCommand('Show failed payments of last 3 days')}>Failed payments</button><button type="button" onClick={()=>setCommand('Analyze payment failures and suggest solutions')}>Failure analysis</button><button type="button" onClick={()=>setCommand('Detect unusual payment patterns')}>Anomaly detection</button></div>
            <footer className="console-window-footer">
              <p>Commands create a workflow preview for review. They do not execute live transactions.</p>
              <button type="button" className="console-run-button" disabled={!command.trim()||loading} onClick={()=>{setConsoleOpen(false);preview(command);navigate('command');}}>{loading?'Planning…':'Build workflow'} <ArrowRight size={17}/></button>
            </footer>
          </section>
        </div>}
      </main>
    </div>
  );
}
export default function App() {
  // Public demo mode: open the workspace immediately without requiring an account.
  return <Dashboard user="Guest Demo" onLogout={() => {}} />;
}
