'use client';
import {useEffect,useState} from 'react';
import Room,{type RoomObject} from './room';
import {ArrowUpRight,BookOpen,Check,Copy,FileText,Flower2,Mail,MessageCircle,Plus,X} from 'lucide-react';
import './room.css';
import './refined.css';
import './mobile.css';
import './public.css';
// Fictional examples only. Never reads a private API or session.
const samples=[
 {name:'Studio Bloom',work:'Spring campaign · sample',amount:350,status:'Overdue',date:'5 days overdue'},
 {name:'Sunday Goods',work:'Product video · sample',amount:2000,status:'Unpaid',date:'Due in 7 days'},
 {name:'Paper & Pine',work:'Photo collection · sample',amount:900,status:'Paid',date:'Payment received'},
];
const reminder='hey,\n\nchecking in on the $350 payment for the spring campaign. it’s now 5 days past the agreed date.\n\nplease confirm the payment date and send the confirmation once it’s processed. i need a clear timeline so i can close this out.\n\nthanks';
type View='invoices'|'followups'|'documents'|'dashboard'|null;
export default function RoomWelcome(){
 const [view,setView]=useState<View>(null),[message,setMessage]=useState(reminder),[copied,setCopied]=useState(false);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setView(null)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[]);
 function select(key:RoomObject){if(key==='sound')return;setView(key)}
 async function copy(){try{await navigator.clipboard.writeText(message);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{setCopied(false)}}
 return <div className={'immersive-app public-room'+(view?' is-workspace-open':'')}>
  <Room onSelect={select} obscured={!!view}/>
  <header className="immersive-header"><a href="/" className="immersive-brand">penny<span>room</span></a><a className="room-signin" href="/start">Create my room <ArrowUpRight size={15}/></a></header>
  <div className="room-balances" aria-label="Fictional demo totals">
   <button onClick={()=>setView('invoices')}><span>Outstanding</span><strong>$2,350</strong></button>
   <button onClick={()=>setView('followups')}><span>Overdue</span><strong>$350</strong></button>
   <button onClick={()=>setView('invoices')}><span>Paid</span><strong>1</strong></button>
  </div>
  <div className="public-demo-label">DEMO ROOM <span>· fictional payments</span></div>
  <nav className="room-dock" aria-label="Explore the demo">
   <button className={!view?'active':''} onClick={()=>setView(null)}><Flower2 size={19}/><span>Room</span></button>
   <button onClick={()=>setView('invoices')}><Mail size={19}/><span>Invoices</span></button>
   <button onClick={()=>setView('followups')}><MessageCircle size={19}/><span>Follow-ups</span></button>
   <button onClick={()=>setView('documents')}><BookOpen size={19}/><span>Documents</span></button>
   <a className="public-dock-start" href="/start" aria-label="Create my room"><Plus size={18}/><span>My room</span></a>
  </nav>
  {view&&<><button className="panel-scrim" aria-label="Close demo panel" onClick={()=>setView(null)}/>
   <main className="room-panel public-panel" aria-label="Sample workspace">
    <div className="panel-toolbar"><span>DEMO · FICTIONAL DATA</span><button aria-label="Close demo panel" onClick={()=>setView(null)}><X size={20}/></button></div>
    <h1>{view==='followups'?'A clear, confident follow-up.':view==='documents'?'Everything in its place.':view==='dashboard'?'Your work, in order.':'A little clarity.'}</h1>
    <p className="public-panel-intro">{view==='followups'?'Edit this example and try copying it. Nothing is sent.':view==='documents'?'Your private workspace keeps your invoices together.':'Explore these fictional payments. Your own room starts empty.'}</p>
    {view==='followups'?<div className="public-message"><label htmlFor="sample-message">Studio Bloom · sample reminder</label><textarea id="sample-message" value={message} onChange={e=>setMessage(e.target.value)} autoCapitalize="none" rows={9}/><button className="public-primary" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'Copied':'Copy message'}</button><span className="public-copy-state" role="status">{copied?'Sample message copied.':''}</span></div>
     :view==='documents'?<div className="public-empty"><FileText size={32}/><h2>A home for your invoices.</h2><p>Add PDFs and generate invoices after setting up your own workspace. No personal documents are included in this demo.</p></div>
     :<div className="public-records">{samples.map(p=><article key={p.name}><span className="public-monogram">{p.name[0]}</span><div><h2>{p.name}</h2><p>{p.work}</p><small>{p.date}</small></div><div className="public-record-amount"><strong>${p.amount.toLocaleString('en-US')}</strong><span className={'public-badge '+p.status.toLowerCase()}>{p.status}</span></div></article>)}</div>}
    <footer className="public-panel-footer"><span>Make space for your own work.</span><a className="public-primary" href="/start">Create my room <ArrowUpRight size={15}/></a></footer>
   </main>
  </>}
 </div>;
}
