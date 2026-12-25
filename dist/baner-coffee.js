import {encode} from './vendor/uqr.js';

const upiID='karnajeetgosavi@oksbi',payee='Karnajeet';

// All four app links and the QR must describe the same one-time payment.
export function coffeePayment(value,ios=false){
  const raw=value.trim();
  if(!/^\d+(?:\.\d{1,2})?$/.test(raw))return null;
  const amount=Number(raw);
  if(amount<1||amount>100000)return null;
  const label='₹'+amount.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(amount)?0:2});
  const query='?pa='+upiID+'&pn='+encodeURIComponent(payee)+'&am='+amount.toFixed(2)+'&cu=INR&tn=LittleBorough';
  const app=(scheme,id)=>ios?scheme+query:'intent://pay'+query+'#Intent;scheme=upi;package='+id+';end';
  return {amount,label,upi:'upi://pay'+query,
    google:app('gpay://upi/pay','com.google.android.apps.nbu.paisa.user'),
    phonepe:app('phonepe://pay','com.phonepe.app'),
    paytm:app('paytmmp://pay','net.one97.paytm')};
}

function drawQR(canvas,uri){
  // Keep the quiet zone and whole modules in the downloaded PNG.
  const {size,data}=encode(uri,{ecc:'M',border:4});
  canvas.width=canvas.height=size*12;
  const g=canvas.getContext('2d');
  g.scale(12,12);
  g.fillStyle='#fffcf6';g.fillRect(0,0,size,size);
  g.fillStyle='#301f15';
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(data[y][x])g.fillRect(x,y,1,1);
}

export function coffeeDialog(dialog){
  const get=name=>dialog.querySelector('#coffee-'+name);
  const custom=get('custom'),id=get('id'),qr=get('qr'),save=get('save'),error=get('error');
  const help=get('help'),hint=help.textContent,links=dialog.querySelectorAll('[data-app]');
  const choices=dialog.querySelectorAll('input[type=radio]');
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const mobile=ios||/Android/.test(navigator.userAgent);
  get('name').textContent=payee;
  id.value=upiID;
  id.onclick=()=>id.select();

  function update(choice){
    const value=choice?choice.value:custom.value;
    const payment=coffeePayment(value,ios);
    help.textContent=hint;
    for(const link of links){
      if(payment)link.href=payment[link.dataset.app];
      else link.removeAttribute('href');
    }
    save.disabled=!payment;
    custom.setAttribute('aria-invalid',String(!payment));
    qr.hidden=!payment;
    error.hidden=!!payment;
    if(!payment){
      qr.width=0;
      error.textContent='Pick a preset or enter ₹1 to ₹1,00,000 with up to two decimal places.';
      get('summary').textContent='Choose an amount';
      get('app-title').textContent='Pay in your UPI app';
      return;
    }
    error.textContent='';
    const description=choice?choice.labels[0].querySelector('span').textContent+' of coffee':'Your own amount';
    get('summary').textContent=description+' · '+payment.label;
    get('app-title').textContent='Or pay '+payment.label+' in your UPI app';
    qr.setAttribute('aria-label','Scan to pay '+payment.label+' to '+payee+' via UPI');
    qr.dataset.amount=payment.amount;
    drawQR(qr,payment.upi);
  }
  for(const choice of choices)choice.onchange=()=>{
    custom.value='';
    update(choice);
  };
  custom.oninput=()=>{
    for(const choice of choices)choice.checked=false;
    update();
  };
  custom.onkeydown=e=>{if(e.key==='Enter')custom.blur();};
  for(const link of links)link.onclick=e=>{
    if(!link.hasAttribute('href')||mobile)return;
    e.preventDefault();
    const app=link.dataset.app==='upi'?'your UPI app':link.textContent;
    help.textContent='Open '+app+' on your phone and scan this QR code.';
  };
  get('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(upiID);
      help.textContent='UPI ID copied.';
    }catch{
      id.focus();id.select();
      help.textContent='Copy the selected UPI ID below and paste it in your payment app.';
    }
  };
  save.onclick=()=>{
    const link=document.createElement('a');
    link.download='Little-Borough-UPI-'+qr.dataset.amount+'.png';
    link.href=qr.toDataURL('image/png');
    link.click();
  };
  return ()=>{
    const initial=dialog.querySelector('input[type=radio][checked]');
    initial.checked=true;
    custom.value='';
    update(initial);
    dialog.showModal();
    dialog.querySelector('.coffee-body').scrollTop=0;
  };
}
