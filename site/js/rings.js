(function(){var c=document.querySelector('.il-waves');if(!c||!c.getContext)return;var x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:821px)'),k=Math.min(devicePixelRatio||1,1.5),s=11,N=22,T=44,R=[],on=false,last=0,
rnd=function(){s=(s*16807)%2147483647;return s/2147483647},
low=[[1,.085,2.5],[2,.05,.7],[3,.034,2.1],[5,.016,4],[7,.008,1.2]],
st=[['#B8B3A9',1.6,.75],['#5E5A53',5,.7],['#8C877E',2.4,.7],['#4A4843',11,.6],['#A39E95',1.2,.8],['#736F68',3.4,.7],['#4A4843',7,.7]];
c.width=1200*k;c.height=660*k;
for(var i=0;i<N;i++){var w=low.concat([4,6,9,13].map(function(n){return[n,.0015+rnd()*.0035,rnd()*6.28]})),p=[],n=72,j;for(j=0;j<n;j++){var a=j/n*2*Math.PI,r=500;w.forEach(function(e){r+=500*e[1]*Math.sin(e[0]*a+e[2])});p.push([r*Math.cos(a),r*Math.sin(a)])}
var P=new Path2D(),m=function(a,b){return[(a[0]+b[0])/2,(a[1]+b[1])/2]},q=m(p[n-1],p[0]);P.moveTo(q[0],q[1]);for(j=0;j<n;j++){q=m(p[j],p[(j+1)%n]);P.quadraticCurveTo(p[j][0],p[j][1],q[0],q[1])}P.closePath();R.push({p:P,s:st[i%7],t:(i+rnd()*.68-.34)/N})}
function draw(t){x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,1200,660);R.forEach(function(r){var f=((t/T+r.t)%1+1)%1,o=f<.05?f*18:f<.55?.9-(f-.05)*.6:.6*(1-f)/.45,z=.075+1.085*f;x.setTransform(k,0,0,k,600*k,600*k);x.rotate(f*.12);x.scale(z,z);x.lineWidth=r.s[1]/z;x.strokeStyle=r.s[0];x.globalAlpha=o*r.s[2];x.stroke(r.p)})}
function go(t){if(!on)return;if(t-last>30){last=t;draw(t/1000)}requestAnimationFrame(go)}
draw(0);if(still||!('IntersectionObserver' in window))return;
new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting&&wide.matches;if(v&&!on){on=true;requestAnimationFrame(go)}else if(!v)on=false}).observe(document.getElementById('process'))})()
