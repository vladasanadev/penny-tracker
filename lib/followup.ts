type FollowupPayment={title:string;brands:string;contact:string|null;amount:number|null;status:'unpaid'|'paid'|'unconfirmed';method:'invoice'|'platform'|'other';posted:string|null;due:string|null;invoiceStatus:string};
const formatDate=(value:string)=>new Date(value.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).toLowerCase();
/** Draft from confirmed record facts only. Copying never sends or logs a message. */
export function draftFollowup(p:FollowupPayment,today:string,previousFollowups=0,signature=''){
 const greeting=p.contact?.trim()?`hey ${p.contact.trim().toLowerCase()},`:'hey,';
 const amount=p.amount===null?'the':'the '+new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:p.amount%100?2:0,maximumFractionDigits:2}).format(p.amount/100);
 const payment=`${amount} ${p.method==='platform'?'payout':'payment'}`;
 const work=(p.brands||p.title).replace(/\s*·\s*/g,' — ').toLowerCase();
 const posted=p.posted?` (posted ${formatDate(p.posted)})`:'';
 let body:string;
 if(p.status==='paid')body=`thanks, ${payment} for ${work} is marked as received on my side. please send the payment confirmation so i can keep my records up to date.`;
 else if(p.status==='unconfirmed')body=`checking in on ${payment} for ${work}${posted}. can you confirm whether it’s been sent?\n\nif it has, please send the payment confirmation. if it hasn’t, i need a clear payment date so i can keep track.`;
 else if(p.invoiceStatus==='needed')body=`following up on ${payment} for ${work}${posted}. please send the billing details and the email i should send my invoice to.\n\ni also need confirmation of when payment will be processed so we’re clear on the timeline.`;
 else if(p.due&&p.due<today)body=`${previousFollowups?'following up again':'checking in'} on ${payment} for ${work}${posted}. it was due on ${formatDate(p.due)} and is still outstanding.\n\nplease confirm the payment date and send the confirmation once it’s processed. ${previousFollowups?'i’ve already followed up on this, so i need a confirmed date rather than an open-ended update.':'i need a clear timeline so i can close this out.'}`;
 else if(p.due)body=`checking in on ${payment} for ${work}${posted}. it’s due ${p.due===today?'today':`on ${formatDate(p.due)}`}.\n\nplease confirm it’s scheduled${p.method==='platform'?' on the platform':''} and let me know if you need anything from me to process it. i’m keeping this on track for the agreed date.`;
 else body=`checking in on ${payment} for ${work}${posted}. please confirm when it will be processed${p.method==='platform'?' on the platform':''}.\n\ni need a clear payment date so i can plan around it. once it’s sent, please share the confirmation.`;
 return `${greeting}\n\n${body}\n\nthanks${signature?`,\n${signature.trim().toLowerCase()}`:""}`;
}
