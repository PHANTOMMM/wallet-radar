"use client";
import {useEffect,useRef} from 'react';

// Decorative geography only. Coast mask: Natural Earth, public domain 1:110m land.
export default function Globe(){
 const surface=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=surface.current!, ctx=el.getContext('2d'); if(!ctx)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'), PI=Math.PI;
  const map=new Image(); let pixels:Uint8ClampedArray|undefined;
  let angle=-.2,target=angle,drag:number|null=null,previous=0,frame=0,visible=true,start=performance.now();
  const points:number[][]=[];
  function sample(){
   points.length=0;
   for(let j=0;j<105;j++){
    const lat=(j/105-.5)*PI,cos=Math.cos(lat),n=Math.round(210*cos);
    for(let i=0;i<n;i++){
     const lon=i/n*2*PI-PI;
     const land=pixels?.[4*(Math.floor((1-j/105)*359)*720+Math.floor(i/n*720))];
     if(land||(!(j%4)&&!(i%4)))points.push([Math.sin(lon)*cos,-Math.sin(lat),Math.cos(lon)*cos,land?1:0]);
    }
   }
  }
  function draw(now:number){
   frame=0;if(!visible)return;
   const reduced=motion.matches,t=reduced?1:Math.min(1,(now-start)/3900);
   angle+=(target-angle)*(reduced?1:.19);
   const a=angle-.62*Math.pow(1-t,3)+(reduced?0:Math.min(.6,scrollY*.0012));
   const cos=Math.cos(a),sin=Math.sin(a),light=document.documentElement.dataset.mode==='light';
   const c=ctx!; c.setTransform(el.width/480,0,0,el.height/400,0,0);c.clearRect(0,0,480,400);c.translate(240,200);c.rotate(-.27);
   const ink=light?'#245825':'#cdfd85',hi=light?'#176332':'#ceff51';
   c.strokeStyle=ink;c.lineWidth=.85;
   for(const size of [159,181]){c.globalAlpha=.22;c.beginPath();c.arc(0,0,size,0,2*PI);c.stroke()}
   for(let k=0;k<120;k++){c.save();c.rotate(k*PI/60);c.globalAlpha=k%10?.36:.9;c.fillStyle=ink;c.fillRect(-.55,185,1.1,k%10?3:8);c.restore()}
   c.globalAlpha=1;const grad=c.createRadialGradient(-60,-80,10,0,0,159);grad.addColorStop(0,light?'#f8ffed':'#34482c');grad.addColorStop(.85,light?'#c3d7ac':'#0a1614');grad.addColorStop(1,light?'#f6ffe4':'#233721');c.fillStyle=grad;c.beginPath();c.arc(0,0,158,0,2*PI);c.fill();
   c.fillStyle=ink;
   for(const [x,y,z,land] of points){const d=z*cos-x*sin;if(d<0)continue;const u=x*cos+z*sin;const size=land?1.2+1.9*d:1.55;c.globalAlpha=land?.46+.52*d:.31;c.fillRect(u*156-size/2,y*156-size/2,size,size)}
   for(let i=0;i<3;i++){
    c.save();c.rotate([-.15,.78,-.92][i]);const w=[225,205,192][i],h=[57,87,68][i];c.strokeStyle=hi;c.globalAlpha=i?.46:.93;c.beginPath();c.ellipse(0,0,w,h,0,0,PI);c.stroke();
    const phase=[.55,2.4,1.4][i]+Math.sin(a*2+i)*.37; c.translate(w*Math.cos(phase),h*Math.sin(phase));c.fillStyle=hi;c.globalAlpha=.17;c.beginPath();c.arc(0,0,11,0,PI*2);c.fill();c.globalAlpha=1;c.beginPath();c.arc(0,0,5,0,PI*2);c.fill();c.restore()
   }
   c.globalAlpha=1;if(t<1||Math.abs(target-angle)>.001)queue();
  }
  function queue(){if(!frame&&visible)frame=requestAnimationFrame(draw)}
  const resize=new ResizeObserver(()=>{el.width=Math.round(el.clientWidth*Math.min(devicePixelRatio,2));el.height=Math.round(el.width*400/480);queue()});resize.observe(el);
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()});view.observe(el);
  const theme=new MutationObserver(queue);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});
  const down=(e:PointerEvent)=>{drag=e.clientX;previous=target;el.setPointerCapture(e.pointerId)};
  const move=(e:PointerEvent)=>{if(drag!==null){target=previous+(e.clientX-drag)*.014;queue()}};
  const up=(e:PointerEvent)=>{if(drag!==null&&Math.abs(e.clientX-drag)<5)target+=.75;drag=null;queue()};
  const cancel=()=>{drag=null};
  const key=(e:KeyboardEvent)=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();target+=e.key==='ArrowLeft'?-.55:.55;queue()}};
  sample();map.onload=()=>{const m=document.createElement('canvas');m.width=720;m.height=360;const cc=m.getContext('2d');if(!cc)return;cc.drawImage(map,0,0);pixels=cc.getImageData(0,0,720,360).data;sample();queue()};map.src='/land.png';
  el.onpointerdown=down;el.onpointermove=move;el.onpointerup=up;el.onpointercancel=cancel;el.onkeydown=key;
  window.addEventListener('scroll',queue,{passive:true});motion.addEventListener('change',queue);queue();
  return ()=>{visible=false;map.onload=null;resize.disconnect();theme.disconnect();view.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);motion.removeEventListener('change',queue);el.onpointerdown=el.onpointermove=el.onpointerup=el.onpointercancel=el.onkeydown=null};
 },[]);
 return <canvas className="orb" ref={surface} width="480" height="400" tabIndex={0} role="button" aria-label="Rotate radar globe"/>;
}
