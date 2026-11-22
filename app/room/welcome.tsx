'use client';
import Room from './room';
import {LockKeyhole,Mail,Flower2,BookOpen} from 'lucide-react';
import './room.css';
import './refined.css';
import './mobile.css';
export default function RoomWelcome(){const enter=()=>{window.location.href='/api/auth/login'};return <div className="immersive-app"><Room onSelect={enter}/><header className="immersive-header"><a href="/" className="immersive-brand">penny<span>room</span></a><a className="room-signin" href="/api/auth/login"><LockKeyhole size={14}/> Open my workspace</a></header><nav className="room-dock" aria-label="Workspace sections"><button onClick={enter}><Mail size={19}/><span>Invoices</span></button><button onClick={enter}><Flower2 size={19}/><span>Follow-ups</span></button><button onClick={enter}><BookOpen size={19}/><span>Documents</span></button></nav><p className="guest-note"><LockKeyhole size={12}/> Sign in to access your private records.</p></div>}
