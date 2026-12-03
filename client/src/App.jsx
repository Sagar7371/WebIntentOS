import { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles, Workflow, Zap } from 'lucide-react';

const examples = [
  'Find failed transactions today and summarize the main reasons.',
  'Generate a sales report for last month.',
  'Show pending orders above ₹5,000.'
];

function AuthScreen({ onContinue }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    setError('');
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter a password with at least 6 characters.');
      return;
    }
    // Frontend-only demo: no account or credentials are sent to a server.
    onContinue(name.trim() || email.split('@')[0] || 'Workspace user');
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

          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && <label>Full name<div className="auth-input"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" required/><span className="input-symbol">✦</span></div></label>}
            <label>Email address<div className="auth-input"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></div></label>
            <label>Password<div className="auth-input"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" minLength={6} required/><button className="password-toggle" type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
            {mode === 'register' && <label>Confirm password<div className="auth-input"><LockKeyhole size={17}/><input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required/></div></label>}
            {error && <p className="auth-error">{error}</p>}
            <button className="auth-submit" type="submit">{mode === 'login' ? 'Sign in to workspace' : 'Create account'} <ArrowRight size={17}/></button>
          </form>
          <p className="auth-switch">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button type="button" onClick={()=>{setMode(mode === 'login' ? 'register' : 'login');setError('');}}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
          <div className="auth-notice"><ShieldCheck size={15}/><span>Frontend demo only. Authentication is not connected yet.</span></div>
        </div>
        <p className="auth-panel-footer">By continuing, you agree to use WebIntentOS responsibly.</p>
      </section>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [command,setCommand] = useState('');
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [page,setPage] = useState('command');
  const [workflows,setWorkflows] = useState([]);
  const [activity,setActivity] = useState([]);

  function navigate(nextPage) {
    setPage(nextPage);
    setResult(null);
  }

  async function preview(value=command) {
    if (!value.trim() || loading) return;
    setCommand(value); setLoading(true); setResult(null);
    const startedAt = new Date();
    try {
      const r = await fetch('http://localhost:5000/api/workflows/preview', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({command:value})
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Request failed');
      const workflow = data.workflow;
      setResult(workflow);
      setWorkflows(prev => [{...workflow, id:Date.now(), command:value, createdAt:startedAt.toLocaleString()}, ...prev]);
      setActivity(prev => [{id:Date.now(), title:workflow?.title || 'Workflow preview', command:value, status:'Preview created', createdAt:startedAt.toLocaleString()}, ...prev]);
    } catch(e) {
      setResult({error:e.message});
      setActivity(prev => [{id:Date.now(), title:'Workflow preview failed', command:value, status:e.message, createdAt:startedAt.toLocaleString()}, ...prev]);
    } finally { setLoading(false); }
  }

  const pageTitle = page === 'command' ? 'Command center' : page === 'workflows' ? 'Workflows' : 'Activity history';

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><span>W</span> WebIntent<span className="violet">OS</span></div>
        <p className="label">WORKSPACE</p>
        <button type="button" className={`nav ${page === 'command' ? 'active' : ''}`} onClick={()=>navigate('command')}><span>▦　Command center</span></button>
        <button type="button" className={`nav ${page === 'workflows' ? 'active' : ''}`} onClick={()=>navigate('workflows')}><span>◇　Workflows</span><small>{workflows.length}</small></button>
        <button type="button" className={`nav ${page === 'activity' ? 'active' : ''}`} onClick={()=>navigate('activity')}><span>◷　Activity history</span><small>{activity.length}</small></button>
        <div className="side-bottom">🛡️ Secure execution<br/><small>Permission checks enabled</small><hr/><b>{user}</b><small>Demo workspace</small><button className="logout-button" onClick={onLogout}>Sign out</button></div>
      </aside>
      <main>
        <header><span>Workspace　›　<b>{pageTitle}</b></span><span className="online">● API connection · local</span></header>
        <section className="content">
          {page === 'command' && <>
            <div className="hero"><p className="eyebrow">✦ INTENT-BASED WORK AUTOMATION</p><h1>What would you like<br/>to get done?</h1><p>Describe your goal. WebIntentOS will turn it into a clear, permission-checked workflow.</p></div>
            <section className="composer"><label>YOUR OBJECTIVE</label><textarea value={command} onChange={e=>setCommand(e.target.value)} placeholder="e.g. Find failed transactions today and generate a report..."/><div className="composer-bottom"><span>✧ Natural language command</span><button onClick={()=>preview()} disabled={!command.trim()||loading}>{loading?'Planning…':'Build workflow　↗'}</button></div></section>
            <div className="examples"><b>TRY AN EXAMPLE</b>{examples.map(x=><button key={x} onClick={()=>preview(x)}>{x} ↗</button>)}</div>
            {result && <section className="result"><div className="result-head"><div><p className="eyebrow">WORKFLOW PREVIEW</p><h2>{result.error?'Service unavailable':result.title}</h2></div><span className="pill">{result.error?'Not connected':'Preview only'}</span></div>{result.error?<p>{result.error}. Start the backend and retry.</p>:<><p className="muted">{result.summary}</p>{result.actions?.map((a,i)=><div className="action" key={a.id}><span>{i+1}</span><div><b>{a.label}</b><small>{a.description}</small></div><em>Planned</em></div>)}<p className="safe">🛡️ Preview only — no business data has been changed.</p></>}</section>}
            <section className="how"><p className="eyebrow">HOW IT WORKS</p><h2>From intent to outcome</h2><div className="grid">{[['01','✦','Understand intent','Identify the goal and required data'],['02','◇','Build workflow','Select the smallest valid action sequence'],['03','♧','Check permissions','Validate access before every action'],['04','✓','Execute and verify','Run approved tools and confirm results']].map(x=><article key={x[0]}><span className="num">{x[0]}</span><div className="ico">{x[1]}</div><h3>{x[2]}</h3><p>{x[3]}</p></article>)}</div></section>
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
          <footer>WebIntentOS · Hackathon MVP <span>Safe by design</span></footer>
        </section>
      </main>
    </div>
  );
}
export default function App() {
  const [user, setUser] = useState(() => sessionStorage.getItem('webintentos-demo-user') || '');
  function continueToDashboard(displayName) {
    sessionStorage.setItem('webintentos-demo-user', displayName);
    setUser(displayName);
  }
  function logout() {
    sessionStorage.removeItem('webintentos-demo-user');
    setUser('');
  }
  return user ? <Dashboard user={user} onLogout={logout}/> : <AuthScreen onContinue={continueToDashboard}/>;
}
