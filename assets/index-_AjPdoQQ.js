(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();class cc{ctx=null;masterGain=null;worldLowpass=null;dryFinaleBus=null;roomConvolver=null;roomWetGain=null;memoryConvolver=null;memoryWetGain=null;ambientSource=null;ambientFilter=null;ambientGain=null;humOsc1=null;humOsc2=null;humFilter=null;humGain=null;chargeOsc1=null;chargeOsc2=null;chargeFilter=null;chargeGain=null;epilogueBreezeSource=null;epilogueBreezeGain=null;noiseBuffer=null;pinkNoiseBuffer=null;initialized=!1;masterVolume=.8;isStealthed=!1;currentAmbient="silence";heartbeatTimer=0;stepTimer=0;chargeFlutterPhase=0;config;constructor(t){this.config=t}setConfig(t){this.config=t}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.masterVolume,this.ctx.currentTime,.03)}unlock(){if(typeof window>"u")return;const t=window.AudioContext||window.webkitAudioContext;if(t){if(!this.ctx){try{this.ctx=new t}catch{return}this.buildGraph()}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}}buildGraph(){if(!this.ctx||this.initialized)return;const t=this.ctx;this.masterGain=t.createGain(),this.masterGain.gain.value=this.masterVolume;const e=t.createDynamicsCompressor();e.threshold.value=-8,e.knee.value=12,e.ratio.value=4,e.attack.value=.005,e.release.value=.14,this.masterGain.connect(e),e.connect(t.destination),this.worldLowpass=t.createBiquadFilter(),this.worldLowpass.type="lowpass",this.worldLowpass.frequency.value=this.config.NORMAL_LOWPASS_HZ,this.worldLowpass.Q.value=.85,this.worldLowpass.connect(this.masterGain),this.dryFinaleBus=t.createGain(),this.dryFinaleBus.gain.value=1,this.dryFinaleBus.connect(this.masterGain),this.noiseBuffer=this.createWhiteNoiseBuffer(t,3),this.pinkNoiseBuffer=this.createPinkNoiseBuffer(t,4),this.roomConvolver=t.createConvolver(),this.roomConvolver.buffer=this.createRoomIR(t,1.65,2.4,3400),this.roomWetGain=t.createGain(),this.roomWetGain.gain.value=.34,this.roomConvolver.connect(this.roomWetGain),this.roomWetGain.connect(this.worldLowpass),this.memoryConvolver=t.createConvolver(),this.memoryConvolver.buffer=this.createRoomIR(t,2.6,1.75,2100);const n=t.createBiquadFilter();n.type="bandpass",n.frequency.value=1350,n.Q.value=.7,this.memoryWetGain=t.createGain(),this.memoryWetGain.gain.value=.72,this.memoryConvolver.connect(n),n.connect(this.memoryWetGain),this.memoryWetGain.connect(this.dryFinaleBus),this.ambientSource=t.createBufferSource(),this.ambientSource.buffer=this.pinkNoiseBuffer,this.ambientSource.loop=!0,this.ambientFilter=t.createBiquadFilter(),this.ambientFilter.type="bandpass",this.ambientFilter.frequency.value=340,this.ambientFilter.Q.value=.65,this.ambientGain=t.createGain(),this.ambientGain.gain.value=1e-4,this.ambientSource.connect(this.ambientFilter),this.ambientFilter.connect(this.ambientGain),this.ambientGain.connect(this.worldLowpass),this.ambientSource.start(),this.humOsc1=t.createOscillator(),this.humOsc2=t.createOscillator(),this.humOsc1.type="sawtooth",this.humOsc2.type="triangle",this.humOsc1.frequency.value=57.5,this.humOsc2.frequency.value=60.8,this.humFilter=t.createBiquadFilter(),this.humFilter.type="lowpass",this.humFilter.frequency.value=175,this.humFilter.Q.value=2.4,this.humGain=t.createGain(),this.humGain.gain.value=1e-4,this.humOsc1.connect(this.humFilter),this.humOsc2.connect(this.humFilter),this.humFilter.connect(this.humGain),this.humGain.connect(this.worldLowpass),this.humOsc1.start(),this.humOsc2.start(),this.chargeOsc1=t.createOscillator(),this.chargeOsc2=t.createOscillator(),this.chargeOsc1.type="sine",this.chargeOsc2.type="triangle",this.chargeOsc1.frequency.value=196,this.chargeOsc2.frequency.value=293.66,this.chargeFilter=t.createBiquadFilter(),this.chargeFilter.type="lowpass",this.chargeFilter.frequency.value=950,this.chargeFilter.Q.value=1.6,this.chargeGain=t.createGain(),this.chargeGain.gain.value=1e-4,this.chargeOsc1.connect(this.chargeFilter),this.chargeOsc2.connect(this.chargeFilter),this.chargeFilter.connect(this.chargeGain),this.chargeGain.connect(this.worldLowpass),this.roomConvolver&&this.chargeGain.connect(this.roomConvolver),this.chargeOsc1.start(),this.chargeOsc2.start(),this.initialized=!0,this.setAmbient(this.currentAmbient)}createWhiteNoiseBuffer(t,e){const n=Math.floor(t.sampleRate*e),s=t.createBuffer(1,n,t.sampleRate),r=s.getChannelData(0);for(let a=0;a<n;a++)r[a]=Math.random()*2-1;return s}createPinkNoiseBuffer(t,e){const n=Math.floor(t.sampleRate*e),s=t.createBuffer(1,n,t.sampleRate),r=s.getChannelData(0);let a=0,o=0,l=0,c=0,h=0,u=0,p=0;for(let d=0;d<n;d++){const m=Math.random()*2-1;a=.99886*a+m*.0555179,o=.99332*o+m*.0750759,l=.969*l+m*.153852,c=.8665*c+m*.3104856,h=.55*h+m*.5329522,u=-.7616*u-m*.016898,r[d]=(a+o+l+c+h+u+p+m*.5362)*.08,p=m*.115926}return s}createRoomIR(t,e,n,s){const r=Math.floor(t.sampleRate*e),a=t.createBuffer(2,r,t.sampleRate),o=Math.exp(-2*Math.PI*s/t.sampleRate);for(let l=0;l<2;l++){const c=a.getChannelData(l);let h=0;for(let u=0;u<r;u++){const p=u/r,d=Math.pow(1-p,n);h=(Math.random()*2-1)*d*(1-o)+h*o,c[u]=h*.65}}return a}setAmbient(t){if(this.currentAmbient=t,!this.ctx||!this.ambientFilter||!this.ambientGain)return;const e=this.ctx.currentTime,s={empty_room:{freq:260,q:.7,gain:.055},lecture:{freq:440,q:.55,gain:.075},party:{freq:620,q:.45,gain:.11},corridor:{freq:310,q:.85,gain:.065},cold_room:{freq:185,q:1.8,gain:.07},arena:{freq:380,q:.75,gain:.085},silence:{freq:300,q:.7,gain:1e-4}}[t];this.ambientFilter.frequency.setTargetAtTime(s.freq,e,.25),this.ambientFilter.Q.setTargetAtTime(s.q,e,.25),this.ambientGain.gain.setTargetAtTime(s.gain,e,t==="silence"?.06:.28)}cutToAbsoluteSilence(){if(this.setAmbient("silence"),this.stopEpilogueBreeze(.02),!this.ctx||!this.humGain||!this.worldLowpass)return;const t=this.ctx.currentTime;this.humGain.gain.cancelScheduledValues(t),this.humGain.gain.setTargetAtTime(1e-4,t,.03),this.chargeGain&&(this.chargeGain.gain.cancelScheduledValues(t),this.chargeGain.gain.setTargetAtTime(1e-4,t,.02)),this.worldLowpass.frequency.setTargetAtTime(this.config.NORMAL_LOWPASS_HZ,t,.05)}updateContinuous(t){if(!this.ctx||!this.initialized||!this.worldLowpass||!this.humGain||!this.humFilter)return;const e=this.ctx.currentTime;if(t.stealthed!==this.isStealthed){this.isStealthed=t.stealthed,t.stealthed&&this.playStealthClothRustle();const r=t.stealthed?this.config.STEALTH_LOWPASS_HZ:this.config.NORMAL_LOWPASS_HZ;this.worldLowpass.frequency.cancelScheduledValues(e),this.worldLowpass.frequency.setValueAtTime(Math.max(120,this.worldLowpass.frequency.value),e),this.worldLowpass.frequency.exponentialRampToValueAtTime(r,e+this.config.STEALTH_LOWPASS_RAMP_SEC)}if(t.inSilenceBeat){this.humGain.gain.setTargetAtTime(1e-4,e,.04),this.chargeGain&&this.chargeGain.gain.setTargetAtTime(1e-4,e,.03);return}const n=!t.stealthed&&t.gazeCount>0,s=n?Math.min(.24,.09+t.gazeIntensity*.09+(t.gazeCount>1?.07:0)):1e-4;if(this.humGain.gain.setTargetAtTime(s,e,.08),this.humFilter.frequency.setTargetAtTime(n?155+t.gazeIntensity*140+(t.gazeCount>1?90:0):130,e,.08),this.chargeOsc1&&this.chargeOsc2&&this.chargeFilter&&this.chargeGain)if(t.chargingLight&&t.lightCharge>.015){this.chargeFlutterPhase+=t.dt*(t.gazeCount>=2?26:t.gazeCount===1?15:12);const r=!!(t.act1CallMode&&t.lightCharge<.5),a=!!(t.act1CallMode&&t.lightCharge>=.5),o=196*Math.pow(2,t.lightCharge*.96),l=t.gazeCount>=2?Math.sin(this.chargeFlutterPhase)*14:t.gazeCount===1||r?Math.sin(this.chargeFlutterPhase)*6.5:Math.sin(this.chargeFlutterPhase*.45)*1.2,c=t.gazeCount>=2?1.06:1.498;this.chargeOsc1.frequency.setTargetAtTime(Math.max(110,o+l),e,.04),this.chargeOsc2.frequency.setTargetAtTime(Math.max(120,(o+l)*c),e,.04);const h=a?1650+t.lightCharge*900:t.gazeCount>=2?520+t.lightCharge*420:780+t.lightCharge*950;this.chargeFilter.frequency.setTargetAtTime(h,e,.05);const u=r?.65+.35*Math.sin(this.chargeFlutterPhase*1.2):1,p=(.024+t.lightCharge*.062)*u;this.chargeGain.gain.setTargetAtTime(p,e,.04)}else this.chargeGain.gain.setTargetAtTime(1e-4,e,.05);if(t.chargingLight&&(t.gazeCount>0||t.lightCharge>.15)||n){const r=Math.max(t.lightCharge*(t.gazeCount>0?1:.45),n?.35+t.gazeIntensity*.45:0),a=Math.max(.36,.88-r*.46);this.heartbeatTimer-=t.dt,this.heartbeatTimer<=0&&(this.heartbeatTimer=a,this.playHeartbeatThump(.14+r*.24))}else this.heartbeatTimer=Math.min(this.heartbeatTimer,.18);if(!t.stealthed&&t.moveSpeed>28){const r=t.squeezingGap?.56:Math.max(.28,.48-t.moveSpeed/1400);this.stepTimer-=t.dt,this.stepTimer<=0&&(this.stepTimer=r,this.playFootstep(t.squeezingGap))}else this.stepTimer=.08}playHeartbeatThump(t){if(!this.ctx||!this.worldLowpass)return;const e=this.ctx,n=e.currentTime,s=(r,a,o,l)=>{const c=e.createOscillator(),h=e.createGain();c.type="sine",c.frequency.setValueAtTime(a,n+r),c.frequency.exponentialRampToValueAtTime(o,n+r+.11),h.gain.setValueAtTime(1e-4,n+r),h.gain.linearRampToValueAtTime(l,n+r+.015),h.gain.exponentialRampToValueAtTime(1e-4,n+r+.15),c.connect(h),h.connect(this.worldLowpass),c.start(n+r),c.stop(n+r+.17)};s(0,74,35,t),s(.15,60,32,t*.65)}playTASkippedBeat(){if(!this.ctx||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=(s,r,a)=>{const o=t.createOscillator(),l=t.createGain();o.type="sine",o.frequency.setValueAtTime(r,e+s),o.frequency.exponentialRampToValueAtTime(34,e+s+.12),l.gain.setValueAtTime(1e-4,e+s),l.gain.linearRampToValueAtTime(a,e+s+.014),l.gain.exponentialRampToValueAtTime(1e-4,e+s+.16),o.connect(l),l.connect(this.worldLowpass),o.start(e+s),o.stop(e+s+.18)};n(0,68,.18),n(.32,78,.22),n(.45,62,.14)}playFootstep(t){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const e=this.ctx,n=e.currentTime,s=e.createBufferSource();s.buffer=this.noiseBuffer;const r=e.createBiquadFilter();r.type="bandpass",r.frequency.value=t?520:280+Math.random()*90,r.Q.value=t?1.8:1.1;const a=e.createGain(),o=t?.11:.048;a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(t?.08:.042,n+.01),a.gain.exponentialRampToValueAtTime(1e-4,n+o),s.connect(r),r.connect(a),a.connect(this.worldLowpass),s.start(n,Math.random()*1.5,o+.02)}playStealthDenied(){if(!this.ctx||!this.dryFinaleBus)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="triangle",n.frequency.setValueAtTime(165,e),n.frequency.exponentialRampToValueAtTime(82,e+.055),s.gain.setValueAtTime(.12,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.065),n.connect(s),s.connect(this.dryFinaleBus),n.start(e),n.stop(e+.075)}playBreakthroughChime(t=0){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const e=this.ctx,n=e.currentTime,s=392*Math.pow(2,t/12),r=[[1,.2,1.35],[2,.09,.95],[3.005,.045,.65],[5.01,.02,.35]];for(const[a,o,l]of r){const c=e.createOscillator(),h=e.createGain();c.type="sine",c.frequency.setValueAtTime(s*a,n),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(o,n+.008),h.gain.exponentialRampToValueAtTime(1e-4,n+l),c.connect(h),h.connect(this.worldLowpass),h.connect(this.roomConvolver),c.start(n),c.stop(n+l+.05)}}playWarmThanks(){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime;[392,493.88].forEach((s,r)=>{const a=e+r*.14,o=t.createOscillator(),l=t.createGain();o.type="sine",o.frequency.setValueAtTime(s,a),l.gain.setValueAtTime(1e-4,a),l.gain.linearRampToValueAtTime(.11,a+.015),l.gain.exponentialRampToValueAtTime(1e-4,a+.85),o.connect(l),l.connect(this.worldLowpass),l.connect(this.roomConvolver),o.start(a),o.stop(a+.9)})}playMultiGazeBreak(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="sawtooth",n.frequency.setValueAtTime(220,e),n.frequency.exponentialRampToValueAtTime(64,e+.24);const r=t.createBiquadFilter();r.type="lowpass",r.frequency.setValueAtTime(640,e),r.frequency.exponentialRampToValueAtTime(140,e+.24),s.gain.setValueAtTime(.15,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.26),n.connect(r),r.connect(s),s.connect(this.worldLowpass),n.start(e),n.stop(e+.28)}playRejectSting(){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=[311.13,329.63];for(const s of n){const r=t.createOscillator(),a=t.createGain(),o=t.createBiquadFilter();r.type="sawtooth",r.frequency.value=s,o.type="bandpass",o.frequency.value=1100,o.Q.value=1.6,a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(.085,e+.012),a.gain.exponentialRampToValueAtTime(1e-4,e+.42),r.connect(o),o.connect(a),a.connect(this.worldLowpass),a.connect(this.roomConvolver),r.start(e),r.stop(e+.46)}}playSputterIgnite(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.noiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(700,e),s.frequency.linearRampToValueAtTime(1400,e+.35),s.Q.value=2;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.07,e+.14),r.gain.exponentialRampToValueAtTime(1e-4,e+.42),n.connect(s),s.connect(r),r.connect(this.worldLowpass),n.start(e,Math.random(),.44)}playSputterCrackle(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.noiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.value=2900+Math.random()*700,s.Q.value=3.2;const r=t.createGain();r.gain.setValueAtTime(.14,e),r.gain.exponentialRampToValueAtTime(1e-4,e+.055),n.connect(s),s.connect(r),r.connect(this.worldLowpass),n.start(e,Math.random()*1.5,.07)}playPoliteApplause(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=[.08,.16,.25,.33,.41,.52,.61,.74,.85,.99,1.15,1.32,1.54,1.78];for(const s of n){const r=e+s+(Math.random()-.5)*.03,a=t.createBufferSource();a.buffer=this.noiseBuffer;const o=t.createBiquadFilter();o.type="bandpass",o.frequency.value=1150+Math.random()*550,o.Q.value=1.5;const l=t.createGain(),c=Math.max(.3,1-s/2.2);l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.095*c,r+.005),l.gain.exponentialRampToValueAtTime(1e-4,r+.085),a.connect(o),o.connect(l),l.connect(this.worldLowpass),l.connect(this.roomConvolver),a.start(r,Math.random()*1.5,.1)}}playCrackSeed(t,e=0){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus)return;const n=this.ctx,s=n.currentTime;let r=1;t==="buried"?r=Math.pow(10,this.config.CRACK_SEED_DB_OFFSET/20)*.72:t==="finale"?r=.92:r=.56;const a=n.createGain();if(a.gain.value=r,a.connect(this.dryFinaleBus),t==="finale"&&this.roomConvolver){const _=n.createGain();_.gain.value=.25,a.connect(_),_.connect(this.roomConvolver)}const o=1+e*.015,l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="highpass",c.frequency.value=3200;const h=n.createGain();h.gain.setValueAtTime(.65,s),h.gain.exponentialRampToValueAtTime(1e-4,s+.014),l.connect(c),c.connect(h),h.connect(a),l.start(s,Math.random()*1.2,.02);const u=[[3480*o,.24,.042],[5920*o,.16,.032],[8410*o,.09,.022]];for(const[_,g,f]of u){const v=n.createOscillator(),y=n.createGain();v.type="sine",v.frequency.setValueAtTime(_,s),v.frequency.exponentialRampToValueAtTime(_*.94,s+f),y.gain.setValueAtTime(g,s),y.gain.exponentialRampToValueAtTime(1e-4,s+f),v.connect(y),y.connect(a),v.start(s),v.stop(s+f+.01)}const p=n.createBufferSource();p.buffer=this.noiseBuffer;const d=n.createBiquadFilter();d.type="bandpass",d.frequency.value=5100,d.Q.value=4.5;const m=n.createGain();m.gain.setValueAtTime(1e-4,s+.006),m.gain.linearRampToValueAtTime(.18,s+.01),m.gain.exponentialRampToValueAtTime(1e-4,s+.036),p.connect(d),d.connect(m),m.connect(a),p.start(s+.006,Math.random()*1.2,.04)}playFinaleCrackWithEcho(t,e){if(this.playCrackSeed("finale",e%3-1),!this.ctx||!this.noiseBuffer||!this.memoryConvolver)return;const n=this.ctx,s=n.currentTime+.03,r=Math.max(.15,Math.min(.2,this.config.REVEAL_ECHO_FRAGMENT_SEC));if(t==="act1_classroom"){const a=n.createBufferSource();a.buffer=this.noiseBuffer;const o=n.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(1650,s),o.frequency.linearRampToValueAtTime(2950,s+r),o.Q.value=2.6;const l=n.createGain();l.gain.setValueAtTime(1e-4,s),l.gain.linearRampToValueAtTime(.16,s+.04),l.gain.exponentialRampToValueAtTime(1e-4,s+r),a.connect(o),o.connect(l),l.connect(this.memoryConvolver),a.start(s,Math.random()*1.2,r+.02)}else if(t==="act2_party")[0,.095].forEach((a,o)=>{const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=o===0?1280:1480,c.Q.value=1.6;const h=n.createGain();h.gain.setValueAtTime(1e-4,s+a),h.gain.linearRampToValueAtTime(.22,s+a+.006),h.gain.exponentialRampToValueAtTime(1e-4,s+a+.075),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+a,Math.random()*1.2,.09)});else if(t==="act3_corridor"){const a=n.createOscillator(),o=n.createGain();a.type="triangle",a.frequency.setValueAtTime(620,s),a.frequency.exponentialRampToValueAtTime(180,s+.04),o.gain.setValueAtTime(.16,s),o.gain.exponentialRampToValueAtTime(1e-4,s+.05),a.connect(o),o.connect(this.memoryConvolver),a.start(s),a.stop(s+.06);const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=420,c.Q.value=1.4;const h=n.createGain();h.gain.setValueAtTime(1e-4,s+.08),h.gain.linearRampToValueAtTime(.15,s+.095),h.gain.exponentialRampToValueAtTime(1e-4,s+r),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+.08,Math.random(),.1)}else[0,.055,.115].forEach((a,o)=>{const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=2200+o*240,c.Q.value=3.8;const h=n.createGain();h.gain.setValueAtTime(.18,s+a),h.gain.exponentialRampToValueAtTime(1e-4,s+a+.032),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+a,Math.random()*1.2,.04)})}playDoorOpen(t){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus||!this.roomConvolver)return;const e=this.ctx,n=e.currentTime;[940,2180,380].forEach((a,o)=>{const l=e.createOscillator(),c=e.createGain();l.type=o===2?"triangle":"sine",l.frequency.setValueAtTime(a,n),l.frequency.exponentialRampToValueAtTime(a*.65,n+.055),c.gain.setValueAtTime(o===0?.24:.14,n),c.gain.exponentialRampToValueAtTime(1e-4,n+.068),l.connect(c),c.connect(this.dryFinaleBus),c.connect(this.roomConvolver),l.start(n),l.stop(n+.08)});const r=n+.2;if(t==="narrow"){const a=e.createOscillator(),o=e.createOscillator(),l=e.createGain(),c=e.createBiquadFilter(),h=e.createGain();a.type="sawtooth",a.frequency.setValueAtTime(215,r),a.frequency.linearRampToValueAtTime(365,r+.45),a.frequency.linearRampToValueAtTime(280,r+.62),o.type="sine",o.frequency.value=26,l.gain.value=34,o.connect(l),l.connect(a.frequency),c.type="bandpass",c.frequency.value=640,c.Q.value=2.4,h.gain.setValueAtTime(1e-4,r),h.gain.linearRampToValueAtTime(.16,r+.09),h.gain.setValueAtTime(.14,r+.54),h.gain.exponentialRampToValueAtTime(1e-4,r+.66),a.connect(c),c.connect(h),h.connect(this.dryFinaleBus),h.connect(this.roomConvolver),a.start(r),o.start(r),a.stop(r+.7),o.stop(r+.7)}else{const a=e.createBufferSource();a.buffer=this.pinkNoiseBuffer;const o=e.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(260,r),o.frequency.exponentialRampToValueAtTime(840,r+.65),o.frequency.exponentialRampToValueAtTime(340,r+1.35),o.Q.value=.85;const l=e.createGain();l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.28,r+.28),l.gain.exponentialRampToValueAtTime(1e-4,r+1.4),a.connect(o),o.connect(l),l.connect(this.dryFinaleBus),l.connect(this.roomConvolver),a.start(r,0,1.45);const c=e.createOscillator(),h=e.createGain();c.type="triangle",c.frequency.setValueAtTime(118,r),c.frequency.exponentialRampToValueAtTime(88,r+.9),h.gain.setValueAtTime(1e-4,r),h.gain.linearRampToValueAtTime(.14,r+.12),h.gain.exponentialRampToValueAtTime(1e-4,r+1),c.connect(h),h.connect(this.dryFinaleBus),c.start(r),c.stop(r+1.05)}}playDoorShutClick(){if(!this.ctx||!this.dryFinaleBus||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="triangle",n.frequency.setValueAtTime(155,e),n.frequency.exponentialRampToValueAtTime(52,e+.14),s.gain.setValueAtTime(.22,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.18),n.connect(s),s.connect(this.dryFinaleBus),s.connect(this.roomConvolver),n.start(e),n.stop(e+.2)}playStealthClothRustle(){if(!this.ctx||!this.pinkNoiseBuffer||!this.masterGain)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.pinkNoiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(920,e),s.frequency.exponentialRampToValueAtTime(480,e+.085),s.Q.value=1.2;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.045,e+.018),r.gain.exponentialRampToValueAtTime(1e-4,e+.09),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(e,Math.random()*1.8,.1)}playFeltPianoNote(t,e=.13,n=2.8,s=0){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus||!this.roomConvolver)return;const r=this.ctx,a=r.currentTime+s,o=440*Math.pow(2,(t-69)/12),l=r.createBiquadFilter();l.type="lowpass",l.frequency.setValueAtTime(Math.min(2600,o*3.8),a),l.frequency.exponentialRampToValueAtTime(Math.max(380,o*1.4),a+n*.65),l.Q.value=.55;const c=r.createGain();c.gain.setValueAtTime(1e-4,a),c.gain.linearRampToValueAtTime(e,a+.022),c.gain.exponentialRampToValueAtTime(e*.36,a+n*.35),c.gain.exponentialRampToValueAtTime(1e-4,a+n),l.connect(c),c.connect(this.dryFinaleBus),c.connect(this.roomConvolver);const h=[[1,.68,0],[1.0012,.34,0],[2.001,.2,0],[3.004,.06,0]];for(const[m,_,g]of h){const f=r.createOscillator(),v=r.createGain();f.type=m<1.5?"triangle":"sine",f.frequency.setValueAtTime(o*m,a),v.gain.value=_,f.connect(v),v.connect(l),f.start(a),f.stop(a+n+.06)}const u=r.createBufferSource();u.buffer=this.noiseBuffer;const p=r.createBiquadFilter();p.type="lowpass",p.frequency.value=420;const d=r.createGain();d.gain.setValueAtTime(e*.25,a),d.gain.exponentialRampToValueAtTime(1e-4,a+.028),u.connect(p),p.connect(d),d.connect(this.dryFinaleBus),u.start(a,Math.random()*1.2,.035)}playFeltPianoInterval(t,e=.11,n=.32,s=3.2){t.forEach((r,a)=>{this.playFeltPianoNote(r,e,s,a*n)})}startEpilogueBreeze(){if(!this.ctx||!this.pinkNoiseBuffer||!this.dryFinaleBus)return;this.stopEpilogueBreeze(.02);const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.pinkNoiseBuffer,n.loop=!0;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.value=390,s.Q.value=.75;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.048,e+1.4),n.connect(s),s.connect(r),r.connect(this.dryFinaleBus),n.start(e),this.epilogueBreezeSource=n,this.epilogueBreezeGain=r,this.playFeltPianoInterval([57,64],.085,.55,4.2)}stopEpilogueBreeze(t=.015){if(!this.ctx)return;const e=this.ctx.currentTime;if(this.epilogueBreezeGain&&(this.epilogueBreezeGain.gain.cancelScheduledValues(e),this.epilogueBreezeGain.gain.setTargetAtTime(1e-4,e,t),this.epilogueBreezeGain=null),this.epilogueBreezeSource){const n=this.epilogueBreezeSource;this.epilogueBreezeSource=null,setTimeout(()=>{try{n.stop()}catch{}},Math.max(40,t*4e3))}}}const hc=Object.freeze({PX_PER_METER:60,BASE_MOVE_SPEED:210,STEALTH_SPEED_MULT:1.05,GAZE_WALK_MOVE_MULT:.65,LIGHT_CHARGE_TIME:1.35,LIGHT_CHARGE_UNDER_GAZE_MULT:.45,LIGHT_DRAIN_MULTI_GAZE:.5,MULTI_GAZE_BREAK_TIME:1.2,LIGHT_UNDER_GAZE_MOVE_MULT:.55,LIGHT_IDLE_DECAY_RATE:.004,LIGHT_SUCCESS_RECOVERY:.12,LIGHT_MIN_POWER:.15,ACT3_LOSS_TARGET_POWER:.2,TA_AURA_RADIUS:140,TA_STUTTER_INTERVAL:1.15,TA_LEAK_INTERVAL:1.55,LIGHT_BURST_RADIUS:145,LIGHT_BURST_HITSTOP:.06,SPUTTER_STRUGGLE_TIME:.9,SPUTTER_COMMIT_THRESHOLD:.6,SPUTTER_FLAME_PEAK_TIME:.4,PLAYER_RADIUS:18,CONE_DEFAULT_ANGLE:55,CONE_DEFAULT_RANGE:240,GAZE_EXPOSURE_STAGGER:1.8,GAZE_STAGGER_DURATION:.35,GAZE_STAGGER_PUSHBACK:34,GAZE_SNAP_RADIUS:300,GAZE_SNAP_SPEED:260,CARRY_MOVE_MULT:.85,CARRY_HEAVY_MOVE_MULT:.72,REJECT_STAGGER_DURATION:.4,ACT3_DOOR_WINDOW:48,ACT3_DOOR_GRACE_WINDOW:.15,ACT3_COLD_ROOM_DURATION:4,ACT3_MISS_PAUSE_DURATION:1.5,CRACK_MIN_GUARANTEED:4,CRACK_MAX_TOTAL:9,FULL_OPEN_THRESHOLD:6,CRACK_SEED_DB_OFFSET:-16,FINAL_STAGE_REAL_SEC:110,FINAL_FAIL_ATTEMPTS:2,FINAL_REVEAL_TOTAL_CHIME_SEC:2,REVEAL_ECHO_FRAGMENT_SEC:.18,DOOR_OPEN_AUDIO_SEC:1.8,EPILOGUE_IDLE_FADE_SEC:15,NARROW_SQUEEZE_MOVE_MULT:.46,STEALTH_LOWPASS_RAMP_SEC:.08,STEALTH_LOWPASS_HZ:420,NORMAL_LOWPASS_HZ:16500});function uc(i={}){return{...hc,...i}}function ge(i,t){return Math.hypot(i.x-t.x,i.y-t.y)}function bs(i){for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return i}function Us(i,t){return bs(t-i)}function pe(i,t,e){return Math.max(t,Math.min(e,i))}function Wa(i,t,e){return i+(t-i)*pe(e,0,1)}function Xa(i){const t=i.x,e=i.y,n=i.x+i.w,s=i.y+i.h;return[{ax:t,ay:e,bx:n,by:e},{ax:n,ay:e,bx:n,by:s},{ax:n,ay:s,bx:t,by:s},{ax:t,ay:s,bx:t,by:e}]}function dc(i,t,e){const n=pe(i.x,e.x,e.x+e.w),s=pe(i.y,e.y,e.y+e.h),r=i.x-n,a=i.y-s,o=r*r+a*a;if(o>=t*t)return i;if(o>1e-8){const d=Math.sqrt(o),m=t-d;return{x:i.x+r/d*m,y:i.y+a/d*m}}const l=i.x-e.x,c=e.x+e.w-i.x,h=i.y-e.y,u=e.y+e.h-i.y,p=Math.min(l,c,h,u);return p===l?{x:e.x-t,y:i.y}:p===c?{x:e.x+e.w+t,y:i.y}:p===h?{x:i.x,y:e.y-t}:{x:i.x,y:e.y+e.h+t}}function qa(i,t,e){let n={x:i.x,y:i.y};for(let s=0;s<2;s++)for(const r of e)n=dc(n,t,r);return n}function pl(i,t,e,n,s,r){const a=r.bx-r.ax,o=r.by-r.ay,l=e*o-n*a;if(Math.abs(l)<1e-9)return null;const c=r.ax-i,h=r.ay-t,u=(c*o-h*a)/l,p=(c*n-h*e)/l;return u>=0&&u<=s&&p>=-1e-6&&p<=1+1e-6?u:null}function fc(i,t,e,n){const s=Math.cos(t),r=Math.sin(t);let a=e;for(let o=0;o<n.length;o++){const l=pl(i.x,i.y,s,r,a,n[o]);l!==null&&l<a&&(a=l)}return a}function ml(i,t,e){const n=t.x-i.x,s=t.y-i.y,r=Math.hypot(n,s);if(r<1e-4)return!0;const a=n/r,o=s/r;for(let l=0;l<e.length;l++){const c=pl(i.x,i.y,a,o,r-1.5,e[l]);if(c!==null&&c>1.5)return!1}return!0}function pc(i,t,e,n,s,r=36){const a=e*.5,o=[];for(let p=0;p<=r;p++)o.push(-a+e*p/r);const l=.0018,c=(n+40)*(n+40);for(let p=0;p<s.length;p++){const d=s[p],m=[[d.ax,d.ay],[d.bx,d.by]];for(const[_,g]of m){const f=_-i.x,v=g-i.y;if(f*f+v*v>c)continue;const y=Us(t,Math.atan2(v,f));y>=-a&&y<=a&&(y-l>=-a&&o.push(y-l),o.push(y),y+l<=a&&o.push(y+l))}}o.sort((p,d)=>p-d);const h=[];for(const p of o)(h.length===0||p-h[h.length-1]>5e-4)&&h.push(p);const u=[];for(const p of h){const d=t+p,m=fc(i,d,n,s);u.push({x:i.x+Math.cos(d)*m,y:i.y+Math.sin(d)*m})}return u}function wi(){return{doorElapsed:0,doorOpenFraction:1,doorClosed:!1,roommateState:"waiting",bond:"bond_warm",outcome:"pending",missPauseTimer:0,settlementText:null,coldRoomActive:!1,coldRoomTimer:0,coldRoomStartPower:.7,coldRoomDoorSlitFraction:.38,coldRoomRoommateVisible:!0,coldRoomBeamProgress:0,readyForAct4:!1}}function Ts(i,t){return Math.max(t.LIGHT_MIN_POWER,Math.min(i,t.ACT3_LOSS_TARGET_POWER))}function mc(i){i.roommateState="helped",i.bond="bond_warm"}function gc(i){i.roommateState="rejected",i.bond="bond_cooled"}function Ya(i,t,e){return i.outcome!=="pending"?{entered:!1,outcome:i.outcome}:i.doorElapsed<=e.ACT3_DOOR_WINDOW+e.ACT3_DOOR_GRACE_WINDOW&&i.roommateState==="rejected"?(i.outcome="rejected_entered",i.coldRoomActive=!0,i.coldRoomTimer=0,i.coldRoomStartPower=t,i.coldRoomDoorSlitFraction=.38,i.coldRoomRoommateVisible=!0,{entered:!0,outcome:"rejected_entered"}):(i.doorClosed=!0,i.doorOpenFraction=0,i.roommateState==="rejected"?i.outcome="rejected_missed":i.outcome="helped_missed",i.missPauseTimer=0,{entered:!1,outcome:i.outcome})}function $a(i,t,e,n,s){const r={doorJustClosed:!1,showSettlementText:null,updatedLightPower:null,enterColdRoom:!1,transitionToAct4:!1};if(i.coldRoomActive){i.coldRoomTimer+=t;const a=pe(i.coldRoomTimer/s.ACT3_COLD_ROOM_DURATION,0,1),o=pe(i.coldRoomTimer/.55,0,1);i.coldRoomDoorSlitFraction=Wa(.38,0,o),i.coldRoomRoommateVisible=i.coldRoomTimer<=.65,i.coldRoomBeamProgress=pe((i.coldRoomTimer-.65)/2.4,0,1);const l=pe((i.coldRoomTimer-.9)/(s.ACT3_COLD_ROOM_DURATION-1.2),0,1),c=Ts(i.coldRoomStartPower,s);return r.updatedLightPower=Wa(i.coldRoomStartPower,c,l*l*(3-2*l)),a>=1&&(i.readyForAct4=!0,r.updatedLightPower=c,r.transitionToAct4=!0),r}if(i.outcome==="pending"){const a=i.doorClosed;return i.doorElapsed+=t,i.doorOpenFraction=pe(1-i.doorElapsed/s.ACT3_DOOR_WINDOW,0,1),i.doorElapsed>s.ACT3_DOOR_WINDOW+s.ACT3_DOOR_GRACE_WINDOW&&(i.doorClosed=!0,a||(r.doorJustClosed=!0),(n||i.doorElapsed>s.ACT3_DOOR_WINDOW+5.5)&&(i.outcome=i.roommateState==="rejected"?"rejected_missed":"helped_missed",i.missPauseTimer=0)),r}return(i.outcome==="helped_missed"||i.outcome==="rejected_missed")&&(i.missPauseTimer+=t,i.missPauseTimer>=s.ACT3_MISS_PAUSE_DURATION&&i.settlementText===null&&(i.settlementText=i.outcome==="helped_missed"?"你没有得罪任何人。平安通过。":"你推开了他，也没赶上门。",r.showSettlementText=i.settlementText,r.updatedLightPower=Ts(e,s)),i.missPauseTimer>=s.ACT3_MISS_PAUSE_DURATION+3.6&&(i.readyForAct4=!0,r.updatedLightPower=Ts(e,s),r.transitionToAct4=!0)),r}function Yi(){return{phase:"stage1",displayClockSec:300,failAttempts:0,gateUnlocked:!1,clockHoldTimer:0,doorInhalePulse:0,revealTimer:0,revealedCrackIndices:[],revealSchedule:[],doorMode:"closed",doorOpenProgress:0,openTimer:0,epilogueIdleTimer:0,epilogueSpontaneousPressed:!1,epilogueCutBlack:!1,epilogueFadeAlpha:0,creditsTimer:0}}function Ka(i){const t=Math.max(0,Math.ceil(i)),e=Math.floor(t/60),n=t%60;return`${String(e).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function _c(i,t,e){if(i.phase==="stage1"){const n=t.commitAttempt("act4_try_1","failed");return i.failAttempts=1,i.phase="stage2",i.displayClockSec=Math.min(i.displayClockSec,200),{action:"fail_knock_1",crackAdded:n.added}}if(i.phase==="stage2"){const n=t.commitAttempt("act4_try_2","failed");return i.failAttempts=2,i.gateUnlocked=i.failAttempts>=e.FINAL_FAIL_ATTEMPTS,i.phase="final_window",i.displayClockSec=20,{action:"fail_knock_2",crackAdded:n.added}}return i.phase==="final_window"&&i.gateUnlocked?(ws(i,t,e),{action:"trigger_reveal",crackAdded:!1}):{action:"ignored",crackAdded:!1}}function ws(i,t,e){i.phase="revealing_cracks",i.revealTimer=0,i.revealedCrackIndices=[],i.revealSchedule=t.buildRevealSchedule(e),i.doorMode=t.resolveFinaleDoorMode(e),i.doorOpenProgress=0,i.openTimer=0}function ja(i,t,e,n,s){const r={newlyLitCracks:[],doorOpenStarted:null,playerControlRestored:!1,epilogueCrispCrackCut:!1,enterCredits:!1};if(i.phase==="stage1")i.displayClockSec=Math.max(202,i.displayClockSec-t*1.4);else if(i.phase==="stage2")i.displayClockSec=Math.max(102,i.displayClockSec-t*1.5);else if(i.phase==="final_window")i.displayClockSec>1?i.displayClockSec=Math.max(1,i.displayClockSec-t):(i.clockHoldTimer+=t,i.doorInhalePulse=.5+.5*Math.sin(i.clockHoldTimer*2.4),i.clockHoldTimer>=15&&(i.phase="stopped_outside",i.creditsTimer=0));else if(i.phase==="revealing_cracks"){const a=i.revealTimer;i.revealTimer+=t;for(const o of i.revealSchedule)o.time>=a&&o.time<i.revealTimer&&(i.revealedCrackIndices.includes(o.index)||(i.revealedCrackIndices.push(o.index),r.newlyLitCracks.push({index:o.index,entry:o.entry})));if(i.revealTimer>=s.FINAL_REVEAL_TOTAL_CHIME_SEC){for(const o of i.revealSchedule)i.revealedCrackIndices.includes(o.index)||(i.revealedCrackIndices.push(o.index),r.newlyLitCracks.push({index:o.index,entry:o.entry}));i.phase="opening_door",i.openTimer=0,r.doorOpenStarted=i.doorMode}}else if(i.phase==="opening_door"){i.openTimer+=t;const a=pe(i.openTimer/s.DOOR_OPEN_AUDIO_SEC,0,1);i.doorOpenProgress=1-Math.pow(1-a,3),a>=1&&(i.phase="walking_through",r.playerControlRestored=!0)}else if(i.phase==="walking_through")e&&(i.phase="epilogue_corridor",i.epilogueIdleTimer=0,i.epilogueFadeAlpha=0);else if(i.phase==="epilogue_corridor"){if(n&&!i.epilogueSpontaneousPressed)return i.epilogueSpontaneousPressed=!0,i.epilogueCutBlack=!0,i.epilogueFadeAlpha=1,i.phase="credits",i.creditsTimer=0,r.epilogueCrispCrackCut=!0,r.enterCredits=!0,r;if(i.epilogueIdleTimer+=t,i.epilogueIdleTimer>=s.EPILOGUE_IDLE_FADE_SEC-3.5){const a=pe((i.epilogueIdleTimer-(s.EPILOGUE_IDLE_FADE_SEC-3.5))/3.5,0,1);i.epilogueFadeAlpha=a}i.epilogueIdleTimer>=s.EPILOGUE_IDLE_FADE_SEC&&(i.epilogueFadeAlpha=1,i.phase="credits",i.creditsTimer=0,r.enterCredits=!0)}else i.phase==="stopped_outside"?(i.creditsTimer+=t,i.epilogueFadeAlpha=pe(i.creditsTimer/2.5,0,1),i.creditsTimer>=4.2&&(i.phase="credits",i.creditsTimer=0,r.enterCredits=!0)):i.phase==="credits"&&(i.creditsTimer+=t);return r}const vc=Object.freeze({act1_opt:"act1_classroom",act1_call:"act1_classroom",act2_opt:"act2_party",act2_party:"act2_party",act3_reject:"act3_corridor",act3_door:"act3_corridor",act4_ta:"act3_corridor",act4_try_1:"act4_arena",act4_try_2:"act4_arena"});class xc{entries=[];seen=new Set;reset(){this.entries=[],this.seen.clear()}get count(){return this.entries.length}get log(){return this.entries}has(t){return this.seen.has(t)}commitAttempt(t,e,n=Date.now(),s){if(this.seen.has(t))return{added:!1,entry:null,totalCount:this.entries.length};const r={event_id:t,scene_echo_tag:s??vc[t],outcome:e,isCrookedEmbarrassment:t==="act2_party",timestamp:n};return this.seen.add(t),this.entries.push(r),{added:!0,entry:r,totalCount:this.entries.length}}resolveFinaleDoorMode(t){return this.entries.length<=0?"narrow":this.entries.length>=t.FULL_OPEN_THRESHOLD?"full":"narrow"}buildRevealSchedule(t){const e=this.entries.length;if(e===0)return[];const n=t.FINAL_REVEAL_TOTAL_CHIME_SEC,s=.14,r=Math.max(.4,n-s-.18);return this.entries.map((a,o)=>{const l=e===1?.5:o/(e-1),c=Math.pow(l,.92);return{index:o,time:Number((s+c*r).toFixed(3)),entry:a}})}seedForDebug(t){this.reset();const e=[{id:"act1_call",outcome:"success"},{id:"act2_party",outcome:"sputtered"},{id:"act4_try_1",outcome:"failed"},{id:"act4_try_2",outcome:"failed"},{id:"act1_opt",outcome:"success"},{id:"act2_opt",outcome:"failed"},{id:"act3_reject",outcome:"success"},{id:"act3_door",outcome:"success"},{id:"act4_ta",outcome:"success"}],n={act1_opt:1,act1_call:2,act2_opt:3,act2_party:4,act3_reject:5,act3_door:6,act4_ta:7,act4_try_1:8,act4_try_2:9},s=e.slice(0,Math.max(1,Math.min(9,t)));s.sort((r,a)=>n[r.id]-n[a.id]);for(const r of s)this.commitAttempt(r.id,r.outcome)}}function Mc(i,t,e){if(!t.active)return!1;const n=i.x-t.origin.x,s=i.y-t.origin.y,r=Math.hypot(n,s);if(r>t.range)return!1;if(r>4){const a=Math.atan2(s,n);if(Math.abs(Us(t.angle,a))>t.fovRad*.5)return!1}return ml(t.origin,i,e)}function Za(i,t,e,n,s,r){const a=s.GAZE_SNAP_SPEED*Math.PI/180;let o=0;const l=[];let c=0,h=0,u=0;for(const m of i){if(m.hidden)continue;if(m.walkingAway&&m.walkTarget){const v=m.walkTarget.x-m.pos.x,y=m.walkTarget.y-m.pos.y,M=Math.hypot(v,y),C=m.walkSpeed??78;M>4&&(m.pos.x+=v/M*Math.min(M,C*e),m.pos.y+=y/M*Math.min(M,C*e),m.facing=Math.atan2(y,v))}else if(m.patrolPath&&m.patrolPath.length>=2){const v=m.patrolIndex??0,y=m.patrolPath[v],M=y.x-m.pos.x,C=y.y-m.pos.y,w=Math.hypot(M,C),E=m.patrolSpeed??56;w<=6?m.patrolIndex=(v+1)%m.patrolPath.length:(m.pos.x+=M/w*Math.min(w,E*e),m.pos.y+=C/w*Math.min(w,E*e),m.facing=Math.atan2(C,M),m.cone&&!m.snappedToPlayer&&(m.cone.baseAngle=m.facing))}m.bubbleTimer!==void 0&&m.bubbleTimer>0&&(m.bubbleTimer=Math.max(0,m.bubbleTimer-e));const _=m.cone;if(!_||(_.origin.x=m.pos.x,_.origin.y=m.pos.y,!_.active))continue;const g=ge(m.pos,t.pos);if(!_.locked&&!t.stealthed&&(t.chargingLight||t.burstFlash>.35)&&g<=s.GAZE_SNAP_RADIUS&&ml(m.pos,t.pos,r)){m.snappedToPlayer=!0;const v=Math.atan2(t.pos.y-m.pos.y,t.pos.x-m.pos.x),y=Us(_.angle,v),M=a*e;Math.abs(y)<=M?_.angle=v:_.angle=bs(_.angle+Math.sign(y)*M),m.facing=_.angle}else{m.snappedToPlayer=!1;const v=bs(_.baseAngle+Math.sin(n*_.sweepSpeed+_.sweepPhase)*_.sweepAmplitude),y=Us(_.angle,v),M=a*.45*e;Math.abs(y)<=M?_.angle=v:_.angle=bs(_.angle+Math.sign(y)*M),m.walkingAway||(m.facing=_.angle)}if(Mc(t.pos,_,r)){o++,l.push(m.id);const v=t.pos.x-_.origin.x,y=t.pos.y-_.origin.y,M=Math.max(1,Math.hypot(v,y));c+=v/M,h+=y/M;const C=Math.max(.25,1-M/_.range);C>u&&(u=C)}}const p=Math.hypot(c,h),d=p>1e-4?{x:c/p,y:h/p}:{x:0,y:1};return{hitCount:o,hittingNpcIds:l,averagePushDir:d,closestIntensity:u}}function yc(i,t){return pc(i.origin,i.angle,i.fovRad,i.range,t,40)}function Kn(i,t,e=2.6,n,s){const a=[{id:`${t}_west`,kind:"window_wall",rect:{x:i.x-28,y:i.y-28,w:28,h:i.h+56},height:e,blocksMovement:!0,blocksGaze:!0},{id:`${t}_east`,kind:"wall",rect:{x:i.x+i.w,y:i.y-28,w:28,h:i.h+56},height:e,blocksMovement:!0,blocksGaze:!0}];if(s){const o=s.x-s.w/2-(i.x-28),l=s.x+s.w/2,c=i.x+i.w+28-l;o>2&&a.push({id:`${t}_south_l`,kind:"wall",rect:{x:i.x-28,y:i.y+i.h,w:o,h:28},height:e,blocksMovement:!0,blocksGaze:!0}),c>2&&a.push({id:`${t}_south_r`,kind:"wall",rect:{x:l,y:i.y+i.h,w:c,h:28},height:e,blocksMovement:!0,blocksGaze:!0})}else a.push({id:`${t}_south`,kind:"wall",rect:{x:i.x-28,y:i.y+i.h,w:i.w+56,h:28},height:e,blocksMovement:!0,blocksGaze:!0});if(n){const o=n.x-n.w/2-(i.x-28),l=n.x+n.w/2,c=i.x+i.w+28-l;o>2&&a.push({id:`${t}_north_l`,kind:"wall",rect:{x:i.x-28,y:i.y-28,w:o,h:28},height:e,blocksMovement:!0,blocksGaze:!0}),c>2&&a.push({id:`${t}_north_r`,kind:"wall",rect:{x:l,y:i.y-28,w:c,h:28},height:e,blocksMovement:!0,blocksGaze:!0})}else a.push({id:`${t}_north`,kind:"wall",rect:{x:i.x-28,y:i.y-28,w:i.w+56,h:28},height:e,blocksMovement:!0,blocksGaze:!0});return a}function Ja(i,t,e="bond_warm"){const n=t.CONE_DEFAULT_ANGLE*Math.PI/180,s=t.CONE_DEFAULT_RANGE;switch(i){case"act1a":{const r={x:-360,y:-250,w:720,h:500},a=[...Kn(r,"a1a",2.7),{id:"a1a_podium",kind:"podium",rect:{x:-110,y:-210,w:220,h:48},height:.95,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"},{id:"a1a_d1",kind:"desk",rect:{x:-240,y:-55,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d2",kind:"desk",rect:{x:110,y:-55,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d3",kind:"desk",rect:{x:-240,y:65,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d4",kind:"desk",rect:{x:110,y:65,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0}];return{actId:"act1a",title:"第一幕 · 空教室",bounds:r,playerStart:{x:0,y:175},coldTint:.04,ambientKind:"empty_room",stealthDisabledByDefault:!1,props:a,npcs:[],boxes:[],nodes:[{id:"act1_tutorial_lamp",pos:{x:0,y:-120},radius:75,kind:"tutorial_lamp",active:!0,completed:!1,label:"长按 K / 空格 / 左键"},{id:"act1a_exit",pos:{x:280,y:-232},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:0,y:150},to:{x:0,y:-115},color:"warm",opacity:.42},{from:{x:15,y:-125},to:{x:280,y:-232},color:"warm",opacity:.28}],windowShafts:[{x:-210,y:-90,w:280,h:95,angle:.16},{x:-210,y:70,w:280,h:95,angle:.16}],cameraOffset:{y:7.8,z:5.2}}}case"act1b":{const r={x:-490,y:-380,w:980,h:720},a=[...Kn(r,"a1b",2.6),{id:"a1b_div_l",kind:"wall",rect:{x:-490,y:-20,w:340,h:26},height:1.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_div_r",kind:"wall",rect:{x:150,y:-20,w:340,h:26},height:1.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_pil_1",kind:"pillar",rect:{x:-165,y:155,w:52,h:52},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_pil_2",kind:"pillar",rect:{x:135,y:155,w:52,h:52},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_drop_desk",kind:"desk",rect:{x:-445,y:40,w:92,h:48},height:.85,blocksMovement:!0,blocksGaze:!1},{id:"a1b_lec_1",kind:"bench",rect:{x:-340,y:-120,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_2",kind:"bench",rect:{x:125,y:-120,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_3",kind:"bench",rect:{x:-340,y:-220,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_4",kind:"bench",rect:{x:125,y:-220,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_podium",kind:"podium",rect:{x:-120,y:-345,w:240,h:46},height:1,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],o=[{id:"a1b_crowd_1",kind:"crowd",pos:{x:-45,y:245},homePos:{x:-45,y:245},facing:Math.PI,cone:{origin:{x:-45,y:245},baseAngle:Math.PI*.92,angle:Math.PI*.92,fovRad:n,range:s*.95,sweepAmplitude:.65,sweepSpeed:.95,sweepPhase:0,locked:!1,active:!0}},{id:"a1b_crowd_2",kind:"crowd",pos:{x:260,y:215},homePos:{x:260,y:215},facing:Math.PI*1.15,cone:{origin:{x:260,y:215},baseAngle:Math.PI*1.12,angle:Math.PI*1.12,fovRad:n,range:s*.92,sweepAmplitude:.55,sweepSpeed:.82,sweepPhase:1.7,locked:!1,active:!0}},{id:"a1b_classmate",kind:"crowd",pos:{x:-265,y:118},homePos:{x:-265,y:118},facing:Math.PI*.35,cone:null,bubbleText:"顺手帮我递一下？",bubbleTimer:99},{id:"ta_npc",kind:"ta",pos:{x:-85,y:68},homePos:{x:-85,y:68},facing:0,cone:null,patrolPath:[{x:-95,y:68},{x:195,y:68}],patrolSpeed:52,patrolIndex:1},{id:"a1b_opt_watcher",kind:"crowd",pos:{x:405,y:95},homePos:{x:405,y:95},facing:Math.PI*.82,cone:{origin:{x:405,y:95},baseAngle:Math.PI*.85,angle:Math.PI*.85,fovRad:n*.9,range:s*.88,sweepAmplitude:.4,sweepSpeed:.75,sweepPhase:.4,locked:!1,active:!0}},{id:"a1b_teacher",kind:"teacher",pos:{x:0,y:-285},homePos:{x:0,y:-285},facing:Math.PI/2,cone:{origin:{x:0,y:-285},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n*1.18,range:320,sweepAmplitude:.56,sweepSpeed:.65,sweepPhase:0,locked:!0,active:!0}}];return{actId:"act1b",title:"第一幕 · 阶梯教室",bounds:r,playerStart:{x:-380,y:265},coldTint:.08,ambientKind:"lecture",stealthDisabledByDefault:!1,props:a,npcs:o,boxes:[{id:"act1_small_box",ownerId:"a1b_classmate",pos:{x:-245,y:168},homePos:{x:-245,y:168},dropTarget:{x:-395,y:108},heavy:!1,state:"waiting",promptBubble:"顺手帮我递一下？",thanksBubble:"谢了",rejectBubble:"我自己拿吧"}],nodes:[{id:"act1_opt",crackEventId:"act1_opt",sceneEchoTag:"act1_classroom",pos:{x:315,y:65},radius:68,kind:"act1_opt",active:!0,completed:!1,label:"递出答案纸条"},{id:"act1_call",crackEventId:"act1_call",sceneEchoTag:"act1_classroom",pos:{x:0,y:-150},radius:118,kind:"act1_call_zone",active:!0,completed:!1},{id:"act1b_exit",pos:{x:345,y:-362},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:-360,y:265},to:{x:0,y:265},color:"warm",opacity:.3},{from:{x:0,y:265},to:{x:0,y:-150},color:"warm",opacity:.42},{from:{x:0,y:-150},to:{x:345,y:-362},color:"warm",opacity:.24},{from:{x:-245,y:168},to:{x:-395,y:108},color:"cool",opacity:.36}],windowShafts:[{x:-330,y:-165,w:320,h:110,angle:.14},{x:-330,y:195,w:320,h:110,angle:.14}],cameraOffset:{y:8.8,z:5.6}}}case"act2":{const r={x:-480,y:-350,w:960,h:680},a=[...Kn(r,"a2",2.6),{id:"a2_part_l",kind:"wall",rect:{x:-260,y:40,w:120,h:24},height:1.75,blocksMovement:!0,blocksGaze:!0},{id:"a2_tab_1",kind:"table",rect:{x:-125,y:160,w:115,h:50},height:.84,blocksMovement:!0,blocksGaze:!0},{id:"a2_tab_2",kind:"table",rect:{x:185,y:-35,w:100,h:50},height:.84,blocksMovement:!0,blocksGaze:!0},{id:"a2_pillar_r",kind:"pillar",rect:{x:95,y:135,w:48,h:48},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a2_stage_back",kind:"podium",rect:{x:-160,y:-315,w:320,h:36},height:.65,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],o=[{id:"a2_opt_g1",kind:"crowd",pos:{x:215,y:95},homePos:{x:215,y:95},facing:.9,cone:{origin:{x:215,y:95},baseAngle:1.15,angle:1.15,fovRad:n,range:s*.96,sweepAmplitude:.35,sweepSpeed:.72,sweepPhase:.2,locked:!1,active:!0}},{id:"a2_opt_g2",kind:"crowd",pos:{x:395,y:110},homePos:{x:395,y:110},facing:2.1,cone:{origin:{x:395,y:110},baseAngle:2.05,angle:2.05,fovRad:n,range:s*.96,sweepAmplitude:.35,sweepSpeed:.86,sweepPhase:2.1,locked:!1,active:!0}},{id:"a2_aud_1",kind:"crowd",pos:{x:-140,y:-55},homePos:{x:-140,y:-55},facing:-Math.PI*.35,cone:{origin:{x:-140,y:-55},baseAngle:-Math.PI*.35,angle:-Math.PI*.35,fovRad:n,range:250,sweepAmplitude:.42,sweepSpeed:.8,sweepPhase:.5,locked:!1,active:!0}},{id:"a2_aud_2",kind:"crowd",pos:{x:135,y:-60},homePos:{x:135,y:-60},facing:-Math.PI*.65,cone:{origin:{x:135,y:-60},baseAngle:-Math.PI*.65,angle:-Math.PI*.65,fovRad:n,range:250,sweepAmplitude:.42,sweepSpeed:.9,sweepPhase:2.4,locked:!1,active:!0}},{id:"a2_host",kind:"crowd",pos:{x:120,y:-235},homePos:{x:120,y:-235},facing:Math.PI*.92,cone:{origin:{x:120,y:-235},baseAngle:Math.PI*.9,angle:Math.PI*.9,fovRad:n*.95,range:230,sweepAmplitude:.3,sweepSpeed:.65,sweepPhase:1,locked:!0,active:!0}},{id:"ta_npc",kind:"ta",pos:{x:-345,y:-150},homePos:{x:-345,y:-150},facing:.38,cone:null,holdingPhone:!0}];return{actId:"act2",title:"第二幕 · 破冰聚会",bounds:r,playerStart:{x:-350,y:235},coldTint:.06,ambientKind:"party",stealthDisabledByDefault:!1,props:a,npcs:o,boxes:[],nodes:[{id:"act2_opt",crackEventId:"act2_opt",sceneEchoTag:"act2_party",pos:{x:300,y:195},radius:68,kind:"act2_opt",active:!0,completed:!1,label:"打断冷笑话"},{id:"act2_party",crackEventId:"act2_party",sceneEchoTag:"act2_party",pos:{x:0,y:-185},radius:92,kind:"act2_stage_zone",active:!0,completed:!1},{id:"act2_exit",pos:{x:0,y:-332},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:-320,y:235},to:{x:0,y:80},color:"warm",opacity:.28},{from:{x:0,y:80},to:{x:0,y:-185},color:"warm",opacity:.38}],windowShafts:[{x:-340,y:-145,w:220,h:120,angle:.1}],cameraOffset:{y:8.6,z:5.5}}}case"act3":{const r={x:-780,y:-210,w:1420,h:420},a=[...Kn(r,"a3",2.6),{id:"a3_choke_top",kind:"wall",rect:{x:-16,y:-210,w:46,h:152},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_choke_bot",kind:"wall",rect:{x:-16,y:58,w:46,h:152},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a3_cov_1",kind:"pillar",rect:{x:215,y:-105,w:46,h:46},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_cov_2",kind:"pillar",rect:{x:405,y:65,w:46,h:46},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_office",kind:"desk",rect:{x:-755,y:-65,w:58,h:130},height:.95,blocksMovement:!0,blocksGaze:!1}],o=[{id:"roommate_npc",kind:"roommate",pos:{x:56,y:-24},homePos:{x:56,y:-24},facing:Math.PI,cone:{origin:{x:56,y:-24},baseAngle:Math.PI,angle:Math.PI,fovRad:42*Math.PI/180,range:145,sweepAmplitude:.08,sweepSpeed:.6,sweepPhase:0,locked:!0,active:!1},bubbleText:"能帮我搬到楼下吗？",bubbleTimer:99},{id:"a3_gaze_1",kind:"crowd",pos:{x:265,y:150},homePos:{x:265,y:150},facing:-Math.PI/2,cone:{origin:{x:265,y:150},baseAngle:-Math.PI/2,angle:-Math.PI/2,fovRad:n,range:255,sweepAmplitude:.68,sweepSpeed:1.05,sweepPhase:0,locked:!1,active:!0}},{id:"a3_gaze_2",kind:"crowd",pos:{x:445,y:-150},homePos:{x:445,y:-150},facing:Math.PI/2,cone:{origin:{x:445,y:-150},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n,range:260,sweepAmplitude:.62,sweepSpeed:1.15,sweepPhase:1.9,locked:!1,active:!0}},{id:"a3_gaze_west",kind:"crowd",pos:{x:-380,y:-135},homePos:{x:-380,y:-135},facing:Math.PI/2,cone:{origin:{x:-380,y:-135},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n,range:235,sweepAmplitude:.55,sweepSpeed:.85,sweepPhase:.7,locked:!1,active:!0}}];return{actId:"act3",title:"第三幕 · “你人真好”",bounds:r,playerStart:{x:-145,y:0},coldTint:.12,ambientKind:"corridor",stealthDisabledByDefault:!1,props:a,npcs:o,boxes:[{id:"act3_roommate_box",ownerId:"roommate_npc",pos:{x:14,y:10},homePos:{x:14,y:10},dropTarget:{x:-675,y:0},heavy:!0,state:"waiting",promptBubble:"帮我搬去楼下吧？",thanksBubble:"谢了，还好有你",rejectBubble:"哦，那算了"}],nodes:[{id:"act3_door",crackEventId:"act3_door",sceneEchoTag:"act3_corridor",pos:{x:605,y:0},radius:74,kind:"act3_opportunity_door",active:!0,completed:!1}],guides:[{from:{x:-125,y:0},to:{x:605,y:0},color:"warm",opacity:.48},{from:{x:14,y:20},to:{x:-675,y:20},color:"cool",opacity:.4}],windowShafts:[{x:-340,y:0,w:120,h:360,angle:.08},{x:290,y:0,w:120,h:360,angle:.08}],cameraOffset:{y:8.8,z:5.6},dynamicDoor:{kind:"narrowing_opportunity",x:638,y:0,width:96,orientation:"vertical"}}}case"act3_cold":{const r={x:-320,y:-230,w:640,h:460},a=[...Kn(r,"a3c",2.25,void 0,{x:0,w:112}),{id:"a3c_table",kind:"table",rect:{x:-175,y:-115,w:350,h:78},height:.85,blocksMovement:!0,blocksGaze:!1,accent:"cold"},{id:"a3c_mon1",kind:"terminal",rect:{x:-120,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"},{id:"a3c_mon2",kind:"terminal",rect:{x:0,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"},{id:"a3c_mon3",kind:"terminal",rect:{x:96,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"}],o=[{id:"a3c_interviewer",kind:"crowd",pos:{x:0,y:-155},homePos:{x:0,y:-155},facing:Math.PI/2,cone:{origin:{x:0,y:-155},baseAngle:Math.PI/2,angle:Math.PI*.25,fovRad:44*Math.PI/180,range:360,sweepAmplitude:0,sweepSpeed:0,sweepPhase:0,locked:!0,active:!0,indifferent:!0}},{id:"a3c_roommate_outside",kind:"roommate",pos:{x:-10,y:278},homePos:{x:-10,y:278},facing:Math.PI*.85,cone:null,walkingAway:!0,walkTarget:{x:-240,y:315},walkSpeed:64}];return{actId:"act3_cold",title:"门内",bounds:r,playerStart:{x:0,y:125},coldTint:.92,ambientKind:"cold_room",stealthDisabledByDefault:!0,props:a,npcs:o,boxes:[],nodes:[],guides:[],windowShafts:[],cameraOffset:{y:5.2,z:6.5},dynamicDoor:{kind:"cold_closing",x:0,y:230,width:104,orientation:"horizontal"}}}case"act4a":{const r={x:-340,y:-440,w:680,h:780},a=[...Kn(r,"a4a",2.6,{x:0,w:126}),{id:"a4a_stair_wall",kind:"stair_railing",rect:{x:-340,y:80,w:135,h:18},height:1.15,blocksMovement:!0,blocksGaze:!1},{id:"a4a_stair_pillar",kind:"pillar",rect:{x:-205,y:80,w:28,h:125},height:2.35,blocksMovement:!0,blocksGaze:!1},{id:"a4a_bench_r",kind:"bench",rect:{x:245,y:-40,w:58,h:125},height:.65,blocksMovement:!0,blocksGaze:!1},{id:"a4a_bench_l",kind:"bench",rect:{x:-295,y:-210,w:58,h:125},height:.65,blocksMovement:!0,blocksGaze:!1}],o=e==="bond_cooled",l=[{id:"captain_stairwell",kind:"captain",pos:{x:-275,y:155},homePos:{x:-275,y:155},facing:Math.PI*1.15,cone:null,cuppingLight:!0},{id:"roommate_act4",kind:"roommate",pos:o?{x:268,y:35}:{x:135,y:35},homePos:o?{x:268,y:35}:{x:135,y:35},facing:o?.25:Math.PI,cone:o?{origin:{x:268,y:35},baseAngle:-.35,angle:-.35,fovRad:38*Math.PI/180,range:130,sweepAmplitude:.04,sweepSpeed:.4,sweepPhase:0,locked:!0,active:!0}:null,bubbleText:o?void 0:"决赛加油",bubbleTimer:o?0:99},{id:"ta_npc",kind:"ta",pos:{x:0,y:-270},homePos:{x:0,y:-270},facing:-Math.PI/2,cone:null,bubbleText:"正在输入中…",bubbleTimer:5.5},{id:"captain_door",kind:"captain",pos:{x:255,y:-335},homePos:{x:255,y:-335},facing:Math.PI,cone:null,bubbleText:"最后五分钟了",bubbleTimer:99}];return{actId:"act4a",title:"第四幕 · 走廊尽头",bounds:r,playerStart:{x:0,y:270},coldTint:.16,ambientKind:"corridor",stealthDisabledByDefault:!1,props:a,npcs:l,boxes:[],nodes:[{id:"act4_ta",crackEventId:"act4_ta",sceneEchoTag:"act3_corridor",pos:{x:0,y:-220},radius:120,kind:"act4_ta_window",active:!0,completed:!1},{id:"act4a_exit",pos:{x:295,y:-335},radius:65,kind:"act_exit_door",active:!0,completed:!1}],guides:[{from:{x:0,y:250},to:{x:0,y:-255},color:"warm",opacity:.28},{from:{x:20,y:-335},to:{x:295,y:-335},color:"warm",opacity:.4}],windowShafts:[{x:-160,y:-120,w:300,h:110,angle:.12},{x:-160,y:-310,w:300,h:110,angle:.12}],cameraOffset:{y:8.2,z:5.4}}}case"act4b":{const r={x:-460,y:-860,w:920,h:1180},a=[{id:"a4b_south",kind:"wall",rect:{x:-488,y:320,w:976,h:28},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_west",kind:"window_wall",rect:{x:-488,y:-268,w:28,h:588},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_east",kind:"wall",rect:{x:460,y:-268,w:28,h:588},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_door_wall_l",kind:"wall",rect:{x:-488,y:-268,w:418,h:28},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_door_wall_r",kind:"wall",rect:{x:70,y:-268,w:418,h:28},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_west",kind:"window_wall",rect:{x:-230,y:-860,w:28,h:592},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_east",kind:"wall",rect:{x:202,y:-860,w:28,h:592},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_north",kind:"wall",rect:{x:-230,y:-888,w:460,h:28},height:3.5,blocksMovement:!0,blocksGaze:!0},{id:"a4b_desk_l",kind:"desk",rect:{x:-255,y:55,w:120,h:46},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a4b_desk_r",kind:"desk",rect:{x:135,y:55,w:120,h:46},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a4b_pil_l",kind:"pillar",rect:{x:-135,y:-65,w:50,h:50},height:2.25,blocksMovement:!0,blocksGaze:!0},{id:"a4b_pil_r",kind:"pillar",rect:{x:85,y:-65,w:50,h:50},height:2.25,blocksMovement:!0,blocksGaze:!0},{id:"a4b_cap_term",kind:"terminal",rect:{x:350,y:-115,w:72,h:44},height:1.15,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],o=[{id:"captain_arena",kind:"captain",pos:{x:345,y:-50},homePos:{x:345,y:-50},facing:-Math.PI/2,cone:null},{id:"a4b_judge_l",kind:"crowd",pos:{x:-335,y:-110},homePos:{x:-335,y:-110},facing:.15,cone:{origin:{x:-335,y:-110},baseAngle:.18,angle:.18,fovRad:n,range:340,sweepAmplitude:.55,sweepSpeed:1.05,sweepPhase:.3,locked:!1,active:!0}},{id:"a4b_judge_r",kind:"crowd",pos:{x:255,y:-170},homePos:{x:255,y:-170},facing:Math.PI*.85,cone:{origin:{x:255,y:-170},baseAngle:Math.PI*.85,angle:Math.PI*.85,fovRad:n,range:320,sweepAmplitude:.52,sweepSpeed:.95,sweepPhase:2.2,locked:!1,active:!0}},{id:"a4b_judge_mid",kind:"crowd",pos:{x:-120,y:175},homePos:{x:-120,y:175},facing:-Math.PI/2,cone:{origin:{x:-120,y:175},baseAngle:-Math.PI*.42,angle:-Math.PI*.42,fovRad:n*.92,range:270,sweepAmplitude:.58,sweepSpeed:.88,sweepPhase:1.4,locked:!1,active:!0}},{id:"epilogue_far_gaze",kind:"crowd",pos:{x:168,y:-690},homePos:{x:168,y:-690},facing:Math.PI*.85,invisibleBody:!0,cone:{origin:{x:168,y:-690},baseAngle:Math.PI*.82,angle:Math.PI*.82,fovRad:42*Math.PI/180,range:370,sweepAmplitude:.34,sweepSpeed:.38,sweepPhase:0,locked:!0,active:!0,indifferent:!0}}];return{actId:"act4b",title:"第四幕 · 最后五分钟",bounds:r,playerStart:{x:0,y:235},coldTint:.14,ambientKind:"arena",stealthDisabledByDefault:!0,props:a,npcs:o,boxes:[],nodes:[{id:"act4_final_door",pos:{x:0,y:-200},radius:92,kind:"act4_final_door",active:!0,completed:!1}],guides:[{from:{x:0,y:225},to:{x:0,y:-225},color:"warm",opacity:.34}],windowShafts:[{x:-280,y:-60,w:280,h:120,angle:.14},{x:-70,y:-475,w:250,h:125,angle:.1},{x:-70,y:-690,w:250,h:125,angle:.1}],cameraOffset:{y:8.8,z:5.6},dynamicDoor:{kind:"finale_monument",x:0,y:-254,width:140,orientation:"horizontal"},epilogueFarDoor:{x:0,y:-854,width:220}}}}}function Qa(i,t=.82){return{pos:{x:i.x,y:i.y},vel:{x:0,y:0},facing:-Math.PI/2,stealthed:!1,stealthDisabled:!1,lightSputterOnly:!1,chargingLight:!1,lightCharge:0,lightPower:t,burstFlash:0,sputterPhase:"idle",sputterTimer:0,sputterCommitted:!1,gazeCount:0,exposureTimer:0,multiGazeTimer:0,staggerTimer:0,staggerDir:{x:0,y:1},rejectStaggerTimer:0,carryingBoxId:null,nearTA:!1,taStutterCooldown:.4,taStutterFlash:0,taLeakCooldown:.7,taLeakPulse:0,squeezingGap:!1,act1CallMode:!1}}function Sc(i,t,e,n,s){const r={burstTriggered:!1,multiGazeBroken:!1,gazeStaggered:!1,stealthDenied:!1,sputterIgnited:!1,sputterCrackled:!1,sputterFinished:!1,taStuttered:!1,taLeaked:!1,lightChargeDelta:0};i.gazeCount=s.gazeHitCount,i.burstFlash=Math.max(0,i.burstFlash-e*2.4),i.taStutterFlash=Math.max(0,i.taStutterFlash-e*3.8),i.taLeakPulse=Math.max(0,i.taLeakPulse-e*1.35);const a=t.lightHeld,o=t.stealthHeld&&!a;t.stealthJustPressed&&i.stealthDisabled&&(r.stealthDenied=!0),i.stealthDisabled||a?i.stealthed=!1:i.stealthed=o;const l=s.taPos!==null&&ge(i.pos,s.taPos)<=n.TA_AURA_RADIUS;i.nearTA=l,l?(i.stealthed&&(i.taStutterCooldown-=e,i.taStutterCooldown<=0&&(i.taStutterCooldown=n.TA_STUTTER_INTERVAL,i.taStutterFlash=1,r.taStuttered=!0)),i.taLeakCooldown-=e,i.taLeakCooldown<=0&&(i.taLeakCooldown=n.TA_LEAK_INTERVAL,i.taLeakPulse=1,r.taLeaked=!0)):(i.taStutterCooldown=Math.min(i.taStutterCooldown,.35),i.taLeakCooldown=Math.min(i.taLeakCooldown,.55)),i.staggerTimer>0&&(i.staggerTimer=Math.max(0,i.staggerTimer-e)),i.rejectStaggerTimer>0&&(i.rejectStaggerTimer=Math.max(0,i.rejectStaggerTimer-e));const c=i.staggerTimer>0||i.rejectStaggerTimer>0;if(i.lightSputterOnly){i.chargingLight=!1;const h=i.sputterTimer;if(i.sputterPhase!=="extinguished")if(a||i.sputterCommitted)if(h===0&&a&&(r.sputterIgnited=!0),i.sputterTimer+=e,i.sputterTimer<n.SPUTTER_FLAME_PEAK_TIME){i.sputterPhase="rising";const u=i.sputterTimer/n.SPUTTER_FLAME_PEAK_TIME;i.lightCharge=pe(.12+u*.32,0,.45)}else if(i.sputterTimer<n.SPUTTER_COMMIT_THRESHOLD)i.sputterPhase="rising",i.lightCharge=.42-(i.sputterTimer-.4)/.2*.08;else if(i.sputterTimer<n.SPUTTER_STRUGGLE_TIME){i.sputterCommitted=!0,i.sputterPhase="crackling",h<.62&&i.sputterTimer>=.62&&(r.sputterCrackled=!0),h<.78&&i.sputterTimer>=.78&&(r.sputterCrackled=!0);const u=(i.sputterTimer-n.SPUTTER_COMMIT_THRESHOLD)/Math.max(.05,n.SPUTTER_STRUGGLE_TIME-n.SPUTTER_COMMIT_THRESHOLD),p=Math.sin(u*Math.PI*4)>0?.26*(1-u):.04;i.lightCharge=pe(p,0,.35)}else i.sputterCommitted=!0,i.sputterPhase="extinguished",i.lightCharge=0,r.sputterFinished=!0;else i.sputterTimer=Math.max(0,i.sputterTimer-e*2.2),i.lightCharge=Math.max(0,i.lightCharge-e*1.8),i.sputterTimer<=.001&&(i.sputterPhase="idle")}else{const h=i.lightCharge;if(a&&!c){if(i.chargingLight=!0,s.finalEmberEasyTrigger)i.lightCharge=Math.min(1,i.lightCharge+e*3.8);else if(i.act1CallMode){const u=i.lightCharge<.5?1/n.LIGHT_CHARGE_TIME*.44:1/n.LIGHT_CHARGE_TIME*1.25;i.lightCharge=Math.min(1,i.lightCharge+u*e),i.multiGazeTimer=0}else if(s.gazeHitCount>=2){i.lightCharge=Math.max(0,i.lightCharge-n.LIGHT_DRAIN_MULTI_GAZE*e),i.multiGazeTimer+=e;const u=h>.06&&i.lightCharge<=.001;(i.multiGazeTimer>=n.MULTI_GAZE_BREAK_TIME||u)&&(r.multiGazeBroken=!0,i.chargingLight=!1,i.lightCharge=0,i.multiGazeTimer=0,i.staggerTimer=n.GAZE_STAGGER_DURATION,i.staggerDir={x:s.gazePushDir.x,y:s.gazePushDir.y})}else if(s.gazeHitCount===1){i.multiGazeTimer=Math.max(0,i.multiGazeTimer-e*1.5);const u=1/n.LIGHT_CHARGE_TIME*n.LIGHT_CHARGE_UNDER_GAZE_MULT;i.lightCharge=Math.min(1,i.lightCharge+u*e)}else{i.multiGazeTimer=0;const u=1/n.LIGHT_CHARGE_TIME;i.lightCharge=Math.min(1,i.lightCharge+u*e)}i.lightCharge>=1&&(r.burstTriggered=!0,i.chargingLight=!1,i.lightCharge=0,i.multiGazeTimer=0,i.burstFlash=1,i.exposureTimer=0,s.finalEmberEasyTrigger||(i.lightPower=pe(i.lightPower+n.LIGHT_SUCCESS_RECOVERY,n.LIGHT_MIN_POWER,1)))}else i.chargingLight=!1,i.lightCharge=Math.max(0,i.lightCharge-e*2.4),i.multiGazeTimer=Math.max(0,i.multiGazeTimer-e*2);r.lightChargeDelta=i.lightCharge-h}if(!i.stealthed&&!i.chargingLight&&!i.lightSputterOnly&&!i.act1CallMode&&s.gazeHitCount>0&&!c?(i.exposureTimer+=e,i.exposureTimer>=n.GAZE_EXPOSURE_STAGGER&&(i.exposureTimer=0,i.staggerTimer=n.GAZE_STAGGER_DURATION,i.staggerDir={x:s.gazePushDir.x,y:s.gazePushDir.y},r.gazeStaggered=!0)):(i.stealthed||s.gazeHitCount===0)&&(i.exposureTimer=0),s.allowLightDecay&&(i.stealthed||!i.chargingLight)){const h=i.stealthed?1:.35;i.lightPower=pe(i.lightPower-n.LIGHT_IDLE_DECAY_RATE*h*e,n.LIGHT_MIN_POWER,1)}if(!s.canMove)i.vel.x=0,i.vel.y=0;else if(i.staggerTimer>0){const h=n.GAZE_STAGGER_PUSHBACK/Math.max(.05,n.GAZE_STAGGER_DURATION),u=i.staggerTimer/n.GAZE_STAGGER_DURATION;i.vel.x=i.staggerDir.x*h*u,i.vel.y=i.staggerDir.y*h*u}else if(i.rejectStaggerTimer>0){const h=i.rejectStaggerTimer/n.REJECT_STAGGER_DURATION;i.vel.x=i.staggerDir.x*55*h,i.vel.y=i.staggerDir.y*55*h}else{let h=t.moveX,u=t.moveY;const p=Math.hypot(h,u);p>1&&(h/=p,u/=p);let d=1;i.squeezingGap?d=n.NARROW_SQUEEZE_MOVE_MULT:i.stealthed?(s.carryingHeavyBox?d=n.CARRY_HEAVY_MOVE_MULT:s.carryingLightBox?d=n.CARRY_MOVE_MULT:d=n.STEALTH_SPEED_MULT,i.taStutterFlash>.35&&(d*=.42)):i.chargingLight&&s.gazeHitCount>0?d=n.LIGHT_UNDER_GAZE_MOVE_MULT:i.chargingLight?d=.72:s.gazeHitCount>0&&(d=n.GAZE_WALK_MOVE_MULT),i.vel.x=h*n.BASE_MOVE_SPEED*d,i.vel.y=u*n.BASE_MOVE_SPEED*d,p>.05&&(i.facing=Math.atan2(u,h))}return r}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ga="170",bc=0,to=1,Tc=2,gl=1,_l=2,fn=3,Ln=0,De=1,_e=2,_n=0,Xn=1,Ae=2,eo=3,no=4,wc=5,Gn=100,Ec=101,Ac=102,Cc=103,Rc=104,Pc=200,Lc=201,Dc=202,Ic=203,Rr=204,Pr=205,Uc=206,Nc=207,Fc=208,Oc=209,Bc=210,kc=211,zc=212,Gc=213,Vc=214,Lr=0,Dr=1,Ir=2,fi=3,Ur=4,Nr=5,Fr=6,Or=7,vl=0,Hc=1,Wc=2,Pn=0,Xc=1,qc=2,Yc=3,xl=4,$c=5,Kc=6,jc=7,Ml=300,pi=301,mi=302,Br=303,kr=304,zs=306,Oe=1e3,Hn=1001,zr=1002,Ze=1003,Zc=1004,$i=1005,nn=1006,Ys=1007,Wn=1008,Mn=1009,yl=1010,Sl=1011,ki=1012,_a=1013,qn=1014,mn=1015,vn=1016,va=1017,xa=1018,gi=1020,bl=35902,Tl=1021,wl=1022,Ke=1023,El=1024,Al=1025,ui=1026,_i=1027,Cl=1028,Ma=1029,Rl=1030,ya=1031,Sa=1033,Es=33776,As=33777,Cs=33778,Rs=33779,Gr=35840,Vr=35841,Hr=35842,Wr=35843,Xr=36196,qr=37492,Yr=37496,$r=37808,Kr=37809,jr=37810,Zr=37811,Jr=37812,Qr=37813,ta=37814,ea=37815,na=37816,ia=37817,sa=37818,ra=37819,aa=37820,oa=37821,Ps=36492,la=36494,ca=36495,Pl=36283,ha=36284,ua=36285,da=36286,Jc=3200,Qc=3201,Ll=0,th=1,Rn="",le="srgb",Mi="srgb-linear",Gs="linear",Zt="srgb",jn=7680,io=519,eh=512,nh=513,ih=514,Dl=515,sh=516,rh=517,ah=518,oh=519,so=35044,ro="300 es",gn=2e3,Ns=2001;class yi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Te=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ls=Math.PI/180,fa=180/Math.PI;function zi(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Te[i&255]+Te[i>>8&255]+Te[i>>16&255]+Te[i>>24&255]+"-"+Te[t&255]+Te[t>>8&255]+"-"+Te[t>>16&15|64]+Te[t>>24&255]+"-"+Te[e&63|128]+Te[e>>8&255]+"-"+Te[e>>16&255]+Te[e>>24&255]+Te[n&255]+Te[n>>8&255]+Te[n>>16&255]+Te[n>>24&255]).toLowerCase()}function Se(i,t,e){return Math.max(t,Math.min(e,i))}function lh(i,t){return(i%t+t)%t}function $s(i,t,e){return(1-e)*i+e*t}function Ei(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Le(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class rt{constructor(t=0,e=0){rt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ut{constructor(t,e,n,s,r,a,o,l,c){Ut.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],p=n[2],d=n[5],m=n[8],_=s[0],g=s[3],f=s[6],v=s[1],y=s[4],M=s[7],C=s[2],w=s[5],E=s[8];return r[0]=a*_+o*v+l*C,r[3]=a*g+o*y+l*w,r[6]=a*f+o*M+l*E,r[1]=c*_+h*v+u*C,r[4]=c*g+h*y+u*w,r[7]=c*f+h*M+u*E,r[2]=p*_+d*v+m*C,r[5]=p*g+d*y+m*w,r[8]=p*f+d*M+m*E,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,p=o*l-h*r,d=c*r-a*l,m=e*u+n*p+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(s*c-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=p*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-o*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ks.makeScale(t,e)),this}rotate(t){return this.premultiply(Ks.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ks.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ks=new Ut;function Il(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Fs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ch(){const i=Fs("canvas");return i.style.display="block",i}const ao={};function Ii(i){i in ao||(ao[i]=!0,console.warn(i))}function hh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function uh(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function dh(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Xt={enabled:!0,workingColorSpace:Mi,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===Zt&&(i.r=xn(i.r),i.g=xn(i.g),i.b=xn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===Zt&&(i.r=di(i.r),i.g=di(i.g),i.b=di(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Rn?Gs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function xn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function di(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const oo=[.64,.33,.3,.6,.15,.06],lo=[.2126,.7152,.0722],co=[.3127,.329],ho=new Ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),uo=new Ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Xt.define({[Mi]:{primaries:oo,whitePoint:co,transfer:Gs,toXYZ:ho,fromXYZ:uo,luminanceCoefficients:lo,workingColorSpaceConfig:{unpackColorSpace:le},outputColorSpaceConfig:{drawingBufferColorSpace:le}},[le]:{primaries:oo,whitePoint:co,transfer:Zt,toXYZ:ho,fromXYZ:uo,luminanceCoefficients:lo,outputColorSpaceConfig:{drawingBufferColorSpace:le}}});let Zn;class fh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Zn===void 0&&(Zn=Fs("canvas")),Zn.width=t.width,Zn.height=t.height;const n=Zn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Zn}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Fs("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=xn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(xn(e[n]/255)*255):e[n]=xn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ph=0;class Ul{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ph++}),this.uuid=zi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(js(s[a].image)):r.push(js(s[a]))}else r=js(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function js(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?fh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let mh=0;class Re extends yi{constructor(t=Re.DEFAULT_IMAGE,e=Re.DEFAULT_MAPPING,n=Hn,s=Hn,r=nn,a=Wn,o=Ke,l=Mn,c=Re.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mh++}),this.uuid=zi(),this.name="",this.source=new Ul(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ut,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ml)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Oe:t.x=t.x-Math.floor(t.x);break;case Hn:t.x=t.x<0?0:1;break;case zr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Oe:t.y=t.y-Math.floor(t.y);break;case Hn:t.y=t.y<0?0:1;break;case zr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Re.DEFAULT_IMAGE=null;Re.DEFAULT_MAPPING=Ml;Re.DEFAULT_ANISOTROPY=1;class Jt{constructor(t=0,e=0,n=0,s=1){Jt.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],p=l[1],d=l[5],m=l[9],_=l[2],g=l[6],f=l[10];if(Math.abs(h-p)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+p)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+d+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(c+1)/2,M=(d+1)/2,C=(f+1)/2,w=(h+p)/4,E=(u+_)/4,I=(m+g)/4;return y>M&&y>C?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=w/n,r=E/n):M>C?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=w/s,r=I/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=E/r,s=I/r),this.set(n,s,r,e),this}let v=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(p-h)*(p-h));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(u-_)/v,this.z=(p-h)/v,this.w=Math.acos((c+d+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class gh extends yi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Jt(0,0,t,e),this.scissorTest=!1,this.viewport=new Jt(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:nn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Re(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Ul(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Je extends gh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Nl extends Re{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class _h extends Re{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Gi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const p=r[a+0],d=r[a+1],m=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=p,t[e+1]=d,t[e+2]=m,t[e+3]=_;return}if(u!==_||l!==p||c!==d||h!==m){let g=1-o;const f=l*p+c*d+h*m+u*_,v=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){const C=Math.sqrt(y),w=Math.atan2(C,f*v);g=Math.sin(g*w)/C,o=Math.sin(o*w)/C}const M=o*v;if(l=l*g+p*M,c=c*g+d*M,h=h*g+m*M,u=u*g+_*M,g===1-o){const C=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=C,c*=C,h*=C,u*=C}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],p=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*d-c*p,t[e+1]=l*m+h*p+c*u-o*d,t[e+2]=c*m+h*d+o*p-l*u,t[e+3]=h*m-o*u-l*p-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),p=l(n/2),d=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=p*h*u+c*d*m,this._y=c*d*u-p*h*m,this._z=c*h*m+p*d*u,this._w=c*h*u-p*d*m;break;case"YXZ":this._x=p*h*u+c*d*m,this._y=c*d*u-p*h*m,this._z=c*h*m-p*d*u,this._w=c*h*u+p*d*m;break;case"ZXY":this._x=p*h*u-c*d*m,this._y=c*d*u+p*h*m,this._z=c*h*m+p*d*u,this._w=c*h*u-p*d*m;break;case"ZYX":this._x=p*h*u-c*d*m,this._y=c*d*u+p*h*m,this._z=c*h*m-p*d*u,this._w=c*h*u+p*d*m;break;case"YZX":this._x=p*h*u+c*d*m,this._y=c*d*u+p*h*m,this._z=c*h*m-p*d*u,this._w=c*h*u-p*d*m;break;case"XZY":this._x=p*h*u-c*d*m,this._y=c*d*u-p*h*m,this._z=c*h*m+p*d*u,this._w=c*h*u+p*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],p=n+o+u;if(p>0){const d=.5/Math.sqrt(p+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(n>o&&n>u){const d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Se(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,p=Math.sin(e*h)/c;return this._w=a*u+this._w*p,this._x=n*u+this._x*p,this._y=s*u+this._y*p,this._z=r*u+this._z*p,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(fo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(fo.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Zs.copy(this).projectOnVector(t),this.sub(Zs)}reflect(t){return this.sub(Zs.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Zs=new D,fo=new Gi;class Vi{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Xe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Xe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Xe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Xe):Xe.fromBufferAttribute(r,a),Xe.applyMatrix4(t.matrixWorld),this.expandByPoint(Xe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ki.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ki.copy(n.boundingBox)),Ki.applyMatrix4(t.matrixWorld),this.union(Ki)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Xe),Xe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ai),ji.subVectors(this.max,Ai),Jn.subVectors(t.a,Ai),Qn.subVectors(t.b,Ai),ti.subVectors(t.c,Ai),bn.subVectors(Qn,Jn),Tn.subVectors(ti,Qn),In.subVectors(Jn,ti);let e=[0,-bn.z,bn.y,0,-Tn.z,Tn.y,0,-In.z,In.y,bn.z,0,-bn.x,Tn.z,0,-Tn.x,In.z,0,-In.x,-bn.y,bn.x,0,-Tn.y,Tn.x,0,-In.y,In.x,0];return!Js(e,Jn,Qn,ti,ji)||(e=[1,0,0,0,1,0,0,0,1],!Js(e,Jn,Qn,ti,ji))?!1:(Zi.crossVectors(bn,Tn),e=[Zi.x,Zi.y,Zi.z],Js(e,Jn,Qn,ti,ji))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ln[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ln[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ln[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ln[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ln[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ln[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ln[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ln[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ln),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const ln=[new D,new D,new D,new D,new D,new D,new D,new D],Xe=new D,Ki=new Vi,Jn=new D,Qn=new D,ti=new D,bn=new D,Tn=new D,In=new D,Ai=new D,ji=new D,Zi=new D,Un=new D;function Js(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Un.fromArray(i,r);const o=s.x*Math.abs(Un.x)+s.y*Math.abs(Un.y)+s.z*Math.abs(Un.z),l=t.dot(Un),c=e.dot(Un),h=n.dot(Un);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const vh=new Vi,Ci=new D,Qs=new D;class Hi{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):vh.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ci.subVectors(t,this.center);const e=Ci.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ci,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Qs.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ci.copy(t.center).add(Qs)),this.expandByPoint(Ci.copy(t.center).sub(Qs))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const cn=new D,tr=new D,Ji=new D,wn=new D,er=new D,Qi=new D,nr=new D;class ba{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(cn.copy(this.origin).addScaledVector(this.direction,e),cn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){tr.copy(t).add(e).multiplyScalar(.5),Ji.copy(e).sub(t).normalize(),wn.copy(this.origin).sub(tr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Ji),o=wn.dot(this.direction),l=-wn.dot(Ji),c=wn.lengthSq(),h=Math.abs(1-a*a);let u,p,d,m;if(h>0)if(u=a*l-o,p=a*o-l,m=r*h,u>=0)if(p>=-m)if(p<=m){const _=1/h;u*=_,p*=_,d=u*(u+a*p+2*o)+p*(a*u+p+2*l)+c}else p=r,u=Math.max(0,-(a*p+o)),d=-u*u+p*(p+2*l)+c;else p=-r,u=Math.max(0,-(a*p+o)),d=-u*u+p*(p+2*l)+c;else p<=-m?(u=Math.max(0,-(-a*r+o)),p=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+p*(p+2*l)+c):p<=m?(u=0,p=Math.min(Math.max(-r,-l),r),d=p*(p+2*l)+c):(u=Math.max(0,-(a*r+o)),p=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+p*(p+2*l)+c);else p=a>0?-r:r,u=Math.max(0,-(a*p+o)),d=-u*u+p*(p+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(tr).addScaledVector(Ji,p),d}intersectSphere(t,e){cn.subVectors(t.center,this.origin);const n=cn.dot(this.direction),s=cn.dot(cn)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,p=this.origin;return c>=0?(n=(t.min.x-p.x)*c,s=(t.max.x-p.x)*c):(n=(t.max.x-p.x)*c,s=(t.min.x-p.x)*c),h>=0?(r=(t.min.y-p.y)*h,a=(t.max.y-p.y)*h):(r=(t.max.y-p.y)*h,a=(t.min.y-p.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-p.z)*u,l=(t.max.z-p.z)*u):(o=(t.max.z-p.z)*u,l=(t.min.z-p.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,cn)!==null}intersectTriangle(t,e,n,s,r){er.subVectors(e,t),Qi.subVectors(n,t),nr.crossVectors(er,Qi);let a=this.direction.dot(nr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;wn.subVectors(this.origin,t);const l=o*this.direction.dot(Qi.crossVectors(wn,Qi));if(l<0)return null;const c=o*this.direction.dot(er.cross(wn));if(c<0||l+c>a)return null;const h=-o*wn.dot(nr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ne{constructor(t,e,n,s,r,a,o,l,c,h,u,p,d,m,_,g){ne.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,p,d,m,_,g)}set(t,e,n,s,r,a,o,l,c,h,u,p,d,m,_,g){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=p,f[3]=d,f[7]=m,f[11]=_,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ne().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/ei.setFromMatrixColumn(t,0).length(),r=1/ei.setFromMatrixColumn(t,1).length(),a=1/ei.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const p=a*h,d=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+m*c,e[5]=p-_*c,e[9]=-o*l,e[2]=_-p*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){const p=l*h,d=l*u,m=c*h,_=c*u;e[0]=p+_*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=_+p*o,e[10]=a*l}else if(t.order==="ZXY"){const p=l*h,d=l*u,m=c*h,_=c*u;e[0]=p-_*o,e[4]=-a*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=_-p*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const p=a*h,d=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-d,e[8]=p*c+_,e[1]=l*u,e[5]=_*c+p,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const p=a*l,d=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-p*u,e[8]=m*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+m,e[10]=p-_*u}else if(t.order==="XZY"){const p=a*l,d=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=p*u+_,e[5]=a*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*h,e[10]=_*u+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(xh,t,Mh)}lookAt(t,e,n){const s=this.elements;return Ne.subVectors(t,e),Ne.lengthSq()===0&&(Ne.z=1),Ne.normalize(),En.crossVectors(n,Ne),En.lengthSq()===0&&(Math.abs(n.z)===1?Ne.x+=1e-4:Ne.z+=1e-4,Ne.normalize(),En.crossVectors(n,Ne)),En.normalize(),ts.crossVectors(Ne,En),s[0]=En.x,s[4]=ts.x,s[8]=Ne.x,s[1]=En.y,s[5]=ts.y,s[9]=Ne.y,s[2]=En.z,s[6]=ts.z,s[10]=Ne.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],p=n[9],d=n[13],m=n[2],_=n[6],g=n[10],f=n[14],v=n[3],y=n[7],M=n[11],C=n[15],w=s[0],E=s[4],I=s[8],S=s[12],x=s[1],L=s[5],N=s[9],R=s[13],P=s[2],U=s[6],O=s[10],X=s[14],B=s[3],$=s[7],tt=s[11],st=s[15];return r[0]=a*w+o*x+l*P+c*B,r[4]=a*E+o*L+l*U+c*$,r[8]=a*I+o*N+l*O+c*tt,r[12]=a*S+o*R+l*X+c*st,r[1]=h*w+u*x+p*P+d*B,r[5]=h*E+u*L+p*U+d*$,r[9]=h*I+u*N+p*O+d*tt,r[13]=h*S+u*R+p*X+d*st,r[2]=m*w+_*x+g*P+f*B,r[6]=m*E+_*L+g*U+f*$,r[10]=m*I+_*N+g*O+f*tt,r[14]=m*S+_*R+g*X+f*st,r[3]=v*w+y*x+M*P+C*B,r[7]=v*E+y*L+M*U+C*$,r[11]=v*I+y*N+M*O+C*tt,r[15]=v*S+y*R+M*X+C*st,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],p=t[10],d=t[14],m=t[3],_=t[7],g=t[11],f=t[15];return m*(+r*l*u-s*c*u-r*o*p+n*c*p+s*o*d-n*l*d)+_*(+e*l*d-e*c*p+r*a*p-s*a*d+s*c*h-r*l*h)+g*(+e*c*u-e*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+f*(-s*o*h-e*l*u+e*o*p+s*a*u-n*a*p+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],p=t[10],d=t[11],m=t[12],_=t[13],g=t[14],f=t[15],v=u*g*c-_*p*c+_*l*d-o*g*d-u*l*f+o*p*f,y=m*p*c-h*g*c-m*l*d+a*g*d+h*l*f-a*p*f,M=h*_*c-m*u*c+m*o*d-a*_*d-h*o*f+a*u*f,C=m*u*l-h*_*l-m*o*p+a*_*p+h*o*g-a*u*g,w=e*v+n*y+s*M+r*C;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/w;return t[0]=v*E,t[1]=(_*p*r-u*g*r-_*s*d+n*g*d+u*s*f-n*p*f)*E,t[2]=(o*g*r-_*l*r+_*s*c-n*g*c-o*s*f+n*l*f)*E,t[3]=(u*l*r-o*p*r-u*s*c+n*p*c+o*s*d-n*l*d)*E,t[4]=y*E,t[5]=(h*g*r-m*p*r+m*s*d-e*g*d-h*s*f+e*p*f)*E,t[6]=(m*l*r-a*g*r-m*s*c+e*g*c+a*s*f-e*l*f)*E,t[7]=(a*p*r-h*l*r+h*s*c-e*p*c-a*s*d+e*l*d)*E,t[8]=M*E,t[9]=(m*u*r-h*_*r-m*n*d+e*_*d+h*n*f-e*u*f)*E,t[10]=(a*_*r-m*o*r+m*n*c-e*_*c-a*n*f+e*o*f)*E,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*d-e*o*d)*E,t[12]=C*E,t[13]=(h*_*s-m*u*s+m*n*p-e*_*p-h*n*g+e*u*g)*E,t[14]=(m*o*s-a*_*s-m*n*l+e*_*l+a*n*g-e*o*g)*E,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*p+e*o*p)*E,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,p=r*c,d=r*h,m=r*u,_=a*h,g=a*u,f=o*u,v=l*c,y=l*h,M=l*u,C=n.x,w=n.y,E=n.z;return s[0]=(1-(_+f))*C,s[1]=(d+M)*C,s[2]=(m-y)*C,s[3]=0,s[4]=(d-M)*w,s[5]=(1-(p+f))*w,s[6]=(g+v)*w,s[7]=0,s[8]=(m+y)*E,s[9]=(g-v)*E,s[10]=(1-(p+_))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=ei.set(s[0],s[1],s[2]).length();const a=ei.set(s[4],s[5],s[6]).length(),o=ei.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],qe.copy(this);const c=1/r,h=1/a,u=1/o;return qe.elements[0]*=c,qe.elements[1]*=c,qe.elements[2]*=c,qe.elements[4]*=h,qe.elements[5]*=h,qe.elements[6]*=h,qe.elements[8]*=u,qe.elements[9]*=u,qe.elements[10]*=u,e.setFromRotationMatrix(qe),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=gn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),p=(n+s)/(n-s);let d,m;if(o===gn)d=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Ns)d=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=gn){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),p=(e+t)*c,d=(n+s)*h;let m,_;if(o===gn)m=(a+r)*u,_=-2*u;else if(o===Ns)m=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-p,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=_,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ei=new D,qe=new ne,xh=new D(0,0,0),Mh=new D(1,1,1),En=new D,ts=new D,Ne=new D,po=new ne,mo=new Gi;class sn{constructor(t=0,e=0,n=0,s=sn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],p=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(p,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Se(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Se(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Se(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(p,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Se(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(p,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return po.makeRotationFromQuaternion(t),this.setFromRotationMatrix(po,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return mo.setFromEuler(this),this.setFromQuaternion(mo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}sn.DEFAULT_ORDER="XYZ";class Fl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let yh=0;const go=new D,ni=new Gi,hn=new ne,es=new D,Ri=new D,Sh=new D,bh=new Gi,_o=new D(1,0,0),vo=new D(0,1,0),xo=new D(0,0,1),Mo={type:"added"},Th={type:"removed"},ii={type:"childadded",child:null},ir={type:"childremoved",child:null};class ve extends yi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yh++}),this.uuid=zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ve.DEFAULT_UP.clone();const t=new D,e=new sn,n=new Gi,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ne},normalMatrix:{value:new Ut}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=ve.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Fl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ni.setFromAxisAngle(t,e),this.quaternion.multiply(ni),this}rotateOnWorldAxis(t,e){return ni.setFromAxisAngle(t,e),this.quaternion.premultiply(ni),this}rotateX(t){return this.rotateOnAxis(_o,t)}rotateY(t){return this.rotateOnAxis(vo,t)}rotateZ(t){return this.rotateOnAxis(xo,t)}translateOnAxis(t,e){return go.copy(t).applyQuaternion(this.quaternion),this.position.add(go.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_o,t)}translateY(t){return this.translateOnAxis(vo,t)}translateZ(t){return this.translateOnAxis(xo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?es.copy(t):es.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ri.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hn.lookAt(Ri,es,this.up):hn.lookAt(es,Ri,this.up),this.quaternion.setFromRotationMatrix(hn),s&&(hn.extractRotation(s.matrixWorld),ni.setFromRotationMatrix(hn),this.quaternion.premultiply(ni.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Mo),ii.child=t,this.dispatchEvent(ii),ii.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Th),ir.child=t,this.dispatchEvent(ir),ir.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Mo),ii.child=t,this.dispatchEvent(ii),ii.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ri,t,Sh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ri,bh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),p=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),p.length>0&&(n.skeletons=p),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ve.DEFAULT_UP=new D(0,1,0);ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ye=new D,un=new D,sr=new D,dn=new D,si=new D,ri=new D,yo=new D,rr=new D,ar=new D,or=new D,lr=new Jt,cr=new Jt,hr=new Jt;class Ve{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ye.subVectors(t,e),s.cross(Ye);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ye.subVectors(s,e),un.subVectors(n,e),sr.subVectors(t,e);const a=Ye.dot(Ye),o=Ye.dot(un),l=Ye.dot(sr),c=un.dot(un),h=un.dot(sr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const p=1/u,d=(c*l-o*h)*p,m=(a*h-o*l)*p;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,dn)===null?!1:dn.x>=0&&dn.y>=0&&dn.x+dn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,dn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,dn.x),l.addScaledVector(a,dn.y),l.addScaledVector(o,dn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return lr.setScalar(0),cr.setScalar(0),hr.setScalar(0),lr.fromBufferAttribute(t,e),cr.fromBufferAttribute(t,n),hr.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(lr,r.x),a.addScaledVector(cr,r.y),a.addScaledVector(hr,r.z),a}static isFrontFacing(t,e,n,s){return Ye.subVectors(n,e),un.subVectors(t,e),Ye.cross(un).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ye.subVectors(this.c,this.b),un.subVectors(this.a,this.b),Ye.cross(un).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ve.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ve.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Ve.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Ve.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ve.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;si.subVectors(s,n),ri.subVectors(r,n),rr.subVectors(t,n);const l=si.dot(rr),c=ri.dot(rr);if(l<=0&&c<=0)return e.copy(n);ar.subVectors(t,s);const h=si.dot(ar),u=ri.dot(ar);if(h>=0&&u<=h)return e.copy(s);const p=l*u-h*c;if(p<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(si,a);or.subVectors(t,r);const d=si.dot(or),m=ri.dot(or);if(m>=0&&d<=m)return e.copy(r);const _=d*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(ri,o);const g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return yo.subVectors(r,s),o=(u-h)/(u-h+(d-m)),e.copy(s).addScaledVector(yo,o);const f=1/(g+_+p);return a=_*f,o=p*f,e.copy(n).addScaledVector(si,a).addScaledVector(ri,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Ol={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},An={h:0,s:0,l:0},ns={h:0,s:0,l:0};function ur(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class bt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Xt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Xt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Xt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Xt.workingColorSpace){if(t=lh(t,1),e=Se(e,0,1),n=Se(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ur(a,r,t+1/3),this.g=ur(a,r,t),this.b=ur(a,r,t-1/3)}return Xt.toWorkingColorSpace(this,s),this}setStyle(t,e=le){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=le){const n=Ol[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xn(t.r),this.g=xn(t.g),this.b=xn(t.b),this}copyLinearToSRGB(t){return this.r=di(t.r),this.g=di(t.g),this.b=di(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=le){return Xt.fromWorkingColorSpace(we.copy(this),t),Math.round(Se(we.r*255,0,255))*65536+Math.round(Se(we.g*255,0,255))*256+Math.round(Se(we.b*255,0,255))}getHexString(t=le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Xt.workingColorSpace){Xt.fromWorkingColorSpace(we.copy(this),e);const n=we.r,s=we.g,r=we.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Xt.workingColorSpace){return Xt.fromWorkingColorSpace(we.copy(this),e),t.r=we.r,t.g=we.g,t.b=we.b,t}getStyle(t=le){Xt.fromWorkingColorSpace(we.copy(this),t);const e=we.r,n=we.g,s=we.b;return t!==le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(An),this.setHSL(An.h+t,An.s+e,An.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(An),t.getHSL(ns);const n=$s(An.h,ns.h,e),s=$s(An.s,ns.s,e),r=$s(An.l,ns.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const we=new bt;bt.NAMES=Ol;let wh=0;class Yn extends yi{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wh++}),this.uuid=zi(),this.name="",this.blending=Xn,this.side=Ln,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rr,this.blendDst=Pr,this.blendEquation=Gn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new bt(0,0,0),this.blendAlpha=0,this.depthFunc=fi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=io,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=jn,this.stencilZFail=jn,this.stencilZPass=jn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Xn&&(n.blending=this.blending),this.side!==Ln&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Rr&&(n.blendSrc=this.blendSrc),this.blendDst!==Pr&&(n.blendDst=this.blendDst),this.blendEquation!==Gn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==fi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==io&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==jn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==jn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==jn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class de extends Yn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.combine=vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const fe=new D,is=new rt;class Ie{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=so,this.updateRanges=[],this.gpuType=mn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)is.fromBufferAttribute(this,e),is.applyMatrix3(t),this.setXY(e,is.x,is.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyMatrix3(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyMatrix4(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.applyNormalMatrix(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)fe.fromBufferAttribute(this,e),fe.transformDirection(t),this.setXYZ(e,fe.x,fe.y,fe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ei(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Le(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ei(e,this.array)),e}setX(t,e){return this.normalized&&(e=Le(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ei(e,this.array)),e}setY(t,e){return this.normalized&&(e=Le(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ei(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Le(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ei(e,this.array)),e}setW(t,e){return this.normalized&&(e=Le(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Le(e,this.array),n=Le(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Le(e,this.array),n=Le(n,this.array),s=Le(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Le(e,this.array),n=Le(n,this.array),s=Le(s,this.array),r=Le(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==so&&(t.usage=this.usage),t}}class Bl extends Ie{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class kl extends Ie{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class qt extends Ie{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Eh=0;const Ge=new ne,dr=new ve,ai=new D,Fe=new Vi,Pi=new Vi,ye=new D;class ae extends yi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Eh++}),this.uuid=zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Il(t)?kl:Bl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ut().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ge.makeRotationFromQuaternion(t),this.applyMatrix4(Ge),this}rotateX(t){return Ge.makeRotationX(t),this.applyMatrix4(Ge),this}rotateY(t){return Ge.makeRotationY(t),this.applyMatrix4(Ge),this}rotateZ(t){return Ge.makeRotationZ(t),this.applyMatrix4(Ge),this}translate(t,e,n){return Ge.makeTranslation(t,e,n),this.applyMatrix4(Ge),this}scale(t,e,n){return Ge.makeScale(t,e,n),this.applyMatrix4(Ge),this}lookAt(t){return dr.lookAt(t),dr.updateMatrix(),this.applyMatrix4(dr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ai).negate(),this.translate(ai.x,ai.y,ai.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new qt(n,3))}else{for(let n=0,s=e.count;n<s;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Fe.setFromBufferAttribute(r),this.morphTargetsRelative?(ye.addVectors(this.boundingBox.min,Fe.min),this.boundingBox.expandByPoint(ye),ye.addVectors(this.boundingBox.max,Fe.max),this.boundingBox.expandByPoint(ye)):(this.boundingBox.expandByPoint(Fe.min),this.boundingBox.expandByPoint(Fe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Hi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Fe.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Pi.setFromBufferAttribute(o),this.morphTargetsRelative?(ye.addVectors(Fe.min,Pi.min),Fe.expandByPoint(ye),ye.addVectors(Fe.max,Pi.max),Fe.expandByPoint(ye)):(Fe.expandByPoint(Pi.min),Fe.expandByPoint(Pi.max))}Fe.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ye.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ye));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ye.fromBufferAttribute(o,c),l&&(ai.fromBufferAttribute(t,c),ye.add(ai)),s=Math.max(s,n.distanceToSquared(ye))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ie(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<n.count;I++)o[I]=new D,l[I]=new D;const c=new D,h=new D,u=new D,p=new rt,d=new rt,m=new rt,_=new D,g=new D;function f(I,S,x){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,x),p.fromBufferAttribute(r,I),d.fromBufferAttribute(r,S),m.fromBufferAttribute(r,x),h.sub(c),u.sub(c),d.sub(p),m.sub(p);const L=1/(d.x*m.y-m.x*d.y);isFinite(L)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(L),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(L),o[I].add(_),o[S].add(_),o[x].add(_),l[I].add(g),l[S].add(g),l[x].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let I=0,S=v.length;I<S;++I){const x=v[I],L=x.start,N=x.count;for(let R=L,P=L+N;R<P;R+=3)f(t.getX(R+0),t.getX(R+1),t.getX(R+2))}const y=new D,M=new D,C=new D,w=new D;function E(I){C.fromBufferAttribute(s,I),w.copy(C);const S=o[I];y.copy(S),y.sub(C.multiplyScalar(C.dot(S))).normalize(),M.crossVectors(w,S);const L=M.dot(l[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,L)}for(let I=0,S=v.length;I<S;++I){const x=v[I],L=x.start,N=x.count;for(let R=L,P=L+N;R<P;R+=3)E(t.getX(R+0)),E(t.getX(R+1)),E(t.getX(R+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ie(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let p=0,d=n.count;p<d;p++)n.setXYZ(p,0,0,0);const s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(t)for(let p=0,d=t.count;p<d;p+=3){const m=t.getX(p+0),_=t.getX(p+1),g=t.getX(p+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let p=0,d=e.count;p<d;p+=3)s.fromBufferAttribute(e,p+0),r.fromBufferAttribute(e,p+1),a.fromBufferAttribute(e,p+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(p+0,h.x,h.y,h.z),n.setXYZ(p+1,h.x,h.y,h.z),n.setXYZ(p+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ye.fromBufferAttribute(t,e),ye.normalize(),t.setXYZ(e,ye.x,ye.y,ye.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,p=new c.constructor(l.length*h);let d=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?d=l[_]*o.data.stride+o.offset:d=l[_]*h;for(let f=0;f<h;f++)p[m++]=c[d++]}return new Ie(p,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ae,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const p=c[h],d=t(p,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,p=c.length;u<p;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let p=0,d=u.length;p<d;p++)h.push(u[p].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const So=new ne,Nn=new ba,ss=new Hi,bo=new D,rs=new D,as=new D,os=new D,fr=new D,ls=new D,To=new D,cs=new D;class K extends ve{constructor(t=new ae,e=new de){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){ls.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(fr.fromBufferAttribute(u,t),a?ls.addScaledVector(fr,h):ls.addScaledVector(fr.sub(e),h))}e.add(ls)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ss.copy(n.boundingSphere),ss.applyMatrix4(r),Nn.copy(t.ray).recast(t.near),!(ss.containsPoint(Nn.origin)===!1&&(Nn.intersectSphere(ss,bo)===null||Nn.origin.distanceToSquared(bo)>(t.far-t.near)**2))&&(So.copy(r).invert(),Nn.copy(t.ray).applyMatrix4(So),!(n.boundingBox!==null&&Nn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Nn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,p=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=p.length;m<_;m++){const g=p[m],f=a[g.materialIndex],v=Math.max(g.start,d.start),y=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let M=v,C=y;M<C;M+=3){const w=o.getX(M),E=o.getX(M+1),I=o.getX(M+2);s=hs(this,f,t,n,c,h,u,w,E,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let g=m,f=_;g<f;g+=3){const v=o.getX(g),y=o.getX(g+1),M=o.getX(g+2);s=hs(this,a,t,n,c,h,u,v,y,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=p.length;m<_;m++){const g=p[m],f=a[g.materialIndex],v=Math.max(g.start,d.start),y=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let M=v,C=y;M<C;M+=3){const w=M,E=M+1,I=M+2;s=hs(this,f,t,n,c,h,u,w,E,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let g=m,f=_;g<f;g+=3){const v=g,y=g+1,M=g+2;s=hs(this,a,t,n,c,h,u,v,y,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function Ah(i,t,e,n,s,r,a,o){let l;if(t.side===De?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Ln,o),l===null)return null;cs.copy(o),cs.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(cs);return c<e.near||c>e.far?null:{distance:c,point:cs.clone(),object:i}}function hs(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,rs),i.getVertexPosition(l,as),i.getVertexPosition(c,os);const h=Ah(i,t,e,n,rs,as,os,To);if(h){const u=new D;Ve.getBarycoord(To,rs,as,os,u),s&&(h.uv=Ve.getInterpolatedAttribute(s,o,l,c,u,new rt)),r&&(h.uv1=Ve.getInterpolatedAttribute(r,o,l,c,u,new rt)),a&&(h.normal=Ve.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const p={a:o,b:l,c,normal:new D,materialIndex:0};Ve.getNormal(rs,as,os,p.normal),h.face=p,h.barycoord=u}return h}class ft extends ae{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let p=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(u,2));function m(_,g,f,v,y,M,C,w,E,I,S){const x=M/E,L=C/I,N=M/2,R=C/2,P=w/2,U=E+1,O=I+1;let X=0,B=0;const $=new D;for(let tt=0;tt<O;tt++){const st=tt*L-R;for(let wt=0;wt<U;wt++){const Ot=wt*x-N;$[_]=Ot*v,$[g]=st*y,$[f]=P,c.push($.x,$.y,$.z),$[_]=0,$[g]=0,$[f]=w>0?1:-1,h.push($.x,$.y,$.z),u.push(wt/E),u.push(1-tt/I),X+=1}}for(let tt=0;tt<I;tt++)for(let st=0;st<E;st++){const wt=p+st+U*tt,Ot=p+st+U*(tt+1),Y=p+(st+1)+U*(tt+1),et=p+(st+1)+U*tt;l.push(wt,Ot,et),l.push(Ot,Y,et),B+=6}o.addGroup(d,B,S),d+=B,p+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ft(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function vi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ce(i){const t={};for(let e=0;e<i.length;e++){const n=vi(i[e]);for(const s in n)t[s]=n[s]}return t}function Ch(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function zl(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Xt.workingColorSpace}const Os={clone:vi,merge:Ce};var Rh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ph=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class me extends Yn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rh,this.fragmentShader=Ph,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=vi(t.uniforms),this.uniformsGroups=Ch(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Gl extends ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=gn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Cn=new D,wo=new rt,Eo=new rt;class Be extends Gl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=fa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ls*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fa*2*Math.atan(Math.tan(Ls*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Cn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z),Cn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Cn.x,Cn.y).multiplyScalar(-t/Cn.z)}getViewSize(t,e){return this.getViewBounds(t,wo,Eo),e.subVectors(Eo,wo)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ls*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const oi=-90,li=1;class Lh extends ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Be(oi,li,t,e);s.layers=this.layers,this.add(s);const r=new Be(oi,li,t,e);r.layers=this.layers,this.add(r);const a=new Be(oi,li,t,e);a.layers=this.layers,this.add(a);const o=new Be(oi,li,t,e);o.layers=this.layers,this.add(o);const l=new Be(oi,li,t,e);l.layers=this.layers,this.add(l);const c=new Be(oi,li,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===gn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ns)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),p=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,p,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Vl extends Re{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:pi,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Dh extends Je{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Vl(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:nn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ft(5,5,5),r=new me({name:"CubemapFromEquirect",uniforms:vi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:De,blending:_n});r.uniforms.tEquirect.value=e;const a=new K(s,r),o=e.minFilter;return e.minFilter===Wn&&(e.minFilter=nn),new Lh(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}const pr=new D,Ih=new D,Uh=new Ut;class kn{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=pr.subVectors(n,e).cross(Ih.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(pr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Uh.getNormalMatrix(t),s=this.coplanarPoint(pr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Fn=new Hi,us=new D;class Ta{constructor(t=new kn,e=new kn,n=new kn,s=new kn,r=new kn,a=new kn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=gn){const n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],p=s[7],d=s[8],m=s[9],_=s[10],g=s[11],f=s[12],v=s[13],y=s[14],M=s[15];if(n[0].setComponents(l-r,p-c,g-d,M-f).normalize(),n[1].setComponents(l+r,p+c,g+d,M+f).normalize(),n[2].setComponents(l+a,p+h,g+m,M+v).normalize(),n[3].setComponents(l-a,p-h,g-m,M-v).normalize(),n[4].setComponents(l-o,p-u,g-_,M-y).normalize(),e===gn)n[5].setComponents(l+o,p+u,g+_,M+y).normalize();else if(e===Ns)n[5].setComponents(o,u,_,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Fn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Fn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Fn)}intersectsSprite(t){return Fn.center.set(0,0,0),Fn.radius=.7071067811865476,Fn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Fn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(us.x=s.normal.x>0?t.max.x:t.min.x,us.y=s.normal.y>0?t.max.y:t.min.y,us.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(us)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Hl(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Nh(i){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,p=i.createBuffer();i.bindBuffer(l,p),i.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:p,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,m)=>d.start-m.start);let p=0;for(let d=1;d<u.length;d++){const m=u[p],_=u[d];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++p,u[p]=_)}u.length=p+1;for(let d=0,m=u.length;d<m;d++){const _=u[d];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}class ce extends ae{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,p=e/l,d=[],m=[],_=[],g=[];for(let f=0;f<h;f++){const v=f*p-a;for(let y=0;y<c;y++){const M=y*u-r;m.push(M,-v,0),_.push(0,0,1),g.push(y/o),g.push(1-f/l)}}for(let f=0;f<l;f++)for(let v=0;v<o;v++){const y=v+c*f,M=v+c*(f+1),C=v+1+c*(f+1),w=v+1+c*f;d.push(y,M,w),d.push(M,C,w)}this.setIndex(d),this.setAttribute("position",new qt(m,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ce(t.width,t.height,t.widthSegments,t.heightSegments)}}var Fh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Oh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Bh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,kh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Gh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Hh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Wh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Xh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$h=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Kh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,jh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Zh=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Jh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,eu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,nu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,iu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,su=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,ru=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,au=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ou=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,lu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,uu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,du="gl_FragColor = linearToOutputTexel( gl_FragColor );",fu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,mu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,gu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,_u=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,vu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Su=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bu=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Tu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Eu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Au=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Cu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ru=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pu=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Lu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Du=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Iu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Uu=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Nu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Fu=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ou=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bu=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ku=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zu=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gu=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Xu=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Yu=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$u=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ku=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ju=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zu=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ju=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,td=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ed=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,id=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,sd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ad=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,od=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ld=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ud=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,md=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_d=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,vd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,xd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Md=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Sd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,bd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Td=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,wd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ed=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ad=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Pd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ld=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Id=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ud=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Nd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Fd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Od=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Vd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Hd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Wd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Xd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,$d=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,jd=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,tf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ef=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,nf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,sf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,af=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,of=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,uf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,df=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ff=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,pf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,mf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ft={alphahash_fragment:Fh,alphahash_pars_fragment:Oh,alphamap_fragment:Bh,alphamap_pars_fragment:kh,alphatest_fragment:zh,alphatest_pars_fragment:Gh,aomap_fragment:Vh,aomap_pars_fragment:Hh,batching_pars_vertex:Wh,batching_vertex:Xh,begin_vertex:qh,beginnormal_vertex:Yh,bsdfs:$h,iridescence_fragment:Kh,bumpmap_pars_fragment:jh,clipping_planes_fragment:Zh,clipping_planes_pars_fragment:Jh,clipping_planes_pars_vertex:Qh,clipping_planes_vertex:tu,color_fragment:eu,color_pars_fragment:nu,color_pars_vertex:iu,color_vertex:su,common:ru,cube_uv_reflection_fragment:au,defaultnormal_vertex:ou,displacementmap_pars_vertex:lu,displacementmap_vertex:cu,emissivemap_fragment:hu,emissivemap_pars_fragment:uu,colorspace_fragment:du,colorspace_pars_fragment:fu,envmap_fragment:pu,envmap_common_pars_fragment:mu,envmap_pars_fragment:gu,envmap_pars_vertex:_u,envmap_physical_pars_fragment:Cu,envmap_vertex:vu,fog_vertex:xu,fog_pars_vertex:Mu,fog_fragment:yu,fog_pars_fragment:Su,gradientmap_pars_fragment:bu,lightmap_pars_fragment:Tu,lights_lambert_fragment:wu,lights_lambert_pars_fragment:Eu,lights_pars_begin:Au,lights_toon_fragment:Ru,lights_toon_pars_fragment:Pu,lights_phong_fragment:Lu,lights_phong_pars_fragment:Du,lights_physical_fragment:Iu,lights_physical_pars_fragment:Uu,lights_fragment_begin:Nu,lights_fragment_maps:Fu,lights_fragment_end:Ou,logdepthbuf_fragment:Bu,logdepthbuf_pars_fragment:ku,logdepthbuf_pars_vertex:zu,logdepthbuf_vertex:Gu,map_fragment:Vu,map_pars_fragment:Hu,map_particle_fragment:Wu,map_particle_pars_fragment:Xu,metalnessmap_fragment:qu,metalnessmap_pars_fragment:Yu,morphinstance_vertex:$u,morphcolor_vertex:Ku,morphnormal_vertex:ju,morphtarget_pars_vertex:Zu,morphtarget_vertex:Ju,normal_fragment_begin:Qu,normal_fragment_maps:td,normal_pars_fragment:ed,normal_pars_vertex:nd,normal_vertex:id,normalmap_pars_fragment:sd,clearcoat_normal_fragment_begin:rd,clearcoat_normal_fragment_maps:ad,clearcoat_pars_fragment:od,iridescence_pars_fragment:ld,opaque_fragment:cd,packing:hd,premultiplied_alpha_fragment:ud,project_vertex:dd,dithering_fragment:fd,dithering_pars_fragment:pd,roughnessmap_fragment:md,roughnessmap_pars_fragment:gd,shadowmap_pars_fragment:_d,shadowmap_pars_vertex:vd,shadowmap_vertex:xd,shadowmask_pars_fragment:Md,skinbase_vertex:yd,skinning_pars_vertex:Sd,skinning_vertex:bd,skinnormal_vertex:Td,specularmap_fragment:wd,specularmap_pars_fragment:Ed,tonemapping_fragment:Ad,tonemapping_pars_fragment:Cd,transmission_fragment:Rd,transmission_pars_fragment:Pd,uv_pars_fragment:Ld,uv_pars_vertex:Dd,uv_vertex:Id,worldpos_vertex:Ud,background_vert:Nd,background_frag:Fd,backgroundCube_vert:Od,backgroundCube_frag:Bd,cube_vert:kd,cube_frag:zd,depth_vert:Gd,depth_frag:Vd,distanceRGBA_vert:Hd,distanceRGBA_frag:Wd,equirect_vert:Xd,equirect_frag:qd,linedashed_vert:Yd,linedashed_frag:$d,meshbasic_vert:Kd,meshbasic_frag:jd,meshlambert_vert:Zd,meshlambert_frag:Jd,meshmatcap_vert:Qd,meshmatcap_frag:tf,meshnormal_vert:ef,meshnormal_frag:nf,meshphong_vert:sf,meshphong_frag:rf,meshphysical_vert:af,meshphysical_frag:of,meshtoon_vert:lf,meshtoon_frag:cf,points_vert:hf,points_frag:uf,shadow_vert:df,shadow_frag:ff,sprite_vert:pf,sprite_frag:mf},at={common:{diffuse:{value:new bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ut}},envmap:{envMap:{value:null},envMapRotation:{value:new Ut},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ut},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new bt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0},uvTransform:{value:new Ut}},sprite:{diffuse:{value:new bt(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}}},en={basic:{uniforms:Ce([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:Ce([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new bt(0)}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:Ce([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new bt(0)},specular:{value:new bt(1118481)},shininess:{value:30}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:Ce([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:Ce([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new bt(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:Ce([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:Ce([at.points,at.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:Ce([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:Ce([at.common,at.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:Ce([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:Ce([at.sprite,at.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ut}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distanceRGBA:{uniforms:Ce([at.common,at.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distanceRGBA_vert,fragmentShader:Ft.distanceRGBA_frag},shadow:{uniforms:Ce([at.lights,at.fog,{color:{value:new bt(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};en.physical={uniforms:Ce([en.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ut},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ut},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ut},sheen:{value:0},sheenColor:{value:new bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ut},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ut},attenuationDistance:{value:0},attenuationColor:{value:new bt(0)},specularColor:{value:new bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ut},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ut}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};const ds={r:0,b:0,g:0},On=new sn,gf=new ne;function _f(i,t,e,n,s,r,a){const o=new bt(0);let l=r===!0?0:1,c,h,u=null,p=0,d=null;function m(v){let y=v.isScene===!0?v.background:null;return y&&y.isTexture&&(y=(v.backgroundBlurriness>0?e:t).get(y)),y}function _(v){let y=!1;const M=m(v);M===null?f(o,l):M&&M.isColor&&(f(M,1),y=!0);const C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,a):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(v,y){const M=m(y);M&&(M.isCubeTexture||M.mapping===zs)?(h===void 0&&(h=new K(new ft(1,1,1),new me({name:"BackgroundCubeMaterial",uniforms:vi(en.backgroundCube.uniforms),vertexShader:en.backgroundCube.vertexShader,fragmentShader:en.backgroundCube.fragmentShader,side:De,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,w,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),On.copy(y.backgroundRotation),On.x*=-1,On.y*=-1,On.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(On.y*=-1,On.z*=-1),h.material.uniforms.envMap.value=M,h.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(gf.makeRotationFromEuler(On)),h.material.toneMapped=Xt.getTransfer(M.colorSpace)!==Zt,(u!==M||p!==M.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=M,p=M.version,d=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):M&&M.isTexture&&(c===void 0&&(c=new K(new ce(2,2),new me({name:"BackgroundMaterial",uniforms:vi(en.background.uniforms),vertexShader:en.background.vertexShader,fragmentShader:en.background.fragmentShader,side:Ln,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=M,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=Xt.getTransfer(M.colorSpace)!==Zt,M.matrixAutoUpdate===!0&&M.updateMatrix(),c.material.uniforms.uvTransform.value.copy(M.matrix),(u!==M||p!==M.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=M,p=M.version,d=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function f(v,y){v.getRGB(ds,zl(i)),n.buffers.color.setClear(ds.r,ds.g,ds.b,y,a)}return{getClearColor:function(){return o},setClearColor:function(v,y=1){o.set(v),l=y,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,f(o,l)},render:_,addToRenderList:g}}function vf(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=p(null);let r=s,a=!1;function o(x,L,N,R,P){let U=!1;const O=u(R,N,L);r!==O&&(r=O,c(r.object)),U=d(x,R,N,P),U&&m(x,R,N,P),P!==null&&t.update(P,i.ELEMENT_ARRAY_BUFFER),(U||a)&&(a=!1,M(x,L,N,R),P!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(P).buffer))}function l(){return i.createVertexArray()}function c(x){return i.bindVertexArray(x)}function h(x){return i.deleteVertexArray(x)}function u(x,L,N){const R=N.wireframe===!0;let P=n[x.id];P===void 0&&(P={},n[x.id]=P);let U=P[L.id];U===void 0&&(U={},P[L.id]=U);let O=U[R];return O===void 0&&(O=p(l()),U[R]=O),O}function p(x){const L=[],N=[],R=[];for(let P=0;P<e;P++)L[P]=0,N[P]=0,R[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:N,attributeDivisors:R,object:x,attributes:{},index:null}}function d(x,L,N,R){const P=r.attributes,U=L.attributes;let O=0;const X=N.getAttributes();for(const B in X)if(X[B].location>=0){const tt=P[B];let st=U[B];if(st===void 0&&(B==="instanceMatrix"&&x.instanceMatrix&&(st=x.instanceMatrix),B==="instanceColor"&&x.instanceColor&&(st=x.instanceColor)),tt===void 0||tt.attribute!==st||st&&tt.data!==st.data)return!0;O++}return r.attributesNum!==O||r.index!==R}function m(x,L,N,R){const P={},U=L.attributes;let O=0;const X=N.getAttributes();for(const B in X)if(X[B].location>=0){let tt=U[B];tt===void 0&&(B==="instanceMatrix"&&x.instanceMatrix&&(tt=x.instanceMatrix),B==="instanceColor"&&x.instanceColor&&(tt=x.instanceColor));const st={};st.attribute=tt,tt&&tt.data&&(st.data=tt.data),P[B]=st,O++}r.attributes=P,r.attributesNum=O,r.index=R}function _(){const x=r.newAttributes;for(let L=0,N=x.length;L<N;L++)x[L]=0}function g(x){f(x,0)}function f(x,L){const N=r.newAttributes,R=r.enabledAttributes,P=r.attributeDivisors;N[x]=1,R[x]===0&&(i.enableVertexAttribArray(x),R[x]=1),P[x]!==L&&(i.vertexAttribDivisor(x,L),P[x]=L)}function v(){const x=r.newAttributes,L=r.enabledAttributes;for(let N=0,R=L.length;N<R;N++)L[N]!==x[N]&&(i.disableVertexAttribArray(N),L[N]=0)}function y(x,L,N,R,P,U,O){O===!0?i.vertexAttribIPointer(x,L,N,P,U):i.vertexAttribPointer(x,L,N,R,P,U)}function M(x,L,N,R){_();const P=R.attributes,U=N.getAttributes(),O=L.defaultAttributeValues;for(const X in U){const B=U[X];if(B.location>=0){let $=P[X];if($===void 0&&(X==="instanceMatrix"&&x.instanceMatrix&&($=x.instanceMatrix),X==="instanceColor"&&x.instanceColor&&($=x.instanceColor)),$!==void 0){const tt=$.normalized,st=$.itemSize,wt=t.get($);if(wt===void 0)continue;const Ot=wt.buffer,Y=wt.type,et=wt.bytesPerElement,_t=Y===i.INT||Y===i.UNSIGNED_INT||$.gpuType===_a;if($.isInterleavedBufferAttribute){const ot=$.data,Tt=ot.stride,Lt=$.offset;if(ot.isInstancedInterleavedBuffer){for(let kt=0;kt<B.locationSize;kt++)f(B.location+kt,ot.meshPerAttribute);x.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let kt=0;kt<B.locationSize;kt++)g(B.location+kt);i.bindBuffer(i.ARRAY_BUFFER,Ot);for(let kt=0;kt<B.locationSize;kt++)y(B.location+kt,st/B.locationSize,Y,tt,Tt*et,(Lt+st/B.locationSize*kt)*et,_t)}else{if($.isInstancedBufferAttribute){for(let ot=0;ot<B.locationSize;ot++)f(B.location+ot,$.meshPerAttribute);x.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let ot=0;ot<B.locationSize;ot++)g(B.location+ot);i.bindBuffer(i.ARRAY_BUFFER,Ot);for(let ot=0;ot<B.locationSize;ot++)y(B.location+ot,st/B.locationSize,Y,tt,st*et,st/B.locationSize*ot*et,_t)}}else if(O!==void 0){const tt=O[X];if(tt!==void 0)switch(tt.length){case 2:i.vertexAttrib2fv(B.location,tt);break;case 3:i.vertexAttrib3fv(B.location,tt);break;case 4:i.vertexAttrib4fv(B.location,tt);break;default:i.vertexAttrib1fv(B.location,tt)}}}}v()}function C(){I();for(const x in n){const L=n[x];for(const N in L){const R=L[N];for(const P in R)h(R[P].object),delete R[P];delete L[N]}delete n[x]}}function w(x){if(n[x.id]===void 0)return;const L=n[x.id];for(const N in L){const R=L[N];for(const P in R)h(R[P].object),delete R[P];delete L[N]}delete n[x.id]}function E(x){for(const L in n){const N=n[L];if(N[x.id]===void 0)continue;const R=N[x.id];for(const P in R)h(R[P].object),delete R[P];delete N[x.id]}}function I(){S(),a=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:S,dispose:C,releaseStatesOfGeometry:w,releaseStatesOfProgram:E,initAttributes:_,enableAttribute:g,disableUnusedAttributes:v}}function xf(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,n,1)}function l(c,h,u,p){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)a(c[m],h[m],p[m]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,p,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*p[_];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Mf(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(E){return!(E!==Ke&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(E){const I=E===vn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Mn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==mn&&!I)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,p=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=m>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:p,maxTextures:d,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:M,vertexTextures:C,maxSamples:w}}function yf(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new kn,o=new Ut,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,p){const d=u.length!==0||p||n!==0||s;return s=p,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,p){e=h(u,p,0)},this.setState=function(u,p,d){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,f=i.get(u);if(!s||m===null||m.length===0||r&&!g)r?h(null):c();else{const v=r?0:n,y=v*4;let M=f.clippingState||null;l.value=M,M=h(m,p,y,d);for(let C=0;C!==y;++C)M[C]=e[C];f.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,p,d,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=l.value,m!==!0||g===null){const f=d+_*4,v=p.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<f)&&(g=new Float32Array(f));for(let y=0,M=d;y!==_;++y,M+=4)a.copy(u[y]).applyMatrix4(v,o),a.normal.toArray(g,M),g[M+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Sf(i){let t=new WeakMap;function e(a,o){return o===Br?a.mapping=pi:o===kr&&(a.mapping=mi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Br||o===kr)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Dh(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class wa extends Gl{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const hi=4,Ao=[.125,.215,.35,.446,.526,.582],Vn=20,mr=new wa,Co=new bt;let gr=null,_r=0,vr=0,xr=!1;const zn=(1+Math.sqrt(5))/2,ci=1/zn,Ro=[new D(-zn,ci,0),new D(zn,ci,0),new D(-ci,0,zn),new D(ci,0,zn),new D(0,zn,-ci),new D(0,zn,ci),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];class Po{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){gr=this._renderer.getRenderTarget(),_r=this._renderer.getActiveCubeFace(),vr=this._renderer.getActiveMipmapLevel(),xr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Io(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Do(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(gr,_r,vr),this._renderer.xr.enabled=xr,t.scissorTest=!1,fs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===pi||t.mapping===mi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),gr=this._renderer.getRenderTarget(),_r=this._renderer.getActiveCubeFace(),vr=this._renderer.getActiveMipmapLevel(),xr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:nn,minFilter:nn,generateMipmaps:!1,type:vn,format:Ke,colorSpace:Mi,depthBuffer:!1},s=Lo(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Lo(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bf(r)),this._blurMaterial=Tf(r,t,e)}return s}_compileMaterial(t){const e=new K(this._lodPlanes[0],t);this._renderer.compile(e,mr)}_sceneToCubeUV(t,e,n,s){const o=new Be(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,p=h.toneMapping;h.getClearColor(Co),h.toneMapping=Pn,h.autoClear=!1;const d=new de({name:"PMREM.Background",side:De,depthWrite:!1,depthTest:!1}),m=new K(new ft,d);let _=!1;const g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,_=!0):(d.color.copy(Co),_=!0);for(let f=0;f<6;f++){const v=f%3;v===0?(o.up.set(0,l[f],0),o.lookAt(c[f],0,0)):v===1?(o.up.set(0,0,l[f]),o.lookAt(0,c[f],0)):(o.up.set(0,l[f],0),o.lookAt(0,0,c[f]));const y=this._cubeSize;fs(s,v*y,f>2?y:0,y,y),h.setRenderTarget(s),_&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=p,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===pi||t.mapping===mi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Io()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Do());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new K(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;fs(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,mr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Ro[(s-r-1)%Ro.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new K(this._lodPlanes[s],c),p=c.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Vn-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):Vn;g>Vn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Vn}`);const f=[];let v=0;for(let E=0;E<Vn;++E){const I=E/_,S=Math.exp(-I*I/2);f.push(S),E===0?v+=S:E<g&&(v+=2*S)}for(let E=0;E<f.length;E++)f[E]=f[E]/v;p.envMap.value=t.texture,p.samples.value=g,p.weights.value=f,p.latitudinal.value=a==="latitudinal",o&&(p.poleAxis.value=o);const{_lodMax:y}=this;p.dTheta.value=m,p.mipInt.value=y-n;const M=this._sizeLods[s],C=3*M*(s>y-hi?s-y+hi:0),w=4*(this._cubeSize-M);fs(e,C,w,3*M,2*M),l.setRenderTarget(e),l.render(u,mr)}}function bf(i){const t=[],e=[],n=[];let s=i;const r=i-hi+1+Ao.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let l=1/o;a>i-hi?l=Ao[a-i+hi-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,p=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,_=3,g=2,f=1,v=new Float32Array(_*m*d),y=new Float32Array(g*m*d),M=new Float32Array(f*m*d);for(let w=0;w<d;w++){const E=w%3*2/3-1,I=w>2?0:-1,S=[E,I,0,E+2/3,I,0,E+2/3,I+1,0,E,I,0,E+2/3,I+1,0,E,I+1,0];v.set(S,_*m*w),y.set(p,g*m*w);const x=[w,w,w,w,w,w];M.set(x,f*m*w)}const C=new ae;C.setAttribute("position",new Ie(v,_)),C.setAttribute("uv",new Ie(y,g)),C.setAttribute("faceIndex",new Ie(M,f)),t.push(C),s>hi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Lo(i,t,e){const n=new Je(i,t,e);return n.texture.mapping=zs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function fs(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Tf(i,t,e){const n=new Float32Array(Vn),s=new D(0,1,0);return new me({name:"SphericalGaussianBlur",defines:{n:Vn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ea(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function Do(){return new me({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ea(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function Io(){return new me({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ea(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:_n,depthTest:!1,depthWrite:!1})}function Ea(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function wf(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Br||l===kr,h=l===pi||l===mi;if(c||h){let u=t.get(o);const p=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==p)return e===null&&(e=new Po(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const d=o.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new Po(i)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Ef(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Ii("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Af(i,t,e,n){const s={},r=new WeakMap;function a(u){const p=u.target;p.index!==null&&t.remove(p.index);for(const m in p.attributes)t.remove(p.attributes[m]);for(const m in p.morphAttributes){const _=p.morphAttributes[m];for(let g=0,f=_.length;g<f;g++)t.remove(_[g])}p.removeEventListener("dispose",a),delete s[p.id];const d=r.get(p);d&&(t.remove(d),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function o(u,p){return s[p.id]===!0||(p.addEventListener("dispose",a),s[p.id]=!0,e.memory.geometries++),p}function l(u){const p=u.attributes;for(const m in p)t.update(p[m],i.ARRAY_BUFFER);const d=u.morphAttributes;for(const m in d){const _=d[m];for(let g=0,f=_.length;g<f;g++)t.update(_[g],i.ARRAY_BUFFER)}}function c(u){const p=[],d=u.index,m=u.attributes.position;let _=0;if(d!==null){const v=d.array;_=d.version;for(let y=0,M=v.length;y<M;y+=3){const C=v[y+0],w=v[y+1],E=v[y+2];p.push(C,w,w,E,E,C)}}else if(m!==void 0){const v=m.array;_=m.version;for(let y=0,M=v.length/3-1;y<M;y+=3){const C=y+0,w=y+1,E=y+2;p.push(C,w,w,E,E,C)}}else return;const g=new(Il(p)?kl:Bl)(p,1);g.version=_;const f=r.get(u);f&&t.remove(f),r.set(u,g)}function h(u){const p=r.get(u);if(p){const d=u.index;d!==null&&p.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Cf(i,t,e){let n;function s(p){n=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function l(p,d){i.drawElements(n,d,r,p*a),e.update(d,n,1)}function c(p,d,m){m!==0&&(i.drawElementsInstanced(n,d,r,p*a,m),e.update(d,n,m))}function h(p,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,p,0,m);let g=0;for(let f=0;f<m;f++)g+=d[f];e.update(g,n,1)}function u(p,d,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<p.length;f++)c(p[f]/a,d[f],_[f]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,p,0,_,0,m);let f=0;for(let v=0;v<m;v++)f+=d[v]*_[v];e.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Rf(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Pf(i,t,e){const n=new WeakMap,s=new Jt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let p=n.get(o);if(p===void 0||p.count!==u){let x=function(){I.dispose(),n.delete(o),o.removeEventListener("dispose",x)};var d=x;p!==void 0&&p.texture.dispose();const m=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],v=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let M=0;m===!0&&(M=1),_===!0&&(M=2),g===!0&&(M=3);let C=o.attributes.position.count*M,w=1;C>t.maxTextureSize&&(w=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const E=new Float32Array(C*w*4*u),I=new Nl(E,C,w,u);I.type=mn,I.needsUpdate=!0;const S=M*4;for(let L=0;L<u;L++){const N=f[L],R=v[L],P=y[L],U=C*w*4*L;for(let O=0;O<N.count;O++){const X=O*S;m===!0&&(s.fromBufferAttribute(N,O),E[U+X+0]=s.x,E[U+X+1]=s.y,E[U+X+2]=s.z,E[U+X+3]=0),_===!0&&(s.fromBufferAttribute(R,O),E[U+X+4]=s.x,E[U+X+5]=s.y,E[U+X+6]=s.z,E[U+X+7]=0),g===!0&&(s.fromBufferAttribute(P,O),E[U+X+8]=s.x,E[U+X+9]=s.y,E[U+X+10]=s.z,E[U+X+11]=P.itemSize===4?s.w:1)}}p={count:u,texture:I,size:new rt(C,w)},n.set(o,p),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let m=0;for(let g=0;g<c.length;g++)m+=c[g];const _=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",p.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",p.size)}return{update:r}}function Lf(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const p=l.skeleton;s.get(p)!==c&&(p.update(),s.set(p,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class Wl extends Re{constructor(t,e,n,s,r,a,o,l,c,h=ui){if(h!==ui&&h!==_i)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ui&&(n=qn),n===void 0&&h===_i&&(n=gi),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ze,this.minFilter=l!==void 0?l:Ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Xl=new Re,Uo=new Wl(1,1),ql=new Nl,Yl=new _h,$l=new Vl,No=[],Fo=[],Oo=new Float32Array(16),Bo=new Float32Array(9),ko=new Float32Array(4);function Si(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=No[s];if(r===void 0&&(r=new Float32Array(s),No[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function xe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Me(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Vs(i,t){let e=Fo[t];e===void 0&&(e=new Int32Array(t),Fo[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Df(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function If(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2fv(this.addr,t),Me(e,t)}}function Uf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(xe(e,t))return;i.uniform3fv(this.addr,t),Me(e,t)}}function Nf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4fv(this.addr,t),Me(e,t)}}function Ff(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Me(e,t)}else{if(xe(e,n))return;ko.set(n),i.uniformMatrix2fv(this.addr,!1,ko),Me(e,n)}}function Of(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Me(e,t)}else{if(xe(e,n))return;Bo.set(n),i.uniformMatrix3fv(this.addr,!1,Bo),Me(e,n)}}function Bf(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Me(e,t)}else{if(xe(e,n))return;Oo.set(n),i.uniformMatrix4fv(this.addr,!1,Oo),Me(e,n)}}function kf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function zf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2iv(this.addr,t),Me(e,t)}}function Gf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xe(e,t))return;i.uniform3iv(this.addr,t),Me(e,t)}}function Vf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4iv(this.addr,t),Me(e,t)}}function Hf(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Wf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2uiv(this.addr,t),Me(e,t)}}function Xf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xe(e,t))return;i.uniform3uiv(this.addr,t),Me(e,t)}}function qf(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4uiv(this.addr,t),Me(e,t)}}function Yf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Uo.compareFunction=Dl,r=Uo):r=Xl,e.setTexture2D(t||r,s)}function $f(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Yl,s)}function Kf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||$l,s)}function jf(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ql,s)}function Zf(i){switch(i){case 5126:return Df;case 35664:return If;case 35665:return Uf;case 35666:return Nf;case 35674:return Ff;case 35675:return Of;case 35676:return Bf;case 5124:case 35670:return kf;case 35667:case 35671:return zf;case 35668:case 35672:return Gf;case 35669:case 35673:return Vf;case 5125:return Hf;case 36294:return Wf;case 36295:return Xf;case 36296:return qf;case 35678:case 36198:case 36298:case 36306:case 35682:return Yf;case 35679:case 36299:case 36307:return $f;case 35680:case 36300:case 36308:case 36293:return Kf;case 36289:case 36303:case 36311:case 36292:return jf}}function Jf(i,t){i.uniform1fv(this.addr,t)}function Qf(i,t){const e=Si(t,this.size,2);i.uniform2fv(this.addr,e)}function tp(i,t){const e=Si(t,this.size,3);i.uniform3fv(this.addr,e)}function ep(i,t){const e=Si(t,this.size,4);i.uniform4fv(this.addr,e)}function np(i,t){const e=Si(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function ip(i,t){const e=Si(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function sp(i,t){const e=Si(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function rp(i,t){i.uniform1iv(this.addr,t)}function ap(i,t){i.uniform2iv(this.addr,t)}function op(i,t){i.uniform3iv(this.addr,t)}function lp(i,t){i.uniform4iv(this.addr,t)}function cp(i,t){i.uniform1uiv(this.addr,t)}function hp(i,t){i.uniform2uiv(this.addr,t)}function up(i,t){i.uniform3uiv(this.addr,t)}function dp(i,t){i.uniform4uiv(this.addr,t)}function fp(i,t,e){const n=this.cache,s=t.length,r=Vs(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Xl,r[a])}function pp(i,t,e){const n=this.cache,s=t.length,r=Vs(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Yl,r[a])}function mp(i,t,e){const n=this.cache,s=t.length,r=Vs(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||$l,r[a])}function gp(i,t,e){const n=this.cache,s=t.length,r=Vs(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),Me(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||ql,r[a])}function _p(i){switch(i){case 5126:return Jf;case 35664:return Qf;case 35665:return tp;case 35666:return ep;case 35674:return np;case 35675:return ip;case 35676:return sp;case 5124:case 35670:return rp;case 35667:case 35671:return ap;case 35668:case 35672:return op;case 35669:case 35673:return lp;case 5125:return cp;case 36294:return hp;case 36295:return up;case 36296:return dp;case 35678:case 36198:case 36298:case 36306:case 35682:return fp;case 35679:case 36299:case 36307:return pp;case 35680:case 36300:case 36308:case 36293:return mp;case 36289:case 36303:case 36311:case 36292:return gp}}class vp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Zf(e.type)}}class xp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=_p(e.type)}}class Mp{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const Mr=/(\w+)(\])?(\[|\.)?/g;function zo(i,t){i.seq.push(t),i.map[t.id]=t}function yp(i,t,e){const n=i.name,s=n.length;for(Mr.lastIndex=0;;){const r=Mr.exec(n),a=Mr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){zo(e,c===void 0?new vp(o,i,t):new xp(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new Mp(o),zo(e,u)),e=u}}}class Ds{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);yp(r,a,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function Go(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Sp=37297;let bp=0;function Tp(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Vo=new Ut;function wp(i){Xt._getMatrix(Vo,Xt.workingColorSpace,i);const t=`mat3( ${Vo.elements.map(e=>e.toFixed(4))} )`;switch(Xt.getTransfer(i)){case Gs:return[t,"LinearTransferOETF"];case Zt:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ho(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Tp(i.getShaderSource(t),a)}else return s}function Ep(i,t){const e=wp(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Ap(i,t){let e;switch(t){case Xc:e="Linear";break;case qc:e="Reinhard";break;case Yc:e="Cineon";break;case xl:e="ACESFilmic";break;case Kc:e="AgX";break;case jc:e="Neutral";break;case $c:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ps=new D;function Cp(){Xt.getLuminanceCoefficients(ps);const i=ps.x.toFixed(4),t=ps.y.toFixed(4),e=ps.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Rp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ui).join(`
`)}function Pp(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Lp(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Ui(i){return i!==""}function Wo(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Xo(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Dp=/^[ \t]*#include +<([\w\d./]+)>/gm;function pa(i){return i.replace(Dp,Up)}const Ip=new Map;function Up(i,t){let e=Ft[t];if(e===void 0){const n=Ip.get(t);if(n!==void 0)e=Ft[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return pa(e)}const Np=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function qo(i){return i.replace(Np,Fp)}function Fp(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Yo(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Op(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===gl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===_l?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===fn&&(t="SHADOWMAP_TYPE_VSM"),t}function Bp(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case pi:case mi:t="ENVMAP_TYPE_CUBE";break;case zs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function kp(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case mi:t="ENVMAP_MODE_REFRACTION";break}return t}function zp(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case vl:t="ENVMAP_BLENDING_MULTIPLY";break;case Hc:t="ENVMAP_BLENDING_MIX";break;case Wc:t="ENVMAP_BLENDING_ADD";break}return t}function Gp(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Vp(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Op(e),c=Bp(e),h=kp(e),u=zp(e),p=Gp(e),d=Rp(e),m=Pp(r),_=s.createProgram();let g,f,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ui).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ui).join(`
`),f.length>0&&(f+=`
`)):(g=[Yo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ui).join(`
`),f=[Yo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",p?"#define CUBEUV_TEXEL_WIDTH "+p.texelWidth:"",p?"#define CUBEUV_TEXEL_HEIGHT "+p.texelHeight:"",p?"#define CUBEUV_MAX_MIP "+p.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pn?"#define TONE_MAPPING":"",e.toneMapping!==Pn?Ft.tonemapping_pars_fragment:"",e.toneMapping!==Pn?Ap("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,Ep("linearToOutputTexel",e.outputColorSpace),Cp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ui).join(`
`)),a=pa(a),a=Wo(a,e),a=Xo(a,e),o=pa(o),o=Wo(o,e),o=Xo(o,e),a=qo(a),o=qo(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",e.glslVersion===ro?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ro?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const y=v+g+a,M=v+f+o,C=Go(s,s.VERTEX_SHADER,y),w=Go(s,s.FRAGMENT_SHADER,M);s.attachShader(_,C),s.attachShader(_,w),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function E(L){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(_).trim(),R=s.getShaderInfoLog(C).trim(),P=s.getShaderInfoLog(w).trim();let U=!0,O=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(U=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,C,w);else{const X=Ho(s,C,"vertex"),B=Ho(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+N+`
`+X+`
`+B)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(R===""||P==="")&&(O=!1);O&&(L.diagnostics={runnable:U,programLog:N,vertexShader:{log:R,prefix:g},fragmentShader:{log:P,prefix:f}})}s.deleteShader(C),s.deleteShader(w),I=new Ds(s,_),S=Lp(s,_)}let I;this.getUniforms=function(){return I===void 0&&E(this),I};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=s.getProgramParameter(_,Sp)),x},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=bp++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=C,this.fragmentShader=w,this}let Hp=0;class Wp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Xp(t),e.set(t,n)),n}}class Xp{constructor(t){this.id=Hp++,this.code=t,this.usedTimes=0}}function qp(i,t,e,n,s,r,a){const o=new Fl,l=new Wp,c=new Set,h=[],u=s.logarithmicDepthBuffer,p=s.vertexTextures;let d=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return c.add(S),S===0?"uv":`uv${S}`}function g(S,x,L,N,R){const P=N.fog,U=R.geometry,O=S.isMeshStandardMaterial?N.environment:null,X=(S.isMeshStandardMaterial?e:t).get(S.envMap||O),B=X&&X.mapping===zs?X.image.height:null,$=m[S.type];S.precision!==null&&(d=s.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));const tt=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,st=tt!==void 0?tt.length:0;let wt=0;U.morphAttributes.position!==void 0&&(wt=1),U.morphAttributes.normal!==void 0&&(wt=2),U.morphAttributes.color!==void 0&&(wt=3);let Ot,Y,et,_t;if($){const jt=en[$];Ot=jt.vertexShader,Y=jt.fragmentShader}else Ot=S.vertexShader,Y=S.fragmentShader,l.update(S),et=l.getVertexShaderID(S),_t=l.getFragmentShaderID(S);const ot=i.getRenderTarget(),Tt=i.state.buffers.depth.getReversed(),Lt=R.isInstancedMesh===!0,kt=R.isBatchedMesh===!0,oe=!!S.map,Ht=!!S.matcap,ue=!!X,G=!!S.aoMap,ke=!!S.lightMap,zt=!!S.bumpMap,Gt=!!S.normalMap,At=!!S.displacementMap,ie=!!S.emissiveMap,Et=!!S.metalnessMap,A=!!S.roughnessMap,b=S.anisotropy>0,V=S.clearcoat>0,Z=S.dispersion>0,Q=S.iridescence>0,j=S.sheen>0,yt=S.transmission>0,ct=b&&!!S.anisotropyMap,pt=V&&!!S.clearcoatMap,Wt=V&&!!S.clearcoatNormalMap,nt=V&&!!S.clearcoatRoughnessMap,mt=Q&&!!S.iridescenceMap,Ct=Q&&!!S.iridescenceThicknessMap,Rt=j&&!!S.sheenColorMap,gt=j&&!!S.sheenRoughnessMap,Vt=!!S.specularMap,Nt=!!S.specularColorMap,Qt=!!S.specularIntensityMap,F=yt&&!!S.transmissionMap,lt=yt&&!!S.thicknessMap,q=!!S.gradientMap,J=!!S.alphaMap,dt=S.alphaTest>0,ht=!!S.alphaHash,Dt=!!S.extensions;let he=Pn;S.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(he=i.toneMapping);const be={shaderID:$,shaderType:S.type,shaderName:S.name,vertexShader:Ot,fragmentShader:Y,defines:S.defines,customVertexShaderID:et,customFragmentShaderID:_t,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:kt,batchingColor:kt&&R._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&R.instanceColor!==null,instancingMorph:Lt&&R.morphTexture!==null,supportsVertexTextures:p,outputColorSpace:ot===null?i.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:Mi,alphaToCoverage:!!S.alphaToCoverage,map:oe,matcap:Ht,envMap:ue,envMapMode:ue&&X.mapping,envMapCubeUVHeight:B,aoMap:G,lightMap:ke,bumpMap:zt,normalMap:Gt,displacementMap:p&&At,emissiveMap:ie,normalMapObjectSpace:Gt&&S.normalMapType===th,normalMapTangentSpace:Gt&&S.normalMapType===Ll,metalnessMap:Et,roughnessMap:A,anisotropy:b,anisotropyMap:ct,clearcoat:V,clearcoatMap:pt,clearcoatNormalMap:Wt,clearcoatRoughnessMap:nt,dispersion:Z,iridescence:Q,iridescenceMap:mt,iridescenceThicknessMap:Ct,sheen:j,sheenColorMap:Rt,sheenRoughnessMap:gt,specularMap:Vt,specularColorMap:Nt,specularIntensityMap:Qt,transmission:yt,transmissionMap:F,thicknessMap:lt,gradientMap:q,opaque:S.transparent===!1&&S.blending===Xn&&S.alphaToCoverage===!1,alphaMap:J,alphaTest:dt,alphaHash:ht,combine:S.combine,mapUv:oe&&_(S.map.channel),aoMapUv:G&&_(S.aoMap.channel),lightMapUv:ke&&_(S.lightMap.channel),bumpMapUv:zt&&_(S.bumpMap.channel),normalMapUv:Gt&&_(S.normalMap.channel),displacementMapUv:At&&_(S.displacementMap.channel),emissiveMapUv:ie&&_(S.emissiveMap.channel),metalnessMapUv:Et&&_(S.metalnessMap.channel),roughnessMapUv:A&&_(S.roughnessMap.channel),anisotropyMapUv:ct&&_(S.anisotropyMap.channel),clearcoatMapUv:pt&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Wt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:mt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Ct&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Rt&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:gt&&_(S.sheenRoughnessMap.channel),specularMapUv:Vt&&_(S.specularMap.channel),specularColorMapUv:Nt&&_(S.specularColorMap.channel),specularIntensityMapUv:Qt&&_(S.specularIntensityMap.channel),transmissionMapUv:F&&_(S.transmissionMap.channel),thicknessMapUv:lt&&_(S.thicknessMap.channel),alphaMapUv:J&&_(S.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Gt||b),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!U.attributes.uv&&(oe||J),fog:!!P,useFog:S.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Tt,skinning:R.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:st,morphTextureStride:wt,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:oe&&S.map.isVideoTexture===!0&&Xt.getTransfer(S.map.colorSpace)===Zt,decodeVideoTextureEmissive:ie&&S.emissiveMap.isVideoTexture===!0&&Xt.getTransfer(S.emissiveMap.colorSpace)===Zt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===_e,flipSided:S.side===De,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Dt&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Dt&&S.extensions.multiDraw===!0||kt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return be.vertexUv1s=c.has(1),be.vertexUv2s=c.has(2),be.vertexUv3s=c.has(3),c.clear(),be}function f(S){const x=[];if(S.shaderID?x.push(S.shaderID):(x.push(S.customVertexShaderID),x.push(S.customFragmentShaderID)),S.defines!==void 0)for(const L in S.defines)x.push(L),x.push(S.defines[L]);return S.isRawShaderMaterial===!1&&(v(x,S),y(x,S),x.push(i.outputColorSpace)),x.push(S.customProgramCacheKey),x.join()}function v(S,x){S.push(x.precision),S.push(x.outputColorSpace),S.push(x.envMapMode),S.push(x.envMapCubeUVHeight),S.push(x.mapUv),S.push(x.alphaMapUv),S.push(x.lightMapUv),S.push(x.aoMapUv),S.push(x.bumpMapUv),S.push(x.normalMapUv),S.push(x.displacementMapUv),S.push(x.emissiveMapUv),S.push(x.metalnessMapUv),S.push(x.roughnessMapUv),S.push(x.anisotropyMapUv),S.push(x.clearcoatMapUv),S.push(x.clearcoatNormalMapUv),S.push(x.clearcoatRoughnessMapUv),S.push(x.iridescenceMapUv),S.push(x.iridescenceThicknessMapUv),S.push(x.sheenColorMapUv),S.push(x.sheenRoughnessMapUv),S.push(x.specularMapUv),S.push(x.specularColorMapUv),S.push(x.specularIntensityMapUv),S.push(x.transmissionMapUv),S.push(x.thicknessMapUv),S.push(x.combine),S.push(x.fogExp2),S.push(x.sizeAttenuation),S.push(x.morphTargetsCount),S.push(x.morphAttributeCount),S.push(x.numDirLights),S.push(x.numPointLights),S.push(x.numSpotLights),S.push(x.numSpotLightMaps),S.push(x.numHemiLights),S.push(x.numRectAreaLights),S.push(x.numDirLightShadows),S.push(x.numPointLightShadows),S.push(x.numSpotLightShadows),S.push(x.numSpotLightShadowsWithMaps),S.push(x.numLightProbes),S.push(x.shadowMapType),S.push(x.toneMapping),S.push(x.numClippingPlanes),S.push(x.numClipIntersection),S.push(x.depthPacking)}function y(S,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),S.push(o.mask)}function M(S){const x=m[S.type];let L;if(x){const N=en[x];L=Os.clone(N.uniforms)}else L=S.uniforms;return L}function C(S,x){let L;for(let N=0,R=h.length;N<R;N++){const P=h[N];if(P.cacheKey===x){L=P,++L.usedTimes;break}}return L===void 0&&(L=new Vp(i,x,S,r),h.push(L)),L}function w(S){if(--S.usedTimes===0){const x=h.indexOf(S);h[x]=h[h.length-1],h.pop(),S.destroy()}}function E(S){l.remove(S)}function I(){l.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:M,acquireProgram:C,releaseProgram:w,releaseShaderCache:E,programs:h,dispose:I}}function Yp(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function $p(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function $o(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ko(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,p,d,m,_,g){let f=i[t];return f===void 0?(f={id:u.id,object:u,geometry:p,material:d,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},i[t]=f):(f.id=u.id,f.object=u,f.geometry=p,f.material=d,f.groupOrder=m,f.renderOrder=u.renderOrder,f.z=_,f.group=g),t++,f}function o(u,p,d,m,_,g){const f=a(u,p,d,m,_,g);d.transmission>0?n.push(f):d.transparent===!0?s.push(f):e.push(f)}function l(u,p,d,m,_,g){const f=a(u,p,d,m,_,g);d.transmission>0?n.unshift(f):d.transparent===!0?s.unshift(f):e.unshift(f)}function c(u,p){e.length>1&&e.sort(u||$p),n.length>1&&n.sort(p||$o),s.length>1&&s.sort(p||$o)}function h(){for(let u=t,p=i.length;u<p;u++){const d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Kp(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new Ko,i.set(n,[a])):s>=r.length?(a=new Ko,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function jp(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new bt};break;case"SpotLight":e={position:new D,direction:new D,color:new bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new bt,groundColor:new bt};break;case"RectAreaLight":e={color:new bt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Zp(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Jp=0;function Qp(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function tm(i){const t=new jp,e=Zp(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const s=new D,r=new ne,a=new ne;function o(c){let h=0,u=0,p=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,m=0,_=0,g=0,f=0,v=0,y=0,M=0,C=0,w=0,E=0;c.sort(Qp);for(let S=0,x=c.length;S<x;S++){const L=c[S],N=L.color,R=L.intensity,P=L.distance,U=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=N.r*R,u+=N.g*R,p+=N.b*R;else if(L.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(L.sh.coefficients[O],R);E++}else if(L.isDirectionalLight){const O=t.get(L);if(O.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const X=L.shadow,B=e.get(L);B.shadowIntensity=X.intensity,B.shadowBias=X.bias,B.shadowNormalBias=X.normalBias,B.shadowRadius=X.radius,B.shadowMapSize=X.mapSize,n.directionalShadow[d]=B,n.directionalShadowMap[d]=U,n.directionalShadowMatrix[d]=L.shadow.matrix,v++}n.directional[d]=O,d++}else if(L.isSpotLight){const O=t.get(L);O.position.setFromMatrixPosition(L.matrixWorld),O.color.copy(N).multiplyScalar(R),O.distance=P,O.coneCos=Math.cos(L.angle),O.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),O.decay=L.decay,n.spot[_]=O;const X=L.shadow;if(L.map&&(n.spotLightMap[C]=L.map,C++,X.updateMatrices(L),L.castShadow&&w++),n.spotLightMatrix[_]=X.matrix,L.castShadow){const B=e.get(L);B.shadowIntensity=X.intensity,B.shadowBias=X.bias,B.shadowNormalBias=X.normalBias,B.shadowRadius=X.radius,B.shadowMapSize=X.mapSize,n.spotShadow[_]=B,n.spotShadowMap[_]=U,M++}_++}else if(L.isRectAreaLight){const O=t.get(L);O.color.copy(N).multiplyScalar(R),O.halfWidth.set(L.width*.5,0,0),O.halfHeight.set(0,L.height*.5,0),n.rectArea[g]=O,g++}else if(L.isPointLight){const O=t.get(L);if(O.color.copy(L.color).multiplyScalar(L.intensity),O.distance=L.distance,O.decay=L.decay,L.castShadow){const X=L.shadow,B=e.get(L);B.shadowIntensity=X.intensity,B.shadowBias=X.bias,B.shadowNormalBias=X.normalBias,B.shadowRadius=X.radius,B.shadowMapSize=X.mapSize,B.shadowCameraNear=X.camera.near,B.shadowCameraFar=X.camera.far,n.pointShadow[m]=B,n.pointShadowMap[m]=U,n.pointShadowMatrix[m]=L.shadow.matrix,y++}n.point[m]=O,m++}else if(L.isHemisphereLight){const O=t.get(L);O.skyColor.copy(L.color).multiplyScalar(R),O.groundColor.copy(L.groundColor).multiplyScalar(R),n.hemi[f]=O,f++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=at.LTC_FLOAT_1,n.rectAreaLTC2=at.LTC_FLOAT_2):(n.rectAreaLTC1=at.LTC_HALF_1,n.rectAreaLTC2=at.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=p;const I=n.hash;(I.directionalLength!==d||I.pointLength!==m||I.spotLength!==_||I.rectAreaLength!==g||I.hemiLength!==f||I.numDirectionalShadows!==v||I.numPointShadows!==y||I.numSpotShadows!==M||I.numSpotMaps!==C||I.numLightProbes!==E)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=f,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=M+C-w,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=E,I.directionalLength=d,I.pointLength=m,I.spotLength=_,I.rectAreaLength=g,I.hemiLength=f,I.numDirectionalShadows=v,I.numPointShadows=y,I.numSpotShadows=M,I.numSpotMaps=C,I.numLightProbes=E,n.version=Jp++)}function l(c,h){let u=0,p=0,d=0,m=0,_=0;const g=h.matrixWorldInverse;for(let f=0,v=c.length;f<v;f++){const y=c[f];if(y.isDirectionalLight){const M=n.directional[u];M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),u++}else if(y.isSpotLight){const M=n.spot[d];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),d++}else if(y.isRectAreaLight){const M=n.rectArea[m];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),M.halfWidth.set(y.width*.5,0,0),M.halfHeight.set(0,y.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){const M=n.point[p];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),p++}else if(y.isHemisphereLight){const M=n.hemi[_];M.direction.setFromMatrixPosition(y.matrixWorld),M.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function jo(i){const t=new tm(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function em(i){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new jo(i),t.set(s,[o])):r>=a.length?(o=new jo(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}class nm extends Yn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Jc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class im extends Yn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const sm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,rm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function am(i,t,e){let n=new Ta;const s=new rt,r=new rt,a=new Jt,o=new nm({depthPacking:Qc}),l=new im,c={},h=e.maxTextureSize,u={[Ln]:De,[De]:Ln,[_e]:_e},p=new me({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:sm,fragmentShader:rm}),d=p.clone();d.defines.HORIZONTAL_PASS=1;const m=new ae;m.setAttribute("position",new Ie(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new K(m,p),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gl;let f=this.type;this.render=function(w,E,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;const S=i.getRenderTarget(),x=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),N=i.state;N.setBlending(_n),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const R=f!==fn&&this.type===fn,P=f===fn&&this.type!==fn;for(let U=0,O=w.length;U<O;U++){const X=w[U],B=X.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);const $=B.getFrameExtents();if(s.multiply($),r.copy(B.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/$.x),s.x=r.x*$.x,B.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/$.y),s.y=r.y*$.y,B.mapSize.y=r.y)),B.map===null||R===!0||P===!0){const st=this.type!==fn?{minFilter:Ze,magFilter:Ze}:{};B.map!==null&&B.map.dispose(),B.map=new Je(s.x,s.y,st),B.map.texture.name=X.name+".shadowMap",B.camera.updateProjectionMatrix()}i.setRenderTarget(B.map),i.clear();const tt=B.getViewportCount();for(let st=0;st<tt;st++){const wt=B.getViewport(st);a.set(r.x*wt.x,r.y*wt.y,r.x*wt.z,r.y*wt.w),N.viewport(a),B.updateMatrices(X,st),n=B.getFrustum(),M(E,I,B.camera,X,this.type)}B.isPointLightShadow!==!0&&this.type===fn&&v(B,I),B.needsUpdate=!1}f=this.type,g.needsUpdate=!1,i.setRenderTarget(S,x,L)};function v(w,E){const I=t.update(_);p.defines.VSM_SAMPLES!==w.blurSamples&&(p.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,p.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Je(s.x,s.y)),p.uniforms.shadow_pass.value=w.map.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(E,null,I,p,_,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(E,null,I,d,_,null)}function y(w,E,I,S){let x=null;const L=I.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(L!==void 0)x=L;else if(x=I.isPointLight===!0?l:o,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){const N=x.uuid,R=E.uuid;let P=c[N];P===void 0&&(P={},c[N]=P);let U=P[R];U===void 0&&(U=x.clone(),P[R]=U,E.addEventListener("dispose",C)),x=U}if(x.visible=E.visible,x.wireframe=E.wireframe,S===fn?x.side=E.shadowSide!==null?E.shadowSide:E.side:x.side=E.shadowSide!==null?E.shadowSide:u[E.side],x.alphaMap=E.alphaMap,x.alphaTest=E.alphaTest,x.map=E.map,x.clipShadows=E.clipShadows,x.clippingPlanes=E.clippingPlanes,x.clipIntersection=E.clipIntersection,x.displacementMap=E.displacementMap,x.displacementScale=E.displacementScale,x.displacementBias=E.displacementBias,x.wireframeLinewidth=E.wireframeLinewidth,x.linewidth=E.linewidth,I.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const N=i.properties.get(x);N.light=I}return x}function M(w,E,I,S,x){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&x===fn)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,w.matrixWorld);const R=t.update(w),P=w.material;if(Array.isArray(P)){const U=R.groups;for(let O=0,X=U.length;O<X;O++){const B=U[O],$=P[B.materialIndex];if($&&$.visible){const tt=y(w,$,S,x);w.onBeforeShadow(i,w,E,I,R,tt,B),i.renderBufferDirect(I,null,R,tt,w,B),w.onAfterShadow(i,w,E,I,R,tt,B)}}}else if(P.visible){const U=y(w,P,S,x);w.onBeforeShadow(i,w,E,I,R,U,null),i.renderBufferDirect(I,null,R,U,w,null),w.onAfterShadow(i,w,E,I,R,U,null)}}const N=w.children;for(let R=0,P=N.length;R<P;R++)M(N[R],E,I,S,x)}function C(w){w.target.removeEventListener("dispose",C);for(const I in c){const S=c[I],x=w.target.uuid;x in S&&(S[x].dispose(),delete S[x])}}}const om={[Lr]:Dr,[Ir]:Fr,[Ur]:Or,[fi]:Nr,[Dr]:Lr,[Fr]:Ir,[Or]:Ur,[Nr]:fi};function lm(i,t){function e(){let F=!1;const lt=new Jt;let q=null;const J=new Jt(0,0,0,0);return{setMask:function(dt){q!==dt&&!F&&(i.colorMask(dt,dt,dt,dt),q=dt)},setLocked:function(dt){F=dt},setClear:function(dt,ht,Dt,he,be){be===!0&&(dt*=he,ht*=he,Dt*=he),lt.set(dt,ht,Dt,he),J.equals(lt)===!1&&(i.clearColor(dt,ht,Dt,he),J.copy(lt))},reset:function(){F=!1,q=null,J.set(-1,0,0,0)}}}function n(){let F=!1,lt=!1,q=null,J=null,dt=null;return{setReversed:function(ht){if(lt!==ht){const Dt=t.get("EXT_clip_control");lt?Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.ZERO_TO_ONE_EXT):Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.NEGATIVE_ONE_TO_ONE_EXT);const he=dt;dt=null,this.setClear(he)}lt=ht},getReversed:function(){return lt},setTest:function(ht){ht?ot(i.DEPTH_TEST):Tt(i.DEPTH_TEST)},setMask:function(ht){q!==ht&&!F&&(i.depthMask(ht),q=ht)},setFunc:function(ht){if(lt&&(ht=om[ht]),J!==ht){switch(ht){case Lr:i.depthFunc(i.NEVER);break;case Dr:i.depthFunc(i.ALWAYS);break;case Ir:i.depthFunc(i.LESS);break;case fi:i.depthFunc(i.LEQUAL);break;case Ur:i.depthFunc(i.EQUAL);break;case Nr:i.depthFunc(i.GEQUAL);break;case Fr:i.depthFunc(i.GREATER);break;case Or:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}J=ht}},setLocked:function(ht){F=ht},setClear:function(ht){dt!==ht&&(lt&&(ht=1-ht),i.clearDepth(ht),dt=ht)},reset:function(){F=!1,q=null,J=null,dt=null,lt=!1}}}function s(){let F=!1,lt=null,q=null,J=null,dt=null,ht=null,Dt=null,he=null,be=null;return{setTest:function(jt){F||(jt?ot(i.STENCIL_TEST):Tt(i.STENCIL_TEST))},setMask:function(jt){lt!==jt&&!F&&(i.stencilMask(jt),lt=jt)},setFunc:function(jt,He,an){(q!==jt||J!==He||dt!==an)&&(i.stencilFunc(jt,He,an),q=jt,J=He,dt=an)},setOp:function(jt,He,an){(ht!==jt||Dt!==He||he!==an)&&(i.stencilOp(jt,He,an),ht=jt,Dt=He,he=an)},setLocked:function(jt){F=jt},setClear:function(jt){be!==jt&&(i.clearStencil(jt),be=jt)},reset:function(){F=!1,lt=null,q=null,J=null,dt=null,ht=null,Dt=null,he=null,be=null}}}const r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},p=new WeakMap,d=[],m=null,_=!1,g=null,f=null,v=null,y=null,M=null,C=null,w=null,E=new bt(0,0,0),I=0,S=!1,x=null,L=null,N=null,R=null,P=null;const U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,X=0;const B=i.getParameter(i.VERSION);B.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(B)[1]),O=X>=1):B.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),O=X>=2);let $=null,tt={};const st=i.getParameter(i.SCISSOR_BOX),wt=i.getParameter(i.VIEWPORT),Ot=new Jt().fromArray(st),Y=new Jt().fromArray(wt);function et(F,lt,q,J){const dt=new Uint8Array(4),ht=i.createTexture();i.bindTexture(F,ht),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Dt=0;Dt<q;Dt++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(lt,0,i.RGBA,1,1,J,0,i.RGBA,i.UNSIGNED_BYTE,dt):i.texImage2D(lt+Dt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,dt);return ht}const _t={};_t[i.TEXTURE_2D]=et(i.TEXTURE_2D,i.TEXTURE_2D,1),_t[i.TEXTURE_CUBE_MAP]=et(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[i.TEXTURE_2D_ARRAY]=et(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_t[i.TEXTURE_3D]=et(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ot(i.DEPTH_TEST),a.setFunc(fi),zt(!1),Gt(to),ot(i.CULL_FACE),G(_n);function ot(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Tt(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function Lt(F,lt){return u[F]!==lt?(i.bindFramebuffer(F,lt),u[F]=lt,F===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=lt),F===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=lt),!0):!1}function kt(F,lt){let q=d,J=!1;if(F){q=p.get(lt),q===void 0&&(q=[],p.set(lt,q));const dt=F.textures;if(q.length!==dt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ht=0,Dt=dt.length;ht<Dt;ht++)q[ht]=i.COLOR_ATTACHMENT0+ht;q.length=dt.length,J=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,J=!0);J&&i.drawBuffers(q)}function oe(F){return m!==F?(i.useProgram(F),m=F,!0):!1}const Ht={[Gn]:i.FUNC_ADD,[Ec]:i.FUNC_SUBTRACT,[Ac]:i.FUNC_REVERSE_SUBTRACT};Ht[Cc]=i.MIN,Ht[Rc]=i.MAX;const ue={[Pc]:i.ZERO,[Lc]:i.ONE,[Dc]:i.SRC_COLOR,[Rr]:i.SRC_ALPHA,[Bc]:i.SRC_ALPHA_SATURATE,[Fc]:i.DST_COLOR,[Uc]:i.DST_ALPHA,[Ic]:i.ONE_MINUS_SRC_COLOR,[Pr]:i.ONE_MINUS_SRC_ALPHA,[Oc]:i.ONE_MINUS_DST_COLOR,[Nc]:i.ONE_MINUS_DST_ALPHA,[kc]:i.CONSTANT_COLOR,[zc]:i.ONE_MINUS_CONSTANT_COLOR,[Gc]:i.CONSTANT_ALPHA,[Vc]:i.ONE_MINUS_CONSTANT_ALPHA};function G(F,lt,q,J,dt,ht,Dt,he,be,jt){if(F===_n){_===!0&&(Tt(i.BLEND),_=!1);return}if(_===!1&&(ot(i.BLEND),_=!0),F!==wc){if(F!==g||jt!==S){if((f!==Gn||M!==Gn)&&(i.blendEquation(i.FUNC_ADD),f=Gn,M=Gn),jt)switch(F){case Xn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ae:i.blendFunc(i.ONE,i.ONE);break;case eo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case no:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case Xn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ae:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case eo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case no:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}v=null,y=null,C=null,w=null,E.set(0,0,0),I=0,g=F,S=jt}return}dt=dt||lt,ht=ht||q,Dt=Dt||J,(lt!==f||dt!==M)&&(i.blendEquationSeparate(Ht[lt],Ht[dt]),f=lt,M=dt),(q!==v||J!==y||ht!==C||Dt!==w)&&(i.blendFuncSeparate(ue[q],ue[J],ue[ht],ue[Dt]),v=q,y=J,C=ht,w=Dt),(he.equals(E)===!1||be!==I)&&(i.blendColor(he.r,he.g,he.b,be),E.copy(he),I=be),g=F,S=!1}function ke(F,lt){F.side===_e?Tt(i.CULL_FACE):ot(i.CULL_FACE);let q=F.side===De;lt&&(q=!q),zt(q),F.blending===Xn&&F.transparent===!1?G(_n):G(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const J=F.stencilWrite;o.setTest(J),J&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ie(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ot(i.SAMPLE_ALPHA_TO_COVERAGE):Tt(i.SAMPLE_ALPHA_TO_COVERAGE)}function zt(F){x!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),x=F)}function Gt(F){F!==bc?(ot(i.CULL_FACE),F!==L&&(F===to?i.cullFace(i.BACK):F===Tc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Tt(i.CULL_FACE),L=F}function At(F){F!==N&&(O&&i.lineWidth(F),N=F)}function ie(F,lt,q){F?(ot(i.POLYGON_OFFSET_FILL),(R!==lt||P!==q)&&(i.polygonOffset(lt,q),R=lt,P=q)):Tt(i.POLYGON_OFFSET_FILL)}function Et(F){F?ot(i.SCISSOR_TEST):Tt(i.SCISSOR_TEST)}function A(F){F===void 0&&(F=i.TEXTURE0+U-1),$!==F&&(i.activeTexture(F),$=F)}function b(F,lt,q){q===void 0&&($===null?q=i.TEXTURE0+U-1:q=$);let J=tt[q];J===void 0&&(J={type:void 0,texture:void 0},tt[q]=J),(J.type!==F||J.texture!==lt)&&($!==q&&(i.activeTexture(q),$=q),i.bindTexture(F,lt||_t[F]),J.type=F,J.texture=lt)}function V(){const F=tt[$];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Q(){try{i.compressedTexImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function j(){try{i.texSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function yt(){try{i.texSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ct(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function pt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Wt(){try{i.texStorage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function nt(){try{i.texStorage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function mt(){try{i.texImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ct(){try{i.texImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Rt(F){Ot.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Ot.copy(F))}function gt(F){Y.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Y.copy(F))}function Vt(F,lt){let q=c.get(lt);q===void 0&&(q=new WeakMap,c.set(lt,q));let J=q.get(F);J===void 0&&(J=i.getUniformBlockIndex(lt,F.name),q.set(F,J))}function Nt(F,lt){const J=c.get(lt).get(F);l.get(lt)!==J&&(i.uniformBlockBinding(lt,J,F.__bindingPointIndex),l.set(lt,J))}function Qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},$=null,tt={},u={},p=new WeakMap,d=[],m=null,_=!1,g=null,f=null,v=null,y=null,M=null,C=null,w=null,E=new bt(0,0,0),I=0,S=!1,x=null,L=null,N=null,R=null,P=null,Ot.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ot,disable:Tt,bindFramebuffer:Lt,drawBuffers:kt,useProgram:oe,setBlending:G,setMaterial:ke,setFlipSided:zt,setCullFace:Gt,setLineWidth:At,setPolygonOffset:ie,setScissorTest:Et,activeTexture:A,bindTexture:b,unbindTexture:V,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:mt,texImage3D:Ct,updateUBOMapping:Vt,uniformBlockBinding:Nt,texStorage2D:Wt,texStorage3D:nt,texSubImage2D:j,texSubImage3D:yt,compressedTexSubImage2D:ct,compressedTexSubImage3D:pt,scissor:Rt,viewport:gt,reset:Qt}}function Zo(i,t,e,n){const s=cm(n);switch(e){case Tl:return i*t;case El:return i*t;case Al:return i*t*2;case Cl:return i*t/s.components*s.byteLength;case Ma:return i*t/s.components*s.byteLength;case Rl:return i*t*2/s.components*s.byteLength;case ya:return i*t*2/s.components*s.byteLength;case wl:return i*t*3/s.components*s.byteLength;case Ke:return i*t*4/s.components*s.byteLength;case Sa:return i*t*4/s.components*s.byteLength;case Es:case As:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Cs:case Rs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Vr:case Wr:return Math.max(i,16)*Math.max(t,8)/4;case Gr:case Hr:return Math.max(i,8)*Math.max(t,8)/2;case Xr:case qr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Yr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $r:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Kr:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case jr:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Zr:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Jr:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Qr:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ta:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ea:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case na:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case ia:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case sa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ra:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case aa:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case oa:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ps:case la:case ca:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Pl:case ha:return Math.ceil(i/4)*Math.ceil(t/4)*8;case ua:case da:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function cm(i){switch(i){case Mn:case yl:return{byteLength:1,components:1};case ki:case Sl:case vn:return{byteLength:2,components:1};case va:case xa:return{byteLength:2,components:4};case qn:case _a:case mn:return{byteLength:4,components:1};case bl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function hm(i,t,e,n,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new rt,h=new WeakMap;let u;const p=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,b){return d?new OffscreenCanvas(A,b):Fs("canvas")}function _(A,b,V){let Z=1;const Q=Et(A);if((Q.width>V||Q.height>V)&&(Z=V/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const j=Math.floor(Z*Q.width),yt=Math.floor(Z*Q.height);u===void 0&&(u=m(j,yt));const ct=b?m(j,yt):u;return ct.width=j,ct.height=yt,ct.getContext("2d").drawImage(A,0,0,j,yt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+j+"x"+yt+")."),ct}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function g(A){return A.generateMipmaps}function f(A){i.generateMipmap(A)}function v(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(A,b,V,Z,Q=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let j=b;if(b===i.RED&&(V===i.FLOAT&&(j=i.R32F),V===i.HALF_FLOAT&&(j=i.R16F),V===i.UNSIGNED_BYTE&&(j=i.R8)),b===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.R8UI),V===i.UNSIGNED_SHORT&&(j=i.R16UI),V===i.UNSIGNED_INT&&(j=i.R32UI),V===i.BYTE&&(j=i.R8I),V===i.SHORT&&(j=i.R16I),V===i.INT&&(j=i.R32I)),b===i.RG&&(V===i.FLOAT&&(j=i.RG32F),V===i.HALF_FLOAT&&(j=i.RG16F),V===i.UNSIGNED_BYTE&&(j=i.RG8)),b===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RG8UI),V===i.UNSIGNED_SHORT&&(j=i.RG16UI),V===i.UNSIGNED_INT&&(j=i.RG32UI),V===i.BYTE&&(j=i.RG8I),V===i.SHORT&&(j=i.RG16I),V===i.INT&&(j=i.RG32I)),b===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RGB8UI),V===i.UNSIGNED_SHORT&&(j=i.RGB16UI),V===i.UNSIGNED_INT&&(j=i.RGB32UI),V===i.BYTE&&(j=i.RGB8I),V===i.SHORT&&(j=i.RGB16I),V===i.INT&&(j=i.RGB32I)),b===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),V===i.UNSIGNED_INT&&(j=i.RGBA32UI),V===i.BYTE&&(j=i.RGBA8I),V===i.SHORT&&(j=i.RGBA16I),V===i.INT&&(j=i.RGBA32I)),b===i.RGB&&V===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),b===i.RGBA){const yt=Q?Gs:Xt.getTransfer(Z);V===i.FLOAT&&(j=i.RGBA32F),V===i.HALF_FLOAT&&(j=i.RGBA16F),V===i.UNSIGNED_BYTE&&(j=yt===Zt?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function M(A,b){let V;return A?b===null||b===qn||b===gi?V=i.DEPTH24_STENCIL8:b===mn?V=i.DEPTH32F_STENCIL8:b===ki&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===qn||b===gi?V=i.DEPTH_COMPONENT24:b===mn?V=i.DEPTH_COMPONENT32F:b===ki&&(V=i.DEPTH_COMPONENT16),V}function C(A,b){return g(A)===!0||A.isFramebufferTexture&&A.minFilter!==Ze&&A.minFilter!==nn?Math.log2(Math.max(b.width,b.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?b.mipmaps.length:1}function w(A){const b=A.target;b.removeEventListener("dispose",w),I(b),b.isVideoTexture&&h.delete(b)}function E(A){const b=A.target;b.removeEventListener("dispose",E),x(b)}function I(A){const b=n.get(A);if(b.__webglInit===void 0)return;const V=A.source,Z=p.get(V);if(Z){const Q=Z[b.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&S(A),Object.keys(Z).length===0&&p.delete(V)}n.remove(A)}function S(A){const b=n.get(A);i.deleteTexture(b.__webglTexture);const V=A.source,Z=p.get(V);delete Z[b.__cacheKey],a.memory.textures--}function x(A){const b=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(b.__webglFramebuffer[Z]))for(let Q=0;Q<b.__webglFramebuffer[Z].length;Q++)i.deleteFramebuffer(b.__webglFramebuffer[Z][Q]);else i.deleteFramebuffer(b.__webglFramebuffer[Z]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[Z])}else{if(Array.isArray(b.__webglFramebuffer))for(let Z=0;Z<b.__webglFramebuffer.length;Z++)i.deleteFramebuffer(b.__webglFramebuffer[Z]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let Z=0;Z<b.__webglColorRenderbuffer.length;Z++)b.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[Z]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const V=A.textures;for(let Z=0,Q=V.length;Z<Q;Z++){const j=n.get(V[Z]);j.__webglTexture&&(i.deleteTexture(j.__webglTexture),a.memory.textures--),n.remove(V[Z])}n.remove(A)}let L=0;function N(){L=0}function R(){const A=L;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),L+=1,A}function P(A){const b=[];return b.push(A.wrapS),b.push(A.wrapT),b.push(A.wrapR||0),b.push(A.magFilter),b.push(A.minFilter),b.push(A.anisotropy),b.push(A.internalFormat),b.push(A.format),b.push(A.type),b.push(A.generateMipmaps),b.push(A.premultiplyAlpha),b.push(A.flipY),b.push(A.unpackAlignment),b.push(A.colorSpace),b.join()}function U(A,b){const V=n.get(A);if(A.isVideoTexture&&At(A),A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){const Z=A.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(V,A,b);return}}e.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+b)}function O(A,b){const V=n.get(A);if(A.version>0&&V.__version!==A.version){Y(V,A,b);return}e.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+b)}function X(A,b){const V=n.get(A);if(A.version>0&&V.__version!==A.version){Y(V,A,b);return}e.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+b)}function B(A,b){const V=n.get(A);if(A.version>0&&V.__version!==A.version){et(V,A,b);return}e.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+b)}const $={[Oe]:i.REPEAT,[Hn]:i.CLAMP_TO_EDGE,[zr]:i.MIRRORED_REPEAT},tt={[Ze]:i.NEAREST,[Zc]:i.NEAREST_MIPMAP_NEAREST,[$i]:i.NEAREST_MIPMAP_LINEAR,[nn]:i.LINEAR,[Ys]:i.LINEAR_MIPMAP_NEAREST,[Wn]:i.LINEAR_MIPMAP_LINEAR},st={[eh]:i.NEVER,[oh]:i.ALWAYS,[nh]:i.LESS,[Dl]:i.LEQUAL,[ih]:i.EQUAL,[ah]:i.GEQUAL,[sh]:i.GREATER,[rh]:i.NOTEQUAL};function wt(A,b){if(b.type===mn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===nn||b.magFilter===Ys||b.magFilter===$i||b.magFilter===Wn||b.minFilter===nn||b.minFilter===Ys||b.minFilter===$i||b.minFilter===Wn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,$[b.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,$[b.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,$[b.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,tt[b.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,tt[b.minFilter]),b.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,st[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Ze||b.minFilter!==$i&&b.minFilter!==Wn||b.type===mn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Ot(A,b){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,b.addEventListener("dispose",w));const Z=b.source;let Q=p.get(Z);Q===void 0&&(Q={},p.set(Z,Q));const j=P(b);if(j!==A.__cacheKey){Q[j]===void 0&&(Q[j]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),Q[j].usedTimes++;const yt=Q[A.__cacheKey];yt!==void 0&&(Q[A.__cacheKey].usedTimes--,yt.usedTimes===0&&S(b)),A.__cacheKey=j,A.__webglTexture=Q[j].texture}return V}function Y(A,b,V){let Z=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Z=i.TEXTURE_3D);const Q=Ot(A,b),j=b.source;e.bindTexture(Z,A.__webglTexture,i.TEXTURE0+V);const yt=n.get(j);if(j.version!==yt.__version||Q===!0){e.activeTexture(i.TEXTURE0+V);const ct=Xt.getPrimaries(Xt.workingColorSpace),pt=b.colorSpace===Rn?null:Xt.getPrimaries(b.colorSpace),Wt=b.colorSpace===Rn||ct===pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Wt);let nt=_(b.image,!1,s.maxTextureSize);nt=ie(b,nt);const mt=r.convert(b.format,b.colorSpace),Ct=r.convert(b.type);let Rt=y(b.internalFormat,mt,Ct,b.colorSpace,b.isVideoTexture);wt(Z,b);let gt;const Vt=b.mipmaps,Nt=b.isVideoTexture!==!0,Qt=yt.__version===void 0||Q===!0,F=j.dataReady,lt=C(b,nt);if(b.isDepthTexture)Rt=M(b.format===_i,b.type),Qt&&(Nt?e.texStorage2D(i.TEXTURE_2D,1,Rt,nt.width,nt.height):e.texImage2D(i.TEXTURE_2D,0,Rt,nt.width,nt.height,0,mt,Ct,null));else if(b.isDataTexture)if(Vt.length>0){Nt&&Qt&&e.texStorage2D(i.TEXTURE_2D,lt,Rt,Vt[0].width,Vt[0].height);for(let q=0,J=Vt.length;q<J;q++)gt=Vt[q],Nt?F&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,gt.width,gt.height,mt,Ct,gt.data):e.texImage2D(i.TEXTURE_2D,q,Rt,gt.width,gt.height,0,mt,Ct,gt.data);b.generateMipmaps=!1}else Nt?(Qt&&e.texStorage2D(i.TEXTURE_2D,lt,Rt,nt.width,nt.height),F&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,nt.width,nt.height,mt,Ct,nt.data)):e.texImage2D(i.TEXTURE_2D,0,Rt,nt.width,nt.height,0,mt,Ct,nt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Nt&&Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,lt,Rt,Vt[0].width,Vt[0].height,nt.depth);for(let q=0,J=Vt.length;q<J;q++)if(gt=Vt[q],b.format!==Ke)if(mt!==null)if(Nt){if(F)if(b.layerUpdates.size>0){const dt=Zo(gt.width,gt.height,b.format,b.type);for(const ht of b.layerUpdates){const Dt=gt.data.subarray(ht*dt/gt.data.BYTES_PER_ELEMENT,(ht+1)*dt/gt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ht,gt.width,gt.height,1,mt,Dt)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,gt.width,gt.height,nt.depth,mt,gt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Rt,gt.width,gt.height,nt.depth,0,gt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Nt?F&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,gt.width,gt.height,nt.depth,mt,Ct,gt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Rt,gt.width,gt.height,nt.depth,0,mt,Ct,gt.data)}else{Nt&&Qt&&e.texStorage2D(i.TEXTURE_2D,lt,Rt,Vt[0].width,Vt[0].height);for(let q=0,J=Vt.length;q<J;q++)gt=Vt[q],b.format!==Ke?mt!==null?Nt?F&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,gt.width,gt.height,mt,gt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Rt,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Nt?F&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,gt.width,gt.height,mt,Ct,gt.data):e.texImage2D(i.TEXTURE_2D,q,Rt,gt.width,gt.height,0,mt,Ct,gt.data)}else if(b.isDataArrayTexture)if(Nt){if(Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,lt,Rt,nt.width,nt.height,nt.depth),F)if(b.layerUpdates.size>0){const q=Zo(nt.width,nt.height,b.format,b.type);for(const J of b.layerUpdates){const dt=nt.data.subarray(J*q/nt.data.BYTES_PER_ELEMENT,(J+1)*q/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,nt.width,nt.height,1,mt,Ct,dt)}b.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,mt,Ct,nt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Rt,nt.width,nt.height,nt.depth,0,mt,Ct,nt.data);else if(b.isData3DTexture)Nt?(Qt&&e.texStorage3D(i.TEXTURE_3D,lt,Rt,nt.width,nt.height,nt.depth),F&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,mt,Ct,nt.data)):e.texImage3D(i.TEXTURE_3D,0,Rt,nt.width,nt.height,nt.depth,0,mt,Ct,nt.data);else if(b.isFramebufferTexture){if(Qt)if(Nt)e.texStorage2D(i.TEXTURE_2D,lt,Rt,nt.width,nt.height);else{let q=nt.width,J=nt.height;for(let dt=0;dt<lt;dt++)e.texImage2D(i.TEXTURE_2D,dt,Rt,q,J,0,mt,Ct,null),q>>=1,J>>=1}}else if(Vt.length>0){if(Nt&&Qt){const q=Et(Vt[0]);e.texStorage2D(i.TEXTURE_2D,lt,Rt,q.width,q.height)}for(let q=0,J=Vt.length;q<J;q++)gt=Vt[q],Nt?F&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,mt,Ct,gt):e.texImage2D(i.TEXTURE_2D,q,Rt,mt,Ct,gt);b.generateMipmaps=!1}else if(Nt){if(Qt){const q=Et(nt);e.texStorage2D(i.TEXTURE_2D,lt,Rt,q.width,q.height)}F&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,mt,Ct,nt)}else e.texImage2D(i.TEXTURE_2D,0,Rt,mt,Ct,nt);g(b)&&f(Z),yt.__version=j.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function et(A,b,V){if(b.image.length!==6)return;const Z=Ot(A,b),Q=b.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+V);const j=n.get(Q);if(Q.version!==j.__version||Z===!0){e.activeTexture(i.TEXTURE0+V);const yt=Xt.getPrimaries(Xt.workingColorSpace),ct=b.colorSpace===Rn?null:Xt.getPrimaries(b.colorSpace),pt=b.colorSpace===Rn||yt===ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const Wt=b.isCompressedTexture||b.image[0].isCompressedTexture,nt=b.image[0]&&b.image[0].isDataTexture,mt=[];for(let J=0;J<6;J++)!Wt&&!nt?mt[J]=_(b.image[J],!0,s.maxCubemapSize):mt[J]=nt?b.image[J].image:b.image[J],mt[J]=ie(b,mt[J]);const Ct=mt[0],Rt=r.convert(b.format,b.colorSpace),gt=r.convert(b.type),Vt=y(b.internalFormat,Rt,gt,b.colorSpace),Nt=b.isVideoTexture!==!0,Qt=j.__version===void 0||Z===!0,F=Q.dataReady;let lt=C(b,Ct);wt(i.TEXTURE_CUBE_MAP,b);let q;if(Wt){Nt&&Qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,lt,Vt,Ct.width,Ct.height);for(let J=0;J<6;J++){q=mt[J].mipmaps;for(let dt=0;dt<q.length;dt++){const ht=q[dt];b.format!==Ke?Rt!==null?Nt?F&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ht.width,ht.height,Rt,ht.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,Vt,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Nt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,0,0,ht.width,ht.height,Rt,gt,ht.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt,Vt,ht.width,ht.height,0,Rt,gt,ht.data)}}}else{if(q=b.mipmaps,Nt&&Qt){q.length>0&&lt++;const J=Et(mt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,lt,Vt,J.width,J.height)}for(let J=0;J<6;J++)if(nt){Nt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,mt[J].width,mt[J].height,Rt,gt,mt[J].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Vt,mt[J].width,mt[J].height,0,Rt,gt,mt[J].data);for(let dt=0;dt<q.length;dt++){const Dt=q[dt].image[J].image;Nt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,Dt.width,Dt.height,Rt,gt,Dt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,Vt,Dt.width,Dt.height,0,Rt,gt,Dt.data)}}else{Nt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Rt,gt,mt[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Vt,Rt,gt,mt[J]);for(let dt=0;dt<q.length;dt++){const ht=q[dt];Nt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,0,0,Rt,gt,ht.image[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,dt+1,Vt,Rt,gt,ht.image[J])}}}g(b)&&f(i.TEXTURE_CUBE_MAP),j.__version=Q.version,b.onUpdate&&b.onUpdate(b)}A.__version=b.version}function _t(A,b,V,Z,Q,j){const yt=r.convert(V.format,V.colorSpace),ct=r.convert(V.type),pt=y(V.internalFormat,yt,ct,V.colorSpace),Wt=n.get(b),nt=n.get(V);if(nt.__renderTarget=b,!Wt.__hasExternalTextures){const mt=Math.max(1,b.width>>j),Ct=Math.max(1,b.height>>j);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,j,pt,mt,Ct,b.depth,0,yt,ct,null):e.texImage2D(Q,j,pt,mt,Ct,0,yt,ct,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),Gt(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,Q,nt.__webglTexture,0,zt(b)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,Q,nt.__webglTexture,j),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ot(A,b,V){if(i.bindRenderbuffer(i.RENDERBUFFER,A),b.depthBuffer){const Z=b.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,j=M(b.stencilBuffer,Q),yt=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=zt(b);Gt(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ct,j,b.width,b.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ct,j,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,j,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,yt,i.RENDERBUFFER,A)}else{const Z=b.textures;for(let Q=0;Q<Z.length;Q++){const j=Z[Q],yt=r.convert(j.format,j.colorSpace),ct=r.convert(j.type),pt=y(j.internalFormat,yt,ct,j.colorSpace),Wt=zt(b);V&&Gt(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Wt,pt,b.width,b.height):Gt(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Wt,pt,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,pt,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Tt(A,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(b.depthTexture);Z.__renderTarget=b,(!Z.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),U(b.depthTexture,0);const Q=Z.__webglTexture,j=zt(b);if(b.depthTexture.format===ui)Gt(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(b.depthTexture.format===_i)Gt(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Lt(A){const b=n.get(A),V=A.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==A.depthTexture){const Z=A.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Z){const Q=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),b.__depthDisposeCallback=Q}b.__boundDepthTexture=Z}if(A.depthTexture&&!b.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Tt(b.__webglFramebuffer,A)}else if(V){b.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[Z]),b.__webglDepthbuffer[Z]===void 0)b.__webglDepthbuffer[Z]=i.createRenderbuffer(),ot(b.__webglDepthbuffer[Z],A,!1);else{const Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=b.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,j)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),ot(b.__webglDepthbuffer,A,!1);else{const Z=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,Q)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function kt(A,b,V){const Z=n.get(A);b!==void 0&&_t(Z.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Lt(A)}function oe(A){const b=A.texture,V=n.get(A),Z=n.get(b);A.addEventListener("dispose",E);const Q=A.textures,j=A.isWebGLCubeRenderTarget===!0,yt=Q.length>1;if(yt||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=b.version,a.memory.textures++),j){V.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer[ct]=[];for(let pt=0;pt<b.mipmaps.length;pt++)V.__webglFramebuffer[ct][pt]=i.createFramebuffer()}else V.__webglFramebuffer[ct]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer=[];for(let ct=0;ct<b.mipmaps.length;ct++)V.__webglFramebuffer[ct]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(yt)for(let ct=0,pt=Q.length;ct<pt;ct++){const Wt=n.get(Q[ct]);Wt.__webglTexture===void 0&&(Wt.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&Gt(A)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ct=0;ct<Q.length;ct++){const pt=Q[ct];V.__webglColorRenderbuffer[ct]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ct]);const Wt=r.convert(pt.format,pt.colorSpace),nt=r.convert(pt.type),mt=y(pt.internalFormat,Wt,nt,pt.colorSpace,A.isXRRenderTarget===!0),Ct=zt(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ct,mt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.RENDERBUFFER,V.__webglColorRenderbuffer[ct])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),ot(V.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(j){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),wt(i.TEXTURE_CUBE_MAP,b);for(let ct=0;ct<6;ct++)if(b.mipmaps&&b.mipmaps.length>0)for(let pt=0;pt<b.mipmaps.length;pt++)_t(V.__webglFramebuffer[ct][pt],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,pt);else _t(V.__webglFramebuffer[ct],A,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);g(b)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(yt){for(let ct=0,pt=Q.length;ct<pt;ct++){const Wt=Q[ct],nt=n.get(Wt);e.bindTexture(i.TEXTURE_2D,nt.__webglTexture),wt(i.TEXTURE_2D,Wt),_t(V.__webglFramebuffer,A,Wt,i.COLOR_ATTACHMENT0+ct,i.TEXTURE_2D,0),g(Wt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let ct=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ct=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ct,Z.__webglTexture),wt(ct,b),b.mipmaps&&b.mipmaps.length>0)for(let pt=0;pt<b.mipmaps.length;pt++)_t(V.__webglFramebuffer[pt],A,b,i.COLOR_ATTACHMENT0,ct,pt);else _t(V.__webglFramebuffer,A,b,i.COLOR_ATTACHMENT0,ct,0);g(b)&&f(ct),e.unbindTexture()}A.depthBuffer&&Lt(A)}function Ht(A){const b=A.textures;for(let V=0,Z=b.length;V<Z;V++){const Q=b[V];if(g(Q)){const j=v(A),yt=n.get(Q).__webglTexture;e.bindTexture(j,yt),f(j),e.unbindTexture()}}}const ue=[],G=[];function ke(A){if(A.samples>0){if(Gt(A)===!1){const b=A.textures,V=A.width,Z=A.height;let Q=i.COLOR_BUFFER_BIT;const j=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,yt=n.get(A),ct=b.length>1;if(ct)for(let pt=0;pt<b.length;pt++)e.bindFramebuffer(i.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,yt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let pt=0;pt<b.length;pt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),ct){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,yt.__webglColorRenderbuffer[pt]);const Wt=n.get(b[pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Wt,0)}i.blitFramebuffer(0,0,V,Z,0,0,V,Z,Q,i.NEAREST),l===!0&&(ue.length=0,G.length=0,ue.push(i.COLOR_ATTACHMENT0+pt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(ue.push(j),G.push(j),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,G)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ue))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ct)for(let pt=0;pt<b.length;pt++){e.bindFramebuffer(i.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,yt.__webglColorRenderbuffer[pt]);const Wt=n.get(b[pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,yt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,Wt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const b=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function zt(A){return Math.min(s.maxSamples,A.samples)}function Gt(A){const b=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function At(A){const b=a.render.frame;h.get(A)!==b&&(h.set(A,b),A.update())}function ie(A,b){const V=A.colorSpace,Z=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==Mi&&V!==Rn&&(Xt.getTransfer(V)===Zt?(Z!==Ke||Q!==Mn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),b}function Et(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=R,this.resetTextureUnits=N,this.setTexture2D=U,this.setTexture2DArray=O,this.setTexture3D=X,this.setTextureCube=B,this.rebindTextures=kt,this.setupRenderTarget=oe,this.updateRenderTargetMipmap=Ht,this.updateMultisampleRenderTarget=ke,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=Gt}function um(i,t){function e(n,s=Rn){let r;const a=Xt.getTransfer(s);if(n===Mn)return i.UNSIGNED_BYTE;if(n===va)return i.UNSIGNED_SHORT_4_4_4_4;if(n===xa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===yl)return i.BYTE;if(n===Sl)return i.SHORT;if(n===ki)return i.UNSIGNED_SHORT;if(n===_a)return i.INT;if(n===qn)return i.UNSIGNED_INT;if(n===mn)return i.FLOAT;if(n===vn)return i.HALF_FLOAT;if(n===Tl)return i.ALPHA;if(n===wl)return i.RGB;if(n===Ke)return i.RGBA;if(n===El)return i.LUMINANCE;if(n===Al)return i.LUMINANCE_ALPHA;if(n===ui)return i.DEPTH_COMPONENT;if(n===_i)return i.DEPTH_STENCIL;if(n===Cl)return i.RED;if(n===Ma)return i.RED_INTEGER;if(n===Rl)return i.RG;if(n===ya)return i.RG_INTEGER;if(n===Sa)return i.RGBA_INTEGER;if(n===Es||n===As||n===Cs||n===Rs)if(a===Zt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Es)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===As)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Cs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Rs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Es)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===As)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Cs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Rs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Gr||n===Vr||n===Hr||n===Wr)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Gr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Vr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Hr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Wr)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Xr||n===qr||n===Yr)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Xr||n===qr)return a===Zt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Yr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===$r||n===Kr||n===jr||n===Zr||n===Jr||n===Qr||n===ta||n===ea||n===na||n===ia||n===sa||n===ra||n===aa||n===oa)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===$r)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Kr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===jr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Zr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Jr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Qr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ta)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ea)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===na)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ia)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===sa)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ra)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===aa)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===oa)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ps||n===la||n===ca)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ps)return a===Zt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===la)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ca)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pl||n===ha||n===ua||n===da)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ps)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ha)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ua)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===da)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===gi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}class dm extends Be{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class ee extends ve{constructor(){super(),this.isGroup=!0,this.type="Group"}}const fm={type:"move"};class yr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),f=this._getHandJoint(c,_);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],p=h.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&p>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&p<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ee;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const pm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,mm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class gm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Re,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new me({vertexShader:pm,fragmentShader:mm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new K(new ce(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class _m extends yi{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,p=null,d=null,m=null;const _=new gm,g=e.getContextAttributes();let f=null,v=null;const y=[],M=[],C=new rt;let w=null;const E=new Be;E.viewport=new Jt;const I=new Be;I.viewport=new Jt;const S=[E,I],x=new dm;let L=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let et=y[Y];return et===void 0&&(et=new yr,y[Y]=et),et.getTargetRaySpace()},this.getControllerGrip=function(Y){let et=y[Y];return et===void 0&&(et=new yr,y[Y]=et),et.getGripSpace()},this.getHand=function(Y){let et=y[Y];return et===void 0&&(et=new yr,y[Y]=et),et.getHandSpace()};function R(Y){const et=M.indexOf(Y.inputSource);if(et===-1)return;const _t=y[et];_t!==void 0&&(_t.update(Y.inputSource,Y.frame,c||a),_t.dispatchEvent({type:Y.type,data:Y.inputSource}))}function P(){s.removeEventListener("select",R),s.removeEventListener("selectstart",R),s.removeEventListener("selectend",R),s.removeEventListener("squeeze",R),s.removeEventListener("squeezestart",R),s.removeEventListener("squeezeend",R),s.removeEventListener("end",P),s.removeEventListener("inputsourceschange",U);for(let Y=0;Y<y.length;Y++){const et=M[Y];et!==null&&(M[Y]=null,y[Y].disconnect(et))}L=null,N=null,_.reset(),t.setRenderTarget(f),d=null,p=null,u=null,s=null,v=null,Ot.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return p!==null?p:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",R),s.addEventListener("selectstart",R),s.addEventListener("selectend",R),s.addEventListener("squeeze",R),s.addEventListener("squeezestart",R),s.addEventListener("squeezeend",R),s.addEventListener("end",P),s.addEventListener("inputsourceschange",U),g.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(C),s.renderState.layers===void 0){const et={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,et),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Je(d.framebufferWidth,d.framebufferHeight,{format:Ke,type:Mn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let et=null,_t=null,ot=null;g.depth&&(ot=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,et=g.stencil?_i:ui,_t=g.stencil?gi:qn);const Tt={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:r};u=new XRWebGLBinding(s,e),p=u.createProjectionLayer(Tt),s.updateRenderState({layers:[p]}),t.setPixelRatio(1),t.setSize(p.textureWidth,p.textureHeight,!1),v=new Je(p.textureWidth,p.textureHeight,{format:Ke,type:Mn,depthTexture:new Wl(p.textureWidth,p.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ot.setContext(s),Ot.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function U(Y){for(let et=0;et<Y.removed.length;et++){const _t=Y.removed[et],ot=M.indexOf(_t);ot>=0&&(M[ot]=null,y[ot].disconnect(_t))}for(let et=0;et<Y.added.length;et++){const _t=Y.added[et];let ot=M.indexOf(_t);if(ot===-1){for(let Lt=0;Lt<y.length;Lt++)if(Lt>=M.length){M.push(_t),ot=Lt;break}else if(M[Lt]===null){M[Lt]=_t,ot=Lt;break}if(ot===-1)break}const Tt=y[ot];Tt&&Tt.connect(_t)}}const O=new D,X=new D;function B(Y,et,_t){O.setFromMatrixPosition(et.matrixWorld),X.setFromMatrixPosition(_t.matrixWorld);const ot=O.distanceTo(X),Tt=et.projectionMatrix.elements,Lt=_t.projectionMatrix.elements,kt=Tt[14]/(Tt[10]-1),oe=Tt[14]/(Tt[10]+1),Ht=(Tt[9]+1)/Tt[5],ue=(Tt[9]-1)/Tt[5],G=(Tt[8]-1)/Tt[0],ke=(Lt[8]+1)/Lt[0],zt=kt*G,Gt=kt*ke,At=ot/(-G+ke),ie=At*-G;if(et.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(ie),Y.translateZ(At),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Tt[10]===-1)Y.projectionMatrix.copy(et.projectionMatrix),Y.projectionMatrixInverse.copy(et.projectionMatrixInverse);else{const Et=kt+At,A=oe+At,b=zt-ie,V=Gt+(ot-ie),Z=Ht*oe/A*Et,Q=ue*oe/A*Et;Y.projectionMatrix.makePerspective(b,V,Z,Q,Et,A),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function $(Y,et){et===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(et.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let et=Y.near,_t=Y.far;_.texture!==null&&(_.depthNear>0&&(et=_.depthNear),_.depthFar>0&&(_t=_.depthFar)),x.near=I.near=E.near=et,x.far=I.far=E.far=_t,(L!==x.near||N!==x.far)&&(s.updateRenderState({depthNear:x.near,depthFar:x.far}),L=x.near,N=x.far),E.layers.mask=Y.layers.mask|2,I.layers.mask=Y.layers.mask|4,x.layers.mask=E.layers.mask|I.layers.mask;const ot=Y.parent,Tt=x.cameras;$(x,ot);for(let Lt=0;Lt<Tt.length;Lt++)$(Tt[Lt],ot);Tt.length===2?B(x,E,I):x.projectionMatrix.copy(E.projectionMatrix),tt(Y,x,ot)};function tt(Y,et,_t){_t===null?Y.matrix.copy(et.matrixWorld):(Y.matrix.copy(_t.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(et.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(et.projectionMatrix),Y.projectionMatrixInverse.copy(et.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=fa*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(p===null&&d===null))return l},this.setFoveation=function(Y){l=Y,p!==null&&(p.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(x)};let st=null;function wt(Y,et){if(h=et.getViewerPose(c||a),m=et,h!==null){const _t=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let ot=!1;_t.length!==x.cameras.length&&(x.cameras.length=0,ot=!0);for(let Lt=0;Lt<_t.length;Lt++){const kt=_t[Lt];let oe=null;if(d!==null)oe=d.getViewport(kt);else{const ue=u.getViewSubImage(p,kt);oe=ue.viewport,Lt===0&&(t.setRenderTargetTextures(v,ue.colorTexture,p.ignoreDepthValues?void 0:ue.depthStencilTexture),t.setRenderTarget(v))}let Ht=S[Lt];Ht===void 0&&(Ht=new Be,Ht.layers.enable(Lt),Ht.viewport=new Jt,S[Lt]=Ht),Ht.matrix.fromArray(kt.transform.matrix),Ht.matrix.decompose(Ht.position,Ht.quaternion,Ht.scale),Ht.projectionMatrix.fromArray(kt.projectionMatrix),Ht.projectionMatrixInverse.copy(Ht.projectionMatrix).invert(),Ht.viewport.set(oe.x,oe.y,oe.width,oe.height),Lt===0&&(x.matrix.copy(Ht.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),ot===!0&&x.cameras.push(Ht)}const Tt=s.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")){const Lt=u.getDepthInformation(_t[0]);Lt&&Lt.isValid&&Lt.texture&&_.init(t,Lt,s.renderState)}}for(let _t=0;_t<y.length;_t++){const ot=M[_t],Tt=y[_t];ot!==null&&Tt!==void 0&&Tt.update(ot,et,c||a)}st&&st(Y,et),et.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:et}),m=null}const Ot=new Hl;Ot.setAnimationLoop(wt),this.setAnimationLoop=function(Y){st=Y},this.dispose=function(){}}}const Bn=new sn,vm=new ne;function xm(i,t){function e(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,zl(i)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,v,y,M){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(g,f):f.isMeshToonMaterial?(r(g,f),u(g,f)):f.isMeshPhongMaterial?(r(g,f),h(g,f)):f.isMeshStandardMaterial?(r(g,f),p(g,f),f.isMeshPhysicalMaterial&&d(g,f,M)):f.isMeshMatcapMaterial?(r(g,f),m(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),_(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?l(g,f,v,y):f.isSpriteMaterial?c(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,e(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===De&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,e(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===De&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,e(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,e(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const v=t.get(f),y=v.envMap,M=v.envMapRotation;y&&(g.envMap.value=y,Bn.copy(M),Bn.x*=-1,Bn.y*=-1,Bn.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Bn.y*=-1,Bn.z*=-1),g.envMapRotation.value.setFromMatrix4(vm.makeRotationFromEuler(Bn)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function l(g,f,v,y){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*v,g.scale.value=y*.5,f.map&&(g.map.value=f.map,e(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function c(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function u(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function p(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function d(g,f,v){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===De&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,f){f.matcap&&(g.matcap.value=f.matcap)}function _(g,f){const v=t.get(f).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Mm(i,t,e,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){const M=y.program;n.uniformBlockBinding(v,M)}function c(v,y){let M=s[v.id];M===void 0&&(m(v),M=h(v),s[v.id]=M,v.addEventListener("dispose",g));const C=y.program;n.updateUBOMapping(v,C);const w=t.render.frame;r[v.id]!==w&&(p(v),r[v.id]=w)}function h(v){const y=u();v.__bindingPointIndex=y;const M=i.createBuffer(),C=v.__size,w=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,C,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,M),M}function u(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function p(v){const y=s[v.id],M=v.uniforms,C=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let w=0,E=M.length;w<E;w++){const I=Array.isArray(M[w])?M[w]:[M[w]];for(let S=0,x=I.length;S<x;S++){const L=I[S];if(d(L,w,S,C)===!0){const N=L.__offset,R=Array.isArray(L.value)?L.value:[L.value];let P=0;for(let U=0;U<R.length;U++){const O=R[U],X=_(O);typeof O=="number"||typeof O=="boolean"?(L.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,N+P,L.__data)):O.isMatrix3?(L.__data[0]=O.elements[0],L.__data[1]=O.elements[1],L.__data[2]=O.elements[2],L.__data[3]=0,L.__data[4]=O.elements[3],L.__data[5]=O.elements[4],L.__data[6]=O.elements[5],L.__data[7]=0,L.__data[8]=O.elements[6],L.__data[9]=O.elements[7],L.__data[10]=O.elements[8],L.__data[11]=0):(O.toArray(L.__data,P),P+=X.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(v,y,M,C){const w=v.value,E=y+"_"+M;if(C[E]===void 0)return typeof w=="number"||typeof w=="boolean"?C[E]=w:C[E]=w.clone(),!0;{const I=C[E];if(typeof w=="number"||typeof w=="boolean"){if(I!==w)return C[E]=w,!0}else if(I.equals(w)===!1)return I.copy(w),!0}return!1}function m(v){const y=v.uniforms;let M=0;const C=16;for(let E=0,I=y.length;E<I;E++){const S=Array.isArray(y[E])?y[E]:[y[E]];for(let x=0,L=S.length;x<L;x++){const N=S[x],R=Array.isArray(N.value)?N.value:[N.value];for(let P=0,U=R.length;P<U;P++){const O=R[P],X=_(O),B=M%C,$=B%X.boundary,tt=B+$;M+=$,tt!==0&&C-tt<X.storage&&(M+=C-tt),N.__data=new Float32Array(X.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=M,M+=X.storage}}}const w=M%C;return w>0&&(M+=C-w),v.__size=M,v.__cache={},this}function _(v){const y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function g(v){const y=v.target;y.removeEventListener("dispose",g);const M=a.indexOf(y.__bindingPointIndex);a.splice(M,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function f(){for(const v in s)i.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:f}}class ym{constructor(t={}){const{canvas:e=ch(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:p=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,f=null;const v=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=le,this.toneMapping=Pn,this.toneMappingExposure=1;const M=this;let C=!1,w=0,E=0,I=null,S=-1,x=null;const L=new Jt,N=new Jt;let R=null;const P=new bt(0);let U=0,O=e.width,X=e.height,B=1,$=null,tt=null;const st=new Jt(0,0,O,X),wt=new Jt(0,0,O,X);let Ot=!1;const Y=new Ta;let et=!1,_t=!1;const ot=new ne,Tt=new ne,Lt=new D,kt=new Jt,oe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ht=!1;function ue(){return I===null?B:1}let G=n;function ke(T,k){return e.getContext(T,k)}try{const T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ga}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",dt,!1),e.addEventListener("webglcontextcreationerror",ht,!1),G===null){const k="webgl2";if(G=ke(k,T),G===null)throw ke(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let zt,Gt,At,ie,Et,A,b,V,Z,Q,j,yt,ct,pt,Wt,nt,mt,Ct,Rt,gt,Vt,Nt,Qt,F;function lt(){zt=new Ef(G),zt.init(),Nt=new um(G,zt),Gt=new Mf(G,zt,t,Nt),At=new lm(G,zt),Gt.reverseDepthBuffer&&p&&At.buffers.depth.setReversed(!0),ie=new Rf(G),Et=new Yp,A=new hm(G,zt,At,Et,Gt,Nt,ie),b=new Sf(M),V=new wf(M),Z=new Nh(G),Qt=new vf(G,Z),Q=new Af(G,Z,ie,Qt),j=new Lf(G,Q,Z,ie),Rt=new Pf(G,Gt,A),nt=new yf(Et),yt=new qp(M,b,V,zt,Gt,Qt,nt),ct=new xm(M,Et),pt=new Kp,Wt=new em(zt),Ct=new _f(M,b,V,At,j,d,l),mt=new am(M,j,Gt),F=new Mm(G,ie,Gt,At),gt=new xf(G,zt,ie),Vt=new Cf(G,zt,ie),ie.programs=yt.programs,M.capabilities=Gt,M.extensions=zt,M.properties=Et,M.renderLists=pt,M.shadowMap=mt,M.state=At,M.info=ie}lt();const q=new _m(M,G);this.xr=q,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){const T=zt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=zt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(T){T!==void 0&&(B=T,this.setSize(O,X,!1))},this.getSize=function(T){return T.set(O,X)},this.setSize=function(T,k,H=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=T,X=k,e.width=Math.floor(T*B),e.height=Math.floor(k*B),H===!0&&(e.style.width=T+"px",e.style.height=k+"px"),this.setViewport(0,0,T,k)},this.getDrawingBufferSize=function(T){return T.set(O*B,X*B).floor()},this.setDrawingBufferSize=function(T,k,H){O=T,X=k,B=H,e.width=Math.floor(T*H),e.height=Math.floor(k*H),this.setViewport(0,0,T,k)},this.getCurrentViewport=function(T){return T.copy(L)},this.getViewport=function(T){return T.copy(st)},this.setViewport=function(T,k,H,W){T.isVector4?st.set(T.x,T.y,T.z,T.w):st.set(T,k,H,W),At.viewport(L.copy(st).multiplyScalar(B).round())},this.getScissor=function(T){return T.copy(wt)},this.setScissor=function(T,k,H,W){T.isVector4?wt.set(T.x,T.y,T.z,T.w):wt.set(T,k,H,W),At.scissor(N.copy(wt).multiplyScalar(B).round())},this.getScissorTest=function(){return Ot},this.setScissorTest=function(T){At.setScissorTest(Ot=T)},this.setOpaqueSort=function(T){$=T},this.setTransparentSort=function(T){tt=T},this.getClearColor=function(T){return T.copy(Ct.getClearColor())},this.setClearColor=function(){Ct.setClearColor.apply(Ct,arguments)},this.getClearAlpha=function(){return Ct.getClearAlpha()},this.setClearAlpha=function(){Ct.setClearAlpha.apply(Ct,arguments)},this.clear=function(T=!0,k=!0,H=!0){let W=0;if(T){let z=!1;if(I!==null){const it=I.texture.format;z=it===Sa||it===ya||it===Ma}if(z){const it=I.texture.type,ut=it===Mn||it===qn||it===ki||it===gi||it===va||it===xa,vt=Ct.getClearColor(),xt=Ct.getClearAlpha(),Pt=vt.r,It=vt.g,Mt=vt.b;ut?(m[0]=Pt,m[1]=It,m[2]=Mt,m[3]=xt,G.clearBufferuiv(G.COLOR,0,m)):(_[0]=Pt,_[1]=It,_[2]=Mt,_[3]=xt,G.clearBufferiv(G.COLOR,0,_))}else W|=G.COLOR_BUFFER_BIT}k&&(W|=G.DEPTH_BUFFER_BIT),H&&(W|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",dt,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),pt.dispose(),Wt.dispose(),Et.dispose(),b.dispose(),V.dispose(),j.dispose(),Qt.dispose(),F.dispose(),yt.dispose(),q.dispose(),q.removeEventListener("sessionstart",Fa),q.removeEventListener("sessionend",Oa),Dn.stop()};function J(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const T=ie.autoReset,k=mt.enabled,H=mt.autoUpdate,W=mt.needsUpdate,z=mt.type;lt(),ie.autoReset=T,mt.enabled=k,mt.autoUpdate=H,mt.needsUpdate=W,mt.type=z}function ht(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Dt(T){const k=T.target;k.removeEventListener("dispose",Dt),he(k)}function he(T){be(T),Et.remove(T)}function be(T){const k=Et.get(T).programs;k!==void 0&&(k.forEach(function(H){yt.releaseProgram(H)}),T.isShaderMaterial&&yt.releaseShaderCache(T))}this.renderBufferDirect=function(T,k,H,W,z,it){k===null&&(k=oe);const ut=z.isMesh&&z.matrixWorld.determinant()<0,vt=ac(T,k,H,W,z);At.setMaterial(W,ut);let xt=H.index,Pt=1;if(W.wireframe===!0){if(xt=Q.getWireframeAttribute(H),xt===void 0)return;Pt=2}const It=H.drawRange,Mt=H.attributes.position;let Yt=It.start*Pt,te=(It.start+It.count)*Pt;it!==null&&(Yt=Math.max(Yt,it.start*Pt),te=Math.min(te,(it.start+it.count)*Pt)),xt!==null?(Yt=Math.max(Yt,0),te=Math.min(te,xt.count)):Mt!=null&&(Yt=Math.max(Yt,0),te=Math.min(te,Mt.count));const se=te-Yt;if(se<0||se===1/0)return;Qt.setup(z,W,vt,H,xt);let Pe,$t=gt;if(xt!==null&&(Pe=Z.get(xt),$t=Vt,$t.setIndex(Pe)),z.isMesh)W.wireframe===!0?(At.setLineWidth(W.wireframeLinewidth*ue()),$t.setMode(G.LINES)):$t.setMode(G.TRIANGLES);else if(z.isLine){let St=W.linewidth;St===void 0&&(St=1),At.setLineWidth(St*ue()),z.isLineSegments?$t.setMode(G.LINES):z.isLineLoop?$t.setMode(G.LINE_LOOP):$t.setMode(G.LINE_STRIP)}else z.isPoints?$t.setMode(G.POINTS):z.isSprite&&$t.setMode(G.TRIANGLES);if(z.isBatchedMesh)if(z._multiDrawInstances!==null)$t.renderMultiDrawInstances(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount,z._multiDrawInstances);else if(zt.get("WEBGL_multi_draw"))$t.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{const St=z._multiDrawStarts,on=z._multiDrawCounts,Kt=z._multiDrawCount,We=xt?Z.get(xt).bytesPerElement:1,$n=Et.get(W).currentProgram.getUniforms();for(let Ue=0;Ue<Kt;Ue++)$n.setValue(G,"_gl_DrawID",Ue),$t.render(St[Ue]/We,on[Ue])}else if(z.isInstancedMesh)$t.renderInstances(Yt,se,z.count);else if(H.isInstancedBufferGeometry){const St=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,on=Math.min(H.instanceCount,St);$t.renderInstances(Yt,se,on)}else $t.render(Yt,se)};function jt(T,k,H){T.transparent===!0&&T.side===_e&&T.forceSinglePass===!1?(T.side=De,T.needsUpdate=!0,qi(T,k,H),T.side=Ln,T.needsUpdate=!0,qi(T,k,H),T.side=_e):qi(T,k,H)}this.compile=function(T,k,H=null){H===null&&(H=T),f=Wt.get(H),f.init(k),y.push(f),H.traverseVisible(function(z){z.isLight&&z.layers.test(k.layers)&&(f.pushLight(z),z.castShadow&&f.pushShadow(z))}),T!==H&&T.traverseVisible(function(z){z.isLight&&z.layers.test(k.layers)&&(f.pushLight(z),z.castShadow&&f.pushShadow(z))}),f.setupLights();const W=new Set;return T.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;const it=z.material;if(it)if(Array.isArray(it))for(let ut=0;ut<it.length;ut++){const vt=it[ut];jt(vt,H,z),W.add(vt)}else jt(it,H,z),W.add(it)}),y.pop(),f=null,W},this.compileAsync=function(T,k,H=null){const W=this.compile(T,k,H);return new Promise(z=>{function it(){if(W.forEach(function(ut){Et.get(ut).currentProgram.isReady()&&W.delete(ut)}),W.size===0){z(T);return}setTimeout(it,10)}zt.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let He=null;function an(T){He&&He(T)}function Fa(){Dn.stop()}function Oa(){Dn.start()}const Dn=new Hl;Dn.setAnimationLoop(an),typeof self<"u"&&Dn.setContext(self),this.setAnimationLoop=function(T){He=T,q.setAnimationLoop(T),T===null?Dn.stop():Dn.start()},q.addEventListener("sessionstart",Fa),q.addEventListener("sessionend",Oa),this.render=function(T,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(k),k=q.getCamera()),T.isScene===!0&&T.onBeforeRender(M,T,k,I),f=Wt.get(T,y.length),f.init(k),y.push(f),Tt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Y.setFromProjectionMatrix(Tt),_t=this.localClippingEnabled,et=nt.init(this.clippingPlanes,_t),g=pt.get(T,v.length),g.init(),v.push(g),q.enabled===!0&&q.isPresenting===!0){const it=M.xr.getDepthSensingMesh();it!==null&&qs(it,k,-1/0,M.sortObjects)}qs(T,k,0,M.sortObjects),g.finish(),M.sortObjects===!0&&g.sort($,tt),Ht=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Ht&&Ct.addToRenderList(g,T),this.info.render.frame++,et===!0&&nt.beginShadows();const H=f.state.shadowsArray;mt.render(H,T,k),et===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const W=g.opaque,z=g.transmissive;if(f.setupLights(),k.isArrayCamera){const it=k.cameras;if(z.length>0)for(let ut=0,vt=it.length;ut<vt;ut++){const xt=it[ut];ka(W,z,T,xt)}Ht&&Ct.render(T);for(let ut=0,vt=it.length;ut<vt;ut++){const xt=it[ut];Ba(g,T,xt,xt.viewport)}}else z.length>0&&ka(W,z,T,k),Ht&&Ct.render(T),Ba(g,T,k);I!==null&&(A.updateMultisampleRenderTarget(I),A.updateRenderTargetMipmap(I)),T.isScene===!0&&T.onAfterRender(M,T,k),Qt.resetDefaultState(),S=-1,x=null,y.pop(),y.length>0?(f=y[y.length-1],et===!0&&nt.setGlobalState(M.clippingPlanes,f.state.camera)):f=null,v.pop(),v.length>0?g=v[v.length-1]:g=null};function qs(T,k,H,W){if(T.visible===!1)return;if(T.layers.test(k.layers)){if(T.isGroup)H=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(k);else if(T.isLight)f.pushLight(T),T.castShadow&&f.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||Y.intersectsSprite(T)){W&&kt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Tt);const ut=j.update(T),vt=T.material;vt.visible&&g.push(T,ut,vt,H,kt.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||Y.intersectsObject(T))){const ut=j.update(T),vt=T.material;if(W&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),kt.copy(T.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),kt.copy(ut.boundingSphere.center)),kt.applyMatrix4(T.matrixWorld).applyMatrix4(Tt)),Array.isArray(vt)){const xt=ut.groups;for(let Pt=0,It=xt.length;Pt<It;Pt++){const Mt=xt[Pt],Yt=vt[Mt.materialIndex];Yt&&Yt.visible&&g.push(T,ut,Yt,H,kt.z,Mt)}}else vt.visible&&g.push(T,ut,vt,H,kt.z,null)}}const it=T.children;for(let ut=0,vt=it.length;ut<vt;ut++)qs(it[ut],k,H,W)}function Ba(T,k,H,W){const z=T.opaque,it=T.transmissive,ut=T.transparent;f.setupLightsView(H),et===!0&&nt.setGlobalState(M.clippingPlanes,H),W&&At.viewport(L.copy(W)),z.length>0&&Xi(z,k,H),it.length>0&&Xi(it,k,H),ut.length>0&&Xi(ut,k,H),At.buffers.depth.setTest(!0),At.buffers.depth.setMask(!0),At.buffers.color.setMask(!0),At.setPolygonOffset(!1)}function ka(T,k,H,W){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[W.id]===void 0&&(f.state.transmissionRenderTarget[W.id]=new Je(1,1,{generateMipmaps:!0,type:zt.has("EXT_color_buffer_half_float")||zt.has("EXT_color_buffer_float")?vn:Mn,minFilter:Wn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Xt.workingColorSpace}));const it=f.state.transmissionRenderTarget[W.id],ut=W.viewport||L;it.setSize(ut.z,ut.w);const vt=M.getRenderTarget();M.setRenderTarget(it),M.getClearColor(P),U=M.getClearAlpha(),U<1&&M.setClearColor(16777215,.5),M.clear(),Ht&&Ct.render(H);const xt=M.toneMapping;M.toneMapping=Pn;const Pt=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),f.setupLightsView(W),et===!0&&nt.setGlobalState(M.clippingPlanes,W),Xi(T,H,W),A.updateMultisampleRenderTarget(it),A.updateRenderTargetMipmap(it),zt.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let Mt=0,Yt=k.length;Mt<Yt;Mt++){const te=k[Mt],se=te.object,Pe=te.geometry,$t=te.material,St=te.group;if($t.side===_e&&se.layers.test(W.layers)){const on=$t.side;$t.side=De,$t.needsUpdate=!0,za(se,H,W,Pe,$t,St),$t.side=on,$t.needsUpdate=!0,It=!0}}It===!0&&(A.updateMultisampleRenderTarget(it),A.updateRenderTargetMipmap(it))}M.setRenderTarget(vt),M.setClearColor(P,U),Pt!==void 0&&(W.viewport=Pt),M.toneMapping=xt}function Xi(T,k,H){const W=k.isScene===!0?k.overrideMaterial:null;for(let z=0,it=T.length;z<it;z++){const ut=T[z],vt=ut.object,xt=ut.geometry,Pt=W===null?ut.material:W,It=ut.group;vt.layers.test(H.layers)&&za(vt,k,H,xt,Pt,It)}}function za(T,k,H,W,z,it){T.onBeforeRender(M,k,H,W,z,it),T.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),z.onBeforeRender(M,k,H,W,T,it),z.transparent===!0&&z.side===_e&&z.forceSinglePass===!1?(z.side=De,z.needsUpdate=!0,M.renderBufferDirect(H,k,W,z,T,it),z.side=Ln,z.needsUpdate=!0,M.renderBufferDirect(H,k,W,z,T,it),z.side=_e):M.renderBufferDirect(H,k,W,z,T,it),T.onAfterRender(M,k,H,W,z,it)}function qi(T,k,H){k.isScene!==!0&&(k=oe);const W=Et.get(T),z=f.state.lights,it=f.state.shadowsArray,ut=z.state.version,vt=yt.getParameters(T,z.state,it,k,H),xt=yt.getProgramCacheKey(vt);let Pt=W.programs;W.environment=T.isMeshStandardMaterial?k.environment:null,W.fog=k.fog,W.envMap=(T.isMeshStandardMaterial?V:b).get(T.envMap||W.environment),W.envMapRotation=W.environment!==null&&T.envMap===null?k.environmentRotation:T.envMapRotation,Pt===void 0&&(T.addEventListener("dispose",Dt),Pt=new Map,W.programs=Pt);let It=Pt.get(xt);if(It!==void 0){if(W.currentProgram===It&&W.lightsStateVersion===ut)return Va(T,vt),It}else vt.uniforms=yt.getUniforms(T),T.onBeforeCompile(vt,M),It=yt.acquireProgram(vt,xt),Pt.set(xt,It),W.uniforms=vt.uniforms;const Mt=W.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Mt.clippingPlanes=nt.uniform),Va(T,vt),W.needsLights=lc(T),W.lightsStateVersion=ut,W.needsLights&&(Mt.ambientLightColor.value=z.state.ambient,Mt.lightProbe.value=z.state.probe,Mt.directionalLights.value=z.state.directional,Mt.directionalLightShadows.value=z.state.directionalShadow,Mt.spotLights.value=z.state.spot,Mt.spotLightShadows.value=z.state.spotShadow,Mt.rectAreaLights.value=z.state.rectArea,Mt.ltc_1.value=z.state.rectAreaLTC1,Mt.ltc_2.value=z.state.rectAreaLTC2,Mt.pointLights.value=z.state.point,Mt.pointLightShadows.value=z.state.pointShadow,Mt.hemisphereLights.value=z.state.hemi,Mt.directionalShadowMap.value=z.state.directionalShadowMap,Mt.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Mt.spotShadowMap.value=z.state.spotShadowMap,Mt.spotLightMatrix.value=z.state.spotLightMatrix,Mt.spotLightMap.value=z.state.spotLightMap,Mt.pointShadowMap.value=z.state.pointShadowMap,Mt.pointShadowMatrix.value=z.state.pointShadowMatrix),W.currentProgram=It,W.uniformsList=null,It}function Ga(T){if(T.uniformsList===null){const k=T.currentProgram.getUniforms();T.uniformsList=Ds.seqWithValue(k.seq,T.uniforms)}return T.uniformsList}function Va(T,k){const H=Et.get(T);H.outputColorSpace=k.outputColorSpace,H.batching=k.batching,H.batchingColor=k.batchingColor,H.instancing=k.instancing,H.instancingColor=k.instancingColor,H.instancingMorph=k.instancingMorph,H.skinning=k.skinning,H.morphTargets=k.morphTargets,H.morphNormals=k.morphNormals,H.morphColors=k.morphColors,H.morphTargetsCount=k.morphTargetsCount,H.numClippingPlanes=k.numClippingPlanes,H.numIntersection=k.numClipIntersection,H.vertexAlphas=k.vertexAlphas,H.vertexTangents=k.vertexTangents,H.toneMapping=k.toneMapping}function ac(T,k,H,W,z){k.isScene!==!0&&(k=oe),A.resetTextureUnits();const it=k.fog,ut=W.isMeshStandardMaterial?k.environment:null,vt=I===null?M.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:Mi,xt=(W.isMeshStandardMaterial?V:b).get(W.envMap||ut),Pt=W.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,It=!!H.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Mt=!!H.morphAttributes.position,Yt=!!H.morphAttributes.normal,te=!!H.morphAttributes.color;let se=Pn;W.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(se=M.toneMapping);const Pe=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,$t=Pe!==void 0?Pe.length:0,St=Et.get(W),on=f.state.lights;if(et===!0&&(_t===!0||T!==x)){const ze=T===x&&W.id===S;nt.setState(W,T,ze)}let Kt=!1;W.version===St.__version?(St.needsLights&&St.lightsStateVersion!==on.state.version||St.outputColorSpace!==vt||z.isBatchedMesh&&St.batching===!1||!z.isBatchedMesh&&St.batching===!0||z.isBatchedMesh&&St.batchingColor===!0&&z.colorTexture===null||z.isBatchedMesh&&St.batchingColor===!1&&z.colorTexture!==null||z.isInstancedMesh&&St.instancing===!1||!z.isInstancedMesh&&St.instancing===!0||z.isSkinnedMesh&&St.skinning===!1||!z.isSkinnedMesh&&St.skinning===!0||z.isInstancedMesh&&St.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&St.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&St.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&St.instancingMorph===!1&&z.morphTexture!==null||St.envMap!==xt||W.fog===!0&&St.fog!==it||St.numClippingPlanes!==void 0&&(St.numClippingPlanes!==nt.numPlanes||St.numIntersection!==nt.numIntersection)||St.vertexAlphas!==Pt||St.vertexTangents!==It||St.morphTargets!==Mt||St.morphNormals!==Yt||St.morphColors!==te||St.toneMapping!==se||St.morphTargetsCount!==$t)&&(Kt=!0):(Kt=!0,St.__version=W.version);let We=St.currentProgram;Kt===!0&&(We=qi(W,k,z));let $n=!1,Ue=!1,bi=!1;const re=We.getUniforms(),Qe=St.uniforms;if(At.useProgram(We.program)&&($n=!0,Ue=!0,bi=!0),W.id!==S&&(S=W.id,Ue=!0),$n||x!==T){At.buffers.depth.getReversed()?(ot.copy(T.projectionMatrix),uh(ot),dh(ot),re.setValue(G,"projectionMatrix",ot)):re.setValue(G,"projectionMatrix",T.projectionMatrix),re.setValue(G,"viewMatrix",T.matrixWorldInverse);const yn=re.map.cameraPosition;yn!==void 0&&yn.setValue(G,Lt.setFromMatrixPosition(T.matrixWorld)),Gt.logarithmicDepthBuffer&&re.setValue(G,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&re.setValue(G,"isOrthographic",T.isOrthographicCamera===!0),x!==T&&(x=T,Ue=!0,bi=!0)}if(z.isSkinnedMesh){re.setOptional(G,z,"bindMatrix"),re.setOptional(G,z,"bindMatrixInverse");const ze=z.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),re.setValue(G,"boneTexture",ze.boneTexture,A))}z.isBatchedMesh&&(re.setOptional(G,z,"batchingTexture"),re.setValue(G,"batchingTexture",z._matricesTexture,A),re.setOptional(G,z,"batchingIdTexture"),re.setValue(G,"batchingIdTexture",z._indirectTexture,A),re.setOptional(G,z,"batchingColorTexture"),z._colorsTexture!==null&&re.setValue(G,"batchingColorTexture",z._colorsTexture,A));const Ti=H.morphAttributes;if((Ti.position!==void 0||Ti.normal!==void 0||Ti.color!==void 0)&&Rt.update(z,H,We),(Ue||St.receiveShadow!==z.receiveShadow)&&(St.receiveShadow=z.receiveShadow,re.setValue(G,"receiveShadow",z.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Qe.envMap.value=xt,Qe.flipEnvMap.value=xt.isCubeTexture&&xt.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&k.environment!==null&&(Qe.envMapIntensity.value=k.environmentIntensity),Ue&&(re.setValue(G,"toneMappingExposure",M.toneMappingExposure),St.needsLights&&oc(Qe,bi),it&&W.fog===!0&&ct.refreshFogUniforms(Qe,it),ct.refreshMaterialUniforms(Qe,W,B,X,f.state.transmissionRenderTarget[T.id]),Ds.upload(G,Ga(St),Qe,A)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Ds.upload(G,Ga(St),Qe,A),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&re.setValue(G,"center",z.center),re.setValue(G,"modelViewMatrix",z.modelViewMatrix),re.setValue(G,"normalMatrix",z.normalMatrix),re.setValue(G,"modelMatrix",z.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const ze=W.uniformsGroups;for(let yn=0,Sn=ze.length;yn<Sn;yn++){const Ha=ze[yn];F.update(Ha,We),F.bind(Ha,We)}}return We}function oc(T,k){T.ambientLightColor.needsUpdate=k,T.lightProbe.needsUpdate=k,T.directionalLights.needsUpdate=k,T.directionalLightShadows.needsUpdate=k,T.pointLights.needsUpdate=k,T.pointLightShadows.needsUpdate=k,T.spotLights.needsUpdate=k,T.spotLightShadows.needsUpdate=k,T.rectAreaLights.needsUpdate=k,T.hemisphereLights.needsUpdate=k}function lc(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(T,k,H){Et.get(T.texture).__webglTexture=k,Et.get(T.depthTexture).__webglTexture=H;const W=Et.get(T);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=H===void 0,W.__autoAllocateDepthBuffer||zt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,k){const H=Et.get(T);H.__webglFramebuffer=k,H.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(T,k=0,H=0){I=T,w=k,E=H;let W=!0,z=null,it=!1,ut=!1;if(T){const xt=Et.get(T);if(xt.__useDefaultFramebuffer!==void 0)At.bindFramebuffer(G.FRAMEBUFFER,null),W=!1;else if(xt.__webglFramebuffer===void 0)A.setupRenderTarget(T);else if(xt.__hasExternalTextures)A.rebindTextures(T,Et.get(T.texture).__webglTexture,Et.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Mt=T.depthTexture;if(xt.__boundDepthTexture!==Mt){if(Mt!==null&&Et.has(Mt)&&(T.width!==Mt.image.width||T.height!==Mt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(T)}}const Pt=T.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(ut=!0);const It=Et.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(It[k])?z=It[k][H]:z=It[k],it=!0):T.samples>0&&A.useMultisampledRTT(T)===!1?z=Et.get(T).__webglMultisampledFramebuffer:Array.isArray(It)?z=It[H]:z=It,L.copy(T.viewport),N.copy(T.scissor),R=T.scissorTest}else L.copy(st).multiplyScalar(B).floor(),N.copy(wt).multiplyScalar(B).floor(),R=Ot;if(At.bindFramebuffer(G.FRAMEBUFFER,z)&&W&&At.drawBuffers(T,z),At.viewport(L),At.scissor(N),At.setScissorTest(R),it){const xt=Et.get(T.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+k,xt.__webglTexture,H)}else if(ut){const xt=Et.get(T.texture),Pt=k||0;G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,xt.__webglTexture,H||0,Pt)}S=-1},this.readRenderTargetPixels=function(T,k,H,W,z,it,ut){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=Et.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ut!==void 0&&(vt=vt[ut]),vt){At.bindFramebuffer(G.FRAMEBUFFER,vt);try{const xt=T.texture,Pt=xt.format,It=xt.type;if(!Gt.textureFormatReadable(Pt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=T.width-W&&H>=0&&H<=T.height-z&&G.readPixels(k,H,W,z,Nt.convert(Pt),Nt.convert(It),it)}finally{const xt=I!==null?Et.get(I).__webglFramebuffer:null;At.bindFramebuffer(G.FRAMEBUFFER,xt)}}},this.readRenderTargetPixelsAsync=async function(T,k,H,W,z,it,ut){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=Et.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&ut!==void 0&&(vt=vt[ut]),vt){const xt=T.texture,Pt=xt.format,It=xt.type;if(!Gt.textureFormatReadable(Pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=T.width-W&&H>=0&&H<=T.height-z){At.bindFramebuffer(G.FRAMEBUFFER,vt);const Mt=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,Mt),G.bufferData(G.PIXEL_PACK_BUFFER,it.byteLength,G.STREAM_READ),G.readPixels(k,H,W,z,Nt.convert(Pt),Nt.convert(It),0);const Yt=I!==null?Et.get(I).__webglFramebuffer:null;At.bindFramebuffer(G.FRAMEBUFFER,Yt);const te=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await hh(G,te,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,Mt),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,it),G.deleteBuffer(Mt),G.deleteSync(te),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,k=null,H=0){T.isTexture!==!0&&(Ii("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,T=arguments[1]);const W=Math.pow(2,-H),z=Math.floor(T.image.width*W),it=Math.floor(T.image.height*W),ut=k!==null?k.x:0,vt=k!==null?k.y:0;A.setTexture2D(T,0),G.copyTexSubImage2D(G.TEXTURE_2D,H,0,0,ut,vt,z,it),At.unbindTexture()},this.copyTextureToTexture=function(T,k,H=null,W=null,z=0){T.isTexture!==!0&&(Ii("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,T=arguments[1],k=arguments[2],z=arguments[3]||0,H=null);let it,ut,vt,xt,Pt,It,Mt,Yt,te;const se=T.isCompressedTexture?T.mipmaps[z]:T.image;H!==null?(it=H.max.x-H.min.x,ut=H.max.y-H.min.y,vt=H.isBox3?H.max.z-H.min.z:1,xt=H.min.x,Pt=H.min.y,It=H.isBox3?H.min.z:0):(it=se.width,ut=se.height,vt=se.depth||1,xt=0,Pt=0,It=0),W!==null?(Mt=W.x,Yt=W.y,te=W.z):(Mt=0,Yt=0,te=0);const Pe=Nt.convert(k.format),$t=Nt.convert(k.type);let St;k.isData3DTexture?(A.setTexture3D(k,0),St=G.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(A.setTexture2DArray(k,0),St=G.TEXTURE_2D_ARRAY):(A.setTexture2D(k,0),St=G.TEXTURE_2D),G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,k.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,k.unpackAlignment);const on=G.getParameter(G.UNPACK_ROW_LENGTH),Kt=G.getParameter(G.UNPACK_IMAGE_HEIGHT),We=G.getParameter(G.UNPACK_SKIP_PIXELS),$n=G.getParameter(G.UNPACK_SKIP_ROWS),Ue=G.getParameter(G.UNPACK_SKIP_IMAGES);G.pixelStorei(G.UNPACK_ROW_LENGTH,se.width),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,se.height),G.pixelStorei(G.UNPACK_SKIP_PIXELS,xt),G.pixelStorei(G.UNPACK_SKIP_ROWS,Pt),G.pixelStorei(G.UNPACK_SKIP_IMAGES,It);const bi=T.isDataArrayTexture||T.isData3DTexture,re=k.isDataArrayTexture||k.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){const Qe=Et.get(T),Ti=Et.get(k),ze=Et.get(Qe.__renderTarget),yn=Et.get(Ti.__renderTarget);At.bindFramebuffer(G.READ_FRAMEBUFFER,ze.__webglFramebuffer),At.bindFramebuffer(G.DRAW_FRAMEBUFFER,yn.__webglFramebuffer);for(let Sn=0;Sn<vt;Sn++)bi&&G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Et.get(T).__webglTexture,z,It+Sn),T.isDepthTexture?(re&&G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Et.get(k).__webglTexture,z,te+Sn),G.blitFramebuffer(xt,Pt,it,ut,Mt,Yt,it,ut,G.DEPTH_BUFFER_BIT,G.NEAREST)):re?G.copyTexSubImage3D(St,z,Mt,Yt,te+Sn,xt,Pt,it,ut):G.copyTexSubImage2D(St,z,Mt,Yt,te+Sn,xt,Pt,it,ut);At.bindFramebuffer(G.READ_FRAMEBUFFER,null),At.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else re?T.isDataTexture||T.isData3DTexture?G.texSubImage3D(St,z,Mt,Yt,te,it,ut,vt,Pe,$t,se.data):k.isCompressedArrayTexture?G.compressedTexSubImage3D(St,z,Mt,Yt,te,it,ut,vt,Pe,se.data):G.texSubImage3D(St,z,Mt,Yt,te,it,ut,vt,Pe,$t,se):T.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,z,Mt,Yt,it,ut,Pe,$t,se.data):T.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,z,Mt,Yt,se.width,se.height,Pe,se.data):G.texSubImage2D(G.TEXTURE_2D,z,Mt,Yt,it,ut,Pe,$t,se);G.pixelStorei(G.UNPACK_ROW_LENGTH,on),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Kt),G.pixelStorei(G.UNPACK_SKIP_PIXELS,We),G.pixelStorei(G.UNPACK_SKIP_ROWS,$n),G.pixelStorei(G.UNPACK_SKIP_IMAGES,Ue),z===0&&k.generateMipmaps&&G.generateMipmap(St),At.unbindTexture()},this.copyTextureToTexture3D=function(T,k,H=null,W=null,z=0){return T.isTexture!==!0&&(Ii("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,W=arguments[1]||null,T=arguments[2],k=arguments[3],z=arguments[4]||0),Ii('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,k,H,W,z)},this.initRenderTarget=function(T){Et.get(T).__webglFramebuffer===void 0&&A.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?A.setTextureCube(T,0):T.isData3DTexture?A.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?A.setTexture2DArray(T,0):A.setTexture2D(T,0),At.unbindTexture()},this.resetState=function(){w=0,E=0,I=null,At.reset(),Qt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Xt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Xt._getUnpackColorSpace()}}class Ni{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new bt(t),this.density=e}clone(){return new Ni(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Sm extends ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new sn,this.environmentIntensity=1,this.environmentRotation=new sn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Aa extends Yn{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new bt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Bs=new D,ks=new D,Jo=new ne,Li=new ba,ms=new Hi,Sr=new D,Qo=new D;class Hs extends ve{constructor(t=new ae,e=new Aa){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Bs.fromBufferAttribute(e,s-1),ks.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Bs.distanceTo(ks);t.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ms.copy(n.boundingSphere),ms.applyMatrix4(s),ms.radius+=r,t.ray.intersectsSphere(ms)===!1)return;Jo.copy(s).invert(),Li.copy(t.ray).applyMatrix4(Jo);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,p=n.attributes.position;if(h!==null){const d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=d,g=m-1;_<g;_+=c){const f=h.getX(_),v=h.getX(_+1),y=gs(this,t,Li,l,f,v);y&&e.push(y)}if(this.isLineLoop){const _=h.getX(m-1),g=h.getX(d),f=gs(this,t,Li,l,_,g);f&&e.push(f)}}else{const d=Math.max(0,a.start),m=Math.min(p.count,a.start+a.count);for(let _=d,g=m-1;_<g;_+=c){const f=gs(this,t,Li,l,_,_+1);f&&e.push(f)}if(this.isLineLoop){const _=gs(this,t,Li,l,m-1,d);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function gs(i,t,e,n,s,r){const a=i.geometry.attributes.position;if(Bs.fromBufferAttribute(a,s),ks.fromBufferAttribute(a,r),e.distanceSqToSegment(Bs,ks,Sr,Qo)>n)return;Sr.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Sr);if(!(l<t.near||l>t.far))return{distance:l,point:Qo.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const tl=new D,el=new D;class Kl extends Hs{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)tl.fromBufferAttribute(e,s),el.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+tl.distanceTo(el);t.setAttribute("lineDistance",new qt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class bm extends Hs{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class jl extends Yn{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new bt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const nl=new ne,ma=new ba,_s=new Hi,vs=new D;class Tm extends ve{constructor(t=new ae,e=new jl){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_s.copy(n.boundingSphere),_s.applyMatrix4(s),_s.radius+=r,t.ray.intersectsSphere(_s)===!1)return;nl.copy(s).invert(),ma.copy(t.ray).applyMatrix4(nl);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const p=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=p,_=d;m<_;m++){const g=c.getX(m);vs.fromBufferAttribute(u,g),il(vs,g,l,s,t,e,this)}}else{const p=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=p,_=d;m<_;m++)vs.fromBufferAttribute(u,m),il(vs,m,l,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function il(i,t,e,n,s,r,a){const o=ma.distanceSqToPoint(i);if(o<e){const l=new D;ma.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class $e extends Re{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class rn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],p=n[s+1]-h,d=(a-h)/p;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new rt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new D,s=[],r=[],a=[],o=new D,l=new ne;for(let d=0;d<=t;d++){const m=d/t;s[d]=this.getTangentAt(m,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),p=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),p<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(Se(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Se(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],d*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Ca extends rn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new rt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),p=l-this.aX,d=c-this.aY;l=p*h-d*u+this.aX,c=p*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class wm extends Ca{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Ra(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let p=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;p*=h,d*=h,s(a,o,p,d)},calc:function(r){const a=r*r,o=a*r;return i+t*r+e*a+n*o}}}const xs=new D,br=new Ra,Tr=new Ra,wr=new Ra;class Em extends rn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){const n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(xs.subVectors(s[0],s[1]).add(s[0]),c=xs);const u=s[o%r],p=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(xs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=xs),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(p),d),g=Math.pow(p.distanceToSquared(h),d);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),br.initNonuniformCatmullRom(c.x,u.x,p.x,h.x,m,_,g),Tr.initNonuniformCatmullRom(c.y,u.y,p.y,h.y,m,_,g),wr.initNonuniformCatmullRom(c.z,u.z,p.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(br.initCatmullRom(c.x,u.x,p.x,h.x,this.tension),Tr.initCatmullRom(c.y,u.y,p.y,h.y,this.tension),wr.initCatmullRom(c.z,u.z,p.z,h.z,this.tension));return n.set(br.calc(l),Tr.calc(l),wr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function sl(i,t,e,n,s){const r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Am(i,t){const e=1-i;return e*e*t}function Cm(i,t){return 2*(1-i)*i*t}function Rm(i,t){return i*i*t}function Fi(i,t,e,n){return Am(i,t)+Cm(i,e)+Rm(i,n)}function Pm(i,t){const e=1-i;return e*e*e*t}function Lm(i,t){const e=1-i;return 3*e*e*i*t}function Dm(i,t){return 3*(1-i)*i*i*t}function Im(i,t){return i*i*i*t}function Oi(i,t,e,n,s){return Pm(i,t)+Lm(i,e)+Dm(i,n)+Im(i,s)}class Zl extends rn{constructor(t=new rt,e=new rt,n=new rt,s=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new rt){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Oi(t,s.x,r.x,a.x,o.x),Oi(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Um extends rn{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Oi(t,s.x,r.x,a.x,o.x),Oi(t,s.y,r.y,a.y,o.y),Oi(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Jl extends rn{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Nm extends rn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ql extends rn{constructor(t=new rt,e=new rt,n=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new rt){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Fi(t,s.x,r.x,a.x),Fi(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Fm extends rn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Fi(t,s.x,r.x,a.x),Fi(t,s.y,r.y,a.y),Fi(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class tc extends rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){const n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(sl(o,l.x,c.x,h.x,u.x),sl(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new rt().fromArray(s))}return this}}var rl=Object.freeze({__proto__:null,ArcCurve:wm,CatmullRomCurve3:Em,CubicBezierCurve:Zl,CubicBezierCurve3:Um,EllipseCurve:Ca,LineCurve:Jl,LineCurve3:Nm,QuadraticBezierCurve:Ql,QuadraticBezierCurve3:Fm,SplineCurve:tc});class Om extends rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new rl[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new rl[s.type]().fromJSON(s))}return this}}class Bm extends Om{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Jl(this.currentPoint.clone(),new rt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new Ql(this.currentPoint.clone(),new rt(t,e),new rt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){const o=new Zl(this.currentPoint.clone(),new rt(t,e),new rt(n,s),new rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new tc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){const c=new Ca(t,e,n,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Pa extends ae{constructor(t=[new rt(0,-.5),new rt(.5,0),new rt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Se(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new D,p=new rt,d=new D,m=new D,_=new D;let g=0,f=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:g=t[v+1].x-t[v].x,f=t[v+1].y-t[v].y,d.x=f*1,d.y=-g,d.z=f*0,_.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(_.x,_.y,_.z);break;default:g=t[v+1].x-t[v].x,f=t[v+1].y-t[v].y,d.x=f*1,d.y=-g,d.z=f*0,m.copy(d),d.x+=_.x,d.y+=_.y,d.z+=_.z,d.normalize(),l.push(d.x,d.y,d.z),_.copy(m)}for(let v=0;v<=e;v++){const y=n+v*h*s,M=Math.sin(y),C=Math.cos(y);for(let w=0;w<=t.length-1;w++){u.x=t[w].x*M,u.y=t[w].y,u.z=t[w].x*C,a.push(u.x,u.y,u.z),p.x=v/e,p.y=w/(t.length-1),o.push(p.x,p.y);const E=l[3*w+0]*M,I=l[3*w+1],S=l[3*w+0]*C;c.push(E,I,S)}}for(let v=0;v<e;v++)for(let y=0;y<t.length-1;y++){const M=y+v*t.length,C=M,w=M+t.length,E=M+t.length+1,I=M+1;r.push(C,w,I),r.push(E,I,w)}this.setIndex(r),this.setAttribute("position",new qt(a,3)),this.setAttribute("uv",new qt(o,2)),this.setAttribute("normal",new qt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Pa(t.points,t.segments,t.phiStart,t.phiLength)}}class Bi extends Pa{constructor(t=1,e=1,n=4,s=8){const r=new Bm;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:s}}static fromJSON(t){return new Bi(t.radius,t.length,t.capSegments,t.radialSegments)}}class La extends ae{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new D,h=new rt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,p=3;u<=e;u++,p+=3){const d=n+u/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[p]/t+1)/2,h.y=(a[p+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new qt(a,3)),this.setAttribute("normal",new qt(o,3)),this.setAttribute("uv",new qt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new La(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class je extends ae{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],p=[],d=[];let m=0;const _=[],g=n/2;let f=0;v(),a===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new qt(u,3)),this.setAttribute("normal",new qt(p,3)),this.setAttribute("uv",new qt(d,2));function v(){const M=new D,C=new D;let w=0;const E=(e-t)/n;for(let I=0;I<=r;I++){const S=[],x=I/r,L=x*(e-t)+t;for(let N=0;N<=s;N++){const R=N/s,P=R*l+o,U=Math.sin(P),O=Math.cos(P);C.x=L*U,C.y=-x*n+g,C.z=L*O,u.push(C.x,C.y,C.z),M.set(U,E,O).normalize(),p.push(M.x,M.y,M.z),d.push(R,1-x),S.push(m++)}_.push(S)}for(let I=0;I<s;I++)for(let S=0;S<r;S++){const x=_[S][I],L=_[S+1][I],N=_[S+1][I+1],R=_[S][I+1];(t>0||S!==0)&&(h.push(x,L,R),w+=3),(e>0||S!==r-1)&&(h.push(L,N,R),w+=3)}c.addGroup(f,w,0),f+=w}function y(M){const C=m,w=new rt,E=new D;let I=0;const S=M===!0?t:e,x=M===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,g*x,0),p.push(0,x,0),d.push(.5,.5),m++;const L=m;for(let N=0;N<=s;N++){const P=N/s*l+o,U=Math.cos(P),O=Math.sin(P);E.x=S*O,E.y=g*x,E.z=S*U,u.push(E.x,E.y,E.z),p.push(0,x,0),w.x=U*.5+.5,w.y=O*.5*x+.5,d.push(w.x,w.y),m++}for(let N=0;N<s;N++){const R=C+N,P=L+N;M===!0?h.push(P,P+1,R):h.push(P+1,P,R),I+=3}c.addGroup(f,I,M===!0?1:2),f+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new je(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Da extends ae{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new qt(r,3)),this.setAttribute("normal",new qt(r.slice(),3)),this.setAttribute("uv",new qt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const y=new D,M=new D,C=new D;for(let w=0;w<e.length;w+=3)d(e[w+0],y),d(e[w+1],M),d(e[w+2],C),l(y,M,C,v)}function l(v,y,M,C){const w=C+1,E=[];for(let I=0;I<=w;I++){E[I]=[];const S=v.clone().lerp(M,I/w),x=y.clone().lerp(M,I/w),L=w-I;for(let N=0;N<=L;N++)N===0&&I===w?E[I][N]=S:E[I][N]=S.clone().lerp(x,N/L)}for(let I=0;I<w;I++)for(let S=0;S<2*(w-I)-1;S++){const x=Math.floor(S/2);S%2===0?(p(E[I][x+1]),p(E[I+1][x]),p(E[I][x])):(p(E[I][x+1]),p(E[I+1][x+1]),p(E[I+1][x]))}}function c(v){const y=new D;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(v),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function h(){const v=new D;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];const M=g(v)/2/Math.PI+.5,C=f(v)/Math.PI+.5;a.push(M,1-C)}m(),u()}function u(){for(let v=0;v<a.length;v+=6){const y=a[v+0],M=a[v+2],C=a[v+4],w=Math.max(y,M,C),E=Math.min(y,M,C);w>.9&&E<.1&&(y<.2&&(a[v+0]+=1),M<.2&&(a[v+2]+=1),C<.2&&(a[v+4]+=1))}}function p(v){r.push(v.x,v.y,v.z)}function d(v,y){const M=v*3;y.x=t[M+0],y.y=t[M+1],y.z=t[M+2]}function m(){const v=new D,y=new D,M=new D,C=new D,w=new rt,E=new rt,I=new rt;for(let S=0,x=0;S<r.length;S+=9,x+=6){v.set(r[S+0],r[S+1],r[S+2]),y.set(r[S+3],r[S+4],r[S+5]),M.set(r[S+6],r[S+7],r[S+8]),w.set(a[x+0],a[x+1]),E.set(a[x+2],a[x+3]),I.set(a[x+4],a[x+5]),C.copy(v).add(y).add(M).divideScalar(3);const L=g(C);_(w,x+0,v,L),_(E,x+2,y,L),_(I,x+4,M,L)}}function _(v,y,M,C){C<0&&v.x===1&&(a[y]=v.x-1),M.x===0&&M.z===0&&(a[y]=C/2/Math.PI+.5)}function g(v){return Math.atan2(v.z,-v.x)}function f(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Da(t.vertices,t.indices,t.radius,t.details)}}const Ms=new D,ys=new D,Er=new D,Ss=new Ve;class ec extends ae{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const s=Math.pow(10,4),r=Math.cos(Ls*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),p={},d=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);const{a:_,b:g,c:f}=Ss;if(_.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),f.fromBufferAttribute(o,c[2]),Ss.getNormal(Er),u[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,u[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,u[2]=`${Math.round(f.x*s)},${Math.round(f.y*s)},${Math.round(f.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let v=0;v<3;v++){const y=(v+1)%3,M=u[v],C=u[y],w=Ss[h[v]],E=Ss[h[y]],I=`${M}_${C}`,S=`${C}_${M}`;S in p&&p[S]?(Er.dot(p[S].normal)<=r&&(d.push(w.x,w.y,w.z),d.push(E.x,E.y,E.z)),p[S]=null):I in p||(p[I]={index0:c[v],index1:c[y],normal:Er.clone()})}}for(const m in p)if(p[m]){const{index0:_,index1:g}=p[m];Ms.fromBufferAttribute(o,_),ys.fromBufferAttribute(o,g),d.push(Ms.x,Ms.y,Ms.z),d.push(ys.x,ys.y,ys.z)}this.setAttribute("position",new qt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Ia extends Da{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ia(t.radius,t.detail)}}class Ws extends ae{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let u=t;const p=(e-t)/s,d=new D,m=new rt;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const f=r+g/n*a;d.x=u*Math.cos(f),d.y=u*Math.sin(f),l.push(d.x,d.y,d.z),c.push(0,0,1),m.x=(d.x/e+1)/2,m.y=(d.y/e+1)/2,h.push(m.x,m.y)}u+=p}for(let _=0;_<s;_++){const g=_*(n+1);for(let f=0;f<n;f++){const v=f+g,y=v,M=v+n+1,C=v+n+2,w=v+1;o.push(y,M,w),o.push(M,C,w)}}this.setIndex(o),this.setAttribute("position",new qt(l,3)),this.setAttribute("normal",new qt(c,3)),this.setAttribute("uv",new qt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ws(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class pn extends ae{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new D,p=new D,d=[],m=[],_=[],g=[];for(let f=0;f<=n;f++){const v=[],y=f/n;let M=0;f===0&&a===0?M=.5/e:f===n&&l===Math.PI&&(M=-.5/e);for(let C=0;C<=e;C++){const w=C/e;u.x=-t*Math.cos(s+w*r)*Math.sin(a+y*o),u.y=t*Math.cos(a+y*o),u.z=t*Math.sin(s+w*r)*Math.sin(a+y*o),m.push(u.x,u.y,u.z),p.copy(u).normalize(),_.push(p.x,p.y,p.z),g.push(w+M,1-y),v.push(c++)}h.push(v)}for(let f=0;f<n;f++)for(let v=0;v<e;v++){const y=h[f][v+1],M=h[f][v],C=h[f+1][v],w=h[f+1][v+1];(f!==0||a>0)&&d.push(y,M,w),(f!==n-1||l<Math.PI)&&d.push(M,C,w)}this.setIndex(d),this.setAttribute("position",new qt(m,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new pn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ua extends ae{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],l=[],c=[],h=new D,u=new D,p=new D;for(let d=0;d<=n;d++)for(let m=0;m<=s;m++){const _=m/s*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),p.subVectors(u,h).normalize(),l.push(p.x,p.y,p.z),c.push(m/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=s;m++){const _=(s+1)*d+m-1,g=(s+1)*(d-1)+m-1,f=(s+1)*(d-1)+m,v=(s+1)*d+m;a.push(_,g,v),a.push(g,f,v)}this.setIndex(a),this.setAttribute("position",new qt(o,3)),this.setAttribute("normal",new qt(l,3)),this.setAttribute("uv",new qt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ua(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Bt extends Yn{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ll,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new sn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Is extends Aa{static get type(){return"LineDashedMaterial"}constructor(t){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class Xs extends ve{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new bt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class km extends Xs{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Ar=new ne,al=new D,ol=new D;class nc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ta,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new Jt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;al.setFromMatrixPosition(t.matrixWorld),e.position.copy(al),ol.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ol),e.updateMatrixWorld(),Ar.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ar),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ar)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const ll=new ne,Di=new D,Cr=new D;class zm extends nc{constructor(){super(new Be(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new rt(4,2),this._viewportCount=6,this._viewports=[new Jt(2,1,1,1),new Jt(0,1,1,1),new Jt(3,1,1,1),new Jt(1,1,1,1),new Jt(3,0,1,1),new Jt(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Di.setFromMatrixPosition(t.matrixWorld),n.position.copy(Di),Cr.copy(n.position),Cr.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Cr),n.updateMatrixWorld(),s.makeTranslation(-Di.x,-Di.y,-Di.z),ll.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ll)}}class Ee extends Xs{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new zm}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Gm extends nc{constructor(){super(new wa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Vm extends Xs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.target=new ve,this.shadow=new Gm}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Hm extends Xs{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class Wm{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=cl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=cl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function cl(){return performance.now()}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ga}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ga);const ic={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Wi{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Xm=new wa(-1,1,1,-1,0,1);class qm extends ae{constructor(){super(),this.setAttribute("position",new qt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new qt([0,2,0,0,2,0],2))}}const Ym=new qm;class sc{constructor(t){this._mesh=new K(Ym,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Xm)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class rc extends Wi{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof me?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Os.clone(t.uniforms),this.material=new me({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new sc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class hl extends Wi{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}}class $m extends Wi{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class Km{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new rt);this._width=n.width,this._height=n.height,e=new Je(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:vn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new rc(ic),this.copyPass.material.blending=_n,this.clock=new Wm}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let s=0,r=this.passes.length;s<r;s++){const a=this.passes[s];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}hl!==void 0&&(a instanceof hl?n=!0:a instanceof $m&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new rt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class jm extends Wi{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new bt}render(t,e,n){const s=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=s}}const Zm={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new bt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class xi extends Wi{constructor(t,e,n,s){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new rt(t.x,t.y):new rt(256,256),this.clearColor=new bt(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Je(r,a,{type:vn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const p=new Je(r,a,{type:vn});p.texture.name="UnrealBloomPass.h"+u,p.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(p);const d=new Je(r,a,{type:vn});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}const o=Zm;this.highPassUniforms=Os.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new me({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new rt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=ic;this.copyUniforms=Os.clone(h.uniforms),this.blendMaterial=new me({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:Ae,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new bt,this.oldClearAlpha=1,this.basic=new de,this.fsQuad=new sc(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new rt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=xi.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=xi.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeperableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new me({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new rt(.5,.5)},direction:{value:new rt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new me({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}xi.BlurDirectionX=new rt(1,0);xi.BlurDirectionY=new rt(0,1);function Jm(){return new me({transparent:!0,depthWrite:!1,side:_e,blending:Xn,uniforms:{uTime:{value:0},uOrigin:{value:new rt(0,0)},uRange:{value:4},uSnapped:{value:0},uIndifferent:{value:0},uOpacity:{value:1},uColorblind:{value:1},uReduceFlash:{value:0}},vertexShader:`
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec2 uOrigin;
      uniform float uRange;
      uniform float uSnapped;
      uniform float uIndifferent;
      uniform float uOpacity;
      uniform float uColorblind;
      uniform float uReduceFlash;

      varying vec3 vWorldPos;

      void main() {
        vec2 delta = vWorldPos.xz - uOrigin;
        float dist = length(delta);
        float normDist = clamp(dist / max(uRange, 0.001), 0.0, 1.0);
        float ang = atan(delta.y, delta.x);

        // Serrated micro-jitter outer edge (D-015) — static when reduceFlash is active
        float jitterSpeed = mix(uTime * 14.0, 0.0, uReduceFlash);
        float serration = sin(ang * 46.0 + jitterSpeed) * 0.018
                        + sin(ang * 92.0 - jitterSpeed * 1.35) * 0.011;
        float edgeMask = 1.0 - smoothstep(0.87 + serration, 0.995, normDist);

        // Crisp diagonal scanlines for instant dual-channel readability (D-015)
        float scanPhase = (vWorldPos.x - vWorldPos.z) * 11.5 - mix(uTime * 1.4, 0.0, uReduceFlash);
        float stripe = smoothstep(0.28, 0.68, 0.5 + 0.5 * sin(scanPhase));
        float scanMix = mix(1.0, 0.44 + 0.56 * stripe, uColorblind);

        // Stark crimson scrutiny against monochrome world
        vec3 vividRed = vec3(0.92, 0.11, 0.16);
        vec3 snapHot  = vec3(1.00, 0.22, 0.18);
        vec3 coldRed  = vec3(0.82, 0.20, 0.26);
        vec3 baseColor = mix(vividRed, snapHot, uSnapped * 0.75);
        baseColor = mix(baseColor, coldRed, uIndifferent * 0.65);

        float originHot = exp(-normDist * 2.6) * 0.26;
        float coreFalloff = pow(1.0 - normDist * 0.62, 1.15);
        // Razor-crisp serrated outer arc boundary so cover dead-zones read at a glance
        float outerRim = smoothstep(0.80 + serration, 0.90 + serration, normDist) * edgeMask * 0.62;
        float alpha = ((coreFalloff * 0.44 + originHot) * scanMix + outerRim) * edgeMask * uOpacity;

        vec3 finalColor = baseColor + vec3(0.16, 0.03, 0.04) * (stripe * uColorblind + outerRim);
        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.78));
      }
    `})}function Qm(){return new me({transparent:!0,depthWrite:!1,side:_e,blending:Ae,uniforms:{uTime:{value:0},uSnapped:{value:0},uIndifferent:{value:0},uOpacity:{value:1}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uSnapped;
      uniform float uIndifferent;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        float distFade = pow(1.0 - vUv.y, 1.55);
        float heightFade = smoothstep(0.0, 0.14, vWorldPos.y) * (1.0 - smoothstep(1.05, 1.55, vWorldPos.y));
        float dustShimmer = 0.90 + 0.10 * sin(vWorldPos.x * 3.5 + vWorldPos.z * 2.8 - uTime * 1.3);

        vec3 hotCol = mix(vec3(0.90, 0.11, 0.16), vec3(1.0, 0.25, 0.20), uSnapped * 0.7);
        vec3 col = mix(hotCol, vec3(0.78, 0.22, 0.28), uIndifferent * 0.65);
        float alpha = distFade * (0.24 + 0.76 * heightFade) * dustShimmer * 0.14 * uOpacity;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `})}function t0(){return new me({transparent:!0,depthWrite:!1,side:_e,blending:Ae,uniforms:{uTime:{value:0},uPower:{value:.8},uCharge:{value:0},uBurst:{value:0},uLeak:{value:0},uStealthed:{value:0},uSputter:{value:0},uColorblind:{value:1}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uPower;
      uniform float uCharge;
      uniform float uBurst;
      uniform float uLeak;
      uniform float uStealthed;
      uniform float uSputter;
      uniform float uColorblind;

      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Organic breathing warm core scaled by light_power (D-016: pure visual expression)
        // Plane is 4.84m wide (radius 2.42m = 145px LIGHT_BURST_RADIUS at r = 1.0!)
        float breathe = 0.95 + 0.05 * sin(uTime * 2.2);
        float coreRadius = mix(0.11, 0.42, uPower) * breathe;
        float core = exp(-pow(r / max(coreRadius, 0.05), 1.95)) * (0.18 + 0.36 * uPower);
        // Subtle resting concentric ember rim so player always reads their current light_power on dark/cold floors
        float emberRim = exp(-pow((r - coreRadius * 0.92) / 0.026, 2.0)) * (0.08 + 0.22 * uPower);
        float baseGlow = (core + emberRim) * mix(1.0, 0.14, uStealthed);

        // Concentric delicate warm ripples expanding outward during charge (D-015 colorblind dual-channel)
        float ringFreq = mix(18.0, 26.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (2.4 + uCharge * 5.0));
        float rings = smoothstep(0.68, 0.96, ringWave) * (1.0 - r) * (0.08 * uPower * (1.0 - uStealthed) + uCharge * 0.46);

        // Expanding charge wave front (0 -> r=0.96 exact LIGHT_BURST_RADIUS!)
        float chargeR = mix(0.14, 0.95, uCharge);
        float chargeEdge = exp(-pow((r - chargeR) / 0.032, 2.0)) * step(0.02, uCharge) * 0.78;
        // Faint dotted reach preview ring at r=0.95 while charging so player knows exact burst reach!
        float ang = atan(p.y, p.x);
        float reachDots = smoothstep(0.35, 0.75, 0.5 + 0.5 * sin(ang * 24.0));
        float reachPreview = exp(-pow((r - 0.95) / 0.016, 2.0)) * reachDots * step(0.03, uCharge) * 0.34;

        // Breakthrough outward warm ripple burst
        float burstR = mix(0.12, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.052, 2.0)) * uBurst * 0.92;

        // TA involuntary warm micro-leak ripple (D-008: tender involuntarily escaping ring)
        float leakR = mix(0.12, 0.68, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.042, 2.0)) * uLeak * 0.68;

        // Act 2 sputter flicker modulation
        float sputterJitter = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 54.0));

        float total = (baseGlow + rings * mix(0.45, 1.0, uColorblind) + chargeEdge + reachPreview + burstWave + leakWave) * sputterJitter;
        vec3 warmCore = vec3(1.0, 0.94, 0.76);
        vec3 warmOuter = vec3(0.97, 0.72, 0.32);
        vec3 col = mix(warmCore, warmOuter, clamp(r * 1.15, 0.0, 1.0));

        gl_FragColor = vec4(col * total, clamp(total * (1.0 - smoothstep(0.93, 1.0, r)), 0.0, 0.88));
      }
    `})}function e0(){return new me({transparent:!0,depthWrite:!1,side:_e,blending:Ae,uniforms:{uTime:{value:0},uCharge:{value:0},uGazeCount:{value:0},uExposure:{value:0},uStealthed:{value:0},uStealthDeflect:{value:0},uSputter:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uCharge;
      uniform float uGazeCount;
      uniform float uExposure;
      uniform float uStealthed;
      uniform float uStealthDeflect;
      uniform float uSputter;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0 || r < 0.25) discard;

        float ang = atan(p.x, -p.y);
        float normAng = fract(ang / 6.2831853);

        vec3 outCol = vec3(0.0);
        float outAlpha = 0.0;

        // 1. Light Charge Radial Progress Arc (outer crisp ring r ~ 0.72)
        if (uCharge > 0.015) {
          float jitter = uGazeCount >= 1.5
            ? sin(ang * 24.0 + uTime * 42.0) * 0.028
            : uGazeCount >= 0.5
              ? sin(ang * 14.0 + uTime * 22.0) * 0.014
              : 0.0;
          float trackBand = exp(-pow((r - 0.72) / 0.030, 2.0));
          float fillMask = step(normAng, uCharge);
          float leadSpark = exp(-pow(abs(normAng - uCharge) / 0.028, 2.0)) * exp(-pow((r - 0.72) / 0.06, 2.0));

          vec3 cleanGold = vec3(1.0, 0.92, 0.68);
          vec3 gritAmber = vec3(1.0, 0.58, 0.22);
          vec3 lockRed   = vec3(1.0, 0.16, 0.20);
          vec3 arcCol = uGazeCount >= 1.5 ? lockRed : (uGazeCount >= 0.5 ? gritAmber : cleanGold);

          float sputterMod = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 54.0));
          float arcBand = exp(-pow((r - (0.72 + jitter)) / 0.042, 2.0));

          outCol += arcCol * (trackBand * 0.18 + arcBand * fillMask * 0.95 + leadSpark * 1.15) * sputterMod;
          outAlpha += (trackBand * 0.18 + arcBand * fillMask * 0.88 + leadSpark * 0.96) * sputterMod;
        }

        // 2. Unstealthed Red Exposure Pressure Ring (tightens inward as 1.80s recoil nears!)
        if (uExposure > 0.02 && uStealthed < 0.5) {
          float targetR = mix(0.90, 0.42, uExposure);
          float teeth = sin(ang * 28.0 - uTime * 16.0) * 0.020 * uExposure;
          float ring = exp(-pow((r - (targetR + teeth)) / 0.036, 2.0));
          vec3 dangerCol = vec3(0.98, 0.15, 0.18);
          float pulse = 0.76 + 0.24 * sin(uTime * 18.0);
          outCol += dangerCol * ring * (0.38 + 0.62 * uExposure) * pulse;
          outAlpha += ring * (0.35 + 0.60 * uExposure) * pulse;
        }

        // 3. Monochrome Ash-Silver Stealth Shell + Gaze Deflection Shimmer
        if (uStealthed > 0.05) {
          float dash = smoothstep(0.28, 0.68, 0.5 + 0.5 * sin(ang * 12.0 + uTime * 1.8));
          float cloakR = 0.56 + 0.016 * sin(uTime * 2.6);
          float cloakRing = exp(-pow((r - cloakR) / 0.028, 2.0)) * (0.40 + 0.60 * dash);
          float deflectWave = exp(-pow((r - (0.64 + 0.14 * sin(uTime * 13.0))) / 0.046, 2.0)) * uStealthDeflect;
          vec3 ashShield = vec3(0.74, 0.78, 0.85);
          vec3 deflectCol = vec3(0.92, 0.95, 1.0);
          outCol += (ashShield * cloakRing * 0.42 + deflectCol * deflectWave * 0.85) * uStealthed;
          outAlpha += (cloakRing * 0.38 + deflectWave * 0.72) * uStealthed;
        }

        if (outAlpha < 0.005) discard;
        gl_FragColor = vec4(outCol, clamp(outAlpha, 0.0, 0.92));
      }
    `})}function n0(){return new me({transparent:!0,depthWrite:!1,side:_e,blending:Ae,uniforms:{uBurst:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uBurst;
      varying vec2 vUv;
      void main() {
        if (uBurst <= 0.005) discard;
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;

        float progress = 1.0 - uBurst;
        float waveR = mix(0.08, 0.96, pow(progress, 0.65));
        float mainRing = exp(-pow((r - waveR) / 0.062, 2.0));
        float innerGlow = exp(-pow((r - waveR * 0.82) / 0.16, 2.0)) * 0.30;
        float fade = pow(uBurst, 0.75) * (1.0 - smoothstep(0.88, 1.0, r));

        vec3 col = mix(vec3(1.0, 0.95, 0.78), vec3(0.98, 0.74, 0.35), r);
        float a = (mainRing + innerGlow) * fade * 0.94;
        gl_FragColor = vec4(col * a, a);
      }
    `})}function i0(i,t=.16){const e=new bt(i);return new me({transparent:!0,depthWrite:!1,side:_e,blending:Ae,uniforms:{uColor:{value:e},uOpacity:{value:t},uTime:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float sideFade = smoothstep(0.0, 0.26, vUv.x) * (1.0 - smoothstep(0.74, 1.0, vUv.x));
        float lenFade = smoothstep(1.0, 0.82, vUv.y) * pow(vUv.y, 1.35);
        float mote = 0.92 + 0.08 * sin(vUv.x * 14.0 + uTime * 0.4) * cos(vUv.y * 10.0 - uTime * 0.28);
        float a = sideFade * lenFade * mote * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `})}const s0={uniforms:{tDiffuse:{value:null},uTime:{value:0},uRedVignette:{value:0},uChargeTension:{value:0},uStealthTint:{value:0},uColdGrade:{value:0},uHapticPulse:{value:0},uFadeBlack:{value:0},uGrainStrength:{value:.026}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uRedVignette;
    uniform float uChargeTension;
    uniform float uStealthTint;
    uniform float uColdGrade;
    uniform float uHapticPulse;
    uniform float uFadeBlack;
    uniform float uGrainStrength;

    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Selective Noir Chiaroscuro: keep architecture crisp monochrome charcoal/ash,
      // while preserving pure Crimson Gaze & Warm Candlelight Gold!
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float redness = max(0.0, col.r - max(col.g, col.b) * 1.18);
      float warmth  = max(0.0, min(col.r, col.g * 1.08) - col.b * 1.12);
      float coolBox = max(0.0, col.b - col.r * 1.10);
      float semanticKeep = clamp(redness * 3.2 + warmth * 2.6 + coolBox * 1.4, 0.0, 1.0);

      // Crisp silver-graphite monochrome curve on non-semantic surfaces
      vec3 mono = vec3(pow(max(luma, 0.0), 1.04)) * vec3(0.97, 0.98, 1.01);
      col = mix(mono, col, mix(0.18, 1.0, semanticKeep));

      // Underwater muffled charcoal-slate sink during Stealth ("角色略微缩小融入灰阶")
      float sLuma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = vec3(sLuma * 0.84, sLuma * 0.88, sLuma * 0.95);
      col = mix(col, underwater, uStealthTint * 0.72);

      // Act 3 Cold Room sterile fluorescent ice-white shift (keep chest ember & crimson beam vivid!)
      vec3 coldShift = mix(vec3(luma), col, max(0.55, semanticKeep)) * vec3(0.94, 0.98, 1.05);
      col = mix(col, coldShift, uColdGrade * (1.0 - semanticKeep * 0.75) * 0.65);

      // Subtle architectural vignette (tightens gently when curling into stealth shell)
      vec2 centered = vUv - 0.5;
      float dist = length(centered) * 1.414;
      float darkVig = smoothstep(0.64, 1.34, dist);
      col *= 1.0 - darkVig * (0.24 + uStealthTint * 0.22);

      // Psychological dark-crimson edge resistance while holding Light Charge (design.md L62)
      float chargeEdge = smoothstep(0.56, 1.24, dist) * uChargeTension;
      col = mix(col, vec3(0.36, 0.04, 0.06), clamp(chargeEdge * 0.42, 0.0, 0.36));

      // Breathing scorching crimson pressure vignette when exposed to red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.6);
      float redEdge = smoothstep(0.42, 1.14, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.58, 0.05, 0.08), clamp(redEdge * 0.64, 0.0, 0.60));

      // Accessibility corner haptic ripple (warm ivory corners, non-spoiler)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.26;
        col += vec3(0.96, 0.90, 0.74) * corner;
      }

      // Delicate 35mm analog film grain
      float grain = (rand(vUv * vec2(800.0, 600.0) + fract(uTime)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp 'ka' cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `};function r0(){const i=document.createElement("canvas");i.width=512,i.height=512;const t=i.getContext("2d");if(t){t.fillStyle="#2d323c",t.fillRect(0,0,512,512);for(let C=0;C<11e3;C++){const w=34+Math.floor(Math.random()*28);t.fillStyle=`rgba(${w}, ${w+2}, ${w+5}, 0.30)`,t.fillRect(Math.random()*512,Math.random()*512,2,2)}t.strokeStyle="rgba(14, 16, 21, 0.55)",t.lineWidth=1.5;for(let C=0;C<=512;C+=128)t.beginPath(),t.moveTo(C,0),t.lineTo(C,512),t.stroke(),t.beginPath(),t.moveTo(0,C),t.lineTo(512,C),t.stroke()}const e=new $e(i);e.wrapS=Oe,e.wrapT=Oe,e.colorSpace=le;const n=document.createElement("canvas");n.width=512,n.height=512;const s=n.getContext("2d");if(s){s.fillStyle="#343944",s.fillRect(0,0,512,512);for(let C=0;C<420;C++){const w=Math.random()*512,E=44+Math.floor(Math.random()*24);s.fillStyle=`rgba(${E}, ${E+2}, ${E+5}, 0.22)`,s.fillRect(0,w,512,1+Math.random()*2.5)}s.strokeStyle="rgba(15, 17, 22, 0.42)",s.lineWidth=1;for(let C=0;C<=512;C+=64)s.beginPath(),s.moveTo(0,C),s.lineTo(512,C),s.stroke()}const r=new $e(n);r.wrapS=Oe,r.wrapT=Oe,r.colorSpace=le;const a=document.createElement("canvas");a.width=512,a.height=512;const o=a.getContext("2d");if(o){o.fillStyle="#252932",o.fillRect(0,0,512,512);for(let C=0;C<900;C++){const w=Math.random()*512,E=32+Math.floor(Math.random()*28);o.fillStyle=`rgba(${E}, ${E+3}, ${E+8}, 0.24)`,o.fillRect(w,Math.random()*512,1.5,18+Math.random()*44)}}const l=new $e(a);l.wrapS=Oe,l.wrapT=Oe,l.colorSpace=le;const c=document.createElement("canvas");c.width=512,c.height=256;const h=c.getContext("2d");if(h){const C=h.createLinearGradient(0,0,0,256);C.addColorStop(0,"#78808d"),C.addColorStop(.55,"#b8c0cc"),C.addColorStop(.82,"#d8dee8"),C.addColorStop(1,"#6e7682"),h.fillStyle=C,h.fillRect(0,0,512,256),h.fillStyle="rgba(42, 47, 56, 0.55)",h.fillRect(0,188,512,68),h.fillRect(42,162,88,30),h.fillRect(195,154,118,38),h.fillRect(368,168,96,24)}const u=new $e(c);u.colorSpace=le;const p=document.createElement("canvas");p.width=512,p.height=512;const d=p.getContext("2d");if(d){d.fillStyle="#d7e0ea",d.fillRect(0,0,512,512);for(let C=0;C<6500;C++){const w=204+Math.floor(Math.random()*26);d.fillStyle=`rgba(${w}, ${w+4}, ${w+10}, 0.25)`,d.fillRect(Math.random()*512,Math.random()*512,2,2)}d.strokeStyle="rgba(132, 148, 166, 0.30)",d.lineWidth=1.5;for(let C=0;C<=512;C+=128)d.beginPath(),d.moveTo(C,0),d.lineTo(C,512),d.stroke(),d.beginPath(),d.moveTo(0,C),d.lineTo(512,C),d.stroke()}const m=new $e(p);m.wrapS=Oe,m.wrapT=Oe,m.colorSpace=le;const _=document.createElement("canvas");_.width=512,_.height=256;const g=_.getContext("2d");if(g){g.fillStyle="#181b20",g.fillRect(0,0,512,256);for(let C=0;C<40;C++){const w=40+Math.random()*432,E=35+Math.random()*185,I=g.createRadialGradient(w,E,4,w,E,45+Math.random()*45);I.addColorStop(0,"rgba(226, 230, 236, 0.06)"),I.addColorStop(1,"rgba(226, 230, 236, 0)"),g.fillStyle=I,g.fillRect(w-90,E-90,180,180)}g.strokeStyle="rgba(228, 232, 238, 0.32)",g.lineWidth=1.6;for(let C=0;C<4;C++){let w=55;const E=62+C*38;for(g.beginPath(),g.moveTo(w,E);w<340+C%2*80;)w+=12+Math.random()*18,g.lineTo(w,E+(Math.random()-.5)*6);g.stroke()}}const f=new $e(_);f.colorSpace=le;const v=document.createElement("canvas");v.width=256,v.height=256;const y=v.getContext("2d");if(y){y.fillStyle="#4a505c",y.fillRect(0,0,256,256);for(let C=0;C<6e3;C++){const w=64+Math.floor(Math.random()*28);y.fillStyle=`rgba(${w}, ${w+2}, ${w+5}, 0.24)`,y.fillRect(Math.random()*256,Math.random()*256,2,2)}}const M=new $e(v);return M.wrapS=Oe,M.wrapT=Oe,M.colorSpace=le,{mistVista:u,graphiteFloor:e,woodGrainMono:r,monolithSlate:l,coldTileFloor:m,chalkboard:f,plasterWall:M}}function a0(){const i=document.createElement("canvas");i.width=64,i.height=64;const t=i.getContext("2d");if(t){const n=t.createRadialGradient(32,32,1,32,32,30);n.addColorStop(0,"rgba(244, 246, 250, 0.95)"),n.addColorStop(.35,"rgba(220, 226, 236, 0.45)"),n.addColorStop(.75,"rgba(200, 208, 220, 0.12)"),n.addColorStop(1,"rgba(200, 208, 220, 0.0)"),t.fillStyle=n,t.fillRect(0,0,64,64)}const e=new $e(i);return e.colorSpace=le,e}function Na(){const i=document.createElement("canvas");i.width=256,i.height=128;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(0,0,0,128);n.addColorStop(0,"rgba(255, 228, 160, 0.95)"),n.addColorStop(.28,"rgba(255, 208, 122, 0.44)"),n.addColorStop(.7,"rgba(255, 192, 98, 0.10)"),n.addColorStop(1,"rgba(255, 192, 98, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,128),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,256,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.18,"rgba(0,0,0,1)"),s.addColorStop(.82,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,128)}const e=new $e(i);return e.colorSpace=le,e}function o0(){const i=document.createElement("canvas");i.width=256,i.height=256;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(0,0,256,0);n.addColorStop(0,"rgba(218, 226, 238, 0.36)"),n.addColorStop(.48,"rgba(196, 206, 222, 0.16)"),n.addColorStop(.85,"rgba(180, 190, 208, 0.04)"),n.addColorStop(1,"rgba(180, 190, 208, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,256),t.globalCompositeOperation="destination-out",t.fillStyle="rgba(0, 0, 0, 0.68)",t.fillRect(0,120,256,14),t.fillRect(108,0,12,256),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,0,256);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.14,"rgba(0,0,0,1)"),s.addColorStop(.86,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,256)}const e=new $e(i);return e.colorSpace=le,e}function l0(){const i=document.createElement("canvas");i.width=256,i.height=128;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(256,0,0,0);n.addColorStop(0,"rgba(255, 222, 146, 0.94)"),n.addColorStop(.35,"rgba(255, 210, 124, 0.48)"),n.addColorStop(.75,"rgba(255, 198, 108, 0.14)"),n.addColorStop(1,"rgba(255, 198, 108, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,128),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,0,128);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.22,"rgba(0,0,0,1)"),s.addColorStop(.78,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,128)}const e=new $e(i);return e.colorSpace=le,e}function c0(i,t,e){const n=new ee,s=1/t,r=i.coldTint>.6,a=i.actId==="act2",o=[],l=[],c=[],h=(i.bounds.w+260)*s,u=(i.bounds.h+260)*s,d=(r?e.coldTileFloor:i.actId==="act1a"||a?e.woodGrainMono:e.graphiteFloor).clone();d.needsUpdate=!0,d.repeat.set(Math.max(3,h/2.6),Math.max(3,u/2.6));const m=new ce(h,u);m.rotateX(-Math.PI/2);const _=new Bt({map:d,color:r?15660282:12107464,roughness:r?.44:.8,metalness:r?.08:.05}),g=new K(m,_);g.position.set((i.bounds.x+i.bounds.w/2)*s,0,(i.bounds.y+i.bounds.h/2)*s),g.receiveShadow=!0,n.add(g);const f=new Bt({map:r?null:e.plasterWall,color:r?14213870:7239042,emissive:r?new bt(13163760):new bt(0),emissiveIntensity:r?.05:0,roughness:r?.6:.84,metalness:.04}),v=new Bt({color:r?15923196:11713222,roughness:.52,metalness:.08}),y=new Bt({map:e.woodGrainMono,color:r?15068661:8160402,roughness:.68,metalness:.06}),M=new Bt({color:r?9280685:1843240,roughness:.54,metalness:.26});for(const R of i.props){const P=R.id.endsWith("_south")&&i.actId!=="act3_cold";R.kind==="window_wall"&&!r?h0(R,s,n,f,M,e.mistVista,o,l,14081512,i.actId==="act4b"?.14:.18):u0(R,s,n,{wallMat:f,wallCapMat:v,woodMat:y,darkMetalMat:M,isCold:r,cutawayHeight:P?.28:void 0})}if(i.actId==="act1a"||i.actId==="act1b"){const R=(i.bounds.y+4)*s,P=new K(new ft(5.2,1.55,.12),M);P.position.set(0,1.95,R),n.add(P);const U=new K(new ce(4.92,1.32),new Bt({map:e.chalkboard,roughness:.88}));U.position.set(0,1.95,R+.07),n.add(U);const O=new K(new ft(4.9,.06,.18),v);O.position.set(0,1.24,R+.12),n.add(O);const X=new Ee(14476270,1.8,16,1.45);X.position.set(-2.6,3,.6),n.add(X);for(const B of i.props)if(B.kind==="desk"||B.kind==="bench"){const $=(B.rect.x+B.rect.w*.42)*s,tt=(B.rect.y+B.rect.h*.5)*s,st=new K(new ft(.28,.025,.21),new Bt({color:13620444,roughness:.82}));st.position.set($,B.height+.015,tt),st.rotation.y=$*1.7%.4-.2,n.add(st)}}if(a){const R=new Bt({color:15133682,emissive:new bt(13292256),emissiveIntensity:1.45}),P=new Aa({color:2369584}),U=[[new D(-7.4,3.55,-5.25),new D(7.4,3.55,-4.65)],[new D(-7.4,3.65,-2.55),new D(7.4,3.65,-2.15)]];for(const[B,$]of U){const tt=[];for(let st=0;st<=14;st++){const wt=st/14,Ot=new D().lerpVectors(B,$,wt);if(Ot.y-=Math.sin(wt*Math.PI)*.38,tt.push(Ot),st>0&&st<14&&st%2===0){const Y=new K(new pn(.042,8,8),R);Y.position.copy(Ot).add(new D(0,-.05,0)),n.add(Y)}}n.add(new Hs(new ae().setFromPoints(tt),P))}const O=new Ee(13950184,1.9,16,1.45);O.position.set(0,3.6,-1.8),n.add(O);const X=new Ee(14213872,1.65,8.5,1.5);X.position.set(-5.6,2.4,-2.4),n.add(X)}if(i.actId==="act3"){const R=new Bt({color:3883341,roughness:.58,metalness:.25});for(let B=0;B<5;B++){const $=new K(new ft(.76,1.9,.42),R);$.position.set(-8.2+B*.84,.95,-3.22),$.castShadow=!0,$.receiveShadow=!0,n.add($)}const P=new K(new ce(21.5,1.05),new de({map:e.mistVista}));P.position.set(-.5,2.75,-3.52),n.add(P);const U=new K(new ft(22.5,.14,.14),M);U.position.set(-.5,3.28,-3.48);const O=new K(new ft(22.5,.12,.14),M);O.position.set(-.5,2.22,-3.48),n.add(U,O);for(let B=-10.5;B<=9.5;B+=2.5){const $=new K(new ft(.1,1.08,.12),M);$.position.set(B,2.75,-3.47),n.add($)}const X=new Ee(14213097,1.95,18,1.4);X.position.set(-.2,3.2,.5),n.add(X)}if(r){const R=new Bt({color:16777215,emissive:new bt(14479615),emissiveIntensity:1.5}),P=new K(new ft(5.8,.06,.18),R);P.position.set(0,2.32,-3.78),n.add(P);const U=new K(new ce(12,6),new Bt({map:e.graphiteFloor,color:4738648,roughness:.88}));U.rotation.x=-Math.PI/2,U.position.set(0,.008,6.8),n.add(U)}if(i.actId==="act4a"){const R=new K(new ce(10,5.8),new de({map:e.mistVista}));R.position.set(0,2.2,-8.2),n.add(R);const P=new K(new ce(3.8,5.6),new de({map:Na(),color:12240600,transparent:!0,opacity:.36,blending:Ae,depthWrite:!1}));P.rotation.x=-Math.PI/2,P.position.set(0,.018,-4.6),n.add(P);const U=new Ee(14476528,2.8,15,1.4);U.position.set(0,2.8,-5.4),n.add(U);const O=new Ee(13160668,1.85,14,1.45);O.position.set(-1.5,2.8,1),n.add(O)}if(i.actId==="act4b"){const R=new Ee(13818598,2.2,18,1.4);R.position.set(-2,4.2,.2),n.add(R);const P=new Ee(14476528,3,17,1.3);P.position.set(-.6,3.4,-10.5),n.add(P)}for(const R of i.guides){const P=(R.to.x-R.from.x)*s,U=(R.to.y-R.from.y)*s,O=Math.hypot(P,U);if(O<.05)continue;const X=new ce(O,R.color==="warm"?.055:.045);X.rotateX(-Math.PI/2);const B=new de({color:R.color==="warm"?16242056:11847388,transparent:!0,opacity:(R.opacity??.3)*.72,depthWrite:!1}),$=new K(X,B);$.position.set((R.from.x+R.to.x)*.5*s,.015,(R.from.y+R.to.y)*.5*s),$.rotation.y=-Math.atan2(U,P),n.add($),c.push($)}let C=null;if(i.dynamicDoor&&(C=d0(i.dynamicDoor,s,e),n.add(C.group)),i.epilogueFarDoor){const R=i.epilogueFarDoor,P=new ee;P.position.set(R.x*s,0,R.y*s);const U=R.width*s,O=4.25,X=new Bt({color:9081764,roughness:.52}),B=new Bt({map:e.plasterWall,color:3554632,roughness:.64,metalness:.16}),$=new K(new ft(U+.68,.42,.58),X);$.position.set(0,O+.18,0),P.add($);const tt=new K(new ft(.34,O,.54),X);tt.position.set(-U/2-.17,O/2,0),P.add(tt);const st=new K(new ft(.34,O,.54),X);st.position.set(U/2+.17,O/2,0),P.add(st);const wt=new K(new ft(U,O,.28),B);wt.position.set(0,O/2,0),wt.castShadow=!0,wt.receiveShadow=!0,P.add(wt);const Ot=new K(new ft(.05,O-.14,.33),new de({color:7766162,transparent:!0,opacity:.55}));Ot.position.set(0,O/2,.01),P.add(Ot);const Y=new K(new ft(U+.72,.07,.6),new de({color:14476528,transparent:!0,opacity:.88}));Y.position.set(0,O+.4,.04),P.add(Y);const et=new Ee(14476528,3.8,14.5,1.35);et.position.set(0,2.8,3.4),P.add(et),n.add(P)}const w=new Map;for(const R of i.boxes){const P=f0(R,s);n.add(P.group),n.add(P.trailLine),n.add(P.dropMarker),w.set(R.id,P)}const E=new Map;for(const R of i.nodes){const P=p0(R,s);n.add(P.group),E.set(R.id,P)}const I=130,S=new Float32Array(I*3);for(let R=0;R<I;R++)S[R*3]=(i.bounds.x+Math.random()*i.bounds.w)*s,S[R*3+1]=.25+Math.random()*2.6,S[R*3+2]=(i.bounds.y+Math.random()*i.bounds.h)*s;const x=new ae;x.setAttribute("position",new Ie(S,3));const L=new jl({color:14541804,map:a0(),size:.085,transparent:!0,opacity:r?.14:.26,alphaTest:.01,blending:Ae,depthWrite:!1}),N=new Tm(x,L);return n.add(N),{root:n,dustPoints:N,curtains:o,sunbeamMats:l,guideMeshes:c,dynamicDoor:C,boxVisuals:w,nodeVisuals:E}}function h0(i,t,e,n,s,r,a,o,l,c){const h=i.rect.w*t,u=i.rect.h*t,p=Math.max(3.1,i.height+.4),d=(i.rect.x+i.rect.w/2)*t,m=(i.rect.y+i.rect.h/2)*t,_=new K(new ft(h,.95,u),n);_.position.set(d,.475,m),_.castShadow=!1,_.receiveShadow=!0,e.add(_);const g=new K(new ft(h+.08,.06,u+.06),new Bt({color:10923708,roughness:.56}));g.position.set(d,.98,m),e.add(g);const f=Math.max(.35,p-2.75),v=new K(new ft(h,f,u),n);v.position.set(d,2.75+f/2,m),v.castShadow=!1,e.add(v);const y=Math.max(2,Math.floor(u/2.4)),M=u/y,C=i.rect.y*t,w=new Bt({color:14476012,roughness:.9,transparent:!0,opacity:.44,side:_e}),E=o0(),I=new de({map:E,transparent:!0,opacity:.48,blending:Ae,depthWrite:!1});for(let x=0;x<=y;x++){const L=C+x*M,N=new K(new ft(h*.72,1.82,.09),s);if(N.position.set(d,1.88,L),N.castShadow=!0,e.add(N),x<y){const R=new K(new ce(.52,1.72,2,4),w);if(R.position.set(d+h/2+.07,1.86,L+.3),R.rotation.y=Math.PI/2,R.userData.phase=x*1.3,e.add(R),a.push(R),x%2===0){const P=i0(l,c);o.push(P);const U=new K(new ce(1.85,5.2),P);U.position.set(d+h/2+2.1,1.32,L+M*.5),U.rotation.order="YXZ",U.rotation.y=Math.PI/2,U.rotation.x=-Math.PI*.34,e.add(U);const O=new K(new ce(4.4,Math.min(2.5,M*.9)),I);O.rotation.x=-Math.PI/2,O.position.set(d+h/2+2.35,.016,L+M*.52),e.add(O)}}}const S=new K(new ce(u,4.4),new de({map:r}));S.position.set(d-h/2-1.3,2.2,m),S.rotation.y=Math.PI/2,e.add(S)}function u0(i,t,e,n){const s=i.rect.w*t,r=i.rect.h*t,a=n.cutawayHeight??i.height,o=(i.rect.x+i.rect.w/2)*t,l=(i.rect.y+i.rect.h/2)*t;if(i.kind==="wall"||i.kind==="window_wall"||i.kind==="pillar"){const c=new K(new ft(s,a,r),n.wallMat);c.position.set(o,a/2,l),c.castShadow=!n.cutawayHeight,c.receiveShadow=!0,e.add(c);const h=new K(new ft(s+.035,.065,r+.035),n.wallCapMat);if(h.position.set(o,a+.032,l),h.receiveShadow=!0,e.add(h),!n.cutawayHeight&&!n.isCold){const u=new K(new ft(s+.04,.13,r+.04),n.darkMetalMat);u.position.set(o,.065,l),e.add(u)}}else if(i.kind==="desk"||i.kind==="table"||i.kind==="bench"){const h=i.accent==="cold"?new Bt({color:15791868,roughness:.36,metalness:.1}):n.woodMat,u=new K(new ft(s,.075,r),h);if(u.position.set(o,a-.075/2,l),u.castShadow=!0,u.receiveShadow=!0,e.add(u),i.blocksGaze&&!n.isCold){const g=new K(new ft(s+.025,.02,r+.025),n.wallCapMat);g.position.set(o,a+.008,l),e.add(g)}const p=a-.075,d=new ft(.055,p,.055),m=s/2-.09,_=r/2-.09;for(const[g,f]of[[-m,-_],[m,-_],[-m,_],[m,_]]){const v=new K(d,n.darkMetalMat);v.position.set(o+g,p/2,l+f),v.castShadow=!0,e.add(v)}if(i.kind==="desk"&&!n.isCold&&s>1.4){const g=[-s*.24,s*.24];for(const f of g){const v=new K(new ft(.4,.04,.38),n.woodMat);v.position.set(o+f,.44,l+r/2+.2),v.castShadow=!0,e.add(v);const y=new K(new ft(.4,.36,.04),n.woodMat);y.position.set(o+f,.64,l+r/2+.37),y.castShadow=!0,e.add(y)}}}else if(i.kind==="podium"){const c=new K(new ft(s,a,r),n.woodMat);c.position.set(o,a/2,l),c.castShadow=!0,c.receiveShadow=!0,e.add(c);const h=new K(new ft(s+.02,.03,r+.02),n.wallCapMat);h.position.set(o,a+.015,l),e.add(h)}else if(i.kind==="terminal"){const c=new K(new ft(s,a*.65,r),n.darkMetalMat);c.position.set(o,a*.325,l),c.castShadow=!0,e.add(c);const h=i.accent==="cold"?14085119:14542322,u=new K(new ft(s*.84,a*.34,.06),new Bt({color:h,emissive:new bt(h),emissiveIntensity:i.accent==="cold"?1.55:1.15}));u.position.set(o,a*.84,l),e.add(u)}else if(i.kind==="stair_railing"){const c=new K(new ft(s,.07,r),n.wallCapMat);c.position.set(o,a,l),c.castShadow=!0,e.add(c);const h=new K(new ft(s,a-.07,.04),new Bt({color:11187396,transparent:!0,opacity:.28,roughness:.2}));h.position.set(o,(a-.07)/2,l),e.add(h)}}function d0(i,t,e){const n=new ee;n.position.set(i.x*t,0,i.y*t);const s=i.width*t,r=i.kind==="finale_monument"?3.85:i.kind==="cold_closing"?2.22:2.7,a=new Bt({color:i.kind==="cold_closing"?10135736:7239300,roughness:.58,metalness:.18});if(i.kind==="narrowing_opportunity"){const S=new Bt({map:e.monolithSlate,color:4080720,roughness:.68}),x=s*.5,L=new K(new ft(.24,r,x),S);L.position.set(0,r/2,-s*.5),L.castShadow=!0,n.add(L);const N=new K(new ft(.24,r,x),S);N.position.set(0,r/2,s*.5),N.castShadow=!0,n.add(N);const R=new K(new ce(s*.96,r*.96),new de({color:16768916}));R.rotation.y=-Math.PI/2,R.position.set(.08,r*.48,0),n.add(R);const P=new K(new ce(9.2,s*1.75),new de({map:l0(),transparent:!0,opacity:.94,depthWrite:!1,blending:Ae}));P.rotation.x=-Math.PI/2,P.position.set(-4.6,.025,0),n.add(P);const U=new Ee(16765565,4.2,11.5,1.5);U.position.set(-.7,1.6,0),n.add(U);const O=new K(new ft(.44,.32,s+.44),a);return O.position.set(0,r+.15,0),n.add(O),{kind:i.kind,group:n,leafA:L,leafB:N,slitGlow:P,slitLight:U,baseWidthM:s}}if(i.kind==="cold_closing"){const S=new Bt({color:8095896,roughness:.46,metalness:.3}),x=new Bt({color:13361397,emissive:new bt(10269900),emissiveIntensity:.16,roughness:.25,transparent:!0,opacity:.62}),L=s*.52,N=U=>{const O=new ee;O.position.set(U,0,0);const X=new K(new ft(L,.95,.16),S);X.position.y=.475;const B=new K(new ft(L,.22,.16),S);B.position.y=r-.11;const $=r-1.17,tt=.95+$/2,st=new K(new ft(.12,$,.16),S);st.position.set(-L/2+.06,tt,0);const wt=new K(new ft(.12,$,.16),S);wt.position.set(L/2-.06,tt,0);const Ot=new K(new ft(L-.24,$,.05),x);return Ot.position.y=tt,O.add(X,B,st,wt,Ot),O},R=N(-s*.4),P=N(s*.4);return n.add(R,P),{kind:i.kind,group:n,leafA:R,leafB:P,baseWidthM:s}}const o=new Bt({color:7502472,roughness:.56,metalness:.16}),l=new K(new ft(.36,r+.25,.62),o);l.position.set(-s/2-.18,(r+.25)/2,0),l.castShadow=!0,n.add(l);const c=new K(new ft(.36,r+.25,.62),o);c.position.set(s/2+.18,(r+.25)/2,0),c.castShadow=!0,n.add(c);const h=new K(new ft(s+.76,.42,.68),o);h.position.set(0,r+.22,0),h.castShadow=!0,n.add(h);const u=new K(new ft(s+.82,.06,.72),new Bt({color:12371154,roughness:.48}));u.position.set(0,r+.45,0),n.add(u);const p=new ee;p.position.set(-s/2,0,0),n.add(p);const d=e.monolithSlate.clone();d.needsUpdate=!0,d.repeat.set(1.2,1.8);const m=new Bt({map:d,color:4607322,roughness:.72,metalness:.12}),_=new K(new ft(s,r,.26),m);_.position.set(s/2,r/2,0),_.castShadow=!0,_.receiveShadow=!0,p.add(_);const g=new Bt({color:2896187,roughness:.66,metalness:.18});for(const S of[1.05,2.72]){const x=new K(new ft(s*.76,1.28,.03),g);x.position.set(s/2,S,.13),p.add(x)}const f=new K(new ft(.055,.48,.11),new Bt({color:10134192,roughness:.36,metalness:.65}));f.position.set(s-.22,1.38,.17),p.add(f);const v=new Ee(13687014,2.5,9.5,1.45);v.position.set(0,3.3,2.5),n.add(v);const y=new de({map:Na(),color:16770216,transparent:!0,opacity:0,blending:Ae,depthWrite:!1}),M=new K(new ce(s*1.18,1.15),y);M.rotation.x=-Math.PI/2,M.position.set(0,.024,.56),n.add(M);const C=[{points:[[.24,.28],[.38,.64],[.33,.98],[.56,1.38],[.52,1.66],[.78,1.98]],branch:[[.33,.98],[.58,1.08],[.72,1.24]]},{points:[[.94,.12],[1.2,.54],[.98,.92],[.82,1.32],[1.38,1.76],[1.12,2.26],[1.02,2.76],[1.44,3.18],[1.32,3.58]],branch:[[1.38,1.76],[1.7,2.04],[1.96,1.92],[2.12,2.18]],crooked:!0},{points:[[1.98,.36],[1.74,.78],[1.8,1.08],[1.54,1.48],[1.46,1.88],[1.18,2.26]],branch:[[1.8,1.08],[2.04,1.32],[2.12,1.54]]},{points:[[.22,3.22],[.5,2.94],[.46,2.66],[.84,2.42],[1.02,2.22],[1.2,2.02]],branch:[[.46,2.66],[.36,2.34],[.52,2.08]]},{points:[[1.2,3.7],[1.06,3.28],[1.18,2.86],[1.04,2.42],[1.24,1.96],[1.08,1.38],[1.2,.84]]},{points:[[2.16,2.54],[1.94,2.36],[1.84,2.16],[1.62,2.44],[1.54,2.72],[1.34,3.02]],branch:[[1.84,2.16],[2.02,1.86],[1.96,1.62]]},{points:[[1.52,.14],[1.36,.54],[1.48,.88],[1.6,1.18],[1.34,1.58]]},{points:[[2.14,3.52],[1.86,3.28],[1.76,3.02],[1.5,2.78],[1.24,2.48]]},{points:[[.14,1.92],[.42,1.78],[.64,1.94],[.84,1.82],[1.08,1.86]]}],w=s/2.33,E=C.map(S=>{const x=new ee;x.visible=!1;const L=[],N=new Bt({color:16775398,emissive:new bt(S.crooked?16756280:16770204),emissiveIntensity:0,roughness:.18,transparent:!0,opacity:0});L.push(N);const R=(U,O)=>{const X=U.length-1;for(let B=0;B<X;B++){const $=new D(U[B][0]*w,U[B][1],.148),tt=new D(U[B+1][0]*w,U[B+1][1],.148),st=B/X,wt=(B+1)/X,Ot=Math.max(.28,Math.sin(st*Math.PI))*O,Y=Math.max(.24,Math.sin(wt*Math.PI))*O,et=new D().subVectors(tt,$),_t=et.length(),ot=new D().addVectors($,tt).multiplyScalar(.5),Tt=new K(new je(Y,Ot,_t+.012,6,1),N);Tt.position.copy(ot),Tt.quaternion.setFromUnitVectors(new D(0,1,0),et.normalize()),x.add(Tt)}},P=S.crooked?.024:.0115;return R(S.points,P),S.branch&&R(S.branch,P*.58),p.add(x),{group:x,materials:L,isCrookedSlot:!!S.crooked}}),I=new Ee(16768150,0,11.5,1.5);return I.position.set(0,1.9,-.6),n.add(I),{kind:i.kind,group:n,leafA:p,slitLight:I,bottomCrackGlow:y,crackGroups:E,baseWidthM:s}}function f0(i,t){const e=new ee;e.position.set(i.pos.x*t,0,i.pos.y*t);const n=i.heavy?.62:.44,s=n*.84,r=n*.92,a=new K(new ft(n,s,r),new Bt({color:10136256,emissive:new bt(5794690),emissiveIntensity:.22,roughness:.68,metalness:.08}));a.position.y=s/2,a.castShadow=!0,a.receiveShadow=!0,e.add(a);const o=new ec(new ft(n+.04,s+.04,r+.04)),l=new Is({color:15134972,dashSize:.09,gapSize:.06,transparent:!0,opacity:.92}),c=new Kl(o,l);c.position.y=s/2,c.computeLineDistances(),e.add(c);const h=[],u=i.heavy?.72:.54;for(let E=0;E<=36;E++){const I=E/36*Math.PI*2;h.push(new D(Math.cos(I)*u,.026,Math.sin(I)*u))}const p=new ae().setFromPoints(h),d=new Is({color:13952247,dashSize:.14,gapSize:.09,transparent:!0,opacity:.88}),m=new bm(p,d);m.computeLineDistances(),e.add(m);const _=[new D(i.homePos.x*t,.022,i.homePos.y*t),new D(i.dropTarget.x*t,.022,i.dropTarget.y*t)],g=new ae().setFromPoints(_),f=new Is({color:11059934,dashSize:.22,gapSize:.16,transparent:!0,opacity:.62}),v=new Hs(g,f);v.computeLineDistances();const y=new ee;y.position.set(i.dropTarget.x*t,.02,i.dropTarget.y*t);const M=new K(new Ws(.46,.62,28),new de({color:12112620,side:_e,transparent:!0,opacity:.68,depthWrite:!1}));M.rotation.x=-Math.PI/2,y.add(M);const C=new de({color:10798312,transparent:!0,opacity:.1,side:_e,blending:Ae,depthWrite:!1}),w=new K(new je(.36,.52,1.95,20,1,!0),C);return w.position.y=.96,y.add(w),{id:i.id,group:e,dashedRing:m,wireMat:l,trailLine:v,dropMarker:y,dropBeaconMat:C}}function p0(i,t){const e=new ee;e.position.set(i.pos.x*t,0,i.pos.y*t);const n=i.kind==="act_exit_door",s=i.kind==="act2_stage_zone"||i.kind==="act1_call_zone",r=i.kind==="tutorial_lamp",a=s?1.02:n?.72:.68,o=new de({color:s?15414332:16241798,side:_e,transparent:!0,opacity:i.active?.52:0,depthWrite:!1}),l=new K(new Ws(a-.055,a,36),o);l.rotation.x=-Math.PI/2,l.position.y=.024,e.add(l);const c=new Bt({color:r?16772290:15460058,emissive:new bt(s?13904948:16239216),emissiveIntensity:i.active?r?.68:.85:0,roughness:.32});let h,u,p;if(r){const d=new Bt({color:5396580,roughness:.46,metalness:.45}),m=new K(new je(.2,.26,.06,16),d);m.position.y=.03;const _=new K(new je(.028,.034,1.32,10),d);_.position.y=.7,_.castShadow=!0;const g=new K(new je(.2,.35,.36,16),c);g.position.y=1.45,g.castShadow=!0,e.add(m,_,g),h=new Ee(16765565,1.1,10,1.5),h.position.set(0,1.55,0),e.add(h)}else if(i.kind==="act1_opt"||i.kind==="act2_opt"){const d=new K(new je(.24,.28,.72,14),new Bt({color:3883084,roughness:.7}));d.position.y=.36,d.castShadow=!0;const m=new K(new ft(.32,.045,.24),c);m.position.y=.745,e.add(d,m)}else if(n){const d=new ee,m=i.id==="act4a_exit";m?(d.rotation.y=-Math.PI/2,d.position.x=.55):d.position.z=-.22;const _=1.32,g=2.42,f=new Bt({color:7634058,roughness:.58}),v=new Bt({color:3751755,roughness:.7}),y=new K(new ft(.14,g+.14,.28),f);y.position.set(-_/2-.07,(g+.14)/2,0);const M=new K(new ft(.14,g+.14,.28),f);M.position.set(_/2+.07,(g+.14)/2,0);const C=new K(new ft(_+.28,.16,.3),f);C.position.set(0,g+.08,0),d.add(y,M,C);const w=new K(new ce(_,g),c);w.position.set(0,g/2,-.06),d.add(w),u=new ee,u.position.set(-_/2,0,.04);const E=new K(new ft(_,g,.09),v);E.position.set(_/2,g/2,0),E.castShadow=!0;const I=new K(new pn(.045,10,10),new Bt({color:12765396,roughness:.35,metalness:.65}));I.position.set(_-.14,1.05,.07),u.add(E,I),d.add(u),p=new de({map:Na(),color:16769692,transparent:!0,opacity:i.active?.78:0,blending:Ae,depthWrite:!1});const S=new K(new ce(_*1.5,2.8),p);S.rotation.x=-Math.PI/2,S.position.set(0,.026,1.4),d.add(S),e.add(d),h=new Ee(16767628,i.active?2.8:0,8,1.5),h.position.set(0,1.4,m?0:.65),e.add(h)}return{id:i.id,group:e,ringMesh:l,ringMat:o,coreMat:c,pointLight:h,doorPivot:u,doorSpillMat:p}}class ul{group=new ee;bodyGroup=new ee;upperBody=new ee;headGroup=new ee;leftLegPivot=new ee;rightLegPivot=new ee;leftArmPivot=new ee;rightArmPivot=new ee;fadeMaterials=[];chestOrb=null;chestMat=null;chestLight=null;ripplePlane=null;rippleMat=null;chargeArcMat=null;burstWaveMat=null;chargeMotes=[];alertGlint=null;carriedBoxGroup=null;walkCycle=0;currentScale=1;constructor(t,e={}){this.group.add(this.bodyGroup);const s={player:{coat:3422532,pants:1645602,hair:1316379,skin:12370636,accent:5660011,height:1,hasBackpack:!0},ta:{coat:14344168,pants:2764344,hair:1579552,skin:13620703,accent:9344676,height:1.01,hasTote:!0},roommate:{coat:5002082,pants:2106412,hair:1513759,skin:11975878,accent:6844544,height:.97},captain:{coat:3949134,pants:1843239,hair:1382172,skin:11844292,accent:6055026,height:1.07},teacher:{coat:4475220,pants:2040361,hair:3027514,skin:12107464,accent:7239042,height:1.06},crowd:{coat:[2961723,3685704,4409686,3290946][Math.floor(Math.random()*4)],pants:1777189,hair:1447966,skin:11712706,accent:4870238,height:.97+(Math.random()-.5)*.05}}[t],r=s.height,a=(R,P=.82)=>{const U=new Bt({color:R,roughness:P,metalness:.04,transparent:!0,opacity:1});return this.fadeMaterials.push(U),U},o=a(s.coat,.82),l=a(s.accent,.86),c=a(s.pants,.88),h=a(1119e3,.72),u=a(s.skin,.72),p=a(s.hair,.78),d=.76*r;this.leftLegPivot.position.set(-.095,d,0),this.rightLegPivot.position.set(.095,d,0),this.bodyGroup.add(this.leftLegPivot,this.rightLegPivot);const m=new Bi(.068,.52*r,6,10),_=new ft(.11,.08,.21);for(const R of[this.leftLegPivot,this.rightLegPivot]){const P=new K(m,c);P.position.y=-.34*r,P.castShadow=!0,R.add(P);const U=new K(_,h);U.position.set(0,-.71*r,.04),U.castShadow=!0,R.add(U)}this.upperBody.position.set(0,d,0),this.bodyGroup.add(this.upperBody);const g=new je(.175,.205,.62*r,14),f=new K(g,o);f.position.y=.31*r,f.castShadow=!0,f.receiveShadow=!0,this.upperBody.add(f);const v=new Bi(.105,.28,6,10);v.rotateZ(Math.PI/2);const y=new K(v,o);y.position.y=.56*r,y.castShadow=!0,this.upperBody.add(y);const M=new Ua(.125,.048,8,16);M.rotateX(Math.PI/2);const C=new K(M,l);if(C.position.set(0,.63*r,-.02),C.castShadow=!0,this.upperBody.add(C),s.hasBackpack){const R=new K(new ft(.28,.36*r,.14),l);R.position.set(0,.34*r,-.2),R.castShadow=!0,this.upperBody.add(R)}if(s.hasTote){const R=new K(new ft(.08,.32*r,.26),l);R.position.set(.23,.14*r,.02),R.castShadow=!0,this.upperBody.add(R)}const w=.56*r;this.leftArmPivot.position.set(-.23,w,0),this.rightArmPivot.position.set(.23,w,0),this.upperBody.add(this.leftArmPivot,this.rightArmPivot);const E=new Bi(.056,.42*r,6,10),I=new pn(.048,10,8);for(const R of[this.leftArmPivot,this.rightArmPivot]){const P=new K(E,o);P.position.y=-.24*r,P.castShadow=!0,R.add(P);const U=new K(I,u);U.position.y=-.49*r,R.add(U)}this.headGroup.position.set(0,.66*r,0),this.upperBody.add(this.headGroup);const S=new K(new je(.058,.068,.11,10),u);S.position.y=.05,this.headGroup.add(S);const x=new K(new pn(.145,16,14),u);x.position.y=.2,x.scale.set(.95,1.06,.98),x.castShadow=!0,this.headGroup.add(x);const L=new K(new pn(.156,16,14,0,Math.PI*2,0,Math.PI*.64),p);if(L.position.set(0,.22,-.015),L.rotation.x=-.18,L.castShadow=!0,this.headGroup.add(L),t==="ta"){const R=new K(new je(.135,.15,.19,12,1,!1,Math.PI*.55,Math.PI*.9),p);R.position.set(0,.12,-.025),this.headGroup.add(R)}const N=new K(new La(.36,20),new de({color:329224,transparent:!0,opacity:.44,depthWrite:!1}));if(N.rotation.x=-Math.PI/2,N.position.y=.015,this.group.add(N),(t==="player"||e.cuppingLight)&&(this.chestMat=new Bt({color:16774356,emissive:new bt(16763492),emissiveIntensity:t==="player"?2.8:1.35,roughness:.18}),this.chestOrb=new K(new pn(t==="player"?.092:.062,14,12),this.chestMat),this.chestOrb.position.set(0,.38*r,.24),this.upperBody.add(this.chestOrb),this.chestLight=new Ee(16765562,t==="player"?3.2:1.25,7.6,1.65),this.chestLight.position.set(0,.52*r,.22),this.upperBody.add(this.chestLight)),t==="player"){this.rippleMat=t0();const R=new ce(4.84,4.84);R.rotateX(-Math.PI/2),this.ripplePlane=new K(R,this.rippleMat),this.ripplePlane.position.y=.036,this.group.add(this.ripplePlane),this.chargeArcMat=e0();const P=new ce(1.85,1.85);P.rotateX(-Math.PI/2);const U=new K(P,this.chargeArcMat);U.position.y=.052,this.group.add(U),this.burstWaveMat=n0();const O=new ce(4.84,4.84);O.rotateX(-Math.PI/2);const X=new K(O,this.burstWaveMat);X.position.y=.064,this.group.add(X);const B=new pn(.034,6,6),$=new de({color:16772020,transparent:!0,opacity:.92,blending:Ae,depthWrite:!1});for(let tt=0;tt<18;tt++){const st=new K(B,$);st.visible=!1,st.userData={angle:tt/18*Math.PI*2,phase:tt*.37%1,heightOff:.35+tt%5*.24},this.group.add(st),this.chargeMotes.push(st)}}if(t==="crowd"||t==="teacher"||t==="roommate"){const R=new Ia(.105,0),P=new de({color:16723512,transparent:!0,opacity:.95});this.alertGlint=new K(R,P),this.alertGlint.position.set(0,2.02*r,0),this.alertGlint.scale.set(.8,1.5,.8),this.alertGlint.visible=!1,this.group.add(this.alertGlint)}if(t==="player"||t==="roommate"){this.carriedBoxGroup=new ee;const R=new K(new ft(.42,.34,.36),new Bt({color:10136256,roughness:.72}));R.castShadow=!0;const P=new Kl(new ec(new ft(.44,.36,.38)),new Is({color:15134972,dashSize:.07,gapSize:.05}));P.computeLineDistances(),this.carriedBoxGroup.add(R,P),this.carriedBoxGroup.position.set(0,.28*r,.39),this.carriedBoxGroup.visible=!1,this.upperBody.add(this.carriedBoxGroup)}if(e.holdingPhone){const R=new K(new ft(.11,.02,.18),new Bt({color:15266044,emissive:new bt(12112117),emissiveIntensity:1.65,roughness:.22}));R.position.set(0,.32*r,.34),R.rotation.x=.42,this.upperBody.add(R);const P=new Ee(13163768,1.05,2.8,1.8);P.position.set(0,.48*r,.38),this.upperBody.add(P),this.leftArmPivot.rotation.set(-.78,0,.22),this.rightArmPivot.rotation.set(-.78,0,-.22),this.headGroup.rotation.x=.38}e.cuppingLight&&(this.leftArmPivot.rotation.set(-.85,0,.32),this.rightArmPivot.rotation.set(-.85,0,-.32),this.headGroup.rotation.x=.32)}updatePlayer(t){this.group.position.set(t.x,0,t.z);let e=Math.PI/2-t.facing;t.squeezingGap&&(e+=Math.PI*.42),this.bodyGroup.rotation.y=e;const n=t.speed>10;n&&(this.walkCycle+=t.dt*(t.squeezingGap?4.4:Math.min(10.5,t.speed*.044)));const s=n?Math.sin(this.walkCycle)*(t.squeezingGap?.2:.46):0,r=n?Math.abs(Math.sin(this.walkCycle))*(t.stealthed?.018:.045):0;this.leftLegPivot.rotation.x=s,this.rightLegPivot.rotation.x=-s;const a=t.stealthed&&t.taStutterFlash<.4?1:0,o=a?.48:1;for(const f of this.fadeMaterials)f.opacity+=(o-f.opacity)*Math.min(1,t.dt*12);const l=a?.92:1;this.currentScale+=(l-this.currentScale)*Math.min(1,t.dt*10),this.bodyGroup.scale.set(this.currentScale,a?.9:1,this.currentScale);const c=a?.3:t.carryingBox?t.carryingHeavy?.15:.07:t.lightCharge>.05?-.07*t.lightCharge:.02*Math.sin(t.time*1.8);this.upperBody.rotation.x+=(c-this.upperBody.rotation.x)*Math.min(1,t.dt*10);const h=a?.46:t.lightCharge>.08?-.15*t.lightCharge:.04;this.headGroup.rotation.x+=(h-this.headGroup.rotation.x)*Math.min(1,t.dt*10);let u=0;if(t.glanceWorldAngle!==void 0&&t.glanceWorldAngle!==null){let v=Math.PI/2-t.glanceWorldAngle-e;for(;v>Math.PI;)v-=Math.PI*2;for(;v<-Math.PI;)v+=Math.PI*2;u=Math.max(-.85,Math.min(.85,v*.75))}if(this.headGroup.rotation.y+=(u-this.headGroup.rotation.y)*Math.min(1,t.dt*6),t.carryingBox)this.leftArmPivot.rotation.set(-.92,0,.18),this.rightArmPivot.rotation.set(-.92,0,-.18);else if(t.lightCharge>.04||t.sputterPhase==="rising"||t.sputterPhase==="crackling"){const f=.56+t.lightCharge*.42;this.leftArmPivot.rotation.set(-f,0,.34),this.rightArmPivot.rotation.set(-f,0,-.34)}else a?(this.leftArmPivot.rotation.set(-.24-s*.22,0,.22),this.rightArmPivot.rotation.set(-.24+s*.22,0,-.22)):(this.leftArmPivot.rotation.set(-s*.65,0,.06),this.rightArmPivot.rotation.set(s*.65,0,-.06));const p=(t.gazeCount>0&&!t.stealthed?.013:0)+(t.lightCharge>.05&&t.gazeCount>0?.022*t.lightCharge:0)+(t.sputterPhase==="crackling"?.03:t.sputterPhase==="rising"?.016:0),d=p>0?(Math.random()-.5)*p*2:0,m=p>0?(Math.random()-.5)*p*2:0,_=t.squeezingGap&&n?Math.sin(this.walkCycle*1.5)*.07:0;if(this.bodyGroup.rotation.z=_,this.bodyGroup.position.set(d,r,m),this.carriedBoxGroup){this.carriedBoxGroup.visible=t.carryingBox;const f=t.carryingHeavy?1.24:.84;this.carriedBoxGroup.scale.setScalar(f)}if(this.chestOrb&&this.chestMat&&this.chestLight){const f=t.sputterPhase==="crackling"?Math.sin(t.time*58)>0?1.15:.08:t.sputterPhase==="extinguished"?.1:1,v=(t.lightPower*(a?.18:1)+t.lightCharge*1.1+t.burstFlash*1.5+t.taLeakPulse*.65)*f,y=Math.max(.26,.38+t.lightPower*.58+t.lightCharge*.68);this.chestOrb.scale.setScalar(y),this.chestMat.emissiveIntensity=Math.max(.18,v*2.8),this.chestLight.intensity=Math.max(.18,v*3.4),this.chestLight.distance=3.8+t.lightPower*4.2+t.lightCharge*3.4+t.burstFlash*4.4}this.rippleMat&&(this.rippleMat.uniforms.uTime.value=t.time,this.rippleMat.uniforms.uPower.value=t.lightPower,this.rippleMat.uniforms.uCharge.value=t.lightCharge,this.rippleMat.uniforms.uBurst.value=t.burstFlash,this.rippleMat.uniforms.uLeak.value=t.taLeakPulse,this.rippleMat.uniforms.uStealthed.value=a,this.rippleMat.uniforms.uSputter.value=t.sputterPhase==="crackling"?1:0,this.rippleMat.uniforms.uColorblind.value=t.colorblind?1:0),this.chargeArcMat&&(this.chargeArcMat.uniforms.uTime.value=t.time,this.chargeArcMat.uniforms.uCharge.value=t.lightCharge,this.chargeArcMat.uniforms.uGazeCount.value=t.gazeCount,this.chargeArcMat.uniforms.uExposure.value=t.exposureFrac,this.chargeArcMat.uniforms.uStealthed.value=a,this.chargeArcMat.uniforms.uStealthDeflect.value=t.stealthDeflect,this.chargeArcMat.uniforms.uSputter.value=t.sputterPhase==="crackling"?1:0),this.burstWaveMat&&(this.burstWaveMat.uniforms.uBurst.value=t.burstFlash);const g=t.lightCharge>.03;for(const f of this.chargeMotes){if(f.visible=g,!g)continue;const v=f.userData.angle,y=f.userData.phase,M=f.userData.heightOff,C=t.gazeCount>=2,w=C?-2.4:1.35+t.lightCharge*1.4,E=((y+t.time*w)%1+1)%1,I=C?.25+E*1.35:1.45*(1-E)+.16,S=v+t.time*(C?3.2:1.45)+E*1.1,x=1.05+(M-.85)*(1-E*.72);f.position.set(Math.cos(S)*I,x,Math.sin(S)*I);const L=.5+Math.sin(E*Math.PI)*(.65+t.lightCharge*.55);f.scale.setScalar(L)}}updateNPC(t){if(this.group.visible=!t.hidden,!t.hidden){if(this.group.position.set(t.x,0,t.z),this.bodyGroup.rotation.y=Math.PI/2-t.facing,this.alertGlint&&(this.alertGlint.visible=!!t.snappedToPlayer,t.snappedToPlayer)){this.alertGlint.rotation.y=t.time*5.4;const e=.92+.24*Math.sin(t.time*16);this.alertGlint.scale.set(.8*e,1.5*e,.8*e)}if(t.walking){this.walkCycle+=(t.dt??.016)*5.8;const e=Math.sin(this.walkCycle)*.36;this.leftLegPivot.rotation.x=e,this.rightLegPivot.rotation.x=-e,this.bodyGroup.position.y=Math.abs(Math.sin(this.walkCycle))*.032,t.holdingBox||(this.leftArmPivot.rotation.set(-e*.5,0,.06),this.rightArmPivot.rotation.set(e*.5,0,-.06))}else this.leftLegPivot.rotation.x*=.85,this.rightLegPivot.rotation.x*=.85,this.bodyGroup.position.y=0;if(t.holdingBox?(this.leftArmPivot.rotation.set(-.92,0,.18),this.rightArmPivot.rotation.set(-.92,0,-.18),this.headGroup.rotation.x=.28,this.upperBody.rotation.x=.14,this.carriedBoxGroup&&(this.carriedBoxGroup.visible=!0,this.carriedBoxGroup.scale.setScalar(1.18))):this.carriedBoxGroup&&(this.carriedBoxGroup.visible=!1),t.cuppingLight&&this.chestMat&&this.chestLight){const e=Math.sin(t.time*28)*.016;this.bodyGroup.position.x=e,this.upperBody.rotation.x=.22;const n=.65+.35*Math.sin(t.time*19);this.chestMat.emissiveIntensity=1.35*n,this.chestLight.intensity=1.25*n}}}}class m0{renderer;scene=new Sm;camera;composer;bloomPass;postPass;textures;ambientLight;keyLight;fillLight;worldGroup=new ee;arch=null;playerRig=null;npcRigs=new Map;coneMeshes=new Map;cameraTarget=new D(0,.85,0);currentCamOffset=new D(0,8.6,5.6);stealthTintSmooth=0;redVignetteSmooth=0;chargeTensionSmooth=0;coldGradeSmooth=0;hapticPulse=0;keyOffset=new D(-11,13,5);config;container;constructor(t,e){this.container=t,this.config=e,this.renderer=new ym({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(t.clientWidth||1280,t.clientHeight||720),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=_l,this.renderer.toneMapping=xl,this.renderer.toneMappingExposure=1.08,t.appendChild(this.renderer.domElement),this.scene.background=new bt(855828),this.scene.fog=new Ni(921621,.009);const n=(t.clientWidth||1280)/(t.clientHeight||720);this.camera=new Be(37,n,.2,110),this.camera.position.set(0,9.4,5.6),this.camera.lookAt(0,.85,0),this.ambientLight=new Hm(13818082,.88),this.scene.add(this.ambientLight),this.fillLight=new km(12897496,1908776,.84),this.scene.add(this.fillLight),this.keyLight=new Vm(15265527,1.95),this.keyLight.position.set(-11,13,5),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(2048,2048),this.keyLight.shadow.camera.near=2,this.keyLight.shadow.camera.far=52;const s=18;this.keyLight.shadow.camera.left=-s,this.keyLight.shadow.camera.right=s,this.keyLight.shadow.camera.top=s,this.keyLight.shadow.camera.bottom=-s,this.keyLight.shadow.bias=-45e-5,this.keyLight.shadow.radius=2.4,this.scene.add(this.keyLight),this.textures=r0(),this.scene.add(this.worldGroup),this.composer=new Km(this.renderer),this.composer.addPass(new jm(this.scene,this.camera)),this.bloomPass=new xi(new rt(t.clientWidth||1280,t.clientHeight||720),.32,.48,.74),this.composer.addPass(this.bloomPass),this.postPass=new rc(s0),this.composer.addPass(this.postPass)}resize(){const t=this.container.clientWidth||window.innerWidth,e=this.container.clientHeight||window.innerHeight;this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e),this.composer.setSize(t,e),this.bloomPass.setSize(t,e)}triggerHapticCornerPulse(t=1){this.hapticPulse=Math.max(this.hapticPulse,t)}snapCamera(t,e=.85,n){const s=1/this.config.PX_PER_METER;this.cameraTarget.set(t.x*s,e,t.y*s),n&&this.currentCamOffset.set(0,n.y,n.z),this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset),this.camera.lookAt(this.cameraTarget)}loadLevel(t,e){if(this.clearLevel(),t.coldTint>.6)this.scene.background=new bt(13490404),this.scene.fog=new Ni(13687783,.01),this.ambientLight.color.setHex(15266556),this.ambientLight.intensity=1.1,this.fillLight.color.setHex(15791868),this.fillLight.groundColor.setHex(10925252),this.fillLight.intensity=.78,this.keyLight.color.setHex(15595007),this.keyLight.intensity=1.15,this.keyOffset.set(-4,15,5),this.bloomPass.strength=.16,this.bloomPass.threshold=.82,this.renderer.toneMappingExposure=.96;else{const r=t.actId==="act4b";this.scene.background=new bt(790035),this.scene.fog=new Ni(855828,r?.008:.0095),this.ambientLight.color.setHex(14213097),this.ambientLight.intensity=r?1.06:1.18,this.fillLight.color.setHex(13621220),this.fillLight.groundColor.setHex(3093568),this.fillLight.intensity=1.02,this.keyLight.color.setHex(15397112),this.keyLight.intensity=r?1.92:2.12,this.keyOffset.set(-11,13.5,5.2),this.bloomPass.strength=.34,this.bloomPass.threshold=.72,this.renderer.toneMappingExposure=1.14}this.arch=c0(t,this.config.PX_PER_METER,this.textures),this.worldGroup.add(this.arch.root),this.playerRig=new ul("player"),this.worldGroup.add(this.playerRig.group);for(const r of t.npcs){if(!r.invisibleBody){const a=new ul(r.kind,{holdingPhone:r.holdingPhone,cuppingLight:r.cuppingLight});this.worldGroup.add(a.group),this.npcRigs.set(r.id,a)}if(r.cone){const a=Jm(),o=new ae,l=new K(o,a);l.position.y=.032,l.frustumCulled=!1,this.worldGroup.add(l);const c=Qm(),h=new ae,u=new K(h,c);u.frustumCulled=!1,this.worldGroup.add(u),this.coneMeshes.set(r.id,{mesh:l,material:a,geometry:o,volMesh:u,volMaterial:c,volGeometry:h})}}const s=1/this.config.PX_PER_METER;this.cameraTarget.set(e.x*s,.85,e.y*s),this.currentCamOffset.set(0,t.cameraOffset.y,t.cameraOffset.z),this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset),this.camera.lookAt(this.cameraTarget)}clearLevel(){for(const t of this.coneMeshes.values())t.geometry.dispose(),t.material.dispose(),t.volGeometry.dispose(),t.volMaterial.dispose();this.coneMeshes.clear(),this.npcRigs.clear(),this.playerRig=null,this.arch=null,this.scene.remove(this.worldGroup),this.worldGroup=new ee,this.scene.add(this.worldGroup)}projectWorldToScreen(t,e=1.96){const n=1/this.config.PX_PER_METER,s=new D(t.x*n,e,t.y*n);s.project(this.camera);const r=this.container.clientWidth||window.innerWidth,a=this.container.clientHeight||window.innerHeight;return{x:(s.x*.5+.5)*r,y:(-s.y*.5+.5)*a,visible:s.z<1&&s.x>=-1.15&&s.x<=1.15&&s.y>=-1.15&&s.y<=1.15}}renderFrame(t){const e=1/this.config.PX_PER_METER,{level:n,player:s,npcs:r,occluders:a,act3:o,act4:l,settings:c,time:h,dt:u}=t;if(this.playerRig){const x=n.boxes.find(R=>R.id===s.carryingBoxId),L=Math.min(1,s.exposureTimer/Math.max(.1,this.config.GAZE_EXPOSURE_STAGGER)),N=s.stealthed&&s.gazeCount>0?1:0;this.playerRig.updatePlayer({x:s.pos.x*e,z:s.pos.y*e,facing:s.facing,speed:Math.hypot(s.vel.x,s.vel.y),stealthed:s.stealthed,lightPower:s.lightPower,lightCharge:s.lightCharge,burstFlash:s.burstFlash,taLeakPulse:s.taLeakPulse,taStutterFlash:s.taStutterFlash,gazeCount:s.gazeCount,exposureFrac:L,stealthDeflect:N,sputterPhase:s.sputterPhase,carryingBox:!!x,carryingHeavy:!!x?.heavy,squeezingGap:s.squeezingGap,glanceWorldAngle:t.glanceWorldAngle,colorblind:c.colorblindDualChannel,time:h,dt:u})}for(const x of r){const L=this.npcRigs.get(x.id);if(L){const R=!!(x.walkingAway||x.patrolPath&&x.patrolPath.length>=2),P=x.id==="a3c_roommate_outside"||x.id==="roommate_npc"&&!!(n.boxes[0]&&n.boxes[0].state==="rejected");L.updateNPC({x:x.pos.x*e,z:x.pos.y*e,facing:x.facing,cuppingLight:x.cuppingLight,walking:R,holdingBox:P,snappedToPlayer:!!x.snappedToPlayer,time:h,dt:u,hidden:x.hidden})}const N=this.coneMeshes.get(x.id);if(N&&x.cone){const R=x.cone.active&&!x.hidden;if(N.mesh.visible=R,N.volMesh.visible=R,R){const P=yc(x.cone,a);this.updateConeGeometry(N.geometry,x.cone.origin,P,e),this.updateVolumetricConeGeometry(N.volGeometry,x.cone.origin,P,e,x.invisibleBody?2.15:1.36);let U=1;n.actId==="act4b"&&x.id!=="epilogue_far_gaze"&&(l.phase==="final_window"?U=.28:(l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor")&&(U=0));const O=N.material.uniforms;O.uTime.value=h,O.uOrigin.value.set(x.cone.origin.x*e,x.cone.origin.y*e),O.uRange.value=x.cone.range*e,O.uSnapped.value=x.snappedToPlayer?1:0,O.uIndifferent.value=x.cone.indifferent?1:0,O.uColorblind.value=c.colorblindDualChannel?1:0,O.uReduceFlash.value=c.reduceFlash?1:0,O.uOpacity.value=U;const X=N.volMaterial.uniforms;X.uTime.value=h,X.uSnapped.value=x.snappedToPlayer?1:0,X.uIndifferent.value=x.cone.indifferent?1:0,X.uOpacity.value=U}}}if(this.arch){const x=n.actId==="act4b"&&(l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"||l.phase==="credits");for(const P of this.arch.guideMeshes)P.visible=!x;for(const P of this.arch.curtains){const U=P.userData.phase||0;P.rotation.z=Math.sin(h*.95+U)*.055,P.rotation.x=Math.cos(h*.7+U)*.04}for(const P of this.arch.sunbeamMats)P.uniforms.uTime.value=h;const L=this.config.LIGHT_BURST_RADIUS;for(const P of n.boxes){const U=this.arch.boxVisuals.get(P.id);if(!U)continue;const O=P.state==="waiting";U.group.visible=O,U.trailLine.visible=O||P.state==="carried",U.group.position.set(P.pos.x*e,0,P.pos.y*e),U.dashedRing.rotation.y=h*.28;const B=O&&ge(s.pos,P.pos)<=L?s.lightCharge:0;U.dashedRing.scale.setScalar(1+B*.14),U.wireMat.color.setHex(B>.05?16770216:15134972),U.dropMarker.visible=O||P.state==="carried";const $=P.state==="carried"?.38+.14*Math.sin(h*4.2):.1;U.dropBeaconMat.opacity+=($-U.dropBeaconMat.opacity)*Math.min(1,u*7)}for(const P of n.nodes){const U=this.arch.nodeVisuals.get(P.id);if(!U)continue;const O=.8+.2*Math.sin(h*2.6),B=ge(s.pos,P.pos)<=Math.max(P.radius,L)&&s.lightCharge>.02?s.lightCharge:0;if(U.ringMesh.scale.setScalar(1+B*.18),U.ringMat.opacity=P.active&&!P.completed&&!x?Math.min(.95,.48*O+B*.45):0,P.kind==="tutorial_lamp"){const $=P.completed?3.1:.68+.22*O+B*1.4;if(U.coreMat.emissiveIntensity+=($-U.coreMat.emissiveIntensity)*Math.min(1,u*6),U.pointLight){const tt=P.completed?4.8:1.05*O+B*1.8;U.pointLight.intensity+=(tt-U.pointLight.intensity)*Math.min(1,u*5)}}else if(P.kind==="act_exit_door"){if(U.coreMat.emissiveIntensity=P.active?2.2*O:0,U.pointLight&&(U.pointLight.intensity=P.active?3.4:0),U.doorPivot){const $=P.active?-Math.PI*.48:0;U.doorPivot.rotation.y+=($-U.doorPivot.rotation.y)*Math.min(1,u*4.5)}if(U.doorSpillMat){const $=P.active?.82*O:0;U.doorSpillMat.opacity+=($-U.doorSpillMat.opacity)*Math.min(1,u*5)}}else P.kind==="act4_final_door"&&l.phase==="final_window"&&l.doorInhalePulse>0&&(U.ringMat.opacity=.28*l.doorInhalePulse+B*.45)}const N=this.arch.dynamicDoor;if(N){if(N.kind==="narrowing_opportunity"&&N.leafB&&N.slitGlow&&N.slitLight){const P=N.baseWidthM*.46*o.doorOpenFraction,U=N.baseWidthM*.25;N.leafA.position.z=-(P+U),N.leafB.position.z=P+U,N.slitGlow.scale.y=Math.max(.01,o.doorOpenFraction),N.slitGlow.material.opacity=o.doorOpenFraction<=.005?0:.12+.82*o.doorOpenFraction,N.slitLight.intensity=4.2*o.doorOpenFraction}else if(N.kind==="cold_closing"&&N.leafB){const P=N.baseWidthM*.46*o.coldRoomDoorSlitFraction,U=N.baseWidthM*.26;N.leafA.position.x=-(P+U),N.leafB.position.x=P+U}else if(N.kind==="finale_monument"&&N.crackGroups){const P=l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"||l.phase==="credits",U=new Set;if(P){const X=[0,2,3,4,5,6,7,8];let B=0;for(const $ of l.revealedCrackIndices)t.crackLog[$]?.isCrookedEmbarrassment?U.add(1):B<X.length&&U.add(X[B++])}if(N.crackGroups.forEach((X,B)=>{const $=U.has(B);if(X.group.visible=$,$){const tt=l.phase==="revealing_cracks"?3.2:1.95;for(const st of X.materials)st.opacity=Math.min(1,st.opacity+u*9),st.emissiveIntensity+=(tt-st.emissiveIntensity)*Math.min(1,u*8)}}),N.bottomCrackGlow){const X=P?Math.min(1,l.revealedCrackIndices.length/Math.max(1,t.crackLog.length)):0,B=l.phase==="revealing_cracks"?.48*X:l.phase==="opening_door"||l.phase==="walking_through"?.68*Math.max(X,l.doorOpenProgress):0;N.bottomCrackGlow.opacity+=(B-N.bottomCrackGlow.opacity)*Math.min(1,u*6)}const O=l.doorMode==="full"?-Math.PI*.53*l.doorOpenProgress:l.doorMode==="narrow"?-Math.PI*.145*l.doorOpenProgress:0;N.leafA.rotation.y=O,N.slitLight&&(N.slitLight.intensity=l.phase==="revealing_cracks"?.95*Math.min(1,l.revealedCrackIndices.length/5):l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"?(l.doorMode==="full"?3.5:1.8)*l.doorOpenProgress:0)}}const R=this.arch.dustPoints.geometry.getAttribute("position");for(let P=0;P<R.count;P++){const U=R.getY(P)+Math.sin(h*.45+P)*u*.035,O=R.getX(P)+Math.cos(h*.3+P*.7)*u*.025;R.setXYZ(P,O,U>3?.25:U,R.getZ(P))}R.needsUpdate=!0}const d=!t.cameraFocusOverride&&!t.cameraZoomOverride&&s.stealthed?1:0,m=(t.cameraFocusOverride?.x??s.pos.x)*e,_=(t.cameraFocusOverride?.y??s.pos.y)*e,g=t.cameraTargetY??.85-d*.22,f=new D(m,g,_);this.cameraTarget.lerp(f,Math.min(1,u*4.8));const v=(t.cameraZoomOverride?.y??n.cameraOffset.y)-d*.65,y=(t.cameraZoomOverride?.z??n.cameraOffset.z)-d*.48;this.currentCamOffset.lerp(new D(0,v,y),Math.min(1,u*3.6));const M=t.trauma*t.trauma*.22*c.shakeScale,C=M>5e-4?(Math.random()-.5)*2*M:0,w=M>5e-4?(Math.random()-.5)*2*M:0;this.camera.position.set(this.cameraTarget.x+this.currentCamOffset.x+C,this.cameraTarget.y+this.currentCamOffset.y,this.cameraTarget.z+this.currentCamOffset.z+w),this.camera.lookAt(this.cameraTarget),this.keyLight.position.set(this.cameraTarget.x+this.keyOffset.x,this.keyOffset.y,this.cameraTarget.z+this.keyOffset.z),this.keyLight.target.position.copy(this.cameraTarget),this.keyLight.target.updateMatrixWorld();const E=s.stealthed?1:0;this.stealthTintSmooth+=(E-this.stealthTintSmooth)*Math.min(1,u*11);const I=s.chargingLight||s.sputterPhase==="rising"||s.sputterPhase==="crackling"?Math.min(1,.35+s.lightCharge*.65):0;this.chargeTensionSmooth+=(I-this.chargeTensionSmooth)*Math.min(1,u*9);const S=!s.stealthed&&s.gazeCount>0?Math.min(1,.44+s.gazeCount*.24+s.lightCharge*.25):s.rejectStaggerTimer>0?.85:0;this.redVignetteSmooth+=(S-this.redVignetteSmooth)*Math.min(1,u*8),this.coldGradeSmooth+=(n.coldTint-this.coldGradeSmooth)*Math.min(1,u*3.5),this.hapticPulse=Math.max(0,this.hapticPulse-u*2.6),this.postPass.uniforms.uTime.value=h,this.postPass.uniforms.uRedVignette.value=this.redVignetteSmooth,this.postPass.uniforms.uChargeTension.value=this.chargeTensionSmooth,this.postPass.uniforms.uStealthTint.value=this.stealthTintSmooth,this.postPass.uniforms.uColdGrade.value=this.coldGradeSmooth,this.postPass.uniforms.uHapticPulse.value=c.audioHapticPulse?this.hapticPulse:0,this.postPass.uniforms.uFadeBlack.value=t.fadeBlack,this.composer.render()}updateConeGeometry(t,e,n,s){const r=n.length;if(r<2)return;const a=r-1,o=new Float32Array(a*9),l=e.x*s,c=e.y*s;for(let h=0;h<a;h++){const u=n[h],p=n[h+1],d=h*9;o[d]=l,o[d+1]=0,o[d+2]=c,o[d+3]=u.x*s,o[d+4]=0,o[d+5]=u.y*s,o[d+6]=p.x*s,o[d+7]=0,o[d+8]=p.y*s}t.setAttribute("position",new Ie(o,3)),t.computeVertexNormals()}updateVolumetricConeGeometry(t,e,n,s,r){const a=n.length;if(a<2)return;const o=a-1,l=o+2,c=new Float32Array(l*9),h=new Float32Array(l*6),u=e.x*s,p=e.y*s;for(let m=0;m<o;m++){const _=n[m],g=n[m+1],f=m*9,v=m*6;c[f]=u,c[f+1]=r,c[f+2]=p,c[f+3]=_.x*s,c[f+4]=.05,c[f+5]=_.y*s,c[f+6]=g.x*s,c[f+7]=.05,c[f+8]=g.y*s,h[v]=.5,h[v+1]=0,h[v+2]=m/o,h[v+3]=1,h[v+4]=(m+1)/o,h[v+5]=1}const d=[n[0],n[a-1]];for(let m=0;m<2;m++){const _=d[m],g=o+m,f=g*9,v=g*6;c[f]=u,c[f+1]=r,c[f+2]=p,c[f+3]=u,c[f+4]=.05,c[f+5]=p,c[f+6]=_.x*s,c[f+7]=.05,c[f+8]=_.y*s,h[v]=0,h[v+1]=0,h[v+2]=0,h[v+3]=.25,h[v+4]=1,h[v+5]=1}t.setAttribute("position",new Ie(c,3)),t.setAttribute("uv",new Ie(h,2))}}const g0=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","MetaLeft","MetaRight"]);function _0(){return{stealth:"KeyJ",light:"KeyK"}}function tn(i){return i.startsWith("Key")?i.slice(3):i==="Space"?"空格":i.startsWith("Digit")?i.slice(5):i}class v0{keys=new Set;leftMouseHeld=!1;rightMouseHeld=!1;prevLightHeld=!1;prevStealthHeld=!1;latchedLightPress=!1;latchedStealthPress=!1;bindings;onPauseToggle;onAnyGesture;rebindingTarget=null;rebindCallback=null;canvasEl;constructor(t,e,n,s){this.canvasEl=t,this.bindings={...e},this.onPauseToggle=n,this.onAnyGesture=s,window.addEventListener("keydown",this.handleKeyDown,{passive:!1}),window.addEventListener("keyup",this.handleKeyUp),window.addEventListener("blur",this.handleBlur),t.addEventListener("mousedown",this.handleMouseDown),window.addEventListener("mouseup",this.handleMouseUp),t.addEventListener("contextmenu",this.handleContextMenu)}getBindings(){return{...this.bindings}}startRebind(t,e){this.rebindingTarget=t,this.rebindCallback=e}cancelRebind(){this.rebindingTarget=null,this.rebindCallback=null}clearAll(){this.keys.clear(),this.leftMouseHeld=!1,this.rightMouseHeld=!1,this.latchedLightPress=!1,this.latchedStealthPress=!1}handleKeyDown=t=>{if(this.onAnyGesture(),(t.code==="Space"||t.code==="ArrowUp"||t.code==="ArrowDown"||t.code==="ArrowLeft"||t.code==="ArrowRight")&&t.preventDefault(),this.rebindingTarget&&this.rebindCallback){if(t.preventDefault(),t.code==="Escape"){const n=this.rebindCallback;this.cancelRebind(),n(null,"已取消改键");return}if(g0.has(t.code)){this.rebindCallback(null,"为避免粘滞键或关闭标签页，禁止绑定 Shift / Ctrl");return}this.bindings[this.rebindingTarget]=t.code;const e=this.rebindCallback;this.cancelRebind(),e(t.code);return}if(t.code==="Escape"&&!t.repeat){this.onPauseToggle();return}t.repeat||((t.code===this.bindings.light||t.code==="Space")&&(this.latchedLightPress=!0),t.code===this.bindings.stealth&&(this.latchedStealthPress=!0)),this.keys.add(t.code)};handleKeyUp=t=>{this.keys.delete(t.code)};handleMouseDown=t=>{this.onAnyGesture(),t.button===0&&(this.leftMouseHeld=!0,this.latchedLightPress=!0),t.button===2&&(t.preventDefault(),this.rightMouseHeld=!0,this.latchedStealthPress=!0)};handleMouseUp=t=>{t.button===0&&(this.leftMouseHeld=!1),t.button===2&&(this.rightMouseHeld=!1)};handleContextMenu=t=>{t.preventDefault()};handleBlur=()=>{this.clearAll()};poll(){let t=0,e=0;(this.keys.has("KeyA")||this.keys.has("ArrowLeft"))&&(t-=1),(this.keys.has("KeyD")||this.keys.has("ArrowRight"))&&(t+=1),(this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(e-=1),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(e+=1);const n=this.keys.has(this.bindings.stealth)||this.rightMouseHeld,s=this.keys.has(this.bindings.light)||this.keys.has("Space")||this.leftMouseHeld,r={moveX:t,moveY:e,stealthHeld:n,lightHeld:s,lightJustPressed:this.latchedLightPress||s&&!this.prevLightHeld,stealthJustPressed:this.latchedStealthPress||n&&!this.prevStealthHeld};return this.latchedLightPress=!1,this.latchedStealthPress=!1,this.prevLightHeld=s,this.prevStealthHeld=n,r}dispose(){window.removeEventListener("keydown",this.handleKeyDown),window.removeEventListener("keyup",this.handleKeyUp),window.removeEventListener("blur",this.handleBlur),this.canvasEl.removeEventListener("mousedown",this.handleMouseDown),window.removeEventListener("mouseup",this.handleMouseUp),this.canvasEl.removeEventListener("contextmenu",this.handleContextMenu)}}class x0{root;titleEl;pauseBtnEl;actWhisperEl;clockEl;bubbleLayerEl;actionWhisperEl;intertitleEl;intertitleTextEl;creditsEl;creditsContentEl;pauseModalEl;stealthKeyBtn;lightKeyBtn;rebindNoteEl;debugMetaEl=null;bubbleNodes=new Map;whisperTimeout=null;constructor(t,e,n,s,r,a){this.root=t,this.root.innerHTML="",this.titleEl=document.createElement("section"),this.titleEl.className="title-screen",this.titleEl.innerHTML=`
      <div class="title-ember" aria-hidden="true"></div>
      <h1 class="title-heading">别看我</h1>
      <p class="title-sub">按住隐身躲开目光 · 长按亮灯推开自己的门</p>
      <button type="button" class="btn-start" id="btn-start-game">走进走廊</button>
      <div class="title-controls">
        <span><kbd>WASD</kbd> / 方向键 移动</span>
        <span><kbd>${tn(n.stealth)}</kbd> / 右键 隐身</span>
        <span><kbd>${tn(n.light)}</kbd> / <kbd>空格</kbd> / 左键 亮灯</span>
      </div>
    `,this.root.appendChild(this.titleEl),this.titleEl.querySelector("#btn-start-game")?.addEventListener("click",m=>{m.currentTarget?.blur(),this.titleEl.classList.add("hidden"),a.onStartGame()}),this.actWhisperEl=document.createElement("div"),this.actWhisperEl.className="act-whisper",this.root.appendChild(this.actWhisperEl),this.pauseBtnEl=document.createElement("button"),this.pauseBtnEl.type="button",this.pauseBtnEl.className="pause-trigger hidden",this.pauseBtnEl.textContent="ESC · 设置",this.pauseBtnEl.addEventListener("click",()=>a.onTogglePause()),this.root.appendChild(this.pauseBtnEl),this.clockEl=document.createElement("div"),this.clockEl.className="arena-clock",this.clockEl.textContent="05:00",this.root.appendChild(this.clockEl),this.bubbleLayerEl=document.createElement("div"),this.bubbleLayerEl.className="bubble-layer",this.root.appendChild(this.bubbleLayerEl),this.actionWhisperEl=document.createElement("div"),this.actionWhisperEl.className="action-whisper",this.root.appendChild(this.actionWhisperEl),this.intertitleEl=document.createElement("div"),this.intertitleEl.className="intertitle-layer",this.intertitleTextEl=document.createElement("p"),this.intertitleTextEl.className="intertitle-text",this.intertitleEl.appendChild(this.intertitleTextEl),this.root.appendChild(this.intertitleEl),this.creditsEl=document.createElement("div"),this.creditsEl.className="credits-layer",this.creditsContentEl=document.createElement("div"),this.creditsContentEl.className="credits-content",this.creditsContentEl.innerHTML=`
      <p class="credits-title">别看我</p>
      <p class="credits-line">Don't Look At Me</p>
      <p class="credits-line" style="margin-top: 18px;">谢谢你走完这一程</p>
      <button type="button" class="btn-replay" id="btn-replay-game">重新走一遍</button>
    `,this.creditsEl.appendChild(this.creditsContentEl),this.root.appendChild(this.creditsEl),this.creditsEl.querySelector("#btn-replay-game")?.addEventListener("click",()=>{a.onReplayGame()}),this.pauseModalEl=document.createElement("div"),this.pauseModalEl.className="pause-modal hidden",this.pauseModalEl.innerHTML=`
      <div class="pause-panel" role="dialog" aria-label="暂停与无障碍设置">
        <h2>暂停与无障碍</h2>
        <div class="setting-row">
          <span>隐身按键（兼支持鼠标右键）</span>
          <button type="button" class="rebind-btn" id="rebind-stealth">${tn(n.stealth)}</button>
        </div>
        <div class="setting-row">
          <span>亮灯按键（兼支持空格 / 左键）</span>
          <button type="button" class="rebind-btn" id="rebind-light">${tn(n.light)}</button>
        </div>
        <div class="setting-row">
          <span>屏幕震动强度 (<span id="shake-val">${Math.round(e.shakeScale*100)}%</span>)</span>
          <input type="range" id="opt-shake" min="0" max="100" value="${Math.round(e.shakeScale*100)}" />
        </div>
        <div class="setting-row">
          <span>降低红光闪烁（改为静态斜纹）</span>
          <input type="checkbox" id="opt-reduce-flash" ${e.reduceFlash?"checked":""} />
        </div>
        <div class="setting-row">
          <span>色弱双通道（斜线纹理 + 同心波纹）</span>
          <input type="checkbox" id="opt-colorblind" ${e.colorblindDualChannel?"checked":""} />
        </div>
        <div class="setting-row">
          <span>听觉伏笔边角微光辅助（无剧透）</span>
          <input type="checkbox" id="opt-haptic" ${e.audioHapticPulse?"checked":""} />
        </div>
        <div class="setting-row">
          <span>主音量 (<span id="vol-val">${Math.round(e.masterVolume*100)}%</span>)</span>
          <input type="range" id="opt-vol" min="0" max="100" value="${Math.round(e.masterVolume*100)}" />
        </div>
        <p class="rebind-note" id="rebind-note">默认已避开 Shift 粘滞键与 Ctrl 快捷键</p>
        <div class="pause-actions">
          <button type="button" class="btn-subtle" id="btn-resume-game">继续</button>
        </div>
      </div>
    `,this.root.appendChild(this.pauseModalEl),this.stealthKeyBtn=this.pauseModalEl.querySelector("#rebind-stealth"),this.lightKeyBtn=this.pauseModalEl.querySelector("#rebind-light"),this.rebindNoteEl=this.pauseModalEl.querySelector("#rebind-note"),this.stealthKeyBtn.addEventListener("click",()=>{this.stealthKeyBtn.classList.add("listening"),this.rebindNoteEl.textContent="请按下新的隐身键（Esc 取消）…",a.onStartRebind("stealth",(m,_)=>{this.stealthKeyBtn.classList.remove("listening"),m?(this.stealthKeyBtn.textContent=tn(m),this.rebindNoteEl.textContent=`已将隐身键改为 ${tn(m)}`):_&&(this.rebindNoteEl.textContent=_)})}),this.lightKeyBtn.addEventListener("click",()=>{this.lightKeyBtn.classList.add("listening"),this.rebindNoteEl.textContent="请按下新的亮灯键（Esc 取消）…",a.onStartRebind("light",(m,_)=>{this.lightKeyBtn.classList.remove("listening"),m?(this.lightKeyBtn.textContent=tn(m),this.rebindNoteEl.textContent=`已将亮灯键改为 ${tn(m)}`):_&&(this.rebindNoteEl.textContent=_)})});const o=this.pauseModalEl.querySelector("#opt-shake"),l=this.pauseModalEl.querySelector("#shake-val");o.addEventListener("input",()=>{const m=Number(o.value);l.textContent=`${m}%`,a.onSettingsChange({shakeScale:m/100})});const c=this.pauseModalEl.querySelector("#opt-reduce-flash");c.addEventListener("change",()=>{a.onSettingsChange({reduceFlash:c.checked})});const h=this.pauseModalEl.querySelector("#opt-colorblind");h.addEventListener("change",()=>{a.onSettingsChange({colorblindDualChannel:h.checked})});const u=this.pauseModalEl.querySelector("#opt-haptic");u.addEventListener("change",()=>{a.onSettingsChange({audioHapticPulse:u.checked})});const p=this.pauseModalEl.querySelector("#opt-vol"),d=this.pauseModalEl.querySelector("#vol-val");p.addEventListener("input",()=>{const m=Number(p.value);d.textContent=`${m}%`,a.onSettingsChange({masterVolume:m/100})}),this.pauseModalEl.querySelector("#btn-resume-game")?.addEventListener("click",()=>{a.onResumeGame()}),r&&this.mountDebugPanel(s,a)}mountDebugPanel(t,e){const n=document.createElement("aside");n.className="debug-panel",n.id="debug-panel",n.innerHTML=`
      <h3>DEBUG PANEL (?debug=1)</h3>
      <div class="debug-grid">
        <button class="debug-btn" data-jump="act1a">1A 空教室</button>
        <button class="debug-btn" data-jump="act1b">1B 阶梯教室</button>
        <button class="debug-btn" data-jump="act2">2 聚会社死</button>
        <button class="debug-btn" data-jump="act3">3 走廊两难</button>
        <button class="debug-btn" data-jump="act3_cold">3 冷白门内(4s)</button>
        <button class="debug-btn" data-jump="act4a">4A 走廊与TA</button>
        <button class="debug-btn" data-jump="act4b">4B 05:00赛场</button>
        <button class="debug-btn" data-jump="finale_4">终局显纹(4窄)</button>
        <button class="debug-btn" data-jump="finale_6">终局显纹(6全)</button>
        <button class="debug-btn" data-jump="finale_9">终局显纹(9满)</button>
        <button class="debug-btn" data-jump="epilogue">无提示尾声走廊</button>
      </div>
      <h3>M1b 声学盲测</h3>
      <div class="debug-grid">
        <button class="debug-btn" data-sfx="buried">埋点咔 (-16dB)</button>
        <button class="debug-btn" data-sfx="finale">终局清脆咔</button>
        <button class="debug-btn" data-sfx="act1_classroom">声碎·1幕教室</button>
        <button class="debug-btn" data-sfx="act2_party">声碎·2幕掌声</button>
        <button class="debug-btn" data-sfx="act3_corridor">声碎·3幕关门</button>
        <button class="debug-btn" data-sfx="act4_arena">声碎·4幕键盘</button>
        <button class="debug-btn" data-sfx="door_narrow">破门·窄缝吱呀</button>
        <button class="debug-btn" data-sfx="door_full">破门·全开推门</button>
      </div>
      <h3>参数实时校准</h3>
      <div id="debug-sliders"></div>
      <div class="debug-meta" id="debug-meta"></div>
    `,this.root.appendChild(n),this.debugMetaEl=n.querySelector("#debug-meta"),n.querySelectorAll("[data-jump]").forEach(a=>{a.addEventListener("click",()=>{this.titleEl.classList.add("hidden"),e.onDebugJump?.(a.dataset.jump||"act1a")})}),n.querySelectorAll("[data-sfx]").forEach(a=>{a.addEventListener("click",()=>{e.onDebugAudioTest?.(a.dataset.sfx)})});const s=[{key:"BASE_MOVE_SPEED",label:"移速",min:140,max:300,step:5},{key:"STEALTH_SPEED_MULT",label:"隐身倍率",min:.9,max:1.25,step:.01},{key:"LIGHT_CHARGE_TIME",label:"亮灯蓄力s",min:.6,max:2.2,step:.05},{key:"CRACK_SEED_DB_OFFSET",label:"埋点dB",min:-26,max:-4,step:1},{key:"GAZE_EXPOSURE_STAGGER",label:"暴露硬直s",min:.8,max:3,step:.1}],r=n.querySelector("#debug-sliders");for(const a of s){const o=document.createElement("div");o.className="debug-slider-row";const l=document.createElement("span");l.textContent=`${a.label}: ${t[a.key]}`;const c=document.createElement("input");c.type="range",c.min=String(a.min),c.max=String(a.max),c.step=String(a.step),c.value=String(t[a.key]),c.addEventListener("input",()=>{const h=Number(c.value);l.textContent=`${a.label}: ${h}`,e.onDebugConfigChange?.(a.key,h)}),o.appendChild(l),o.appendChild(c),r.appendChild(o)}}showTitle(){this.titleEl.classList.remove("hidden"),this.pauseBtnEl.classList.add("hidden"),this.hideCredits(),this.hideIntertitle(),this.setArenaClock(null),this.setActionWhisper(null)}hideTitle(){this.titleEl.classList.add("hidden")}setPauseButtonVisible(t){this.pauseBtnEl.classList.toggle("hidden",!t)}setPaused(t){this.pauseModalEl.classList.toggle("hidden",!t)}setActionWhisper(t){if(!t){this.actionWhisperEl.classList.remove("visible");return}this.actionWhisperEl.textContent!==t&&(this.actionWhisperEl.textContent=t),this.actionWhisperEl.classList.add("visible")}flashActWhisper(t){t&&(this.actWhisperEl.textContent=t,this.actWhisperEl.classList.add("visible"),this.whisperTimeout!==null&&window.clearTimeout(this.whisperTimeout),this.whisperTimeout=window.setTimeout(()=>{this.actWhisperEl.classList.remove("visible")},3400))}clearActWhisper(){this.whisperTimeout!==null&&(window.clearTimeout(this.whisperTimeout),this.whisperTimeout=null),this.actWhisperEl.classList.remove("visible")}setArenaClock(t,e=!1){if(!t){this.clockEl.classList.remove("visible","urgent");return}this.clockEl.textContent=t,this.clockEl.classList.add("visible"),this.clockEl.classList.toggle("urgent",e)}showIntertitle(t){this.intertitleTextEl.textContent=t,this.intertitleEl.classList.add("visible")}hideIntertitle(){this.intertitleEl.classList.remove("visible")}showCredits(t){this.pauseBtnEl.classList.add("hidden"),this.setArenaClock(null),this.clearBubbles(),this.setActionWhisper(null),this.creditsEl.classList.toggle("instant",t),this.creditsEl.classList.add("visible"),this.creditsContentEl.classList.remove("shown"),window.setTimeout(()=>{this.creditsContentEl.classList.add("shown")},t?1200:500)}hideCredits(){this.creditsEl.classList.remove("visible","instant"),this.creditsContentEl.classList.remove("shown")}updateBubbles(t){const e=new Set;for(const n of t){if(!n.visible||!n.text)continue;e.add(n.id);let s=this.bubbleNodes.get(n.id);s||(s=document.createElement("div"),s.className="world-bubble",this.bubbleLayerEl.appendChild(s),this.bubbleNodes.set(n.id,s)),s.textContent=n.text,s.className=`world-bubble ${n.tone!=="neutral"?n.tone:""}`,s.style.left=`${Math.round(n.screenX)}px`,s.style.top=`${Math.round(n.screenY)}px`}for(const[n,s]of this.bubbleNodes.entries())e.has(n)||(s.remove(),this.bubbleNodes.delete(n))}clearBubbles(){for(const t of this.bubbleNodes.values())t.remove();this.bubbleNodes.clear(),this.setActionWhisper(null)}updateDebugMeta(t){this.debugMetaEl&&(this.debugMetaEl.innerHTML=`
      Act: ${t.actId} (${t.phase})<br/>
      Cracks: ${t.crackCount}/9 [${t.crackIds.join(", ")}]<br/>
      LightPower: ${t.lightPower.toFixed(2)} | Gazes: ${t.gazeCount}<br/>
      Roommate: ${t.bond}
    `)}}class M0{config;ledger=new xc;sound;renderer;input;ui;settings={shakeScale:.85,reduceFlash:!1,colorblindDualChannel:!0,audioHapticPulse:!1,masterVolume:.82};level;player;act3=wi();act4=Yi();roommateBond="bond_warm";started=!1;paused=!1;debugEnabled;rafId=null;lastTimestamp=0;elapsedTime=0;hitstopTimer=0;trauma=0;fadeBlack=0;transitionState={active:!1,phase:"out",timer:0};act1CallActive=!1;act2StageActive=!1;act2ApplauseTimer=0;act3OpeningPanTimer=0;act4CaptainGlimpseTimer=0;act4CaptainGlimpseStarted=!1;act4TaTimer=0;act4TaDeparted=!1;epilogueGraceTimer=0;creditsShown=!1;transientBubbles=[];constructor(t,e){this.config=uc(),this.debugEnabled=typeof window<"u"&&new URLSearchParams(window.location.search).get("debug")==="1",this.sound=new cc(this.config),this.renderer=new m0(t,this.config);const n=_0();this.input=new v0(t,n,()=>this.togglePause(),()=>this.sound.unlock()),this.ui=new x0(e,this.settings,n,this.config,this.debugEnabled,{onStartGame:()=>this.startNewRun(),onReplayGame:()=>this.startNewRun(),onResumeGame:()=>this.setPaused(!1),onTogglePause:()=>this.togglePause(),onSettingsChange:s=>this.applySettings(s),onStartRebind:(s,r)=>this.input.startRebind(s,r),onDebugJump:s=>this.handleDebugJump(s),onDebugConfigChange:(s,r)=>{this.config[s]=r,this.sound.setConfig(this.config)},onDebugAudioTest:s=>{this.sound.unlock(),s==="buried"?this.sound.playCrackSeed("buried"):s==="finale"?this.sound.playCrackSeed("finale"):s==="epilogue"?this.sound.playCrackSeed("epilogue"):s==="door_narrow"?this.sound.playDoorOpen("narrow"):s==="door_full"?this.sound.playDoorOpen("full"):this.sound.playFinaleCrackWithEcho(s,0)}}),this.level=Ja("act1a",this.config,this.roommateBond),this.player=Qa(this.level.playerStart,.85),this.renderer.loadLevel(this.level,this.player.pos),window.addEventListener("resize",()=>this.renderer.resize()),this.exposeTestHook(),this.startLoop()}exposeTestHook(){const t=window;t.__GAME_TEST__={start:()=>{this.ui.hideTitle(),this.startNewRun()},jump:e=>{this.ui.hideTitle(),this.handleDebugJump(e)},getState:()=>({started:this.started,paused:this.paused,actId:this.level.actId,playerPos:{...this.player.pos},lightPower:this.player.lightPower,stealthed:this.player.stealthed,gazeCount:this.player.gazeCount,crackCount:this.ledger.count,crackLog:this.ledger.log.map(e=>({event_id:e.event_id,scene_echo_tag:e.scene_echo_tag,outcome:e.outcome})),roommateBond:this.roommateBond,act3Outcome:this.act3.outcome,act4Phase:this.act4.phase,act4DoorMode:this.act4.doorMode,revealedCracks:[...this.act4.revealedCrackIndices]}),stepAct2SputterDemo:()=>{this.ui.hideTitle(),this.started=!0,this.loadAct("act2",.78),this.player.pos={x:0,y:-185},this.renderer.snapCamera({x:-85,y:-165},.85,{y:6.8,z:5.4}),this.activateAct2Stage(),this.player.sputterPhase="rising",this.player.sputterTimer=.35,this.player.lightCharge=.38},triggerFinaleRevealAtMidpoint:e=>{this.ui.hideTitle(),this.started=!0,this.ledger.seedForDebug(e),this.loadAct("act4b",.2),this.player.pos={x:0,y:-148},ws(this.act4,this.ledger,this.config),this.act4.revealTimer=.2,this.act4.revealedCrackIndices=this.act4.revealSchedule.map(n=>n.index),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-254},1.92,{y:.45,z:6.8})},setPlayerPos:(e,n)=>{this.player.pos.x=e,this.player.pos.y=n,this.renderer.snapCamera(this.player.pos,.85)},togglePause:()=>this.togglePause()}}startNewRun(){this.sound.unlock(),this.started=!0,this.paused=!1,this.creditsShown=!1,this.ledger.reset(),this.roommateBond="bond_warm",this.act3=wi(),this.act4=Yi(),this.ui.hideCredits(),this.ui.hideIntertitle(),this.ui.setPaused(!1),this.ui.setPauseButtonVisible(!0),this.loadAct("act1a",.85)}applySettings(t){this.settings={...this.settings,...t},t.masterVolume!==void 0&&this.sound.setMasterVolume(t.masterVolume)}togglePause(){!this.started||this.creditsShown||this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="epilogue_corridor")||this.setPaused(!this.paused)}setPaused(t){this.paused=t,this.ui.setPaused(t),t?this.input.clearAll():this.lastTimestamp=performance.now()}handleDebugJump(t){if(this.sound.unlock(),this.started=!0,this.paused=!1,this.creditsShown=!1,this.ui.hideCredits(),this.ui.hideIntertitle(),this.ui.setPaused(!1),this.ui.setPauseButtonVisible(!0),t==="act3_cold"){this.act3=wi(),this.roommateBond="bond_cooled",this.act3.roommateState="rejected",this.act3.bond="bond_cooled",this.act3.outcome="rejected_entered",this.act3.coldRoomActive=!0,this.act3.coldRoomStartPower=.78,this.act3.coldRoomTimer=0,this.loadAct("act3_cold",.78),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:74},.85,{y:5.2,z:6.5});return}if(t.startsWith("finale_")){const s=Number(t.split("_")[1]||6);this.ledger.seedForDebug(s),this.loadAct("act4b",.2),this.player.pos={x:0,y:-148},ws(this.act4,this.ledger,this.config),this.sound.cutToAbsoluteSilence(),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-254},1.92,{y:.45,z:6.8});return}if(t==="epilogue"){this.ledger.seedForDebug(6),this.loadAct("act4b",.2),ws(this.act4,this.ledger,this.config),this.act4.revealedCrackIndices=this.act4.revealSchedule.map(s=>s.index),this.act4.doorOpenProgress=1,this.act4.phase="epilogue_corridor",this.player.pos={x:0,y:-495},this.player.stealthDisabled=!1,this.epilogueGraceTimer=.8,this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-690},1.95,{y:1.45,z:7.4}),this.sound.setAmbient("empty_room"),this.sound.startEpilogueBreeze();return}const e={act1a:{act:"act1a",power:.85},act1b:{act:"act1b",power:.85},act2:{act:"act2",power:.78},act3:{act:"act3",power:.72},act4a:{act:"act4a",power:.2},act4b:{act:"act4b",power:.2}},n=e[t]??e.act1a;n.act==="act3"&&(this.act3=wi()),n.act==="act4b"&&(this.act4=Yi(),this.ledger.count<2&&(this.ledger.commitAttempt("act1_call","success"),this.ledger.commitAttempt("act2_party","sputtered"))),this.loadAct(n.act,n.power)}loadAct(t,e){this.level=Ja(t,this.config,this.roommateBond),this.player=Qa(this.level.playerStart,e),this.player.stealthDisabled=this.level.stealthDisabledByDefault,this.transientBubbles=[],this.act1CallActive=!1,this.act2StageActive=!1,this.act2ApplauseTimer=0,this.act3OpeningPanTimer=t==="act3"?1.6:0,this.act4CaptainGlimpseTimer=0,this.act4CaptainGlimpseStarted=!1,this.act4TaTimer=0,this.act4TaDeparted=!1,this.epilogueGraceTimer=0,t==="act3"?(this.act3=wi(),this.act3.doorElapsed=Math.max(0,this.config.ACT3_DOOR_WINDOW-11.6),this.act3.doorOpenFraction=pe(1-this.act3.doorElapsed/this.config.ACT3_DOOR_WINDOW,0,1)):t==="act4b"&&(this.act4=Yi(),this.player.lightPower=Ts(e,this.config)),this.renderer.loadLevel(this.level,this.player.pos),this.sound.stopEpilogueBreeze(.04),this.sound.setAmbient(this.level.ambientKind),t==="act1a"?this.sound.playFeltPianoNote(62,.09,3.2,.25):t==="act3_cold"?this.sound.playFeltPianoNote(57,.085,3.4,.15):t==="act4a"&&this.sound.playFeltPianoInterval([55,62],.08,.45,3.6),this.ui.clearBubbles(),this.ui.hideIntertitle(),this.ui.setArenaClock(t==="act4b"?Ka(this.act4.displayClockSec):null),this.ui.setPauseButtonVisible(t!=="act3_cold"),t!=="act3_cold"&&this.ui.flashActWhisper(this.level.title)}beginTransition(t){this.transitionState.active||(this.transitionState={active:!0,phase:"out",timer:0,nextAct:t})}startLoop(){this.lastTimestamp=performance.now();const t=e=>{this.rafId=requestAnimationFrame(t);const n=Math.min(.05,Math.max(.001,(e-this.lastTimestamp)/1e3));if(this.lastTimestamp=e,this.paused){this.renderCurrentFrame(0);return}if(this.hitstopTimer>0){this.hitstopTimer=Math.max(0,this.hitstopTimer-n),this.trauma=Math.max(0,this.trauma-n*1.4),this.renderCurrentFrame(n*.08);return}this.elapsedTime+=n,this.trauma=Math.max(0,this.trauma-n*1.65),this.started&&!this.creditsShown&&this.stepSimulation(n),this.renderCurrentFrame(n)};this.rafId=requestAnimationFrame(t)}getCollisionRects(){const t=[];for(const e of this.level.props)e.blocksMovement&&t.push(e.rect);if(this.level.actId==="act3"){const e=this.level.boxes[0];e&&e.state==="waiting"&&t.push({x:-16,y:-54,w:46,h:108})}return this.level.actId==="act4b"&&(this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"||this.act4.phase==="credits"?this.act4.doorMode==="narrow"&&(t.push({x:-72,y:-268,w:48,h:28}),t.push({x:24,y:-268,w:48,h:28})):t.push({x:-72,y:-268,w:144,h:28})),t}getGazeOccluders(){const t=[];for(const e of this.level.props)e.blocksGaze&&t.push(...Xa(e.rect));return this.level.actId==="act4b"&&(this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"||t.push(...Xa({x:-72,y:-268,w:144,h:28}))),t}stepSimulation(t){if(this.transitionState.active){if(this.transitionState.timer+=t,this.transitionState.phase==="out"){if(this.fadeBlack=pe(this.transitionState.timer/.65,0,1),this.transitionState.timer>=.65&&this.transitionState.nextAct){const f=this.transitionState.nextAct;this.loadAct(f,this.player.lightPower),this.transitionState.phase="in",this.transitionState.timer=0}}else this.fadeBlack=pe(1-this.transitionState.timer/.7,0,1),this.transitionState.timer>=.7&&(this.fadeBlack=0,this.transitionState.active=!1);return}const e=this.input.poll(),n=this.getGazeOccluders(),s=this.getCollisionRects();for(let f=this.transientBubbles.length-1;f>=0;f--)this.transientBubbles[f].timer-=t,this.transientBubbles[f].timer<=0&&this.transientBubbles.splice(f,1);if(this.level.actId==="act3_cold"){this.stepAct3ColdRoom(t,n);return}const r=Za(this.level.npcs,this.player,t,this.elapsedTime,this.config,n),a=this.level.npcs.find(f=>f.kind==="ta"&&!f.hidden),o=this.level.boxes.find(f=>f.id===this.player.carryingBoxId)??null,l=this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="stopped_outside"),c=this.act2StageActive||this.act2ApplauseTimer>0,h=this.level.actId==="act3"&&this.act3.outcome!=="pending",u=!l&&!c&&!h&&this.act3OpeningPanTimer<=0;if(this.player.squeezingGap=this.level.actId==="act4b"&&this.act4.doorMode==="narrow"&&this.act4.phase==="walking_through"&&this.player.pos.y<-220&&this.player.pos.y>-288,this.level.actId==="act4b"&&this.act4.phase==="epilogue_corridor"){this.epilogueGraceTimer+=t;const f=this.epilogueGraceTimer>.65&&e.lightJustPressed;f&&(this.player.burstFlash=.55,this.sound.cutToAbsoluteSilence(),this.sound.playCrackSeed("epilogue"),this.renderer.triggerHapticCornerPulse(.7));let v=e.moveX,y=e.moveY;const M=Math.hypot(v,y);M>1&&(v/=M,y/=M),this.player.vel.x=v*this.config.BASE_MOVE_SPEED*.78,this.player.vel.y=y*this.config.BASE_MOVE_SPEED*.78,M>.05&&(this.player.facing=Math.atan2(y,v)),this.player.pos=qa({x:this.player.pos.x+this.player.vel.x*t,y:this.player.pos.y+this.player.vel.y*t},this.config.PLAYER_RADIUS,s);const C=ja(this.act4,t,!1,f,this.config);this.fadeBlack=this.act4.epilogueFadeAlpha,this.sound.updateContinuous({dt:t,stealthed:!1,gazeCount:0,gazeIntensity:0,chargingLight:!1,lightCharge:0,moveSpeed:Math.hypot(this.player.vel.x,this.player.vel.y),squeezingGap:!1,inSilenceBeat:!1}),C.enterCredits&&(this.creditsShown=!0,this.ui.showCredits(C.epilogueCrispCrackCut));return}const p=this.level.nodes.find(f=>f.kind==="act4_final_door"),d=this.level.actId==="act4b"&&this.act4.phase==="final_window"&&this.act4.gateUnlocked&&!!(p&&ge(this.player.pos,p.pos)<=p.radius+36),m=Sc(this.player,e,t,this.config,{gazeHitCount:r.hitCount,gazePushDir:r.averagePushDir,taPos:a?a.pos:null,carryingLightBox:!!(o&&!o.heavy),carryingHeavyBox:!!(o&&o.heavy),canMove:u,allowLightDecay:this.level.actId!=="act1a"&&this.level.actId!=="act4b",finalEmberEasyTrigger:d}),_={x:this.player.pos.x+this.player.vel.x*t,y:this.player.pos.y+this.player.vel.y*t};this.player.pos=qa(_,this.config.PLAYER_RADIUS,s),this.player.pos.x=pe(this.player.pos.x,this.level.bounds.x+this.config.PLAYER_RADIUS,this.level.bounds.x+this.level.bounds.w-this.config.PLAYER_RADIUS),this.player.pos.y=pe(this.player.pos.y,this.level.bounds.y+this.config.PLAYER_RADIUS,this.level.bounds.y+this.level.bounds.h-this.config.PLAYER_RADIUS),m.stealthDenied&&(this.sound.playStealthDenied(),this.trauma=Math.min(1,this.trauma+.18)),m.gazeStaggered&&(this.sound.playMultiGazeBreak(),this.trauma=Math.min(1,this.trauma+.45)),m.taLeaked&&this.sound.playTASkippedBeat(),m.sputterIgnited&&this.sound.playSputterIgnite(),m.sputterCrackled&&(this.sound.playSputterCrackle(),this.trauma=Math.min(1,this.trauma+.25)),m.sputterFinished&&this.onAct2SputterExtinguished(),m.multiGazeBroken&&(this.sound.playMultiGazeBreak(),this.trauma=Math.min(1,this.trauma+.55),this.handleLightAttemptOutcome("failed")),m.burstTriggered&&this.handleLightAttemptOutcome("success");const g=this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door");this.sound.updateContinuous({dt:t,stealthed:this.player.stealthed,gazeCount:r.hitCount,gazeIntensity:r.closestIntensity,chargingLight:this.player.chargingLight,lightCharge:this.player.lightCharge,act1CallMode:this.player.act1CallMode,moveSpeed:Math.hypot(this.player.vel.x,this.player.vel.y),squeezingGap:this.player.squeezingGap,inSilenceBeat:g}),this.player.chargingLight&&r.hitCount>0&&(this.trauma=Math.max(this.trauma,.18+this.player.lightCharge*.26)),this.stepRequestBoxes(),this.stepActTriggers(t)}stepRequestBoxes(){for(const t of this.level.boxes)if(t.state==="waiting"){if(this.player.stealthed&&!this.player.carryingBoxId&&ge(this.player.pos,t.pos)<=68){t.state="carried",this.player.carryingBoxId=t.id;const e=this.level.npcs.find(n=>n.id===t.ownerId);e&&(e.bubbleTimer=0)}}else if(t.state==="carried"&&this.player.carryingBoxId===t.id){if(t.pos.x=this.player.pos.x,t.pos.y=this.player.pos.y,!this.player.stealthed){t.state="waiting",t.pos.x=t.homePos.x,t.pos.y=t.homePos.y,this.player.carryingBoxId=null;continue}ge(this.player.pos,t.dropTarget)<=56&&(t.state="delivered",this.player.carryingBoxId=null,this.sound.playWarmThanks(),this.pushBubble("box_thanks",{...t.dropTarget},t.thanksBubble,"warm",3),t.id==="act3_roommate_box"&&(mc(this.act3),this.roommateBond="bond_warm"))}}handleLightAttemptOutcome(t){const e=this.config.LIGHT_BURST_RADIUS;if(t==="success"){for(const n of this.level.boxes)if(n.state==="waiting"&&ge(this.player.pos,n.pos)<=e){n.state="rejected";const s=this.level.npcs.find(r=>r.id===n.ownerId);n.id==="act3_roommate_box"?(gc(this.act3),this.roommateBond="bond_cooled",this.commitCrackAndBuriedAudio("act3_reject","success"),this.sound.playRejectSting(),this.player.rejectStaggerTimer=this.config.REJECT_STAGGER_DURATION,this.player.staggerDir={x:-1,y:0},this.trauma=Math.min(1,this.trauma+.55),s&&(s.bubbleText=n.rejectBubble,s.bubbleTimer=3.2,s.walkingAway=!0,s.walkTarget={x:-690,y:-40},s.walkSpeed=64,s.cone&&(s.cone.active=!0)),this.pushBubble("rm_reject",{...n.pos},n.rejectBubble,"sting",3.2)):(this.sound.playBreakthroughChime(),this.pushBubble("cm_reject",{...n.pos},n.rejectBubble,"cold",2.4));return}}for(const n of this.level.nodes)if(!(!n.active||n.completed||!(n.kind==="act1_call_zone"&&this.act1CallActive)&&ge(this.player.pos,n.pos)>Math.max(n.radius,e))){if(n.kind==="tutorial_lamp"&&t==="success"){n.completed=!0,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(2),this.sound.playFeltPianoInterval([62,69],.085,.24,3);const r=this.level.nodes.find(a=>a.kind==="act_exit_door");r&&(r.active=!0);return}if(n.kind==="act1_opt"){n.completed=!0,this.commitCrackAndBuriedAudio("act1_opt",t),t==="success"&&(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(4),this.pushBubble("a1_opt_ok",{...n.pos},"原来是这样，谢了","warm",2.8));return}if(n.kind==="act1_call_zone"&&this.act1CallActive&&t==="success"){n.completed=!0,this.act1CallActive=!1,this.player.act1CallMode=!1,this.player.stealthDisabled=!1,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(5),this.sound.playFeltPianoInterval([64,71],.08,.28,3.2),this.commitCrackAndBuriedAudio("act1_call","success");const r=this.level.npcs.find(o=>o.id==="a1b_teacher");r&&(r.bubbleText="答得很透彻，请坐",r.bubbleTimer=4,r.cone&&(r.cone.active=!1));const a=this.level.nodes.find(o=>o.kind==="act_exit_door");a&&(a.active=!0);return}if(n.kind==="act2_opt"){n.completed=!0,this.commitCrackAndBuriedAudio("act2_opt",t),t==="success"?(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(0),this.pushBubble("a2_opt_ok",{...n.pos},"……哦，好吧","neutral",2.5)):this.pushBubble("a2_opt_fail",{...n.pos},"怎么突然不说话了","sting",2.6);return}if(n.kind==="act3_opportunity_door"){const r=Ya(this.act3,this.player.lightPower,this.config);this.commitCrackAndBuriedAudio("act3_door",r.entered?"success":"failed"),r.entered?(n.completed=!0,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(-2),this.loadAct("act3_cold",this.player.lightPower)):this.sound.playDoorShutClick();return}if(n.kind==="act4_ta_window"&&!this.act4TaDeparted){n.completed=!0,this.commitCrackAndBuriedAudio("act4_ta",t),t==="success"&&(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(2));const r=this.level.npcs.find(a=>a.kind==="ta");r&&(r.bubbleText="保重",r.bubbleTimer=2,r.walkingAway=!0,r.walkTarget={x:0,y:-490},r.walkSpeed=52),this.act4TaDeparted=!0;return}if(n.kind==="act4_final_door"){const r=_c(this.act4,this.ledger,this.config);r.action==="fail_knock_1"||r.action==="fail_knock_2"?(this.sound.playMultiGazeBreak(),r.crackAdded&&(this.sound.playCrackSeed("buried"),this.renderer.triggerHapticCornerPulse(.4)),this.trauma=Math.min(1,this.trauma+.48),this.player.staggerTimer=.42,this.player.staggerDir={x:0,y:1},r.action==="fail_knock_1"&&this.repatternArenaStage2()):r.action==="trigger_reveal"&&(this.player.pos={x:0,y:Math.max(this.player.pos.y,-152)},this.player.facing=-Math.PI/2,this.sound.cutToAbsoluteSilence(),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null));return}}t==="success"&&this.sound.playBreakthroughChime(-5)}commitCrackAndBuriedAudio(t,e){this.ledger.commitAttempt(t,e).added&&(this.sound.playCrackSeed("buried"),this.renderer.triggerHapticCornerPulse(.38))}activateAct2Stage(){if(this.act2StageActive)return;this.act2StageActive=!0,this.player.stealthDisabled=!0,this.player.lightSputterOnly=!0,this.player.sputterPhase="idle",this.player.sputterTimer=0,this.player.sputterCommitted=!1;const t=this.level.npcs.find(e=>e.id==="a2_host");t&&(t.bubbleText="抽中了！来展示一个？",t.bubbleTimer=6);for(const e of["a2_aud_1","a2_aud_2","a2_host"]){const n=this.level.npcs.find(s=>s.id===e);n?.cone&&(n.cone.locked=!0,n.cone.baseAngle=Math.atan2(this.player.pos.y-n.pos.y,this.player.pos.x-n.pos.x),n.cone.angle=n.cone.baseAngle,n.cone.sweepAmplitude=.04)}}onAct2SputterExtinguished(){const t=this.level.nodes.find(n=>n.kind==="act2_stage_zone");t&&(t.completed=!0),this.act2StageActive=!1,this.act2ApplauseTimer=2.6,this.sound.playPoliteApplause(),this.commitCrackAndBuriedAudio("act2_party","sputtered");const e=this.level.npcs.find(n=>n.id==="a2_host");e&&(e.bubbleText="哈哈没事，下一个",e.bubbleTimer=3.2)}repatternArenaStage2(){const t=this.level.npcs.find(s=>s.id==="a4b_judge_l"),e=this.level.npcs.find(s=>s.id==="a4b_judge_r"),n=this.level.npcs.find(s=>s.id==="a4b_judge_mid");t?.cone&&(t.cone.sweepSpeed=1.38,t.cone.sweepAmplitude=.72),e?.cone&&(e.cone.sweepSpeed=1.25,e.cone.sweepAmplitude=.68),n?.cone&&(n.cone.baseAngle=-Math.PI*.56,n.cone.sweepSpeed=1.2)}stepAct3ColdRoom(t,e){const n=this.level.npcs.find(a=>a.id==="a3c_interviewer");n?.cone&&(n.cone.angle=Math.PI*(.3+this.act3.coldRoomBeamProgress*.42));const s=this.level.npcs.find(a=>a.id==="a3c_roommate_outside");s&&(s.hidden=!this.act3.coldRoomRoommateVisible),Za(this.level.npcs,this.player,t,this.elapsedTime,this.config,e);const r=$a(this.act3,t,this.player.lightPower,!1,this.config);r.updatedLightPower!==null&&(this.player.lightPower=r.updatedLightPower),this.sound.updateContinuous({dt:t,stealthed:!1,gazeCount:0,gazeIntensity:0,chargingLight:!1,lightCharge:0,moveSpeed:0,squeezingGap:!1,inSilenceBeat:!1}),r.transitionToAct4&&this.beginTransition("act4a")}stepActTriggers(t){if(this.level.actId==="act1a"){const e=this.level.nodes.find(n=>n.kind==="act_exit_door");e?.active&&ge(this.player.pos,e.pos)<=e.radius&&this.beginTransition("act1b");return}if(this.level.actId==="act1b"){const e=this.level.nodes.find(s=>s.kind==="act1_call_zone");if(e&&!e.completed&&!this.act1CallActive&&(ge(this.player.pos,e.pos)<=e.radius||this.player.pos.y<=-95)){this.act1CallActive=!0,this.player.stealthDisabled=!0,this.player.act1CallMode=!0;const s=this.level.npcs.find(r=>r.id==="a1b_teacher");s&&(s.bubbleText="后排那位同学，你来说一下",s.bubbleTimer=8,s.cone&&(s.cone.baseAngle=Math.atan2(this.player.pos.y-s.pos.y,this.player.pos.x-s.pos.x),s.cone.angle=s.cone.baseAngle,s.cone.sweepAmplitude=.02))}const n=this.level.nodes.find(s=>s.kind==="act_exit_door");n?.active&&ge(this.player.pos,n.pos)<=n.radius&&this.beginTransition("act2");return}if(this.level.actId==="act2"){const e=this.level.nodes.find(s=>s.kind==="act2_stage_zone");if(e&&!e.completed&&!this.act2StageActive&&ge(this.player.pos,e.pos)<=e.radius&&this.activateAct2Stage(),this.act2ApplauseTimer>0&&(this.act2ApplauseTimer=Math.max(0,this.act2ApplauseTimer-t),this.act2ApplauseTimer===0)){this.player.lightSputterOnly=!1,this.player.stealthDisabled=!1;const s=this.level.nodes.find(r=>r.kind==="act_exit_door");s&&(s.active=!0)}const n=this.level.nodes.find(s=>s.kind==="act_exit_door");n?.active&&ge(this.player.pos,n.pos)<=n.radius&&this.beginTransition("act3");return}if(this.level.actId==="act3"){this.act3OpeningPanTimer>0&&(this.act3OpeningPanTimer=Math.max(0,this.act3OpeningPanTimer-t));const e=this.level.nodes.find(r=>r.kind==="act3_opportunity_door"),n=!!(e&&ge(this.player.pos,e.pos)<=e.radius+16);if(n&&this.act3.outcome==="pending"&&this.act3.roommateState==="rejected"&&!this.act3.doorClosed&&this.player.pos.x>=580){const r=Ya(this.act3,this.player.lightPower,this.config);if(this.commitCrackAndBuriedAudio("act3_door",r.entered?"success":"failed"),r.entered){this.sound.playBreakthroughChime(-2),this.loadAct("act3_cold",this.player.lightPower);return}}const s=$a(this.act3,t,this.player.lightPower,n,this.config);s.doorJustClosed&&this.sound.playDoorShutClick(),s.showSettlementText&&this.ui.showIntertitle(s.showSettlementText),s.updatedLightPower!==null&&(this.player.lightPower=s.updatedLightPower),s.transitionToAct4&&this.beginTransition("act4a");return}if(this.level.actId==="act4a"){const e=this.level.npcs.find(r=>r.id==="captain_stairwell");e&&!e.hidden&&(!this.act4CaptainGlimpseStarted&&this.player.pos.y<245&&(this.act4CaptainGlimpseStarted=!0),this.act4CaptainGlimpseStarted&&(this.act4CaptainGlimpseTimer+=t,this.act4CaptainGlimpseTimer>=2.2&&!e.walkingAway&&(e.cuppingLight=!1,e.walkingAway=!0,e.walkTarget={x:-395,y:175},e.walkSpeed=95),this.act4CaptainGlimpseTimer>=3&&(e.hidden=!0)));const n=this.level.npcs.find(r=>r.kind==="ta");n&&!this.act4TaDeparted&&this.player.pos.y<-40&&(this.act4TaTimer+=t,this.act4TaTimer>=8.5&&(this.act4TaDeparted=!0,n.bubbleTimer=0,n.walkingAway=!0,n.walkTarget={x:0,y:-490},n.walkSpeed=52)),n&&n.pos.y<=-435&&(n.hidden=!0);const s=this.level.nodes.find(r=>r.kind==="act_exit_door");s?.active&&ge(this.player.pos,s.pos)<=s.radius&&this.beginTransition("act4b");return}if(this.level.actId==="act4b"){const e=this.act4.phase==="walking_through"&&this.player.pos.y<-295,n=ja(this.act4,t,e,!1,this.config);this.act4.phase==="stage1"||this.act4.phase==="stage2"||this.act4.phase==="final_window"?this.ui.setArenaClock(Ka(this.act4.displayClockSec),this.act4.phase==="final_window"):this.ui.setArenaClock(null);for(const s of n.newlyLitCracks)this.sound.playFinaleCrackWithEcho(s.entry.scene_echo_tag,s.index),this.trauma=Math.min(1,this.trauma+.14),this.renderer.triggerHapticCornerPulse(.85);n.doorOpenStarted&&this.sound.playDoorOpen(n.doorOpenStarted),n.playerControlRestored&&(this.player.stealthDisabled=!1,this.sound.setAmbient("empty_room"),this.sound.startEpilogueBreeze()),this.act4.phase==="stopped_outside"&&(this.ui.showIntertitle("你停在了门外。"),this.fadeBlack=this.act4.epilogueFadeAlpha),n.enterCredits&&(this.creditsShown=!0,this.ui.hideIntertitle(),this.ui.showCredits(!1))}}pushBubble(t,e,n,s,r){this.transientBubbles=this.transientBubbles.filter(a=>a.id!==t),this.transientBubbles.push({id:t,pos:e,text:n,tone:s,timer:r})}renderCurrentFrame(t){const e=this.getGazeOccluders();let n=null,s,r=null,a=null;if(this.level.actId==="act2"&&this.act2ApplauseTimer>.45){const l=this.level.npcs.find(c=>c.kind==="ta");l&&(n={x:this.player.pos.x*.25+l.pos.x*.75,y:this.player.pos.y*.25+l.pos.y*.75},s=.95,r={y:5.8,z:4.8},a=Math.atan2(l.pos.y-this.player.pos.y,l.pos.x-this.player.pos.x))}else if(this.level.actId==="act3"&&this.act3OpeningPanTimer>.3)n={x:355,y:0},s=.85,r={y:8.4,z:5.4};else if(this.level.actId==="act3_cold")n={x:0,y:74},s=.85,r={y:5.2,z:6.5};else if(this.level.actId==="act4b"){if(this.act4.phase==="revealing_cracks")n={x:0,y:-254},s=1.92,r={y:.45,z:6.8};else if(this.act4.phase==="opening_door")n={x:0,y:-254},s=1.5,r={y:2.2,z:6.4};else if(this.act4.phase==="epilogue_corridor"){const l=Math.min(-690,this.player.pos.y-195);n={x:this.player.pos.x*.35,y:l},s=1.95,r={y:1.45,z:7.4}}}if(this.renderer.renderFrame({level:this.level,player:this.player,npcs:this.level.npcs,occluders:e,act3:this.act3,act4:this.act4,crackLog:this.ledger.log,settings:this.settings,cameraFocusOverride:n,cameraTargetY:s,cameraZoomOverride:r,glanceWorldAngle:a,trauma:this.trauma,fadeBlack:this.fadeBlack,time:this.elapsedTime,dt:t}),!this.started||this.creditsShown||this.level.actId==="act3_cold"||this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"))this.ui.clearBubbles();else{const l=[];for(const d of this.level.npcs)if(!d.hidden&&d.bubbleText&&(d.bubbleTimer??0)>0&&(ge(this.player.pos,d.pos)<=440||this.act1CallActive||this.act2StageActive||this.act2ApplauseTimer>0)){const m=this.renderer.projectWorldToScreen(d.pos,1.98);l.push({id:`npc_${d.id}`,text:d.bubbleText,screenX:m.x,screenY:m.y,tone:d.kind==="roommate"&&this.roommateBond==="bond_cooled"?"sting":"neutral",visible:m.visible})}for(const d of this.transientBubbles){const m=this.renderer.projectWorldToScreen(d.pos,1.85);l.push({id:d.id,text:d.text,screenX:m.x,screenY:m.y,tone:d.tone,visible:m.visible})}this.ui.updateBubbles(l);const c=this.input.getBindings(),h=tn(c.stealth),u=tn(c.light);let p=null;if(this.act1CallActive)p=`隐身失灵 · 长按 ${u} / 空格 坚持答完`;else if(this.act2StageActive)p=`隐身失灵 · 长按 ${u} / 空格`;else{const d=this.level.boxes.find(_=>_.state==="carried"),m=this.level.boxes.find(_=>_.state==="waiting"&&ge(this.player.pos,_.pos)<=175);if(d)p=d.heavy?`按住 ${h} 护送到左侧楼下光圈（松开即放下）`:`按住 ${h} 送到左侧课桌光圈`;else if(m)p=m.heavy?`按住 ${h} 隐身帮搬（往左反方向） · 长按 ${u} / 空格 亮灯推开`:`按住 ${h} 隐身顺手帮递 · 或直接离开`;else{for(const _ of this.level.nodes){if(!_.active||_.completed)continue;const g=ge(this.player.pos,_.pos);if(_.kind==="tutorial_lamp"&&g<=440){p=g<=125?`长按 ${u} / 空格 / 左键 点亮落地灯`:`走向前方落地灯 · 长按 ${u} / 空格 点亮`;break}if((_.kind==="act1_opt"||_.kind==="act2_opt")&&g<=165){p=`${_.label??"互动"} · 长按 ${u} / 空格`;break}if(_.kind==="act4_ta_window"&&!this.act4TaDeparted&&g<=170){p=`长按 ${u} / 空格 亮灯告别 · 或静默擦肩`;break}if(_.kind==="act4_final_door"&&this.level.actId==="act4b"&&(this.act4.phase==="stage1"||this.act4.phase==="stage2"||this.act4.phase==="final_window")&&g<=260){p=this.act4.phase==="final_window"?`长按 ${u} / 空格`:`到门前长按 ${u} / 空格 撞门`;break}if(_.kind==="act_exit_door"&&g<=360){p=this.level.actId==="act1a"?"走向敞开的门 → 走进走廊":this.level.actId==="act4a"?"走向右侧敞开的门 → 进入赛场":"走向敞开的门 →";break}}!p&&this.level.actId==="act3"&&this.act3.roommateState==="rejected"&&!this.act3.doorClosed&&this.act3.outcome==="pending"?p=`冲向右侧正在合拢的门（按住 ${h} 躲开红光） →`:!p&&this.level.actId==="act1b"&&this.player.pos.y>130&&!this.player.stealthed&&(p=`按住 ${h} / 右键 隐身穿过红光与掩体`)}}this.ui.setActionWhisper(p)}this.debugEnabled&&this.ui.updateDebugMeta({actId:this.level.actId,crackCount:this.ledger.count,crackIds:this.ledger.log.map(l=>l.event_id),lightPower:this.player.lightPower,bond:this.roommateBond,phase:this.level.actId==="act4b"?this.act4.phase:this.level.actId==="act3"?this.act3.outcome:"active",gazeCount:this.player.gazeCount})}dispose(){this.rafId!==null&&cancelAnimationFrame(this.rafId),this.input.dispose()}}const dl=document.getElementById("canvas-root"),fl=document.getElementById("overlay-root");dl&&fl&&new M0(dl,fl);
