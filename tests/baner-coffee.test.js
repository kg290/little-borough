import test from 'node:test';
import assert from 'node:assert/strict';
import {coffeePayment} from '../dist/baner-coffee.js';

test('coffee QR and every payment app use the same recipient and precise INR amount',()=>{
  for(const value of ['50','150','350','900','1','1.01','123.4','99999.99','100000']){
    const {upi,google,phonepe,paytm}=coffeePayment(value);
    const uri=new URL(upi),query=uri.search;
    assert.equal(uri.protocol,'upi:');
    assert.equal(uri.hostname,'pay');
    assert.deepEqual(Object.fromEntries(uri.searchParams),{
      pa:'karnajeetgosavi@oksbi',pn:'Karnajeet',am:Number(value).toFixed(2),cu:'INR',tn:'LittleBorough'
    });
    const intent=id=>'intent://pay'+query+'#Intent;scheme=upi;package='+id+';end';
    assert.equal(google,intent('com.google.android.apps.nbu.paisa.user'));
    assert.equal(phonepe,intent('com.phonepe.app'));
    assert.equal(paytm,intent('net.one97.paytm'));
    const ios=coffeePayment(value,true);
    assert.equal(ios.upi,upi);
    assert.equal(ios.google,'gpay://upi/pay'+query);
    assert.equal(ios.phonepe,'phonepe://pay'+query);
    assert.equal(ios.paytm,'paytmmp://pay'+query);
  }
});

test('invalid or ambiguous coffee amounts cannot create payment links',()=>{
  for(const value of ['',' ','0','.5','0.99','-10','1.','2.001','1e2','1,50','12+5','10&pa=other','100000.01','Infinity','NaN']){
    assert.equal(coffeePayment(value),null,value);
  }
  assert.equal(coffeePayment(' 001.20 ').label,'₹1.20');
  assert.equal(coffeePayment('100000').label,'₹1,00,000');
});
