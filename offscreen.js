import {parseAmazon} from './parsers/amazon.js';
import {parseFlipkart} from './parsers/flipkart.js';
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(message?.target!=='parser' || sender.id!==chrome.runtime.id) return;
  try {
    const parse = {amazon:parseAmazon,flipkart:parseFlipkart}[message.portal];
    if(!parse || typeof message.html!=='string') throw new Error('Invalid parser request');
    const doc=new DOMParser().parseFromString(message.html,'text/html');
    reply({ok:true,items:parse(doc)});
  } catch(e) { reply({ok:false,error:e.message}); }
});
