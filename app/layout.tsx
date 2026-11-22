import type {Metadata,Viewport} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Penny — my brand payments',description:'Your private home for brand payments, invoices, and follow-ups.',icons:{icon:'/favicon.svg'}};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',interactiveWidget:'resizes-content',themeColor:'#f6e6bd'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
