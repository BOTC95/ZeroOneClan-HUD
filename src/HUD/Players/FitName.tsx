import { useLayoutEffect, useRef } from "react";
export default function FitName({name}:{name:string}) {
  const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=ref.current;
    if(!el)return;
    let active=true;
    const fit=()=>{
      if(!active)return;
      el.style.fontSize="";
      if(!el.clientWidth)return;
      const size=parseFloat(getComputedStyle(el).fontSize);
      if(el.scrollWidth>el.clientWidth) {
        let next=Math.max(5,Math.floor(size*el.clientWidth/el.scrollWidth*10)/10);
        el.style.fontSize=`${next}px`;
        while(el.scrollWidth>el.clientWidth&&next>5){next=Math.max(5,next-.25);el.style.fontSize=`${next}px`;}
      }
    };
    fit();
    const observer=new ResizeObserver(fit);
    if(el.parentElement)observer.observe(el.parentElement);
    document.fonts?.ready.then(fit);
    return()=>{active=false;observer.disconnect();};
  },[name]);
  return <div ref={ref} className="z1c-name" title={name}>{name}</div>;
}
