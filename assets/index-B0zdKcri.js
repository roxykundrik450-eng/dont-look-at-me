(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();class xc{ctx=null;masterGain=null;worldLowpass=null;dryFinaleBus=null;roomConvolver=null;roomWetGain=null;memoryConvolver=null;memoryWetGain=null;ambientSource=null;ambientFilter=null;ambientGain=null;humOsc1=null;humOsc2=null;humFilter=null;humGain=null;chargeOsc1=null;chargeOsc2=null;chargeFilter=null;chargeGain=null;epilogueBreezeSource=null;epilogueBreezeGain=null;noiseBuffer=null;pinkNoiseBuffer=null;initialized=!1;masterVolume=.8;isStealthed=!1;currentAmbient="silence";heartbeatTimer=0;stepTimer=0;chargeFlutterPhase=0;config;constructor(t){this.config=t}setConfig(t){this.config=t}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.masterVolume,this.ctx.currentTime,.03)}unlock(){if(typeof window>"u")return;const t=window.AudioContext||window.webkitAudioContext;if(t){if(!this.ctx){try{this.ctx=new t}catch{return}this.buildGraph()}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}}buildGraph(){if(!this.ctx||this.initialized)return;const t=this.ctx;this.masterGain=t.createGain(),this.masterGain.gain.value=this.masterVolume;const e=t.createDynamicsCompressor();e.threshold.value=-8,e.knee.value=12,e.ratio.value=4,e.attack.value=.005,e.release.value=.14,this.masterGain.connect(e),e.connect(t.destination),this.worldLowpass=t.createBiquadFilter(),this.worldLowpass.type="lowpass",this.worldLowpass.frequency.value=this.config.NORMAL_LOWPASS_HZ,this.worldLowpass.Q.value=.85,this.worldLowpass.connect(this.masterGain),this.dryFinaleBus=t.createGain(),this.dryFinaleBus.gain.value=1,this.dryFinaleBus.connect(this.masterGain),this.noiseBuffer=this.createWhiteNoiseBuffer(t,3),this.pinkNoiseBuffer=this.createPinkNoiseBuffer(t,4),this.roomConvolver=t.createConvolver(),this.roomConvolver.buffer=this.createRoomIR(t,1.65,2.4,3400),this.roomWetGain=t.createGain(),this.roomWetGain.gain.value=.34,this.roomConvolver.connect(this.roomWetGain),this.roomWetGain.connect(this.worldLowpass),this.memoryConvolver=t.createConvolver(),this.memoryConvolver.buffer=this.createRoomIR(t,2.6,1.75,2100);const n=t.createBiquadFilter();n.type="bandpass",n.frequency.value=1350,n.Q.value=.7,this.memoryWetGain=t.createGain(),this.memoryWetGain.gain.value=.72,this.memoryConvolver.connect(n),n.connect(this.memoryWetGain),this.memoryWetGain.connect(this.dryFinaleBus),this.ambientSource=t.createBufferSource(),this.ambientSource.buffer=this.pinkNoiseBuffer,this.ambientSource.loop=!0,this.ambientFilter=t.createBiquadFilter(),this.ambientFilter.type="bandpass",this.ambientFilter.frequency.value=340,this.ambientFilter.Q.value=.65,this.ambientGain=t.createGain(),this.ambientGain.gain.value=1e-4,this.ambientSource.connect(this.ambientFilter),this.ambientFilter.connect(this.ambientGain),this.ambientGain.connect(this.worldLowpass),this.ambientSource.start(),this.humOsc1=t.createOscillator(),this.humOsc2=t.createOscillator(),this.humOsc1.type="sawtooth",this.humOsc2.type="triangle",this.humOsc1.frequency.value=57.5,this.humOsc2.frequency.value=60.8,this.humFilter=t.createBiquadFilter(),this.humFilter.type="lowpass",this.humFilter.frequency.value=175,this.humFilter.Q.value=2.4,this.humGain=t.createGain(),this.humGain.gain.value=1e-4,this.humOsc1.connect(this.humFilter),this.humOsc2.connect(this.humFilter),this.humFilter.connect(this.humGain),this.humGain.connect(this.worldLowpass),this.humOsc1.start(),this.humOsc2.start(),this.chargeOsc1=t.createOscillator(),this.chargeOsc2=t.createOscillator(),this.chargeOsc1.type="sine",this.chargeOsc2.type="triangle",this.chargeOsc1.frequency.value=196,this.chargeOsc2.frequency.value=293.66,this.chargeFilter=t.createBiquadFilter(),this.chargeFilter.type="lowpass",this.chargeFilter.frequency.value=950,this.chargeFilter.Q.value=1.6,this.chargeGain=t.createGain(),this.chargeGain.gain.value=1e-4,this.chargeOsc1.connect(this.chargeFilter),this.chargeOsc2.connect(this.chargeFilter),this.chargeFilter.connect(this.chargeGain),this.chargeGain.connect(this.worldLowpass),this.roomConvolver&&this.chargeGain.connect(this.roomConvolver),this.chargeOsc1.start(),this.chargeOsc2.start(),this.initialized=!0,this.setAmbient(this.currentAmbient)}createWhiteNoiseBuffer(t,e){const n=Math.floor(t.sampleRate*e),s=t.createBuffer(1,n,t.sampleRate),r=s.getChannelData(0);for(let o=0;o<n;o++)r[o]=Math.random()*2-1;return s}createPinkNoiseBuffer(t,e){const n=Math.floor(t.sampleRate*e),s=t.createBuffer(1,n,t.sampleRate),r=s.getChannelData(0);let o=0,a=0,l=0,c=0,h=0,u=0,f=0;for(let d=0;d<n;d++){const g=Math.random()*2-1;o=.99886*o+g*.0555179,a=.99332*a+g*.0750759,l=.969*l+g*.153852,c=.8665*c+g*.3104856,h=.55*h+g*.5329522,u=-.7616*u-g*.016898,r[d]=(o+a+l+c+h+u+f+g*.5362)*.08,f=g*.115926}return s}createRoomIR(t,e,n,s){const r=Math.floor(t.sampleRate*e),o=t.createBuffer(2,r,t.sampleRate),a=Math.exp(-2*Math.PI*s/t.sampleRate);for(let l=0;l<2;l++){const c=o.getChannelData(l);let h=0;for(let u=0;u<r;u++){const f=u/r,d=Math.pow(1-f,n);h=(Math.random()*2-1)*d*(1-a)+h*a,c[u]=h*.65}}return o}setAmbient(t){if(this.currentAmbient=t,!this.ctx||!this.ambientFilter||!this.ambientGain)return;const e=this.ctx.currentTime,s={empty_room:{freq:260,q:.7,gain:.055},lecture:{freq:440,q:.55,gain:.075},party:{freq:620,q:.45,gain:.11},corridor:{freq:310,q:.85,gain:.065},cold_room:{freq:185,q:1.8,gain:.07},arena:{freq:380,q:.75,gain:.085},silence:{freq:300,q:.7,gain:1e-4}}[t];this.ambientFilter.frequency.setTargetAtTime(s.freq,e,.25),this.ambientFilter.Q.setTargetAtTime(s.q,e,.25),this.ambientGain.gain.setTargetAtTime(s.gain,e,t==="silence"?.06:.28)}cutToAbsoluteSilence(){if(this.setAmbient("silence"),this.stopEpilogueBreeze(.02),!this.ctx||!this.humGain||!this.worldLowpass)return;const t=this.ctx.currentTime;this.humGain.gain.cancelScheduledValues(t),this.humGain.gain.setTargetAtTime(1e-4,t,.03),this.chargeGain&&(this.chargeGain.gain.cancelScheduledValues(t),this.chargeGain.gain.setTargetAtTime(1e-4,t,.02)),this.worldLowpass.frequency.setTargetAtTime(this.config.NORMAL_LOWPASS_HZ,t,.05)}updateContinuous(t){if(!this.ctx||!this.initialized||!this.worldLowpass||!this.humGain||!this.humFilter)return;const e=this.ctx.currentTime;if(t.stealthed!==this.isStealthed){this.isStealthed=t.stealthed,t.stealthed&&this.playStealthClothRustle();const r=t.stealthed?this.config.STEALTH_LOWPASS_HZ:this.config.NORMAL_LOWPASS_HZ;this.worldLowpass.frequency.cancelScheduledValues(e),this.worldLowpass.frequency.setValueAtTime(Math.max(120,this.worldLowpass.frequency.value),e),this.worldLowpass.frequency.exponentialRampToValueAtTime(r,e+this.config.STEALTH_LOWPASS_RAMP_SEC)}if(t.inSilenceBeat){this.humGain.gain.setTargetAtTime(1e-4,e,.04),this.chargeGain&&this.chargeGain.gain.setTargetAtTime(1e-4,e,.03);return}const n=!t.stealthed&&t.gazeCount>0,s=n?Math.min(.24,.09+t.gazeIntensity*.09+(t.gazeCount>1?.07:0)):1e-4;if(this.humGain.gain.setTargetAtTime(s,e,.08),this.humFilter.frequency.setTargetAtTime(n?155+t.gazeIntensity*140+(t.gazeCount>1?90:0):130,e,.08),this.chargeOsc1&&this.chargeOsc2&&this.chargeFilter&&this.chargeGain)if(t.chargingLight&&t.lightCharge>.015){this.chargeFlutterPhase+=t.dt*(t.gazeCount>=2?26:t.gazeCount===1?15:12);const r=!!(t.act1CallMode&&t.lightCharge<.5),o=!!(t.act1CallMode&&t.lightCharge>=.5),a=196*Math.pow(2,t.lightCharge*.96),l=t.gazeCount>=2?Math.sin(this.chargeFlutterPhase)*14:t.gazeCount===1||r?Math.sin(this.chargeFlutterPhase)*6.5:Math.sin(this.chargeFlutterPhase*.45)*1.2,c=t.gazeCount>=2?1.06:1.498;this.chargeOsc1.frequency.setTargetAtTime(Math.max(110,a+l),e,.04),this.chargeOsc2.frequency.setTargetAtTime(Math.max(120,(a+l)*c),e,.04);const h=o?1650+t.lightCharge*900:t.gazeCount>=2?520+t.lightCharge*420:780+t.lightCharge*950;this.chargeFilter.frequency.setTargetAtTime(h,e,.05);const u=r?.65+.35*Math.sin(this.chargeFlutterPhase*1.2):1,f=(.024+t.lightCharge*.062)*u;this.chargeGain.gain.setTargetAtTime(f,e,.04)}else this.chargeGain.gain.setTargetAtTime(1e-4,e,.05);if(t.chargingLight&&(t.gazeCount>0||t.lightCharge>.15)||n){const r=Math.max(t.lightCharge*(t.gazeCount>0?1:.45),n?.35+t.gazeIntensity*.45:0),o=Math.max(.36,.88-r*.46);this.heartbeatTimer-=t.dt,this.heartbeatTimer<=0&&(this.heartbeatTimer=o,this.playHeartbeatThump(.14+r*.24))}else this.heartbeatTimer=Math.min(this.heartbeatTimer,.18);if(!t.stealthed&&t.moveSpeed>28){const r=t.squeezingGap?.56:Math.max(.28,.48-t.moveSpeed/1400);this.stepTimer-=t.dt,this.stepTimer<=0&&(this.stepTimer=r,this.playFootstep(t.squeezingGap))}else this.stepTimer=.08}playHeartbeatThump(t){if(!this.ctx||!this.worldLowpass)return;const e=this.ctx,n=e.currentTime,s=(r,o,a,l)=>{const c=e.createOscillator(),h=e.createGain();c.type="sine",c.frequency.setValueAtTime(o,n+r),c.frequency.exponentialRampToValueAtTime(a,n+r+.11),h.gain.setValueAtTime(1e-4,n+r),h.gain.linearRampToValueAtTime(l,n+r+.015),h.gain.exponentialRampToValueAtTime(1e-4,n+r+.15),c.connect(h),h.connect(this.worldLowpass),c.start(n+r),c.stop(n+r+.17)};s(0,74,35,t),s(.15,60,32,t*.65)}playTASkippedBeat(){if(!this.ctx||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=(s,r,o)=>{const a=t.createOscillator(),l=t.createGain();a.type="sine",a.frequency.setValueAtTime(r,e+s),a.frequency.exponentialRampToValueAtTime(34,e+s+.12),l.gain.setValueAtTime(1e-4,e+s),l.gain.linearRampToValueAtTime(o,e+s+.014),l.gain.exponentialRampToValueAtTime(1e-4,e+s+.16),a.connect(l),l.connect(this.worldLowpass),a.start(e+s),a.stop(e+s+.18)};n(0,68,.18),n(.32,78,.22),n(.45,62,.14)}playFootstep(t){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const e=this.ctx,n=e.currentTime,s=e.createBufferSource();s.buffer=this.noiseBuffer;const r=e.createBiquadFilter();r.type="bandpass",r.frequency.value=t?520:280+Math.random()*90,r.Q.value=t?1.8:1.1;const o=e.createGain(),a=t?.11:.048;o.gain.setValueAtTime(1e-4,n),o.gain.linearRampToValueAtTime(t?.08:.042,n+.01),o.gain.exponentialRampToValueAtTime(1e-4,n+a),s.connect(r),r.connect(o),o.connect(this.worldLowpass),s.start(n,Math.random()*1.5,a+.02)}playStealthDenied(){if(!this.ctx||!this.dryFinaleBus)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="triangle",n.frequency.setValueAtTime(165,e),n.frequency.exponentialRampToValueAtTime(82,e+.055),s.gain.setValueAtTime(.12,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.065),n.connect(s),s.connect(this.dryFinaleBus),n.start(e),n.stop(e+.075)}playBreakthroughChime(t=0){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const e=this.ctx,n=e.currentTime,s=392*Math.pow(2,t/12),r=[[1,.2,1.35],[2,.09,.95],[3.005,.045,.65],[5.01,.02,.35]];for(const[o,a,l]of r){const c=e.createOscillator(),h=e.createGain();c.type="sine",c.frequency.setValueAtTime(s*o,n),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(a,n+.008),h.gain.exponentialRampToValueAtTime(1e-4,n+l),c.connect(h),h.connect(this.worldLowpass),h.connect(this.roomConvolver),c.start(n),c.stop(n+l+.05)}}playWarmThanks(){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime;[392,493.88].forEach((s,r)=>{const o=e+r*.14,a=t.createOscillator(),l=t.createGain();a.type="sine",a.frequency.setValueAtTime(s,o),l.gain.setValueAtTime(1e-4,o),l.gain.linearRampToValueAtTime(.11,o+.015),l.gain.exponentialRampToValueAtTime(1e-4,o+.85),a.connect(l),l.connect(this.worldLowpass),l.connect(this.roomConvolver),a.start(o),a.stop(o+.9)})}playMultiGazeBreak(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="sawtooth",n.frequency.setValueAtTime(220,e),n.frequency.exponentialRampToValueAtTime(64,e+.24);const r=t.createBiquadFilter();r.type="lowpass",r.frequency.setValueAtTime(640,e),r.frequency.exponentialRampToValueAtTime(140,e+.24),s.gain.setValueAtTime(.15,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.26),n.connect(r),r.connect(s),s.connect(this.worldLowpass),n.start(e),n.stop(e+.28)}playRejectSting(){if(!this.ctx||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=[311.13,329.63];for(const s of n){const r=t.createOscillator(),o=t.createGain(),a=t.createBiquadFilter();r.type="sawtooth",r.frequency.value=s,a.type="bandpass",a.frequency.value=1100,a.Q.value=1.6,o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.085,e+.012),o.gain.exponentialRampToValueAtTime(1e-4,e+.42),r.connect(a),a.connect(o),o.connect(this.worldLowpass),o.connect(this.roomConvolver),r.start(e),r.stop(e+.46)}}playSputterIgnite(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.noiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(700,e),s.frequency.linearRampToValueAtTime(1400,e+.35),s.Q.value=2;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.07,e+.14),r.gain.exponentialRampToValueAtTime(1e-4,e+.42),n.connect(s),s.connect(r),r.connect(this.worldLowpass),n.start(e,Math.random(),.44)}playSputterCrackle(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.noiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.value=2900+Math.random()*700,s.Q.value=3.2;const r=t.createGain();r.gain.setValueAtTime(.14,e),r.gain.exponentialRampToValueAtTime(1e-4,e+.055),n.connect(s),s.connect(r),r.connect(this.worldLowpass),n.start(e,Math.random()*1.5,.07)}playPoliteApplause(){if(!this.ctx||!this.noiseBuffer||!this.worldLowpass||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=[.08,.16,.25,.33,.41,.52,.61,.74,.85,.99,1.15,1.32,1.54,1.78];for(const s of n){const r=e+s+(Math.random()-.5)*.03,o=t.createBufferSource();o.buffer=this.noiseBuffer;const a=t.createBiquadFilter();a.type="bandpass",a.frequency.value=1150+Math.random()*550,a.Q.value=1.5;const l=t.createGain(),c=Math.max(.3,1-s/2.2);l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.095*c,r+.005),l.gain.exponentialRampToValueAtTime(1e-4,r+.085),o.connect(a),a.connect(l),l.connect(this.worldLowpass),l.connect(this.roomConvolver),o.start(r,Math.random()*1.5,.1)}}playCrackSeed(t,e=0){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus)return;const n=this.ctx,s=n.currentTime;let r=1;t==="buried"?r=Math.pow(10,this.config.CRACK_SEED_DB_OFFSET/20)*.72:t==="finale"?r=.92:r=.56;const o=n.createGain();if(o.gain.value=r,o.connect(this.dryFinaleBus),t==="finale"&&this.roomConvolver){const _=n.createGain();_.gain.value=.25,o.connect(_),_.connect(this.roomConvolver)}const a=1+e*.015,l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="highpass",c.frequency.value=3200;const h=n.createGain();h.gain.setValueAtTime(.65,s),h.gain.exponentialRampToValueAtTime(1e-4,s+.014),l.connect(c),c.connect(h),h.connect(o),l.start(s,Math.random()*1.2,.02);const u=[[3480*a,.24,.042],[5920*a,.16,.032],[8410*a,.09,.022]];for(const[_,m,p]of u){const v=n.createOscillator(),M=n.createGain();v.type="sine",v.frequency.setValueAtTime(_,s),v.frequency.exponentialRampToValueAtTime(_*.94,s+p),M.gain.setValueAtTime(m,s),M.gain.exponentialRampToValueAtTime(1e-4,s+p),v.connect(M),M.connect(o),v.start(s),v.stop(s+p+.01)}const f=n.createBufferSource();f.buffer=this.noiseBuffer;const d=n.createBiquadFilter();d.type="bandpass",d.frequency.value=5100,d.Q.value=4.5;const g=n.createGain();g.gain.setValueAtTime(1e-4,s+.006),g.gain.linearRampToValueAtTime(.18,s+.01),g.gain.exponentialRampToValueAtTime(1e-4,s+.036),f.connect(d),d.connect(g),g.connect(o),f.start(s+.006,Math.random()*1.2,.04)}playFinaleCrackWithEcho(t,e){if(this.playCrackSeed("finale",e%3-1),!this.ctx||!this.noiseBuffer||!this.memoryConvolver)return;const n=this.ctx,s=n.currentTime+.03,r=Math.max(.15,Math.min(.2,this.config.REVEAL_ECHO_FRAGMENT_SEC));if(t==="act1_classroom"){const o=n.createBufferSource();o.buffer=this.noiseBuffer;const a=n.createBiquadFilter();a.type="bandpass",a.frequency.setValueAtTime(1650,s),a.frequency.linearRampToValueAtTime(2950,s+r),a.Q.value=2.6;const l=n.createGain();l.gain.setValueAtTime(1e-4,s),l.gain.linearRampToValueAtTime(.16,s+.04),l.gain.exponentialRampToValueAtTime(1e-4,s+r),o.connect(a),a.connect(l),l.connect(this.memoryConvolver),o.start(s,Math.random()*1.2,r+.02)}else if(t==="act2_party")[0,.095].forEach((o,a)=>{const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=a===0?1280:1480,c.Q.value=1.6;const h=n.createGain();h.gain.setValueAtTime(1e-4,s+o),h.gain.linearRampToValueAtTime(.22,s+o+.006),h.gain.exponentialRampToValueAtTime(1e-4,s+o+.075),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+o,Math.random()*1.2,.09)});else if(t==="act3_corridor"){const o=n.createOscillator(),a=n.createGain();o.type="triangle",o.frequency.setValueAtTime(620,s),o.frequency.exponentialRampToValueAtTime(180,s+.04),a.gain.setValueAtTime(.16,s),a.gain.exponentialRampToValueAtTime(1e-4,s+.05),o.connect(a),a.connect(this.memoryConvolver),o.start(s),o.stop(s+.06);const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=420,c.Q.value=1.4;const h=n.createGain();h.gain.setValueAtTime(1e-4,s+.08),h.gain.linearRampToValueAtTime(.15,s+.095),h.gain.exponentialRampToValueAtTime(1e-4,s+r),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+.08,Math.random(),.1)}else[0,.055,.115].forEach((o,a)=>{const l=n.createBufferSource();l.buffer=this.noiseBuffer;const c=n.createBiquadFilter();c.type="bandpass",c.frequency.value=2200+a*240,c.Q.value=3.8;const h=n.createGain();h.gain.setValueAtTime(.18,s+o),h.gain.exponentialRampToValueAtTime(1e-4,s+o+.032),l.connect(c),c.connect(h),h.connect(this.memoryConvolver),l.start(s+o,Math.random()*1.2,.04)})}playDoorOpen(t){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus||!this.roomConvolver)return;const e=this.ctx,n=e.currentTime;[940,2180,380].forEach((o,a)=>{const l=e.createOscillator(),c=e.createGain();l.type=a===2?"triangle":"sine",l.frequency.setValueAtTime(o,n),l.frequency.exponentialRampToValueAtTime(o*.65,n+.055),c.gain.setValueAtTime(a===0?.24:.14,n),c.gain.exponentialRampToValueAtTime(1e-4,n+.068),l.connect(c),c.connect(this.dryFinaleBus),c.connect(this.roomConvolver),l.start(n),l.stop(n+.08)});const r=n+.2;if(t==="narrow"){const o=e.createOscillator(),a=e.createOscillator(),l=e.createGain(),c=e.createBiquadFilter(),h=e.createGain();o.type="sawtooth",o.frequency.setValueAtTime(215,r),o.frequency.linearRampToValueAtTime(365,r+.45),o.frequency.linearRampToValueAtTime(280,r+.62),a.type="sine",a.frequency.value=26,l.gain.value=34,a.connect(l),l.connect(o.frequency),c.type="bandpass",c.frequency.value=640,c.Q.value=2.4,h.gain.setValueAtTime(1e-4,r),h.gain.linearRampToValueAtTime(.16,r+.09),h.gain.setValueAtTime(.14,r+.54),h.gain.exponentialRampToValueAtTime(1e-4,r+.66),o.connect(c),c.connect(h),h.connect(this.dryFinaleBus),h.connect(this.roomConvolver),o.start(r),a.start(r),o.stop(r+.7),a.stop(r+.7)}else{const o=e.createBufferSource();o.buffer=this.pinkNoiseBuffer;const a=e.createBiquadFilter();a.type="bandpass",a.frequency.setValueAtTime(260,r),a.frequency.exponentialRampToValueAtTime(840,r+.65),a.frequency.exponentialRampToValueAtTime(340,r+1.35),a.Q.value=.85;const l=e.createGain();l.gain.setValueAtTime(1e-4,r),l.gain.linearRampToValueAtTime(.28,r+.28),l.gain.exponentialRampToValueAtTime(1e-4,r+1.4),o.connect(a),a.connect(l),l.connect(this.dryFinaleBus),l.connect(this.roomConvolver),o.start(r,0,1.45);const c=e.createOscillator(),h=e.createGain();c.type="triangle",c.frequency.setValueAtTime(118,r),c.frequency.exponentialRampToValueAtTime(88,r+.9),h.gain.setValueAtTime(1e-4,r),h.gain.linearRampToValueAtTime(.14,r+.12),h.gain.exponentialRampToValueAtTime(1e-4,r+1),c.connect(h),h.connect(this.dryFinaleBus),c.start(r),c.stop(r+1.05)}}playDoorShutClick(){if(!this.ctx||!this.dryFinaleBus||!this.roomConvolver)return;const t=this.ctx,e=t.currentTime,n=t.createOscillator(),s=t.createGain();n.type="triangle",n.frequency.setValueAtTime(155,e),n.frequency.exponentialRampToValueAtTime(52,e+.14),s.gain.setValueAtTime(.22,e),s.gain.exponentialRampToValueAtTime(1e-4,e+.18),n.connect(s),s.connect(this.dryFinaleBus),s.connect(this.roomConvolver),n.start(e),n.stop(e+.2)}playStealthClothRustle(){if(!this.ctx||!this.pinkNoiseBuffer||!this.masterGain)return;const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.pinkNoiseBuffer;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(920,e),s.frequency.exponentialRampToValueAtTime(480,e+.085),s.Q.value=1.2;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.045,e+.018),r.gain.exponentialRampToValueAtTime(1e-4,e+.09),n.connect(s),s.connect(r),r.connect(this.masterGain),n.start(e,Math.random()*1.8,.1)}playFeltPianoNote(t,e=.13,n=2.8,s=0){if(!this.ctx||!this.noiseBuffer||!this.dryFinaleBus||!this.roomConvolver)return;const r=this.ctx,o=r.currentTime+s,a=440*Math.pow(2,(t-69)/12),l=r.createBiquadFilter();l.type="lowpass",l.frequency.setValueAtTime(Math.min(2600,a*3.8),o),l.frequency.exponentialRampToValueAtTime(Math.max(380,a*1.4),o+n*.65),l.Q.value=.55;const c=r.createGain();c.gain.setValueAtTime(1e-4,o),c.gain.linearRampToValueAtTime(e,o+.022),c.gain.exponentialRampToValueAtTime(e*.36,o+n*.35),c.gain.exponentialRampToValueAtTime(1e-4,o+n),l.connect(c),c.connect(this.dryFinaleBus),c.connect(this.roomConvolver);const h=[[1,.68,0],[1.0012,.34,0],[2.001,.2,0],[3.004,.06,0]];for(const[g,_,m]of h){const p=r.createOscillator(),v=r.createGain();p.type=g<1.5?"triangle":"sine",p.frequency.setValueAtTime(a*g,o),v.gain.value=_,p.connect(v),v.connect(l),p.start(o),p.stop(o+n+.06)}const u=r.createBufferSource();u.buffer=this.noiseBuffer;const f=r.createBiquadFilter();f.type="lowpass",f.frequency.value=420;const d=r.createGain();d.gain.setValueAtTime(e*.25,o),d.gain.exponentialRampToValueAtTime(1e-4,o+.028),u.connect(f),f.connect(d),d.connect(this.dryFinaleBus),u.start(o,Math.random()*1.2,.035)}playFeltPianoInterval(t,e=.11,n=.32,s=3.2){t.forEach((r,o)=>{this.playFeltPianoNote(r,e,s,o*n)})}startEpilogueBreeze(){if(!this.ctx||!this.pinkNoiseBuffer||!this.dryFinaleBus)return;this.stopEpilogueBreeze(.02);const t=this.ctx,e=t.currentTime,n=t.createBufferSource();n.buffer=this.pinkNoiseBuffer,n.loop=!0;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.value=390,s.Q.value=.75;const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(.048,e+1.4),n.connect(s),s.connect(r),r.connect(this.dryFinaleBus),n.start(e),this.epilogueBreezeSource=n,this.epilogueBreezeGain=r,this.playFeltPianoInterval([57,64],.085,.55,4.2)}stopEpilogueBreeze(t=.015){if(!this.ctx)return;const e=this.ctx.currentTime;if(this.epilogueBreezeGain&&(this.epilogueBreezeGain.gain.cancelScheduledValues(e),this.epilogueBreezeGain.gain.setTargetAtTime(1e-4,e,t),this.epilogueBreezeGain=null),this.epilogueBreezeSource){const n=this.epilogueBreezeSource;this.epilogueBreezeSource=null,setTimeout(()=>{try{n.stop()}catch{}},Math.max(40,t*4e3))}}}const Mc=Object.freeze({PX_PER_METER:60,BASE_MOVE_SPEED:210,STEALTH_SPEED_MULT:1.05,GAZE_WALK_MOVE_MULT:.65,LIGHT_CHARGE_TIME:1.35,LIGHT_CHARGE_UNDER_GAZE_MULT:.45,LIGHT_DRAIN_MULTI_GAZE:.5,MULTI_GAZE_BREAK_TIME:1.2,LIGHT_UNDER_GAZE_MOVE_MULT:.55,LIGHT_IDLE_DECAY_RATE:.004,LIGHT_SUCCESS_RECOVERY:.12,LIGHT_MIN_POWER:.15,ACT3_LOSS_TARGET_POWER:.2,TA_AURA_RADIUS:140,TA_STUTTER_INTERVAL:1.15,TA_LEAK_INTERVAL:1.55,LIGHT_BURST_RADIUS:145,LIGHT_BURST_HITSTOP:.06,SPUTTER_STRUGGLE_TIME:.9,SPUTTER_COMMIT_THRESHOLD:.6,SPUTTER_FLAME_PEAK_TIME:.4,PLAYER_RADIUS:18,CONE_DEFAULT_ANGLE:55,CONE_DEFAULT_RANGE:240,GAZE_EXPOSURE_STAGGER:1.8,GAZE_STAGGER_DURATION:.35,GAZE_STAGGER_PUSHBACK:34,GAZE_SNAP_RADIUS:300,GAZE_SNAP_SPEED:260,CARRY_MOVE_MULT:.85,CARRY_HEAVY_MOVE_MULT:.72,REJECT_STAGGER_DURATION:.4,ACT3_DOOR_WINDOW:48,ACT3_DOOR_GRACE_WINDOW:.15,ACT3_COLD_ROOM_DURATION:4,ACT3_MISS_PAUSE_DURATION:1.5,CRACK_MIN_GUARANTEED:4,CRACK_MAX_TOTAL:9,FULL_OPEN_THRESHOLD:6,CRACK_SEED_DB_OFFSET:-16,FINAL_STAGE_REAL_SEC:110,FINAL_FAIL_ATTEMPTS:2,FINAL_REVEAL_TOTAL_CHIME_SEC:2,REVEAL_ECHO_FRAGMENT_SEC:.18,DOOR_OPEN_AUDIO_SEC:1.8,EPILOGUE_IDLE_FADE_SEC:15,NARROW_SQUEEZE_MOVE_MULT:.46,STEALTH_LOWPASS_RAMP_SEC:.08,STEALTH_LOWPASS_HZ:420,NORMAL_LOWPASS_HZ:16500});function yc(i={}){return{...Mc,...i}}function Me(i,t){return Math.hypot(i.x-t.x,i.y-t.y)}function Is(i){for(;i>Math.PI;)i-=Math.PI*2;for(;i<-Math.PI;)i+=Math.PI*2;return i}function Gs(i,t){return Is(t-i)}function ve(i,t,e){return Math.max(t,Math.min(e,i))}function Zo(i,t,e){return i+(t-i)*ve(e,0,1)}function jo(i){const t=i.x,e=i.y,n=i.x+i.w,s=i.y+i.h;return[{ax:t,ay:e,bx:n,by:e},{ax:n,ay:e,bx:n,by:s},{ax:n,ay:s,bx:t,by:s},{ax:t,ay:s,bx:t,by:e}]}function Sc(i,t,e){const n=ve(i.x,e.x,e.x+e.w),s=ve(i.y,e.y,e.y+e.h),r=i.x-n,o=i.y-s,a=r*r+o*o;if(a>=t*t)return i;if(a>1e-8){const d=Math.sqrt(a),g=t-d;return{x:i.x+r/d*g,y:i.y+o/d*g}}const l=i.x-e.x,c=e.x+e.w-i.x,h=i.y-e.y,u=e.y+e.h-i.y,f=Math.min(l,c,h,u);return f===l?{x:e.x-t,y:i.y}:f===c?{x:e.x+e.w+t,y:i.y}:f===h?{x:i.x,y:e.y-t}:{x:i.x,y:e.y+e.h+t}}function Jo(i,t,e){let n={x:i.x,y:i.y};for(let s=0;s<2;s++)for(const r of e)n=Sc(n,t,r);return n}function Sl(i,t,e,n,s,r){const o=r.bx-r.ax,a=r.by-r.ay,l=e*a-n*o;if(Math.abs(l)<1e-9)return null;const c=r.ax-i,h=r.ay-t,u=(c*a-h*o)/l,f=(c*n-h*e)/l;return u>=0&&u<=s&&f>=-1e-6&&f<=1+1e-6?u:null}function wc(i,t,e,n){const s=Math.cos(t),r=Math.sin(t);let o=e;for(let a=0;a<n.length;a++){const l=Sl(i.x,i.y,s,r,o,n[a]);l!==null&&l<o&&(o=l)}return o}function wl(i,t,e){const n=t.x-i.x,s=t.y-i.y,r=Math.hypot(n,s);if(r<1e-4)return!0;const o=n/r,a=s/r;for(let l=0;l<e.length;l++){const c=Sl(i.x,i.y,o,a,r-1.5,e[l]);if(c!==null&&c>1.5)return!1}return!0}function bc(i,t,e,n,s,r=36){const o=e*.5,a=[];for(let f=0;f<=r;f++)a.push(-o+e*f/r);const l=.0018,c=(n+40)*(n+40);for(let f=0;f<s.length;f++){const d=s[f],g=[[d.ax,d.ay],[d.bx,d.by]];for(const[_,m]of g){const p=_-i.x,v=m-i.y;if(p*p+v*v>c)continue;const M=Gs(t,Math.atan2(v,p));M>=-o&&M<=o&&(M-l>=-o&&a.push(M-l),a.push(M),M+l<=o&&a.push(M+l))}}a.sort((f,d)=>f-d);const h=[];for(const f of a)(h.length===0||f-h[h.length-1]>5e-4)&&h.push(f);const u=[];for(const f of h){const d=t+f,g=wc(i,d,n,s);u.push({x:i.x+Math.cos(d)*g,y:i.y+Math.sin(d)*g})}return u}function Di(){return{doorElapsed:0,doorOpenFraction:1,doorClosed:!1,roommateState:"waiting",bond:"bond_warm",outcome:"pending",missPauseTimer:0,settlementText:null,coldRoomActive:!1,coldRoomTimer:0,coldRoomStartPower:.7,coldRoomDoorSlitFraction:.38,coldRoomRoommateVisible:!0,coldRoomBeamProgress:0,readyForAct4:!1}}function Ds(i,t){return Math.max(t.LIGHT_MIN_POWER,Math.min(i,t.ACT3_LOSS_TARGET_POWER))}function Tc(i){i.roommateState="helped",i.bond="bond_warm"}function Ec(i){i.roommateState="rejected",i.bond="bond_cooled"}function Qo(i,t,e){return i.outcome!=="pending"?{entered:!1,outcome:i.outcome}:i.doorElapsed<=e.ACT3_DOOR_WINDOW+e.ACT3_DOOR_GRACE_WINDOW&&i.roommateState==="rejected"?(i.outcome="rejected_entered",i.coldRoomActive=!0,i.coldRoomTimer=0,i.coldRoomStartPower=t,i.coldRoomDoorSlitFraction=.38,i.coldRoomRoommateVisible=!0,{entered:!0,outcome:"rejected_entered"}):(i.doorClosed=!0,i.doorOpenFraction=0,i.roommateState==="rejected"?i.outcome="rejected_missed":i.outcome="helped_missed",i.missPauseTimer=0,{entered:!1,outcome:i.outcome})}function ta(i,t,e,n,s){const r={doorJustClosed:!1,showSettlementText:null,updatedLightPower:null,enterColdRoom:!1,transitionToAct4:!1};if(i.coldRoomActive){i.coldRoomTimer+=t;const o=ve(i.coldRoomTimer/s.ACT3_COLD_ROOM_DURATION,0,1),a=ve(i.coldRoomTimer/.55,0,1);i.coldRoomDoorSlitFraction=Zo(.38,0,a),i.coldRoomRoommateVisible=i.coldRoomTimer<=.65,i.coldRoomBeamProgress=ve((i.coldRoomTimer-.65)/2.4,0,1);const l=ve((i.coldRoomTimer-.9)/(s.ACT3_COLD_ROOM_DURATION-1.2),0,1),c=Ds(i.coldRoomStartPower,s);return r.updatedLightPower=Zo(i.coldRoomStartPower,c,l*l*(3-2*l)),o>=1&&(i.readyForAct4=!0,r.updatedLightPower=c,r.transitionToAct4=!0),r}if(i.outcome==="pending"){const o=i.doorClosed;return i.doorElapsed+=t,i.doorOpenFraction=ve(1-i.doorElapsed/s.ACT3_DOOR_WINDOW,0,1),i.doorElapsed>s.ACT3_DOOR_WINDOW+s.ACT3_DOOR_GRACE_WINDOW&&(i.doorClosed=!0,o||(r.doorJustClosed=!0),(n||i.doorElapsed>s.ACT3_DOOR_WINDOW+5.5)&&(i.outcome=i.roommateState==="rejected"?"rejected_missed":"helped_missed",i.missPauseTimer=0)),r}return(i.outcome==="helped_missed"||i.outcome==="rejected_missed")&&(i.missPauseTimer+=t,i.missPauseTimer>=s.ACT3_MISS_PAUSE_DURATION&&i.settlementText===null&&(i.settlementText=i.outcome==="helped_missed"?"你没有得罪任何人。平安通过。":"你推开了他，也没赶上门。",r.showSettlementText=i.settlementText,r.updatedLightPower=Ds(e,s)),i.missPauseTimer>=s.ACT3_MISS_PAUSE_DURATION+3.6&&(i.readyForAct4=!0,r.updatedLightPower=Ds(e,s),r.transitionToAct4=!0)),r}function ns(){return{phase:"stage1",displayClockSec:300,failAttempts:0,gateUnlocked:!1,clockHoldTimer:0,doorInhalePulse:0,revealTimer:0,revealedCrackIndices:[],revealSchedule:[],doorMode:"closed",doorOpenProgress:0,openTimer:0,epilogueIdleTimer:0,epilogueSpontaneousPressed:!1,epilogueCutBlack:!1,epilogueFadeAlpha:0,creditsTimer:0}}function ea(i){const t=Math.max(0,Math.ceil(i)),e=Math.floor(t/60),n=t%60;return`${String(e).padStart(2,"0")}:${String(n).padStart(2,"0")}`}function Ac(i,t,e){if(i.phase==="stage1"){const n=t.commitAttempt("act4_try_1","failed");return i.failAttempts=1,i.phase="stage2",i.displayClockSec=Math.min(i.displayClockSec,200),{action:"fail_knock_1",crackAdded:n.added}}if(i.phase==="stage2"){const n=t.commitAttempt("act4_try_2","failed");return i.failAttempts=2,i.gateUnlocked=i.failAttempts>=e.FINAL_FAIL_ATTEMPTS,i.phase="final_window",i.displayClockSec=20,{action:"fail_knock_2",crackAdded:n.added}}return i.phase==="final_window"&&i.gateUnlocked?(Us(i,t,e),{action:"trigger_reveal",crackAdded:!1}):{action:"ignored",crackAdded:!1}}function Us(i,t,e){i.phase="revealing_cracks",i.revealTimer=0,i.revealedCrackIndices=[],i.revealSchedule=t.buildRevealSchedule(e),i.doorMode=t.resolveFinaleDoorMode(e),i.doorOpenProgress=0,i.openTimer=0}function na(i,t,e,n,s){const r={newlyLitCracks:[],doorOpenStarted:null,playerControlRestored:!1,epilogueCrispCrackCut:!1,enterCredits:!1};if(i.phase==="stage1")i.displayClockSec=Math.max(202,i.displayClockSec-t*1.4);else if(i.phase==="stage2")i.displayClockSec=Math.max(102,i.displayClockSec-t*1.5);else if(i.phase==="final_window")i.displayClockSec>1?i.displayClockSec=Math.max(1,i.displayClockSec-t):(i.clockHoldTimer+=t,i.doorInhalePulse=.5+.5*Math.sin(i.clockHoldTimer*2.4),i.clockHoldTimer>=15&&(i.phase="stopped_outside",i.creditsTimer=0));else if(i.phase==="revealing_cracks"){const o=i.revealTimer;i.revealTimer+=t;for(const a of i.revealSchedule)a.time>=o&&a.time<i.revealTimer&&(i.revealedCrackIndices.includes(a.index)||(i.revealedCrackIndices.push(a.index),r.newlyLitCracks.push({index:a.index,entry:a.entry})));if(i.revealTimer>=s.FINAL_REVEAL_TOTAL_CHIME_SEC){for(const a of i.revealSchedule)i.revealedCrackIndices.includes(a.index)||(i.revealedCrackIndices.push(a.index),r.newlyLitCracks.push({index:a.index,entry:a.entry}));i.phase="opening_door",i.openTimer=0,r.doorOpenStarted=i.doorMode}}else if(i.phase==="opening_door"){i.openTimer+=t;const o=ve(i.openTimer/s.DOOR_OPEN_AUDIO_SEC,0,1);i.doorOpenProgress=1-Math.pow(1-o,3),o>=1&&(i.phase="walking_through",r.playerControlRestored=!0)}else if(i.phase==="walking_through")e&&(i.phase="epilogue_corridor",i.epilogueIdleTimer=0,i.epilogueFadeAlpha=0);else if(i.phase==="epilogue_corridor"){if(n&&!i.epilogueSpontaneousPressed)return i.epilogueSpontaneousPressed=!0,i.epilogueCutBlack=!0,i.epilogueFadeAlpha=1,i.phase="credits",i.creditsTimer=0,r.epilogueCrispCrackCut=!0,r.enterCredits=!0,r;if(i.epilogueIdleTimer+=t,i.epilogueIdleTimer>=s.EPILOGUE_IDLE_FADE_SEC-3.5){const o=ve((i.epilogueIdleTimer-(s.EPILOGUE_IDLE_FADE_SEC-3.5))/3.5,0,1);i.epilogueFadeAlpha=o}i.epilogueIdleTimer>=s.EPILOGUE_IDLE_FADE_SEC&&(i.epilogueFadeAlpha=1,i.phase="credits",i.creditsTimer=0,r.enterCredits=!0)}else i.phase==="stopped_outside"?(i.creditsTimer+=t,i.epilogueFadeAlpha=ve(i.creditsTimer/2.5,0,1),i.creditsTimer>=4.2&&(i.phase="credits",i.creditsTimer=0,r.enterCredits=!0)):i.phase==="credits"&&(i.creditsTimer+=t);return r}const Cc=Object.freeze({act1_opt:"act1_classroom",act1_call:"act1_classroom",act2_opt:"act2_party",act2_party:"act2_party",act3_reject:"act3_corridor",act3_door:"act3_corridor",act4_ta:"act3_corridor",act4_try_1:"act4_arena",act4_try_2:"act4_arena"});class Rc{entries=[];seen=new Set;reset(){this.entries=[],this.seen.clear()}get count(){return this.entries.length}get log(){return this.entries}has(t){return this.seen.has(t)}commitAttempt(t,e,n=Date.now(),s){if(this.seen.has(t))return{added:!1,entry:null,totalCount:this.entries.length};const r={event_id:t,scene_echo_tag:s??Cc[t],outcome:e,isCrookedEmbarrassment:t==="act2_party",timestamp:n};return this.seen.add(t),this.entries.push(r),{added:!0,entry:r,totalCount:this.entries.length}}resolveFinaleDoorMode(t){return this.entries.length<=0?"narrow":this.entries.length>=t.FULL_OPEN_THRESHOLD?"full":"narrow"}buildRevealSchedule(t){const e=this.entries.length;if(e===0)return[];const n=t.FINAL_REVEAL_TOTAL_CHIME_SEC,s=.14,r=Math.max(.4,n-s-.18);return this.entries.map((o,a)=>{const l=e===1?.5:a/(e-1),c=Math.pow(l,.92);return{index:a,time:Number((s+c*r).toFixed(3)),entry:o}})}seedForDebug(t){this.reset();const e=[{id:"act1_call",outcome:"success"},{id:"act2_party",outcome:"sputtered"},{id:"act4_try_1",outcome:"failed"},{id:"act4_try_2",outcome:"failed"},{id:"act1_opt",outcome:"success"},{id:"act2_opt",outcome:"failed"},{id:"act3_reject",outcome:"success"},{id:"act3_door",outcome:"success"},{id:"act4_ta",outcome:"success"}],n={act1_opt:1,act1_call:2,act2_opt:3,act2_party:4,act3_reject:5,act3_door:6,act4_ta:7,act4_try_1:8,act4_try_2:9},s=e.slice(0,Math.max(1,Math.min(9,t)));s.sort((r,o)=>n[r.id]-n[o.id]);for(const r of s)this.commitAttempt(r.id,r.outcome)}}function Pc(i,t,e){if(!t.active)return!1;const n=i.x-t.origin.x,s=i.y-t.origin.y,r=Math.hypot(n,s);if(r>t.range)return!1;if(r>4){const o=Math.atan2(s,n);if(Math.abs(Gs(t.angle,o))>t.fovRad*.5)return!1}return wl(t.origin,i,e)}function ia(i,t,e,n,s,r){const o=s.GAZE_SNAP_SPEED*Math.PI/180;let a=0;const l=[];let c=0,h=0,u=0;for(const g of i){if(g.hidden)continue;if(g.walkingAway&&g.walkTarget){const v=g.walkTarget.x-g.pos.x,M=g.walkTarget.y-g.pos.y,x=Math.hypot(v,M),I=g.walkSpeed??78;x>4&&(g.pos.x+=v/x*Math.min(x,I*e),g.pos.y+=M/x*Math.min(x,I*e),g.facing=Math.atan2(M,v))}else if(g.patrolPath&&g.patrolPath.length>=2){const v=g.patrolIndex??0,M=g.patrolPath[v],x=M.x-g.pos.x,I=M.y-g.pos.y,A=Math.hypot(x,I),C=g.patrolSpeed??56;A<=6?g.patrolIndex=(v+1)%g.patrolPath.length:(g.pos.x+=x/A*Math.min(A,C*e),g.pos.y+=I/A*Math.min(A,C*e),g.facing=Math.atan2(I,x),g.cone&&!g.snappedToPlayer&&(g.cone.baseAngle=g.facing))}g.bubbleTimer!==void 0&&g.bubbleTimer>0&&(g.bubbleTimer=Math.max(0,g.bubbleTimer-e));const _=g.cone;if(!_||(_.origin.x=g.pos.x,_.origin.y=g.pos.y,!_.active))continue;const m=Me(g.pos,t.pos);if(!_.locked&&!t.stealthed&&(t.chargingLight||t.burstFlash>.35)&&m<=s.GAZE_SNAP_RADIUS&&wl(g.pos,t.pos,r)){g.snappedToPlayer=!0;const v=Math.atan2(t.pos.y-g.pos.y,t.pos.x-g.pos.x),M=Gs(_.angle,v),x=o*e;Math.abs(M)<=x?_.angle=v:_.angle=Is(_.angle+Math.sign(M)*x),g.facing=_.angle}else{g.snappedToPlayer=!1;const v=Is(_.baseAngle+Math.sin(n*_.sweepSpeed+_.sweepPhase)*_.sweepAmplitude),M=Gs(_.angle,v),x=o*.45*e;Math.abs(M)<=x?_.angle=v:_.angle=Is(_.angle+Math.sign(M)*x),g.walkingAway||(g.facing=_.angle)}if(Pc(t.pos,_,r)){a++,l.push(g.id);const v=t.pos.x-_.origin.x,M=t.pos.y-_.origin.y,x=Math.max(1,Math.hypot(v,M));c+=v/x,h+=M/x;const I=Math.max(.25,1-x/_.range);I>u&&(u=I)}}const f=Math.hypot(c,h),d=f>1e-4?{x:c/f,y:h/f}:{x:0,y:1};return{hitCount:a,hittingNpcIds:l,averagePushDir:d,closestIntensity:u}}function Lc(i,t){return bc(i.origin,i.angle,i.fovRad,i.range,t,40)}function jn(i,t,e=2.6,n,s){const o=[{id:`${t}_west`,kind:"window_wall",rect:{x:i.x-28,y:i.y-28,w:28,h:i.h+56},height:e,blocksMovement:!0,blocksGaze:!0},{id:`${t}_east`,kind:"wall",rect:{x:i.x+i.w,y:i.y-28,w:28,h:i.h+56},height:e,blocksMovement:!0,blocksGaze:!0}];if(s){const a=s.x-s.w/2-(i.x-28),l=s.x+s.w/2,c=i.x+i.w+28-l;a>2&&o.push({id:`${t}_south_l`,kind:"wall",rect:{x:i.x-28,y:i.y+i.h,w:a,h:28},height:e,blocksMovement:!0,blocksGaze:!0}),c>2&&o.push({id:`${t}_south_r`,kind:"wall",rect:{x:l,y:i.y+i.h,w:c,h:28},height:e,blocksMovement:!0,blocksGaze:!0})}else o.push({id:`${t}_south`,kind:"wall",rect:{x:i.x-28,y:i.y+i.h,w:i.w+56,h:28},height:e,blocksMovement:!0,blocksGaze:!0});if(n){const a=n.x-n.w/2-(i.x-28),l=n.x+n.w/2,c=i.x+i.w+28-l;a>2&&o.push({id:`${t}_north_l`,kind:"wall",rect:{x:i.x-28,y:i.y-28,w:a,h:28},height:e,blocksMovement:!0,blocksGaze:!0}),c>2&&o.push({id:`${t}_north_r`,kind:"wall",rect:{x:l,y:i.y-28,w:c,h:28},height:e,blocksMovement:!0,blocksGaze:!0})}else o.push({id:`${t}_north`,kind:"wall",rect:{x:i.x-28,y:i.y-28,w:i.w+56,h:28},height:e,blocksMovement:!0,blocksGaze:!0});return o}function sa(i,t,e="bond_warm"){const n=t.CONE_DEFAULT_ANGLE*Math.PI/180,s=t.CONE_DEFAULT_RANGE;switch(i){case"act1a":{const r={x:-360,y:-250,w:720,h:500},o=[...jn(r,"a1a",2.7),{id:"a1a_podium",kind:"podium",rect:{x:-110,y:-210,w:220,h:48},height:.95,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"},{id:"a1a_d1",kind:"desk",rect:{x:-240,y:-55,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d2",kind:"desk",rect:{x:110,y:-55,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d3",kind:"desk",rect:{x:-240,y:65,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0},{id:"a1a_d4",kind:"desk",rect:{x:110,y:65,w:130,h:44},height:.78,blocksMovement:!0,blocksGaze:!0}];return{actId:"act1a",title:"第一幕 · 空教室",bounds:r,playerStart:{x:0,y:175},coldTint:.04,ambientKind:"empty_room",stealthDisabledByDefault:!1,props:o,npcs:[],boxes:[],nodes:[{id:"act1_tutorial_lamp",pos:{x:0,y:-120},radius:75,kind:"tutorial_lamp",active:!0,completed:!1,label:"长按 K / 空格 / 左键"},{id:"act1a_exit",pos:{x:280,y:-232},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:0,y:150},to:{x:0,y:-115},color:"warm",opacity:.42},{from:{x:15,y:-125},to:{x:280,y:-232},color:"warm",opacity:.28}],windowShafts:[{x:-210,y:-90,w:280,h:95,angle:.16},{x:-210,y:70,w:280,h:95,angle:.16}],cameraOffset:{y:5.8,z:7.8}}}case"act1b":{const r={x:-490,y:-380,w:980,h:720},o=[...jn(r,"a1b",2.6),{id:"a1b_div_l",kind:"wall",rect:{x:-490,y:-20,w:340,h:26},height:1.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_div_r",kind:"wall",rect:{x:150,y:-20,w:340,h:26},height:1.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_pil_1",kind:"pillar",rect:{x:-165,y:155,w:52,h:52},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_pil_2",kind:"pillar",rect:{x:135,y:155,w:52,h:52},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a1b_drop_desk",kind:"desk",rect:{x:-445,y:40,w:92,h:48},height:.85,blocksMovement:!0,blocksGaze:!1},{id:"a1b_lec_1",kind:"bench",rect:{x:-340,y:-120,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_2",kind:"bench",rect:{x:125,y:-120,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_3",kind:"bench",rect:{x:-340,y:-220,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_lec_4",kind:"bench",rect:{x:125,y:-220,w:215,h:36},height:.82,blocksMovement:!0,blocksGaze:!0},{id:"a1b_podium",kind:"podium",rect:{x:-120,y:-345,w:240,h:46},height:1,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],a=[{id:"a1b_crowd_1",kind:"crowd",pos:{x:-45,y:245},homePos:{x:-45,y:245},facing:Math.PI,cone:{origin:{x:-45,y:245},baseAngle:Math.PI*.92,angle:Math.PI*.92,fovRad:n,range:s*.95,sweepAmplitude:.65,sweepSpeed:.95,sweepPhase:0,locked:!1,active:!0}},{id:"a1b_crowd_2",kind:"crowd",pos:{x:260,y:215},homePos:{x:260,y:215},facing:Math.PI*1.15,cone:{origin:{x:260,y:215},baseAngle:Math.PI*1.12,angle:Math.PI*1.12,fovRad:n,range:s*.92,sweepAmplitude:.55,sweepSpeed:.82,sweepPhase:1.7,locked:!1,active:!0}},{id:"a1b_classmate",kind:"crowd",pos:{x:-265,y:118},homePos:{x:-265,y:118},facing:Math.PI*.35,cone:null,bubbleText:"顺手帮我递一下？",bubbleTimer:99},{id:"ta_npc",kind:"ta",pos:{x:-85,y:68},homePos:{x:-85,y:68},facing:0,cone:null,patrolPath:[{x:-95,y:68},{x:195,y:68}],patrolSpeed:52,patrolIndex:1},{id:"a1b_opt_watcher",kind:"crowd",pos:{x:405,y:95},homePos:{x:405,y:95},facing:Math.PI*.82,cone:{origin:{x:405,y:95},baseAngle:Math.PI*.85,angle:Math.PI*.85,fovRad:n*.9,range:s*.88,sweepAmplitude:.4,sweepSpeed:.75,sweepPhase:.4,locked:!1,active:!0}},{id:"a1b_teacher",kind:"teacher",pos:{x:0,y:-285},homePos:{x:0,y:-285},facing:Math.PI/2,cone:{origin:{x:0,y:-285},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n*1.18,range:320,sweepAmplitude:.56,sweepSpeed:.65,sweepPhase:0,locked:!0,active:!0}}];return{actId:"act1b",title:"第一幕 · 阶梯教室",bounds:r,playerStart:{x:-380,y:265},coldTint:.08,ambientKind:"lecture",stealthDisabledByDefault:!1,props:o,npcs:a,boxes:[{id:"act1_small_box",ownerId:"a1b_classmate",pos:{x:-245,y:168},homePos:{x:-245,y:168},dropTarget:{x:-395,y:108},heavy:!1,state:"waiting",promptBubble:"顺手帮我递一下？",thanksBubble:"谢了",rejectBubble:"我自己拿吧"}],nodes:[{id:"act1_opt",crackEventId:"act1_opt",sceneEchoTag:"act1_classroom",pos:{x:315,y:65},radius:68,kind:"act1_opt",active:!0,completed:!1,label:"递出答案纸条"},{id:"act1_call",crackEventId:"act1_call",sceneEchoTag:"act1_classroom",pos:{x:0,y:-150},radius:118,kind:"act1_call_zone",active:!0,completed:!1},{id:"act1b_exit",pos:{x:345,y:-362},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:-360,y:265},to:{x:0,y:265},color:"warm",opacity:.3},{from:{x:0,y:265},to:{x:0,y:-150},color:"warm",opacity:.42},{from:{x:0,y:-150},to:{x:345,y:-362},color:"warm",opacity:.24},{from:{x:-245,y:168},to:{x:-395,y:108},color:"cool",opacity:.36}],windowShafts:[{x:-330,y:-165,w:320,h:110,angle:.14},{x:-330,y:195,w:320,h:110,angle:.14}],cameraOffset:{y:6.8,z:7.8}}}case"act2":{const r={x:-480,y:-350,w:960,h:680},o=[...jn(r,"a2",2.6),{id:"a2_part_l",kind:"wall",rect:{x:-260,y:40,w:120,h:24},height:1.75,blocksMovement:!0,blocksGaze:!0},{id:"a2_tab_1",kind:"table",rect:{x:-125,y:160,w:115,h:50},height:.84,blocksMovement:!0,blocksGaze:!0},{id:"a2_tab_2",kind:"table",rect:{x:185,y:-35,w:100,h:50},height:.84,blocksMovement:!0,blocksGaze:!0},{id:"a2_pillar_r",kind:"pillar",rect:{x:95,y:135,w:48,h:48},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a2_stage_back",kind:"podium",rect:{x:-160,y:-315,w:320,h:36},height:.65,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],a=[{id:"a2_opt_g1",kind:"crowd",pos:{x:215,y:95},homePos:{x:215,y:95},facing:.9,cone:{origin:{x:215,y:95},baseAngle:1.15,angle:1.15,fovRad:n,range:s*.96,sweepAmplitude:.35,sweepSpeed:.72,sweepPhase:.2,locked:!1,active:!0}},{id:"a2_opt_g2",kind:"crowd",pos:{x:395,y:110},homePos:{x:395,y:110},facing:2.1,cone:{origin:{x:395,y:110},baseAngle:2.05,angle:2.05,fovRad:n,range:s*.96,sweepAmplitude:.35,sweepSpeed:.86,sweepPhase:2.1,locked:!1,active:!0}},{id:"a2_aud_1",kind:"crowd",pos:{x:-140,y:-55},homePos:{x:-140,y:-55},facing:-Math.PI*.35,cone:{origin:{x:-140,y:-55},baseAngle:-Math.PI*.35,angle:-Math.PI*.35,fovRad:n,range:250,sweepAmplitude:.42,sweepSpeed:.8,sweepPhase:.5,locked:!1,active:!0}},{id:"a2_aud_2",kind:"crowd",pos:{x:135,y:-60},homePos:{x:135,y:-60},facing:-Math.PI*.65,cone:{origin:{x:135,y:-60},baseAngle:-Math.PI*.65,angle:-Math.PI*.65,fovRad:n,range:250,sweepAmplitude:.42,sweepSpeed:.9,sweepPhase:2.4,locked:!1,active:!0}},{id:"a2_host",kind:"crowd",pos:{x:120,y:-235},homePos:{x:120,y:-235},facing:Math.PI*.92,cone:{origin:{x:120,y:-235},baseAngle:Math.PI*.9,angle:Math.PI*.9,fovRad:n*.95,range:230,sweepAmplitude:.3,sweepSpeed:.65,sweepPhase:1,locked:!0,active:!0}},{id:"ta_npc",kind:"ta",pos:{x:-345,y:-150},homePos:{x:-345,y:-150},facing:.38,cone:null,holdingPhone:!0}];return{actId:"act2",title:"第二幕 · 破冰聚会",bounds:r,playerStart:{x:-350,y:235},coldTint:.06,ambientKind:"party",stealthDisabledByDefault:!1,props:o,npcs:a,boxes:[],nodes:[{id:"act2_opt",crackEventId:"act2_opt",sceneEchoTag:"act2_party",pos:{x:300,y:195},radius:68,kind:"act2_opt",active:!0,completed:!1,label:"打断冷笑话"},{id:"act2_party",crackEventId:"act2_party",sceneEchoTag:"act2_party",pos:{x:0,y:-185},radius:92,kind:"act2_stage_zone",active:!0,completed:!1},{id:"act2_exit",pos:{x:0,y:-332},radius:56,kind:"act_exit_door",active:!1,completed:!1}],guides:[{from:{x:-320,y:235},to:{x:0,y:80},color:"warm",opacity:.28},{from:{x:0,y:80},to:{x:0,y:-185},color:"warm",opacity:.38}],windowShafts:[{x:-340,y:-145,w:220,h:120,angle:.1}],cameraOffset:{y:6.6,z:7.8}}}case"act3":{const r={x:-780,y:-210,w:1420,h:420},o=[...jn(r,"a3",2.6),{id:"a3_choke_top",kind:"wall",rect:{x:-16,y:-210,w:46,h:152},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_choke_bot",kind:"wall",rect:{x:-16,y:58,w:46,h:152},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a3_cov_1",kind:"pillar",rect:{x:215,y:-105,w:46,h:46},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_cov_2",kind:"pillar",rect:{x:405,y:65,w:46,h:46},height:2.35,blocksMovement:!0,blocksGaze:!0},{id:"a3_office",kind:"desk",rect:{x:-755,y:-65,w:58,h:130},height:.95,blocksMovement:!0,blocksGaze:!1}],a=[{id:"roommate_npc",kind:"roommate",pos:{x:56,y:-24},homePos:{x:56,y:-24},facing:Math.PI,cone:{origin:{x:56,y:-24},baseAngle:Math.PI,angle:Math.PI,fovRad:42*Math.PI/180,range:145,sweepAmplitude:.08,sweepSpeed:.6,sweepPhase:0,locked:!0,active:!1},bubbleText:"能帮我搬到楼下吗？",bubbleTimer:99},{id:"a3_gaze_1",kind:"crowd",pos:{x:265,y:150},homePos:{x:265,y:150},facing:-Math.PI/2,cone:{origin:{x:265,y:150},baseAngle:-Math.PI/2,angle:-Math.PI/2,fovRad:n,range:255,sweepAmplitude:.68,sweepSpeed:1.05,sweepPhase:0,locked:!1,active:!0}},{id:"a3_gaze_2",kind:"crowd",pos:{x:445,y:-150},homePos:{x:445,y:-150},facing:Math.PI/2,cone:{origin:{x:445,y:-150},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n,range:260,sweepAmplitude:.62,sweepSpeed:1.15,sweepPhase:1.9,locked:!1,active:!0}},{id:"a3_gaze_west",kind:"crowd",pos:{x:-380,y:-135},homePos:{x:-380,y:-135},facing:Math.PI/2,cone:{origin:{x:-380,y:-135},baseAngle:Math.PI/2,angle:Math.PI/2,fovRad:n,range:235,sweepAmplitude:.55,sweepSpeed:.85,sweepPhase:.7,locked:!1,active:!0}}];return{actId:"act3",title:"第三幕 · “你人真好”",bounds:r,playerStart:{x:-145,y:0},coldTint:.12,ambientKind:"corridor",stealthDisabledByDefault:!1,props:o,npcs:a,boxes:[{id:"act3_roommate_box",ownerId:"roommate_npc",pos:{x:14,y:10},homePos:{x:14,y:10},dropTarget:{x:-675,y:0},heavy:!0,state:"waiting",promptBubble:"帮我搬去楼下吧？",thanksBubble:"谢了，还好有你",rejectBubble:"哦，那算了"}],nodes:[{id:"act3_door",crackEventId:"act3_door",sceneEchoTag:"act3_corridor",pos:{x:605,y:0},radius:74,kind:"act3_opportunity_door",active:!0,completed:!1}],guides:[{from:{x:-125,y:0},to:{x:605,y:0},color:"warm",opacity:.48},{from:{x:14,y:20},to:{x:-675,y:20},color:"cool",opacity:.4}],windowShafts:[{x:-340,y:0,w:120,h:360,angle:.08},{x:290,y:0,w:120,h:360,angle:.08}],cameraOffset:{y:6.4,z:8.2},dynamicDoor:{kind:"narrowing_opportunity",x:638,y:0,width:96,orientation:"vertical"}}}case"act3_cold":{const r={x:-320,y:-230,w:640,h:460},o=[...jn(r,"a3c",2.25,void 0,{x:0,w:112}),{id:"a3c_table",kind:"table",rect:{x:-175,y:-115,w:350,h:78},height:.85,blocksMovement:!0,blocksGaze:!1,accent:"cold"},{id:"a3c_mon1",kind:"terminal",rect:{x:-120,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"},{id:"a3c_mon2",kind:"terminal",rect:{x:0,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"},{id:"a3c_mon3",kind:"terminal",rect:{x:96,y:-96,w:46,h:18},height:1.25,blocksMovement:!1,blocksGaze:!1,accent:"cold"}],a=[{id:"a3c_interviewer",kind:"crowd",pos:{x:0,y:-155},homePos:{x:0,y:-155},facing:Math.PI/2,cone:{origin:{x:0,y:-155},baseAngle:Math.PI/2,angle:Math.PI*.25,fovRad:44*Math.PI/180,range:360,sweepAmplitude:0,sweepSpeed:0,sweepPhase:0,locked:!0,active:!0,indifferent:!0}},{id:"a3c_roommate_outside",kind:"roommate",pos:{x:-10,y:278},homePos:{x:-10,y:278},facing:Math.PI*.85,cone:null,walkingAway:!0,walkTarget:{x:-240,y:315},walkSpeed:64}];return{actId:"act3_cold",title:"门内",bounds:r,playerStart:{x:0,y:125},coldTint:.92,ambientKind:"cold_room",stealthDisabledByDefault:!0,props:o,npcs:a,boxes:[],nodes:[],guides:[],windowShafts:[],cameraOffset:{y:4.4,z:6.9},dynamicDoor:{kind:"cold_closing",x:0,y:230,width:104,orientation:"horizontal"}}}case"act4a":{const r={x:-340,y:-440,w:680,h:780},o=[...jn(r,"a4a",2.6,{x:0,w:126}),{id:"a4a_stair_wall",kind:"stair_railing",rect:{x:-340,y:80,w:135,h:18},height:1.15,blocksMovement:!0,blocksGaze:!1},{id:"a4a_stair_pillar",kind:"pillar",rect:{x:-205,y:80,w:28,h:125},height:2.35,blocksMovement:!0,blocksGaze:!1},{id:"a4a_bench_r",kind:"bench",rect:{x:245,y:-40,w:58,h:125},height:.65,blocksMovement:!0,blocksGaze:!1},{id:"a4a_bench_l",kind:"bench",rect:{x:-295,y:-210,w:58,h:125},height:.65,blocksMovement:!0,blocksGaze:!1}],a=e==="bond_cooled",l=[{id:"captain_stairwell",kind:"captain",pos:{x:-275,y:155},homePos:{x:-275,y:155},facing:Math.PI*1.15,cone:null,cuppingLight:!0},{id:"roommate_act4",kind:"roommate",pos:a?{x:268,y:35}:{x:135,y:35},homePos:a?{x:268,y:35}:{x:135,y:35},facing:a?.25:Math.PI,cone:a?{origin:{x:268,y:35},baseAngle:-.35,angle:-.35,fovRad:38*Math.PI/180,range:130,sweepAmplitude:.04,sweepSpeed:.4,sweepPhase:0,locked:!0,active:!0}:null,bubbleText:a?void 0:"决赛加油",bubbleTimer:a?0:99},{id:"ta_npc",kind:"ta",pos:{x:0,y:-270},homePos:{x:0,y:-270},facing:-Math.PI/2,cone:null,bubbleText:"正在输入中…",bubbleTimer:5.5},{id:"captain_door",kind:"captain",pos:{x:255,y:-335},homePos:{x:255,y:-335},facing:Math.PI,cone:null,bubbleText:"最后五分钟了",bubbleTimer:99}];return{actId:"act4a",title:"第四幕 · 走廊尽头",bounds:r,playerStart:{x:0,y:270},coldTint:.16,ambientKind:"corridor",stealthDisabledByDefault:!1,props:o,npcs:l,boxes:[],nodes:[{id:"act4_ta",crackEventId:"act4_ta",sceneEchoTag:"act3_corridor",pos:{x:0,y:-220},radius:120,kind:"act4_ta_window",active:!0,completed:!1},{id:"act4a_exit",pos:{x:295,y:-335},radius:65,kind:"act_exit_door",active:!0,completed:!1}],guides:[{from:{x:0,y:250},to:{x:0,y:-255},color:"warm",opacity:.28},{from:{x:20,y:-335},to:{x:295,y:-335},color:"warm",opacity:.4}],windowShafts:[{x:-160,y:-120,w:300,h:110,angle:.12},{x:-160,y:-310,w:300,h:110,angle:.12}],cameraOffset:{y:5.6,z:7.8}}}case"act4b":{const r={x:-460,y:-860,w:920,h:1180},o=[{id:"a4b_south",kind:"wall",rect:{x:-488,y:320,w:976,h:28},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_west",kind:"window_wall",rect:{x:-488,y:-268,w:28,h:588},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_east",kind:"wall",rect:{x:460,y:-268,w:28,h:588},height:2.7,blocksMovement:!0,blocksGaze:!0},{id:"a4b_door_wall_l",kind:"wall",rect:{x:-488,y:-268,w:418,h:28},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_door_wall_r",kind:"wall",rect:{x:70,y:-268,w:418,h:28},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_west",kind:"window_wall",rect:{x:-230,y:-860,w:28,h:592},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_east",kind:"wall",rect:{x:202,y:-860,w:28,h:592},height:3.1,blocksMovement:!0,blocksGaze:!0},{id:"a4b_epi_north",kind:"wall",rect:{x:-230,y:-888,w:460,h:28},height:3.5,blocksMovement:!0,blocksGaze:!0},{id:"a4b_desk_l",kind:"desk",rect:{x:-255,y:55,w:120,h:46},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a4b_desk_r",kind:"desk",rect:{x:135,y:55,w:120,h:46},height:.9,blocksMovement:!0,blocksGaze:!0},{id:"a4b_pil_l",kind:"pillar",rect:{x:-135,y:-65,w:50,h:50},height:2.25,blocksMovement:!0,blocksGaze:!0},{id:"a4b_pil_r",kind:"pillar",rect:{x:85,y:-65,w:50,h:50},height:2.25,blocksMovement:!0,blocksGaze:!0},{id:"a4b_cap_term",kind:"terminal",rect:{x:350,y:-115,w:72,h:44},height:1.15,blocksMovement:!0,blocksGaze:!1,accent:"warm_trim"}],a=[{id:"captain_arena",kind:"captain",pos:{x:345,y:-50},homePos:{x:345,y:-50},facing:-Math.PI/2,cone:null},{id:"a4b_judge_l",kind:"crowd",pos:{x:-335,y:-110},homePos:{x:-335,y:-110},facing:.15,cone:{origin:{x:-335,y:-110},baseAngle:.18,angle:.18,fovRad:n,range:340,sweepAmplitude:.55,sweepSpeed:1.05,sweepPhase:.3,locked:!1,active:!0}},{id:"a4b_judge_r",kind:"crowd",pos:{x:255,y:-170},homePos:{x:255,y:-170},facing:Math.PI*.85,cone:{origin:{x:255,y:-170},baseAngle:Math.PI*.85,angle:Math.PI*.85,fovRad:n,range:320,sweepAmplitude:.52,sweepSpeed:.95,sweepPhase:2.2,locked:!1,active:!0}},{id:"a4b_judge_mid",kind:"crowd",pos:{x:-120,y:175},homePos:{x:-120,y:175},facing:-Math.PI/2,cone:{origin:{x:-120,y:175},baseAngle:-Math.PI*.42,angle:-Math.PI*.42,fovRad:n*.92,range:270,sweepAmplitude:.58,sweepSpeed:.88,sweepPhase:1.4,locked:!1,active:!0}},{id:"epilogue_far_gaze",kind:"crowd",pos:{x:168,y:-690},homePos:{x:168,y:-690},facing:Math.PI*.85,invisibleBody:!0,cone:{origin:{x:168,y:-690},baseAngle:Math.PI*.82,angle:Math.PI*.82,fovRad:42*Math.PI/180,range:370,sweepAmplitude:.34,sweepSpeed:.38,sweepPhase:0,locked:!0,active:!0,indifferent:!0}}];return{actId:"act4b",title:"第四幕 · 最后五分钟",bounds:r,playerStart:{x:0,y:235},coldTint:.14,ambientKind:"arena",stealthDisabledByDefault:!0,props:o,npcs:a,boxes:[],nodes:[{id:"act4_final_door",pos:{x:0,y:-200},radius:92,kind:"act4_final_door",active:!0,completed:!1}],guides:[{from:{x:0,y:225},to:{x:0,y:-225},color:"warm",opacity:.34}],windowShafts:[{x:-280,y:-60,w:280,h:120,angle:.14},{x:-70,y:-475,w:250,h:125,angle:.1},{x:-70,y:-690,w:250,h:125,angle:.1}],cameraOffset:{y:6.6,z:8.3},dynamicDoor:{kind:"finale_monument",x:0,y:-254,width:140,orientation:"horizontal"},epilogueFarDoor:{x:0,y:-854,width:220}}}}}function ra(i,t=.82){return{pos:{x:i.x,y:i.y},vel:{x:0,y:0},facing:-Math.PI/2,stealthed:!1,stealthDisabled:!1,lightSputterOnly:!1,chargingLight:!1,lightCharge:0,lightPower:t,burstFlash:0,sputterPhase:"idle",sputterTimer:0,sputterCommitted:!1,gazeCount:0,exposureTimer:0,multiGazeTimer:0,staggerTimer:0,staggerDir:{x:0,y:1},rejectStaggerTimer:0,carryingBoxId:null,nearTA:!1,taStutterCooldown:.4,taStutterFlash:0,taLeakCooldown:.7,taLeakPulse:0,squeezingGap:!1,act1CallMode:!1}}function Ic(i,t,e,n,s){const r={burstTriggered:!1,multiGazeBroken:!1,gazeStaggered:!1,stealthDenied:!1,sputterIgnited:!1,sputterCrackled:!1,sputterFinished:!1,taStuttered:!1,taLeaked:!1,lightChargeDelta:0};i.gazeCount=s.gazeHitCount,i.burstFlash=Math.max(0,i.burstFlash-e*2.4),i.taStutterFlash=Math.max(0,i.taStutterFlash-e*3.8),i.taLeakPulse=Math.max(0,i.taLeakPulse-e*1.35);const o=t.lightHeld,a=t.stealthHeld&&!o;t.stealthJustPressed&&i.stealthDisabled&&(r.stealthDenied=!0),i.stealthDisabled||o?i.stealthed=!1:i.stealthed=a;const l=s.taPos!==null&&Me(i.pos,s.taPos)<=n.TA_AURA_RADIUS;i.nearTA=l,l?(i.stealthed&&(i.taStutterCooldown-=e,i.taStutterCooldown<=0&&(i.taStutterCooldown=n.TA_STUTTER_INTERVAL,i.taStutterFlash=1,r.taStuttered=!0)),i.taLeakCooldown-=e,i.taLeakCooldown<=0&&(i.taLeakCooldown=n.TA_LEAK_INTERVAL,i.taLeakPulse=1,r.taLeaked=!0)):(i.taStutterCooldown=Math.min(i.taStutterCooldown,.35),i.taLeakCooldown=Math.min(i.taLeakCooldown,.55)),i.staggerTimer>0&&(i.staggerTimer=Math.max(0,i.staggerTimer-e)),i.rejectStaggerTimer>0&&(i.rejectStaggerTimer=Math.max(0,i.rejectStaggerTimer-e));const c=i.staggerTimer>0||i.rejectStaggerTimer>0;if(i.lightSputterOnly){i.chargingLight=!1;const h=i.sputterTimer;if(i.sputterPhase!=="extinguished")if(o||i.sputterCommitted)if(h===0&&o&&(r.sputterIgnited=!0),i.sputterTimer+=e,i.sputterTimer<n.SPUTTER_FLAME_PEAK_TIME){i.sputterPhase="rising";const u=i.sputterTimer/n.SPUTTER_FLAME_PEAK_TIME;i.lightCharge=ve(.12+u*.32,0,.45)}else if(i.sputterTimer<n.SPUTTER_COMMIT_THRESHOLD)i.sputterPhase="rising",i.lightCharge=.42-(i.sputterTimer-.4)/.2*.08;else if(i.sputterTimer<n.SPUTTER_STRUGGLE_TIME){i.sputterCommitted=!0,i.sputterPhase="crackling",h<.62&&i.sputterTimer>=.62&&(r.sputterCrackled=!0),h<.78&&i.sputterTimer>=.78&&(r.sputterCrackled=!0);const u=(i.sputterTimer-n.SPUTTER_COMMIT_THRESHOLD)/Math.max(.05,n.SPUTTER_STRUGGLE_TIME-n.SPUTTER_COMMIT_THRESHOLD),f=Math.sin(u*Math.PI*4)>0?.26*(1-u):.04;i.lightCharge=ve(f,0,.35)}else i.sputterCommitted=!0,i.sputterPhase="extinguished",i.lightCharge=0,r.sputterFinished=!0;else i.sputterTimer=Math.max(0,i.sputterTimer-e*2.2),i.lightCharge=Math.max(0,i.lightCharge-e*1.8),i.sputterTimer<=.001&&(i.sputterPhase="idle")}else{const h=i.lightCharge;if(o&&!c){if(i.chargingLight=!0,s.finalEmberEasyTrigger)i.lightCharge=Math.min(1,i.lightCharge+e*3.8);else if(i.act1CallMode){const u=i.lightCharge<.5?1/n.LIGHT_CHARGE_TIME*.44:1/n.LIGHT_CHARGE_TIME*1.25;i.lightCharge=Math.min(1,i.lightCharge+u*e),i.multiGazeTimer=0}else if(s.gazeHitCount>=2){i.lightCharge=Math.max(0,i.lightCharge-n.LIGHT_DRAIN_MULTI_GAZE*e),i.multiGazeTimer+=e;const u=h>.06&&i.lightCharge<=.001;(i.multiGazeTimer>=n.MULTI_GAZE_BREAK_TIME||u)&&(r.multiGazeBroken=!0,i.chargingLight=!1,i.lightCharge=0,i.multiGazeTimer=0,i.staggerTimer=n.GAZE_STAGGER_DURATION,i.staggerDir={x:s.gazePushDir.x,y:s.gazePushDir.y})}else if(s.gazeHitCount===1){i.multiGazeTimer=Math.max(0,i.multiGazeTimer-e*1.5);const u=1/n.LIGHT_CHARGE_TIME*n.LIGHT_CHARGE_UNDER_GAZE_MULT;i.lightCharge=Math.min(1,i.lightCharge+u*e)}else{i.multiGazeTimer=0;const u=1/n.LIGHT_CHARGE_TIME;i.lightCharge=Math.min(1,i.lightCharge+u*e)}i.lightCharge>=1&&(r.burstTriggered=!0,i.chargingLight=!1,i.lightCharge=0,i.multiGazeTimer=0,i.burstFlash=1,i.exposureTimer=0,s.finalEmberEasyTrigger||(i.lightPower=ve(i.lightPower+n.LIGHT_SUCCESS_RECOVERY,n.LIGHT_MIN_POWER,1)))}else i.chargingLight=!1,i.lightCharge=Math.max(0,i.lightCharge-e*2.4),i.multiGazeTimer=Math.max(0,i.multiGazeTimer-e*2);r.lightChargeDelta=i.lightCharge-h}if(!i.stealthed&&!i.chargingLight&&!i.lightSputterOnly&&!i.act1CallMode&&s.gazeHitCount>0&&!c?(i.exposureTimer+=e,i.exposureTimer>=n.GAZE_EXPOSURE_STAGGER&&(i.exposureTimer=0,i.staggerTimer=n.GAZE_STAGGER_DURATION,i.staggerDir={x:s.gazePushDir.x,y:s.gazePushDir.y},r.gazeStaggered=!0)):(i.stealthed||s.gazeHitCount===0)&&(i.exposureTimer=0),s.allowLightDecay&&(i.stealthed||!i.chargingLight)){const h=i.stealthed?1:.35;i.lightPower=ve(i.lightPower-n.LIGHT_IDLE_DECAY_RATE*h*e,n.LIGHT_MIN_POWER,1)}if(!s.canMove)i.vel.x=0,i.vel.y=0;else if(i.staggerTimer>0){const h=n.GAZE_STAGGER_PUSHBACK/Math.max(.05,n.GAZE_STAGGER_DURATION),u=i.staggerTimer/n.GAZE_STAGGER_DURATION;i.vel.x=i.staggerDir.x*h*u,i.vel.y=i.staggerDir.y*h*u}else if(i.rejectStaggerTimer>0){const h=i.rejectStaggerTimer/n.REJECT_STAGGER_DURATION;i.vel.x=i.staggerDir.x*55*h,i.vel.y=i.staggerDir.y*55*h}else{let h=t.moveX,u=t.moveY;const f=Math.hypot(h,u);f>1&&(h/=f,u/=f);let d=1;i.squeezingGap?d=n.NARROW_SQUEEZE_MOVE_MULT:i.stealthed?(s.carryingHeavyBox?d=n.CARRY_HEAVY_MOVE_MULT:s.carryingLightBox?d=n.CARRY_MOVE_MULT:d=n.STEALTH_SPEED_MULT,i.taStutterFlash>.35&&(d*=.42)):i.chargingLight&&s.gazeHitCount>0?d=n.LIGHT_UNDER_GAZE_MOVE_MULT:i.chargingLight?d=.72:s.gazeHitCount>0&&(d=n.GAZE_WALK_MOVE_MULT),i.vel.x=h*n.BASE_MOVE_SPEED*d,i.vel.y=u*n.BASE_MOVE_SPEED*d,f>.05&&(i.facing=Math.atan2(u,h))}return r}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const To="170",Dc=0,oa=1,Uc=2,bl=1,Tl=2,gn=3,Sn=0,Oe=1,fe=2,xn=0,Yn=1,me=2,aa=3,la=4,Fc=5,Wn=100,Nc=101,Oc=102,Bc=103,kc=104,zc=200,Gc=201,Hc=202,Vc=203,Br=204,kr=205,Wc=206,Xc=207,qc=208,Yc=209,$c=210,Kc=211,Zc=212,jc=213,Jc=214,zr=0,Gr=1,Hr=2,xi=3,Vr=4,Wr=5,Xr=6,qr=7,El=0,Qc=1,th=2,Un=0,eh=1,nh=2,ih=3,Al=4,sh=5,rh=6,oh=7,Cl=300,Mi=301,yi=302,Hs=303,Yr=304,Ks=306,Te=1e3,Dn=1001,$r=1002,tn=1003,ah=1004,is=1005,on=1006,nr=1007,qn=1008,wn=1009,Rl=1010,Pl=1011,Yi=1012,Eo=1013,$n=1014,_n=1015,Mn=1016,Ao=1017,Co=1018,Si=1020,Ll=35902,Il=1021,Dl=1022,Je=1023,Ul=1024,Fl=1025,gi=1026,wi=1027,Nl=1028,Ro=1029,Ol=1030,Po=1031,Lo=1033,Fs=33776,Ns=33777,Os=33778,Bs=33779,Kr=35840,Zr=35841,jr=35842,Jr=35843,Qr=36196,to=37492,eo=37496,no=37808,io=37809,so=37810,ro=37811,oo=37812,ao=37813,lo=37814,co=37815,ho=37816,uo=37817,fo=37818,po=37819,mo=37820,go=37821,ks=36492,_o=36494,vo=36495,Bl=36283,xo=36284,Mo=36285,yo=36286,lh=3200,ch=3201,kl=0,hh=1,In="",se="srgb",Ai="srgb-linear",Zs="linear",ne="srgb",Jn=7680,ca=519,uh=512,dh=513,fh=514,zl=515,ph=516,mh=517,gh=518,_h=519,ha=35044,ua="300 es",vn=2e3,Vs=2001;class Ci{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Re=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let da=1234567;const _i=Math.PI/180,$i=180/Math.PI;function Ri(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Re[i&255]+Re[i>>8&255]+Re[i>>16&255]+Re[i>>24&255]+"-"+Re[t&255]+Re[t>>8&255]+"-"+Re[t>>16&15|64]+Re[t>>24&255]+"-"+Re[e&63|128]+Re[e>>8&255]+"-"+Re[e>>16&255]+Re[e>>24&255]+Re[n&255]+Re[n>>8&255]+Re[n>>16&255]+Re[n>>24&255]).toLowerCase()}function Ae(i,t,e){return Math.max(t,Math.min(e,i))}function Io(i,t){return(i%t+t)%t}function vh(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function xh(i,t,e){return i!==t?(e-i)/(t-i):0}function Hi(i,t,e){return(1-e)*i+e*t}function Mh(i,t,e,n){return Hi(i,t,1-Math.exp(-e*n))}function yh(i,t=1){return t-Math.abs(Io(i,t*2)-t)}function Sh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function wh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function bh(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Th(i,t){return i+Math.random()*(t-i)}function Eh(i){return i*(.5-Math.random())}function Ah(i){i!==void 0&&(da=i);let t=da+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ch(i){return i*_i}function Rh(i){return i*$i}function Ph(i){return(i&i-1)===0&&i!==0}function Lh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ih(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Dh(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*u,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*g,l*d,a*c);break;case"YXY":i.set(l*d,a*h,l*g,a*c);break;case"ZYZ":i.set(l*g,l*d,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function fi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ie(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const fa={DEG2RAD:_i,RAD2DEG:$i,generateUUID:Ri,clamp:Ae,euclideanModulo:Io,mapLinear:vh,inverseLerp:xh,lerp:Hi,damp:Mh,pingpong:yh,smoothstep:Sh,smootherstep:wh,randInt:bh,randFloat:Th,randFloatSpread:Eh,seededRandom:Ah,degToRad:Ch,radToDeg:Rh,isPowerOfTwo:Ph,ceilPowerOfTwo:Lh,floorPowerOfTwo:Ih,setQuaternionFromProperEuler:Dh,normalize:Ie,denormalize:fi};class lt{constructor(t=0,e=0){lt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class kt{constructor(t,e,n,s,r,o,a,l,c){kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],g=n[8],_=s[0],m=s[3],p=s[6],v=s[1],M=s[4],x=s[7],I=s[2],A=s[5],C=s[8];return r[0]=o*_+a*v+l*I,r[3]=o*m+a*M+l*A,r[6]=o*p+a*x+l*C,r[1]=c*_+h*v+u*I,r[4]=c*m+h*M+u*A,r[7]=c*p+h*x+u*C,r[2]=f*_+d*v+g*I,r[5]=f*m+d*M+g*A,r[8]=f*p+d*x+g*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,g=e*u+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(s*c-h*n)*_,t[2]=(a*n-s*o)*_,t[3]=f*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-a*e)*_,t[6]=d*_,t[7]=(n*l-c*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ir.makeScale(t,e)),this}rotate(t){return this.premultiply(ir.makeRotation(-t)),this}translate(t,e){return this.premultiply(ir.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const ir=new kt;function Gl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Ws(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Uh(){const i=Ws("canvas");return i.style.display="block",i}const pa={};function zi(i){i in pa||(pa[i]=!0,console.warn(i))}function Fh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Nh(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Oh(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const $t={enabled:!0,workingColorSpace:Ai,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ne&&(i.r=yn(i.r),i.g=yn(i.g),i.b=yn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ne&&(i.r=vi(i.r),i.g=vi(i.g),i.b=vi(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===In?Zs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function yn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function vi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const ma=[.64,.33,.3,.6,.15,.06],ga=[.2126,.7152,.0722],_a=[.3127,.329],va=new kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xa=new kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);$t.define({[Ai]:{primaries:ma,whitePoint:_a,transfer:Zs,toXYZ:va,fromXYZ:xa,luminanceCoefficients:ga,workingColorSpaceConfig:{unpackColorSpace:se},outputColorSpaceConfig:{drawingBufferColorSpace:se}},[se]:{primaries:ma,whitePoint:_a,transfer:ne,toXYZ:va,fromXYZ:xa,luminanceCoefficients:ga,outputColorSpaceConfig:{drawingBufferColorSpace:se}}});let Qn;class Bh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Qn===void 0&&(Qn=Ws("canvas")),Qn.width=t.width,Qn.height=t.height;const n=Qn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Qn}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ws("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=yn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(yn(e[n]/255)*255):e[n]=yn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let kh=0;class Hl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:kh++}),this.uuid=Ri(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(sr(s[o].image)):r.push(sr(s[o]))}else r=sr(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function sr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Bh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let zh=0;class Fe extends Ci{constructor(t=Fe.DEFAULT_IMAGE,e=Fe.DEFAULT_MAPPING,n=Dn,s=Dn,r=on,o=qn,a=Je,l=wn,c=Fe.DEFAULT_ANISOTROPY,h=In){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:zh++}),this.uuid=Ri(),this.name="",this.source=new Hl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new lt(0,0),this.repeat=new lt(1,1),this.center=new lt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Cl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Te:t.x=t.x-Math.floor(t.x);break;case Dn:t.x=t.x<0?0:1;break;case $r:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Te:t.y=t.y-Math.floor(t.y);break;case Dn:t.y=t.y<0?0:1;break;case $r:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=Cl;Fe.DEFAULT_ANISOTROPY=1;class ie{constructor(t=0,e=0,n=0,s=1){ie.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],_=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const M=(c+1)/2,x=(d+1)/2,I=(p+1)/2,A=(h+f)/4,C=(u+_)/4,P=(g+m)/4;return M>x&&M>I?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=A/n,r=C/n):x>I?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=A/s,r=P/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=C/r,s=P/r),this.set(n,s,r,e),this}let v=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-_)/v,this.z=(f-h)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Gh extends Ci{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:on,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Fe(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Hl(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class en extends Gh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Vl extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Hh extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const f=r[o+0],d=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=_;return}if(u!==_||l!==f||c!==d||h!==g){let m=1-a;const p=l*f+c*d+h*g+u*_,v=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const I=Math.sqrt(M),A=Math.atan2(I,p*v);m=Math.sin(m*A)/I,a=Math.sin(a*A)/I}const x=a*v;if(l=l*m+f*x,c=c*m+d*x,h=h*m+g*x,u=u*m+_*x,m===1-a){const I=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=I,c*=I,h*=I,u*=I}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+h*u+l*d-c*f,t[e+1]=l*g+h*f+c*u-a*d,t[e+2]=c*g+h*d+a*f-l*u,t[e+3]=h*g-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),d=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ae(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class R{constructor(t=0,e=0,n=0){R.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ma.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ma.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return rr.copy(this).projectOnVector(t),this.sub(rr)}reflect(t){return this.sub(rr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const rr=new R,Ma=new Zi;class ji{constructor(t=new R(1/0,1/0,1/0),e=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ke.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ke.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Ke.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ke):Ke.fromBufferAttribute(r,o),Ke.applyMatrix4(t.matrixWorld),this.expandByPoint(Ke);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ss.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ss.copy(n.boundingBox)),ss.applyMatrix4(t.matrixWorld),this.union(ss)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ke),Ke.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ui),rs.subVectors(this.max,Ui),ti.subVectors(t.a,Ui),ei.subVectors(t.b,Ui),ni.subVectors(t.c,Ui),En.subVectors(ei,ti),An.subVectors(ni,ei),Nn.subVectors(ti,ni);let e=[0,-En.z,En.y,0,-An.z,An.y,0,-Nn.z,Nn.y,En.z,0,-En.x,An.z,0,-An.x,Nn.z,0,-Nn.x,-En.y,En.x,0,-An.y,An.x,0,-Nn.y,Nn.x,0];return!or(e,ti,ei,ni,rs)||(e=[1,0,0,0,1,0,0,0,1],!or(e,ti,ei,ni,rs))?!1:(os.crossVectors(En,An),e=[os.x,os.y,os.z],or(e,ti,ei,ni,rs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ke).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ke).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(un[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),un[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),un[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),un[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),un[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),un[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),un[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),un[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(un),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const un=[new R,new R,new R,new R,new R,new R,new R,new R],Ke=new R,ss=new ji,ti=new R,ei=new R,ni=new R,En=new R,An=new R,Nn=new R,Ui=new R,rs=new R,os=new R,On=new R;function or(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){On.fromArray(i,r);const a=s.x*Math.abs(On.x)+s.y*Math.abs(On.y)+s.z*Math.abs(On.z),l=t.dot(On),c=e.dot(On),h=n.dot(On);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const Vh=new ji,Fi=new R,ar=new R;class Ji{constructor(t=new R,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Vh.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fi.subVectors(t,this.center);const e=Fi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Fi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ar.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fi.copy(t.center).add(ar)),this.expandByPoint(Fi.copy(t.center).sub(ar))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const dn=new R,lr=new R,as=new R,Cn=new R,cr=new R,ls=new R,hr=new R;class Do{constructor(t=new R,e=new R(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,dn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=dn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(dn.copy(this.origin).addScaledVector(this.direction,e),dn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){lr.copy(t).add(e).multiplyScalar(.5),as.copy(e).sub(t).normalize(),Cn.copy(this.origin).sub(lr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(as),a=Cn.dot(this.direction),l=-Cn.dot(as),c=Cn.lengthSq(),h=Math.abs(1-o*o);let u,f,d,g;if(h>0)if(u=o*l-a,f=o*a-l,g=r*h,u>=0)if(f>=-g)if(f<=g){const _=1/h;u*=_,f*=_,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(lr).addScaledVector(as,f),d}intersectSphere(t,e){dn.subVectors(t.center,this.origin);const n=dn.dot(this.direction),s=dn.dot(dn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,dn)!==null}intersectTriangle(t,e,n,s,r){cr.subVectors(e,t),ls.subVectors(n,t),hr.crossVectors(cr,ls);let o=this.direction.dot(hr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Cn.subVectors(this.origin,t);const l=a*this.direction.dot(ls.crossVectors(Cn,ls));if(l<0)return null;const c=a*this.direction.dot(cr.cross(Cn));if(c<0||l+c>o)return null;const h=-a*Cn.dot(hr);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ae{constructor(t,e,n,s,r,o,a,l,c,h,u,f,d,g,_,m){ae.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,f,d,g,_,m)}set(t,e,n,s,r,o,a,l,c,h,u,f,d,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ae().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/ii.setFromMatrixColumn(t,0).length(),r=1/ii.setFromMatrixColumn(t,1).length(),o=1/ii.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=o*h,d=o*u,g=a*h,_=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+g*c,e[5]=f-_*c,e[9]=-a*l,e[2]=_-f*c,e[6]=g+d*c,e[10]=o*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,g=c*h,_=c*u;e[0]=f+_*a,e[4]=g*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-g,e[6]=_+f*a,e[10]=o*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,g=c*h,_=c*u;e[0]=f-_*a,e[4]=-o*u,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const f=o*h,d=o*u,g=a*h,_=a*u;e[0]=l*h,e[4]=g*c-d,e[8]=f*c+_,e[1]=l*u,e[5]=_*c+f,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const f=o*l,d=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=_-f*u,e[8]=g*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+g,e[10]=f-_*u}else if(t.order==="XZY"){const f=o*l,d=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+_,e[5]=o*h,e[9]=d*u-g,e[2]=g*u-d,e[6]=a*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Wh,t,Xh)}lookAt(t,e,n){const s=this.elements;return ze.subVectors(t,e),ze.lengthSq()===0&&(ze.z=1),ze.normalize(),Rn.crossVectors(n,ze),Rn.lengthSq()===0&&(Math.abs(n.z)===1?ze.x+=1e-4:ze.z+=1e-4,ze.normalize(),Rn.crossVectors(n,ze)),Rn.normalize(),cs.crossVectors(ze,Rn),s[0]=Rn.x,s[4]=cs.x,s[8]=ze.x,s[1]=Rn.y,s[5]=cs.y,s[9]=ze.y,s[2]=Rn.z,s[6]=cs.z,s[10]=ze.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],g=n[2],_=n[6],m=n[10],p=n[14],v=n[3],M=n[7],x=n[11],I=n[15],A=s[0],C=s[4],P=s[8],w=s[12],S=s[1],L=s[5],W=s[9],U=s[13],N=s[2],q=s[6],O=s[10],K=s[14],T=s[3],F=s[7],D=s[11],z=s[15];return r[0]=o*A+a*S+l*N+c*T,r[4]=o*C+a*L+l*q+c*F,r[8]=o*P+a*W+l*O+c*D,r[12]=o*w+a*U+l*K+c*z,r[1]=h*A+u*S+f*N+d*T,r[5]=h*C+u*L+f*q+d*F,r[9]=h*P+u*W+f*O+d*D,r[13]=h*w+u*U+f*K+d*z,r[2]=g*A+_*S+m*N+p*T,r[6]=g*C+_*L+m*q+p*F,r[10]=g*P+_*W+m*O+p*D,r[14]=g*w+_*U+m*K+p*z,r[3]=v*A+M*S+x*N+I*T,r[7]=v*C+M*L+x*q+I*F,r[11]=v*P+M*W+x*O+I*D,r[15]=v*w+M*U+x*K+I*z,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*a*f+n*c*f+s*a*d-n*l*d)+_*(+e*l*d-e*c*f+r*o*f-s*o*d+s*c*h-r*l*h)+m*(+e*c*u-e*a*d-r*o*u+n*o*d+r*a*h-n*c*h)+p*(-s*a*h-e*l*u+e*a*f+s*o*u-n*o*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],g=t[12],_=t[13],m=t[14],p=t[15],v=u*m*c-_*f*c+_*l*d-a*m*d-u*l*p+a*f*p,M=g*f*c-h*m*c-g*l*d+o*m*d+h*l*p-o*f*p,x=h*_*c-g*u*c+g*a*d-o*_*d-h*a*p+o*u*p,I=g*u*l-h*_*l-g*a*f+o*_*f+h*a*m-o*u*m,A=e*v+n*M+s*x+r*I;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/A;return t[0]=v*C,t[1]=(_*f*r-u*m*r-_*s*d+n*m*d+u*s*p-n*f*p)*C,t[2]=(a*m*r-_*l*r+_*s*c-n*m*c-a*s*p+n*l*p)*C,t[3]=(u*l*r-a*f*r-u*s*c+n*f*c+a*s*d-n*l*d)*C,t[4]=M*C,t[5]=(h*m*r-g*f*r+g*s*d-e*m*d-h*s*p+e*f*p)*C,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*p-e*l*p)*C,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*d+e*l*d)*C,t[8]=x*C,t[9]=(g*u*r-h*_*r-g*n*d+e*_*d+h*n*p-e*u*p)*C,t[10]=(o*_*r-g*a*r+g*n*c-e*_*c-o*n*p+e*a*p)*C,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*d-e*a*d)*C,t[12]=I*C,t[13]=(h*_*s-g*u*s+g*n*f-e*_*f-h*n*m+e*u*m)*C,t[14]=(g*a*s-o*_*s-g*n*l+e*_*l+o*n*m-e*a*m)*C,t[15]=(o*u*s-h*a*s+h*n*l-e*u*l-o*n*f+e*a*f)*C,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,g=r*u,_=o*h,m=o*u,p=a*u,v=l*c,M=l*h,x=l*u,I=n.x,A=n.y,C=n.z;return s[0]=(1-(_+p))*I,s[1]=(d+x)*I,s[2]=(g-M)*I,s[3]=0,s[4]=(d-x)*A,s[5]=(1-(f+p))*A,s[6]=(m+v)*A,s[7]=0,s[8]=(g+M)*C,s[9]=(m-v)*C,s[10]=(1-(f+_))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=ii.set(s[0],s[1],s[2]).length();const o=ii.set(s[4],s[5],s[6]).length(),a=ii.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Ze.copy(this);const c=1/r,h=1/o,u=1/a;return Ze.elements[0]*=c,Ze.elements[1]*=c,Ze.elements[2]*=c,Ze.elements[4]*=h,Ze.elements[5]*=h,Ze.elements[6]*=h,Ze.elements[8]*=u,Ze.elements[9]*=u,Ze.elements[10]*=u,e.setFromRotationMatrix(Ze),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=vn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s);let d,g;if(a===vn)d=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Vs)d=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=vn){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(o-r),f=(e+t)*c,d=(n+s)*h;let g,_;if(a===vn)g=(o+r)*u,_=-2*u;else if(a===Vs)g=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ii=new R,Ze=new ae,Wh=new R(0,0,0),Xh=new R(1,1,1),Rn=new R,cs=new R,ze=new R,ya=new ae,Sa=new Zi;class an{constructor(t=0,e=0,n=0,s=an.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(Ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ae(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ae(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ae(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ya.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ya,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Sa.setFromEuler(this),this.setFromQuaternion(Sa,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}an.DEFAULT_ORDER="XYZ";class Wl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let qh=0;const wa=new R,si=new Zi,fn=new ae,hs=new R,Ni=new R,Yh=new R,$h=new Zi,ba=new R(1,0,0),Ta=new R(0,1,0),Ea=new R(0,0,1),Aa={type:"added"},Kh={type:"removed"},ri={type:"childadded",child:null},ur={type:"childremoved",child:null};class ye extends Ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:qh++}),this.uuid=Ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new R,e=new an,n=new Zi,s=new R(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ae},normalMatrix:{value:new kt}}),this.matrix=new ae,this.matrixWorld=new ae,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return si.setFromAxisAngle(t,e),this.quaternion.multiply(si),this}rotateOnWorldAxis(t,e){return si.setFromAxisAngle(t,e),this.quaternion.premultiply(si),this}rotateX(t){return this.rotateOnAxis(ba,t)}rotateY(t){return this.rotateOnAxis(Ta,t)}rotateZ(t){return this.rotateOnAxis(Ea,t)}translateOnAxis(t,e){return wa.copy(t).applyQuaternion(this.quaternion),this.position.add(wa.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ba,t)}translateY(t){return this.translateOnAxis(Ta,t)}translateZ(t){return this.translateOnAxis(Ea,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(fn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?hs.copy(t):hs.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Ni.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?fn.lookAt(Ni,hs,this.up):fn.lookAt(hs,Ni,this.up),this.quaternion.setFromRotationMatrix(fn),s&&(fn.extractRotation(s.matrixWorld),si.setFromRotationMatrix(fn),this.quaternion.premultiply(si.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Aa),ri.child=t,this.dispatchEvent(ri),ri.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Kh),ur.child=t,this.dispatchEvent(ur),ur.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),fn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),fn.multiply(t.parent.matrixWorld)),t.applyMatrix4(fn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Aa),ri.child=t,this.dispatchEvent(ri),ri.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ni,t,Yh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ni,$h,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ye.DEFAULT_UP=new R(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const je=new R,pn=new R,dr=new R,mn=new R,oi=new R,ai=new R,Ca=new R,fr=new R,pr=new R,mr=new R,gr=new ie,_r=new ie,vr=new ie;class Xe{constructor(t=new R,e=new R,n=new R){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),je.subVectors(t,e),s.cross(je);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){je.subVectors(s,e),pn.subVectors(n,e),dr.subVectors(t,e);const o=je.dot(je),a=je.dot(pn),l=je.dot(dr),c=pn.dot(pn),h=pn.dot(dr),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-a*h)*f,g=(o*h-a*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,mn)===null?!1:mn.x>=0&&mn.y>=0&&mn.x+mn.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,mn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,mn.x),l.addScaledVector(o,mn.y),l.addScaledVector(a,mn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return gr.setScalar(0),_r.setScalar(0),vr.setScalar(0),gr.fromBufferAttribute(t,e),_r.fromBufferAttribute(t,n),vr.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(gr,r.x),o.addScaledVector(_r,r.y),o.addScaledVector(vr,r.z),o}static isFrontFacing(t,e,n,s){return je.subVectors(n,e),pn.subVectors(t,e),je.cross(pn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return je.subVectors(this.c,this.b),pn.subVectors(this.a,this.b),je.cross(pn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Xe.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Xe.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Xe.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Xe.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Xe.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;oi.subVectors(s,n),ai.subVectors(r,n),fr.subVectors(t,n);const l=oi.dot(fr),c=ai.dot(fr);if(l<=0&&c<=0)return e.copy(n);pr.subVectors(t,s);const h=oi.dot(pr),u=ai.dot(pr);if(h>=0&&u<=h)return e.copy(s);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(oi,o);mr.subVectors(t,r);const d=oi.dot(mr),g=ai.dot(mr);if(g>=0&&d<=g)return e.copy(r);const _=d*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(ai,a);const m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return Ca.subVectors(r,s),a=(u-h)/(u-h+(d-g)),e.copy(s).addScaledVector(Ca,a);const p=1/(m+_+f);return o=_*p,a=f*p,e.copy(n).addScaledVector(oi,o).addScaledVector(ai,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Xl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pn={h:0,s:0,l:0},us={h:0,s:0,l:0};function xr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Rt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=se){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,$t.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=$t.workingColorSpace){return this.r=t,this.g=e,this.b=n,$t.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=$t.workingColorSpace){if(t=Io(t,1),e=Ae(e,0,1),n=Ae(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=xr(o,r,t+1/3),this.g=xr(o,r,t),this.b=xr(o,r,t-1/3)}return $t.toWorkingColorSpace(this,s),this}setStyle(t,e=se){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=se){const n=Xl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=yn(t.r),this.g=yn(t.g),this.b=yn(t.b),this}copyLinearToSRGB(t){return this.r=vi(t.r),this.g=vi(t.g),this.b=vi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=se){return $t.fromWorkingColorSpace(Pe.copy(this),t),Math.round(Ae(Pe.r*255,0,255))*65536+Math.round(Ae(Pe.g*255,0,255))*256+Math.round(Ae(Pe.b*255,0,255))}getHexString(t=se){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=$t.workingColorSpace){$t.fromWorkingColorSpace(Pe.copy(this),e);const n=Pe.r,s=Pe.g,r=Pe.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=$t.workingColorSpace){return $t.fromWorkingColorSpace(Pe.copy(this),e),t.r=Pe.r,t.g=Pe.g,t.b=Pe.b,t}getStyle(t=se){$t.fromWorkingColorSpace(Pe.copy(this),t);const e=Pe.r,n=Pe.g,s=Pe.b;return t!==se?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Pn),this.setHSL(Pn.h+t,Pn.s+e,Pn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Pn),t.getHSL(us);const n=Hi(Pn.h,us.h,e),s=Hi(Pn.s,us.s,e),r=Hi(Pn.l,us.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pe=new Rt;Rt.NAMES=Xl;let Zh=0;class Kn extends Ci{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Zh++}),this.uuid=Ri(),this.name="",this.blending=Yn,this.side=Sn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Br,this.blendDst=kr,this.blendEquation=Wn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=xi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ca,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Jn,this.stencilZFail=Jn,this.stencilZPass=Jn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Yn&&(n.blending=this.blending),this.side!==Sn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Br&&(n.blendSrc=this.blendSrc),this.blendDst!==kr&&(n.blendDst=this.blendDst),this.blendEquation!==Wn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==xi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ca&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Jn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Jn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Jn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class ue extends Kn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.combine=El,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const _e=new R,ds=new lt;class Be{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ha,this.updateRanges=[],this.gpuType=_n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ds.fromBufferAttribute(this,e),ds.applyMatrix3(t),this.setXY(e,ds.x,ds.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)_e.fromBufferAttribute(this,e),_e.applyMatrix3(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)_e.fromBufferAttribute(this,e),_e.applyMatrix4(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)_e.fromBufferAttribute(this,e),_e.applyNormalMatrix(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)_e.fromBufferAttribute(this,e),_e.transformDirection(t),this.setXYZ(e,_e.x,_e.y,_e.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=fi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ie(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=fi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=fi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=fi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=fi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array),s=Ie(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array),s=Ie(s,this.array),r=Ie(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ha&&(t.usage=this.usage),t}}class ql extends Be{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Yl extends Be{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Qt extends Be{constructor(t,e,n){super(new Float32Array(t),e,n)}}let jh=0;const We=new ae,Mr=new ye,li=new R,Ge=new ji,Oi=new ji,be=new R;class de extends Ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=Ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Gl(t)?Yl:ql)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return We.makeRotationFromQuaternion(t),this.applyMatrix4(We),this}rotateX(t){return We.makeRotationX(t),this.applyMatrix4(We),this}rotateY(t){return We.makeRotationY(t),this.applyMatrix4(We),this}rotateZ(t){return We.makeRotationZ(t),this.applyMatrix4(We),this}translate(t,e,n){return We.makeTranslation(t,e,n),this.applyMatrix4(We),this}scale(t,e,n){return We.makeScale(t,e,n),this.applyMatrix4(We),this}lookAt(t){return Mr.lookAt(t),Mr.updateMatrix(),this.applyMatrix4(Mr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(li).negate(),this.translate(li.x,li.y,li.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Qt(n,3))}else{for(let n=0,s=e.count;n<s;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ji);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Ge.setFromBufferAttribute(r),this.morphTargetsRelative?(be.addVectors(this.boundingBox.min,Ge.min),this.boundingBox.expandByPoint(be),be.addVectors(this.boundingBox.max,Ge.max),this.boundingBox.expandByPoint(be)):(this.boundingBox.expandByPoint(Ge.min),this.boundingBox.expandByPoint(Ge.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(t){const n=this.boundingSphere.center;if(Ge.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Oi.setFromBufferAttribute(a),this.morphTargetsRelative?(be.addVectors(Ge.min,Oi.min),Ge.expandByPoint(be),be.addVectors(Ge.max,Oi.max),Ge.expandByPoint(be)):(Ge.expandByPoint(Oi.min),Ge.expandByPoint(Oi.max))}Ge.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)be.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(be));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)be.fromBufferAttribute(a,c),l&&(li.fromBufferAttribute(t,c),be.add(li)),s=Math.max(s,n.distanceToSquared(be))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Be(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new R,l[P]=new R;const c=new R,h=new R,u=new R,f=new lt,d=new lt,g=new lt,_=new R,m=new R;function p(P,w,S){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,S),f.fromBufferAttribute(r,P),d.fromBufferAttribute(r,w),g.fromBufferAttribute(r,S),h.sub(c),u.sub(c),d.sub(f),g.sub(f);const L=1/(d.x*g.y-g.x*d.y);isFinite(L)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(L),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(L),a[P].add(_),a[w].add(_),a[S].add(_),l[P].add(m),l[w].add(m),l[S].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let P=0,w=v.length;P<w;++P){const S=v[P],L=S.start,W=S.count;for(let U=L,N=L+W;U<N;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const M=new R,x=new R,I=new R,A=new R;function C(P){I.fromBufferAttribute(s,P),A.copy(I);const w=a[P];M.copy(w),M.sub(I.multiplyScalar(I.dot(w))).normalize(),x.crossVectors(A,w);const L=x.dot(l[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,L)}for(let P=0,w=v.length;P<w;++P){const S=v[P],L=S.start,W=S.count;for(let U=L,N=L+W;U<N;U+=3)C(t.getX(U+0)),C(t.getX(U+1)),C(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Be(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const s=new R,r=new R,o=new R,a=new R,l=new R,c=new R,h=new R,u=new R;if(t)for(let f=0,d=t.count;f<d;f+=3){const g=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)be.fromBufferAttribute(t,e),be.normalize(),t.setXYZ(e,be.x,be.y,be.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h);let d=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?d=l[_]*a.data.stride+a.offset:d=l[_]*h;for(let p=0;p<h;p++)f[g++]=c[d++]}return new Be(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new de,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ra=new ae,Bn=new Do,fs=new Ji,Pa=new R,ps=new R,ms=new R,gs=new R,yr=new R,_s=new R,La=new R,vs=new R;class k extends ye{constructor(t=new de,e=new ue){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){_s.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(yr.fromBufferAttribute(u,t),o?_s.addScaledVector(yr,h):_s.addScaledVector(yr.sub(e),h))}e.add(_s)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fs.copy(n.boundingSphere),fs.applyMatrix4(r),Bn.copy(t.ray).recast(t.near),!(fs.containsPoint(Bn.origin)===!1&&(Bn.intersectSphere(fs,Pa)===null||Bn.origin.distanceToSquared(Pa)>(t.far-t.near)**2))&&(Ra.copy(r).invert(),Bn.copy(t.ray).applyMatrix4(Ra),!(n.boundingBox!==null&&Bn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Bn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),M=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let x=v,I=M;x<I;x+=3){const A=a.getX(x),C=a.getX(x+1),P=a.getX(x+2);s=xs(this,p,t,n,c,h,u,A,C,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const v=a.getX(m),M=a.getX(m+1),x=a.getX(m+2);s=xs(this,o,t,n,c,h,u,v,M,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),M=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let x=v,I=M;x<I;x+=3){const A=x,C=x+1,P=x+2;s=xs(this,p,t,n,c,h,u,A,C,P),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),_=Math.min(l.count,d.start+d.count);for(let m=g,p=_;m<p;m+=3){const v=m,M=m+1,x=m+2;s=xs(this,o,t,n,c,h,u,v,M,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Jh(i,t,e,n,s,r,o,a){let l;if(t.side===Oe?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Sn,a),l===null)return null;vs.copy(a),vs.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(vs);return c<e.near||c>e.far?null:{distance:c,point:vs.clone(),object:i}}function xs(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,ps),i.getVertexPosition(l,ms),i.getVertexPosition(c,gs);const h=Jh(i,t,e,n,ps,ms,gs,La);if(h){const u=new R;Xe.getBarycoord(La,ps,ms,gs,u),s&&(h.uv=Xe.getInterpolatedAttribute(s,a,l,c,u,new lt)),r&&(h.uv1=Xe.getInterpolatedAttribute(r,a,l,c,u,new lt)),o&&(h.normal=Xe.getInterpolatedAttribute(o,a,l,c,u,new R),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:l,c,normal:new R,materialIndex:0};Xe.getNormal(ps,ms,gs,f.normal),h.face=f,h.barycoord=u}return h}class at extends de{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let f=0,d=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Qt(c,3)),this.setAttribute("normal",new Qt(h,3)),this.setAttribute("uv",new Qt(u,2));function g(_,m,p,v,M,x,I,A,C,P,w){const S=x/C,L=I/P,W=x/2,U=I/2,N=A/2,q=C+1,O=P+1;let K=0,T=0;const F=new R;for(let D=0;D<O;D++){const z=D*L-U;for(let J=0;J<q;J++){const tt=J*S-W;F[_]=tt*v,F[m]=z*M,F[p]=N,c.push(F.x,F.y,F.z),F[_]=0,F[m]=0,F[p]=A>0?1:-1,h.push(F.x,F.y,F.z),u.push(J/C),u.push(1-D/P),K+=1}}for(let D=0;D<P;D++)for(let z=0;z<C;z++){const J=f+z+q*D,tt=f+z+q*(D+1),X=f+(z+1)+q*(D+1),j=f+(z+1)+q*D;l.push(J,tt,j),l.push(tt,X,j),T+=6}a.addGroup(d,T,w),d+=T,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new at(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function bi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function De(i){const t={};for(let e=0;e<i.length;e++){const n=bi(i[e]);for(const s in n)t[s]=n[s]}return t}function Qh(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function $l(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:$t.workingColorSpace}const Xs={clone:bi,merge:De};var tu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,eu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ge extends Kn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tu,this.fragmentShader=eu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=bi(t.uniforms),this.uniformsGroups=Qh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Kl extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ae,this.projectionMatrix=new ae,this.projectionMatrixInverse=new ae,this.coordinateSystem=vn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Ln=new R,Ia=new lt,Da=new lt;class He extends Kl{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=$i*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(_i*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $i*2*Math.atan(Math.tan(_i*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ln.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ln.x,Ln.y).multiplyScalar(-t/Ln.z),Ln.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ln.x,Ln.y).multiplyScalar(-t/Ln.z)}getViewSize(t,e){return this.getViewBounds(t,Ia,Da),e.subVectors(Da,Ia)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(_i*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ci=-90,hi=1;class nu extends ye{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new He(ci,hi,t,e);s.layers=this.layers,this.add(s);const r=new He(ci,hi,t,e);r.layers=this.layers,this.add(r);const o=new He(ci,hi,t,e);o.layers=this.layers,this.add(o);const a=new He(ci,hi,t,e);a.layers=this.layers,this.add(a);const l=new He(ci,hi,t,e);l.layers=this.layers,this.add(l);const c=new He(ci,hi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Vs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Zl extends Fe{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Mi,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class iu extends en{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Zl(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:on}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new at(5,5,5),r=new ge({name:"CubemapFromEquirect",uniforms:bi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:xn});r.uniforms.tEquirect.value=e;const o=new k(s,r),a=e.minFilter;return e.minFilter===qn&&(e.minFilter=on),new nu(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const Sr=new R,su=new R,ru=new kt;class Hn{constructor(t=new R(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Sr.subVectors(n,e).cross(su.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Sr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ru.getNormalMatrix(t),s=this.coplanarPoint(Sr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const kn=new Ji,Ms=new R;class Uo{constructor(t=new Hn,e=new Hn,n=new Hn,s=new Hn,r=new Hn,o=new Hn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=vn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],d=s[8],g=s[9],_=s[10],m=s[11],p=s[12],v=s[13],M=s[14],x=s[15];if(n[0].setComponents(l-r,f-c,m-d,x-p).normalize(),n[1].setComponents(l+r,f+c,m+d,x+p).normalize(),n[2].setComponents(l+o,f+h,m+g,x+v).normalize(),n[3].setComponents(l-o,f-h,m-g,x-v).normalize(),n[4].setComponents(l-a,f-u,m-_,x-M).normalize(),e===vn)n[5].setComponents(l+a,f+u,m+_,x+M).normalize();else if(e===Vs)n[5].setComponents(a,u,_,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),kn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),kn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(kn)}intersectsSprite(t){return kn.center.set(0,0,0),kn.radius=.7071067811865476,kn.applyMatrix4(t.matrixWorld),this.intersectsSphere(kn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Ms.x=s.normal.x>0?t.max.x:t.min.x,Ms.y=s.normal.y>0?t.max.y:t.min.y,Ms.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ms)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function jl(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function ou(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){const g=u[f],_=u[d];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){const _=u[d];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}class Wt extends de{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,f=e/l,d=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const v=p*f-o;for(let M=0;M<c;M++){const x=M*u-r;g.push(x,-v,0),_.push(0,0,1),m.push(M/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<a;v++){const M=v+c*p,x=v+c*(p+1),I=v+1+c*(p+1),A=v+1+c*p;d.push(M,x,A),d.push(x,I,A)}this.setIndex(d),this.setAttribute("position",new Qt(g,3)),this.setAttribute("normal",new Qt(_,3)),this.setAttribute("uv",new Qt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wt(t.width,t.height,t.widthSegments,t.heightSegments)}}var au=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,lu=`#ifdef USE_ALPHAHASH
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
#endif`,cu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,uu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,du=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,fu=`#ifdef USE_AOMAP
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
#endif`,pu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mu=`#ifdef USE_BATCHING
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
#endif`,gu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_u=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,xu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mu=`#ifdef USE_IRIDESCENCE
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
#endif`,yu=`#ifdef USE_BUMPMAP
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
#endif`,Su=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,wu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Eu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Au=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Cu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ru=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Pu=`#define PI 3.141592653589793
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
} // validated`,Lu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Iu=`vec3 transformedNormal = objectNormal;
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
#endif`,Du=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Uu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Nu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ou="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ku=`#ifdef USE_ENVMAP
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
#endif`,zu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Gu=`#ifdef USE_ENVMAP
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
#endif`,Hu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Vu=`#ifdef USE_ENVMAP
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
#endif`,Wu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$u=`#ifdef USE_GRADIENTMAP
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
}`,Ku=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ju=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ju=`uniform bool receiveShadow;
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
#endif`,Qu=`#ifdef USE_ENVMAP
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
#endif`,td=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ed=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,nd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,id=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sd=`PhysicalMaterial material;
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
#endif`,rd=`struct PhysicalMaterial {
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
}`,od=`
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
#endif`,ad=`#if defined( RE_IndirectDiffuse )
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
#endif`,ld=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,cd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,hd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ud=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,fd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,pd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,md=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,gd=`#if defined( USE_POINTS_UV )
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
#endif`,_d=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,xd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Md=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sd=`#ifdef USE_MORPHTARGETS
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
#endif`,wd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Td=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ed=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ad=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Rd=`#ifdef USE_NORMALMAP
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
#endif`,Pd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ld=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Id=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Dd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ud=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Fd=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Nd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Od=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Bd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,kd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Hd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Vd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Xd=`float getShadowMask() {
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
}`,qd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Yd=`#ifdef USE_SKINNING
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
#endif`,$d=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kd=`#ifdef USE_SKINNING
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
#endif`,Zd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,jd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,tf=`#ifdef USE_TRANSMISSION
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
#endif`,ef=`#ifdef USE_TRANSMISSION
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
#endif`,nf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,of=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const af=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lf=`uniform sampler2D t2D;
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
}`,cf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hf=`#ifdef ENVMAP_TYPE_CUBE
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
}`,uf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,df=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ff=`#include <common>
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
}`,pf=`#if DEPTH_PACKING == 3200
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
}`,mf=`#define DISTANCE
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
}`,gf=`#define DISTANCE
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
}`,_f=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,vf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xf=`uniform float scale;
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
}`,Mf=`uniform vec3 diffuse;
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
}`,yf=`#include <common>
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
}`,Sf=`uniform vec3 diffuse;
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
}`,wf=`#define LAMBERT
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
}`,bf=`#define LAMBERT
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
}`,Tf=`#define MATCAP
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
}`,Ef=`#define MATCAP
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
}`,Af=`#define NORMAL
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
}`,Cf=`#define NORMAL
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
}`,Rf=`#define PHONG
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
}`,Pf=`#define PHONG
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
}`,Lf=`#define STANDARD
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
}`,If=`#define STANDARD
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
}`,Df=`#define TOON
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
}`,Uf=`#define TOON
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
}`,Ff=`uniform float size;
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
}`,Nf=`uniform vec3 diffuse;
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
}`,Of=`#include <common>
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
}`,Bf=`uniform vec3 color;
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
}`,kf=`uniform float rotation;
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
}`,zf=`uniform vec3 diffuse;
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
}`,Gt={alphahash_fragment:au,alphahash_pars_fragment:lu,alphamap_fragment:cu,alphamap_pars_fragment:hu,alphatest_fragment:uu,alphatest_pars_fragment:du,aomap_fragment:fu,aomap_pars_fragment:pu,batching_pars_vertex:mu,batching_vertex:gu,begin_vertex:_u,beginnormal_vertex:vu,bsdfs:xu,iridescence_fragment:Mu,bumpmap_pars_fragment:yu,clipping_planes_fragment:Su,clipping_planes_pars_fragment:wu,clipping_planes_pars_vertex:bu,clipping_planes_vertex:Tu,color_fragment:Eu,color_pars_fragment:Au,color_pars_vertex:Cu,color_vertex:Ru,common:Pu,cube_uv_reflection_fragment:Lu,defaultnormal_vertex:Iu,displacementmap_pars_vertex:Du,displacementmap_vertex:Uu,emissivemap_fragment:Fu,emissivemap_pars_fragment:Nu,colorspace_fragment:Ou,colorspace_pars_fragment:Bu,envmap_fragment:ku,envmap_common_pars_fragment:zu,envmap_pars_fragment:Gu,envmap_pars_vertex:Hu,envmap_physical_pars_fragment:Qu,envmap_vertex:Vu,fog_vertex:Wu,fog_pars_vertex:Xu,fog_fragment:qu,fog_pars_fragment:Yu,gradientmap_pars_fragment:$u,lightmap_pars_fragment:Ku,lights_lambert_fragment:Zu,lights_lambert_pars_fragment:ju,lights_pars_begin:Ju,lights_toon_fragment:td,lights_toon_pars_fragment:ed,lights_phong_fragment:nd,lights_phong_pars_fragment:id,lights_physical_fragment:sd,lights_physical_pars_fragment:rd,lights_fragment_begin:od,lights_fragment_maps:ad,lights_fragment_end:ld,logdepthbuf_fragment:cd,logdepthbuf_pars_fragment:hd,logdepthbuf_pars_vertex:ud,logdepthbuf_vertex:dd,map_fragment:fd,map_pars_fragment:pd,map_particle_fragment:md,map_particle_pars_fragment:gd,metalnessmap_fragment:_d,metalnessmap_pars_fragment:vd,morphinstance_vertex:xd,morphcolor_vertex:Md,morphnormal_vertex:yd,morphtarget_pars_vertex:Sd,morphtarget_vertex:wd,normal_fragment_begin:bd,normal_fragment_maps:Td,normal_pars_fragment:Ed,normal_pars_vertex:Ad,normal_vertex:Cd,normalmap_pars_fragment:Rd,clearcoat_normal_fragment_begin:Pd,clearcoat_normal_fragment_maps:Ld,clearcoat_pars_fragment:Id,iridescence_pars_fragment:Dd,opaque_fragment:Ud,packing:Fd,premultiplied_alpha_fragment:Nd,project_vertex:Od,dithering_fragment:Bd,dithering_pars_fragment:kd,roughnessmap_fragment:zd,roughnessmap_pars_fragment:Gd,shadowmap_pars_fragment:Hd,shadowmap_pars_vertex:Vd,shadowmap_vertex:Wd,shadowmask_pars_fragment:Xd,skinbase_vertex:qd,skinning_pars_vertex:Yd,skinning_vertex:$d,skinnormal_vertex:Kd,specularmap_fragment:Zd,specularmap_pars_fragment:jd,tonemapping_fragment:Jd,tonemapping_pars_fragment:Qd,transmission_fragment:tf,transmission_pars_fragment:ef,uv_pars_fragment:nf,uv_pars_vertex:sf,uv_vertex:rf,worldpos_vertex:of,background_vert:af,background_frag:lf,backgroundCube_vert:cf,backgroundCube_frag:hf,cube_vert:uf,cube_frag:df,depth_vert:ff,depth_frag:pf,distanceRGBA_vert:mf,distanceRGBA_frag:gf,equirect_vert:_f,equirect_frag:vf,linedashed_vert:xf,linedashed_frag:Mf,meshbasic_vert:yf,meshbasic_frag:Sf,meshlambert_vert:wf,meshlambert_frag:bf,meshmatcap_vert:Tf,meshmatcap_frag:Ef,meshnormal_vert:Af,meshnormal_frag:Cf,meshphong_vert:Rf,meshphong_frag:Pf,meshphysical_vert:Lf,meshphysical_frag:If,meshtoon_vert:Df,meshtoon_frag:Uf,points_vert:Ff,points_frag:Nf,shadow_vert:Of,shadow_frag:Bf,sprite_vert:kf,sprite_frag:zf},ut={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new kt}},envmap:{envMap:{value:null},envMapRotation:{value:new kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new kt},normalScale:{value:new lt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0},uvTransform:{value:new kt}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new lt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}}},rn={basic:{uniforms:De([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:Gt.meshbasic_vert,fragmentShader:Gt.meshbasic_frag},lambert:{uniforms:De([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Gt.meshlambert_vert,fragmentShader:Gt.meshlambert_frag},phong:{uniforms:De([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:Gt.meshphong_vert,fragmentShader:Gt.meshphong_frag},standard:{uniforms:De([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag},toon:{uniforms:De([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Gt.meshtoon_vert,fragmentShader:Gt.meshtoon_frag},matcap:{uniforms:De([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:Gt.meshmatcap_vert,fragmentShader:Gt.meshmatcap_frag},points:{uniforms:De([ut.points,ut.fog]),vertexShader:Gt.points_vert,fragmentShader:Gt.points_frag},dashed:{uniforms:De([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Gt.linedashed_vert,fragmentShader:Gt.linedashed_frag},depth:{uniforms:De([ut.common,ut.displacementmap]),vertexShader:Gt.depth_vert,fragmentShader:Gt.depth_frag},normal:{uniforms:De([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:Gt.meshnormal_vert,fragmentShader:Gt.meshnormal_frag},sprite:{uniforms:De([ut.sprite,ut.fog]),vertexShader:Gt.sprite_vert,fragmentShader:Gt.sprite_frag},background:{uniforms:{uvTransform:{value:new kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Gt.background_vert,fragmentShader:Gt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new kt}},vertexShader:Gt.backgroundCube_vert,fragmentShader:Gt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Gt.cube_vert,fragmentShader:Gt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Gt.equirect_vert,fragmentShader:Gt.equirect_frag},distanceRGBA:{uniforms:De([ut.common,ut.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Gt.distanceRGBA_vert,fragmentShader:Gt.distanceRGBA_frag},shadow:{uniforms:De([ut.lights,ut.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:Gt.shadow_vert,fragmentShader:Gt.shadow_frag}};rn.physical={uniforms:De([rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new kt},clearcoatNormalScale:{value:new lt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new kt},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new kt},transmissionSamplerSize:{value:new lt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new kt},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new kt},anisotropyVector:{value:new lt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new kt}}]),vertexShader:Gt.meshphysical_vert,fragmentShader:Gt.meshphysical_frag};const ys={r:0,b:0,g:0},zn=new an,Gf=new ae;function Hf(i,t,e,n,s,r,o){const a=new Rt(0);let l=r===!0?0:1,c,h,u=null,f=0,d=null;function g(v){let M=v.isScene===!0?v.background:null;return M&&M.isTexture&&(M=(v.backgroundBlurriness>0?e:t).get(M)),M}function _(v){let M=!1;const x=g(v);x===null?p(a,l):x&&x.isColor&&(p(x,1),M=!0);const I=i.xr.getEnvironmentBlendMode();I==="additive"?n.buffers.color.setClear(0,0,0,1,o):I==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(v,M){const x=g(M);x&&(x.isCubeTexture||x.mapping===Ks)?(h===void 0&&(h=new k(new at(1,1,1),new ge({name:"BackgroundCubeMaterial",uniforms:bi(rn.backgroundCube.uniforms),vertexShader:rn.backgroundCube.vertexShader,fragmentShader:rn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(I,A,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),zn.copy(M.backgroundRotation),zn.x*=-1,zn.y*=-1,zn.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(zn.y*=-1,zn.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Gf.makeRotationFromEuler(zn)),h.material.toneMapped=$t.getTransfer(x.colorSpace)!==ne,(u!==x||f!==x.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,d=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new k(new Wt(2,2),new ge({name:"BackgroundMaterial",uniforms:bi(rn.background.uniforms),vertexShader:rn.background.vertexShader,fragmentShader:rn.background.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=$t.getTransfer(x.colorSpace)!==ne,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,f=x.version,d=i.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null))}function p(v,M){v.getRGB(ys,$l(i)),n.buffers.color.setClear(ys.r,ys.g,ys.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(v,M=1){a.set(v),l=M,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(v){l=v,p(a,l)},render:_,addToRenderList:m}}function Vf(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,o=!1;function a(S,L,W,U,N){let q=!1;const O=u(U,W,L);r!==O&&(r=O,c(r.object)),q=d(S,U,W,N),q&&g(S,U,W,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(q||o)&&(o=!1,x(S,L,W,U),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,L,W){const U=W.wireframe===!0;let N=n[S.id];N===void 0&&(N={},n[S.id]=N);let q=N[L.id];q===void 0&&(q={},N[L.id]=q);let O=q[U];return O===void 0&&(O=f(l()),q[U]=O),O}function f(S){const L=[],W=[],U=[];for(let N=0;N<e;N++)L[N]=0,W[N]=0,U[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:W,attributeDivisors:U,object:S,attributes:{},index:null}}function d(S,L,W,U){const N=r.attributes,q=L.attributes;let O=0;const K=W.getAttributes();for(const T in K)if(K[T].location>=0){const D=N[T];let z=q[T];if(z===void 0&&(T==="instanceMatrix"&&S.instanceMatrix&&(z=S.instanceMatrix),T==="instanceColor"&&S.instanceColor&&(z=S.instanceColor)),D===void 0||D.attribute!==z||z&&D.data!==z.data)return!0;O++}return r.attributesNum!==O||r.index!==U}function g(S,L,W,U){const N={},q=L.attributes;let O=0;const K=W.getAttributes();for(const T in K)if(K[T].location>=0){let D=q[T];D===void 0&&(T==="instanceMatrix"&&S.instanceMatrix&&(D=S.instanceMatrix),T==="instanceColor"&&S.instanceColor&&(D=S.instanceColor));const z={};z.attribute=D,D&&D.data&&(z.data=D.data),N[T]=z,O++}r.attributes=N,r.attributesNum=O,r.index=U}function _(){const S=r.newAttributes;for(let L=0,W=S.length;L<W;L++)S[L]=0}function m(S){p(S,0)}function p(S,L){const W=r.newAttributes,U=r.enabledAttributes,N=r.attributeDivisors;W[S]=1,U[S]===0&&(i.enableVertexAttribArray(S),U[S]=1),N[S]!==L&&(i.vertexAttribDivisor(S,L),N[S]=L)}function v(){const S=r.newAttributes,L=r.enabledAttributes;for(let W=0,U=L.length;W<U;W++)L[W]!==S[W]&&(i.disableVertexAttribArray(W),L[W]=0)}function M(S,L,W,U,N,q,O){O===!0?i.vertexAttribIPointer(S,L,W,N,q):i.vertexAttribPointer(S,L,W,U,N,q)}function x(S,L,W,U){_();const N=U.attributes,q=W.getAttributes(),O=L.defaultAttributeValues;for(const K in q){const T=q[K];if(T.location>=0){let F=N[K];if(F===void 0&&(K==="instanceMatrix"&&S.instanceMatrix&&(F=S.instanceMatrix),K==="instanceColor"&&S.instanceColor&&(F=S.instanceColor)),F!==void 0){const D=F.normalized,z=F.itemSize,J=t.get(F);if(J===void 0)continue;const tt=J.buffer,X=J.type,j=J.bytesPerElement,nt=X===i.INT||X===i.UNSIGNED_INT||F.gpuType===Eo;if(F.isInterleavedBufferAttribute){const rt=F.data,_t=rt.stride,vt=F.offset;if(rt.isInstancedInterleavedBuffer){for(let St=0;St<T.locationSize;St++)p(T.location+St,rt.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let St=0;St<T.locationSize;St++)m(T.location+St);i.bindBuffer(i.ARRAY_BUFFER,tt);for(let St=0;St<T.locationSize;St++)M(T.location+St,z/T.locationSize,X,D,_t*j,(vt+z/T.locationSize*St)*j,nt)}else{if(F.isInstancedBufferAttribute){for(let rt=0;rt<T.locationSize;rt++)p(T.location+rt,F.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=F.meshPerAttribute*F.count)}else for(let rt=0;rt<T.locationSize;rt++)m(T.location+rt);i.bindBuffer(i.ARRAY_BUFFER,tt);for(let rt=0;rt<T.locationSize;rt++)M(T.location+rt,z/T.locationSize,X,D,z*j,z/T.locationSize*rt*j,nt)}}else if(O!==void 0){const D=O[K];if(D!==void 0)switch(D.length){case 2:i.vertexAttrib2fv(T.location,D);break;case 3:i.vertexAttrib3fv(T.location,D);break;case 4:i.vertexAttrib4fv(T.location,D);break;default:i.vertexAttrib1fv(T.location,D)}}}}v()}function I(){P();for(const S in n){const L=n[S];for(const W in L){const U=L[W];for(const N in U)h(U[N].object),delete U[N];delete L[W]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;const L=n[S.id];for(const W in L){const U=L[W];for(const N in U)h(U[N].object),delete U[N];delete L[W]}delete n[S.id]}function C(S){for(const L in n){const W=n[L];if(W[S.id]===void 0)continue;const U=W[S.id];for(const N in U)h(U[N].object),delete U[N];delete W[S.id]}}function P(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:w,dispose:I,releaseStatesOfGeometry:A,releaseStatesOfProgram:C,initAttributes:_,enableAttribute:m,disableUnusedAttributes:v}}function Wf(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let g=0;g<u;g++)d+=h[g];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)o(c[g],h[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*f[_];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Xf(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(C){return!(C!==Je&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){const P=C===Mn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==wn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==_n&&!P)}function l(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:I,maxSamples:A}}function qf(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new Hn,a=new kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const v=r?0:n,M=v*4;let x=p.clippingState||null;l.value=x,x=h(g,f,M,d);for(let I=0;I!==M;++I)x[I]=e[I];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const p=d+_*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,x=d;M!==_;++M,x+=4)o.copy(u[M]).applyMatrix4(v,a),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Yf(i){let t=new WeakMap;function e(o,a){return a===Hs?o.mapping=Mi:a===Yr&&(o.mapping=yi),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Hs||a===Yr)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new iu(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Fo extends Kl{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const pi=4,Ua=[.125,.215,.35,.446,.526,.582],Xn=20,wr=new Fo,Fa=new Rt;let br=null,Tr=0,Er=0,Ar=!1;const Vn=(1+Math.sqrt(5))/2,ui=1/Vn,Na=[new R(-Vn,ui,0),new R(Vn,ui,0),new R(-ui,0,Vn),new R(ui,0,Vn),new R(0,Vn,-ui),new R(0,Vn,ui),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)];class So{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){br=this._renderer.getRenderTarget(),Tr=this._renderer.getActiveCubeFace(),Er=this._renderer.getActiveMipmapLevel(),Ar=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ka(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ba(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(br,Tr,Er),this._renderer.xr.enabled=Ar,t.scissorTest=!1,Ss(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Mi||t.mapping===yi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),br=this._renderer.getRenderTarget(),Tr=this._renderer.getActiveCubeFace(),Er=this._renderer.getActiveMipmapLevel(),Ar=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:on,minFilter:on,generateMipmaps:!1,type:Mn,format:Je,colorSpace:Ai,depthBuffer:!1},s=Oa(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Oa(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=$f(r)),this._blurMaterial=Kf(r,t,e)}return s}_compileMaterial(t){const e=new k(this._lodPlanes[0],t);this._renderer.compile(e,wr)}_sceneToCubeUV(t,e,n,s){const a=new He(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Fa),h.toneMapping=Un,h.autoClear=!1;const d=new ue({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new k(new at,d);let _=!1;const m=t.background;m?m.isColor&&(d.color.copy(m),t.background=null,_=!0):(d.color.copy(Fa),_=!0);for(let p=0;p<6;p++){const v=p%3;v===0?(a.up.set(0,l[p],0),a.lookAt(c[p],0,0)):v===1?(a.up.set(0,0,l[p]),a.lookAt(0,c[p],0)):(a.up.set(0,l[p],0),a.lookAt(0,0,c[p]));const M=this._cubeSize;Ss(s,v*M,p>2?M:0,M,M),h.setRenderTarget(s),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Mi||t.mapping===yi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ka()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ba());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new k(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;Ss(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,wr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Na[(s-r-1)%Na.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new k(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Xn-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):Xn;m>Xn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Xn}`);const p=[];let v=0;for(let C=0;C<Xn;++C){const P=C/_,w=Math.exp(-P*P/2);p.push(w),C===0?v+=w:C<m&&(v+=2*w)}for(let C=0;C<p.length;C++)p[C]=p[C]/v;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:M}=this;f.dTheta.value=g,f.mipInt.value=M-n;const x=this._sizeLods[s],I=3*x*(s>M-pi?s-M+pi:0),A=4*(this._cubeSize-x);Ss(e,I,A,3*x,2*x),l.setRenderTarget(e),l.render(u,wr)}}function $f(i){const t=[],e=[],n=[];let s=i;const r=i-pi+1+Ua.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>i-pi?l=Ua[o-i+pi-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,_=3,m=2,p=1,v=new Float32Array(_*g*d),M=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let A=0;A<d;A++){const C=A%3*2/3-1,P=A>2?0:-1,w=[C,P,0,C+2/3,P,0,C+2/3,P+1,0,C,P,0,C+2/3,P+1,0,C,P+1,0];v.set(w,_*g*A),M.set(f,m*g*A);const S=[A,A,A,A,A,A];x.set(S,p*g*A)}const I=new de;I.setAttribute("position",new Be(v,_)),I.setAttribute("uv",new Be(M,m)),I.setAttribute("faceIndex",new Be(x,p)),t.push(I),s>pi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Oa(i,t,e){const n=new en(i,t,e);return n.texture.mapping=Ks,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ss(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Kf(i,t,e){const n=new Float32Array(Xn),s=new R(0,1,0);return new ge({name:"SphericalGaussianBlur",defines:{n:Xn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:No(),fragmentShader:`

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
		`,blending:xn,depthTest:!1,depthWrite:!1})}function Ba(){return new ge({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:No(),fragmentShader:`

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
		`,blending:xn,depthTest:!1,depthWrite:!1})}function ka(){return new ge({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:No(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:xn,depthTest:!1,depthWrite:!1})}function No(){return`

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
	`}function Zf(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Hs||l===Yr,h=l===Mi||l===yi;if(c||h){let u=t.get(a);const f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new So(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const d=a.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new So(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function jf(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&zi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Jf(i,t,e,n){const s={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const g in f.attributes)t.remove(f.attributes[g]);for(const g in f.morphAttributes){const _=f.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];const d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(u){const f=u.attributes;for(const g in f)t.update(f[g],i.ARRAY_BUFFER);const d=u.morphAttributes;for(const g in d){const _=d[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],i.ARRAY_BUFFER)}}function c(u){const f=[],d=u.index,g=u.attributes.position;let _=0;if(d!==null){const v=d.array;_=d.version;for(let M=0,x=v.length;M<x;M+=3){const I=v[M+0],A=v[M+1],C=v[M+2];f.push(I,A,A,C,C,I)}}else if(g!==void 0){const v=g.array;_=g.version;for(let M=0,x=v.length/3-1;M<x;M+=3){const I=M+0,A=M+1,C=M+2;f.push(I,A,A,C,C,I)}}else return;const m=new(Gl(f)?Yl:ql)(f,1);m.version=_;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const f=r.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Qf(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function c(f,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,f*o,g),e.update(d,n,g))}function h(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function u(f,d,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,d[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,_,0,g);let p=0;for(let v=0;v<g;v++)p+=d[v]*_[v];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function tp(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ep(i,t,e){const n=new WeakMap,s=new ie;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let S=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",S)};var d=S;f!==void 0&&f.texture.dispose();const g=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],v=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),_===!0&&(x=2),m===!0&&(x=3);let I=a.attributes.position.count*x,A=1;I>t.maxTextureSize&&(A=Math.ceil(I/t.maxTextureSize),I=t.maxTextureSize);const C=new Float32Array(I*A*4*u),P=new Vl(C,I,A,u);P.type=_n,P.needsUpdate=!0;const w=x*4;for(let L=0;L<u;L++){const W=p[L],U=v[L],N=M[L],q=I*A*4*L;for(let O=0;O<W.count;O++){const K=O*w;g===!0&&(s.fromBufferAttribute(W,O),C[q+K+0]=s.x,C[q+K+1]=s.y,C[q+K+2]=s.z,C[q+K+3]=0),_===!0&&(s.fromBufferAttribute(U,O),C[q+K+4]=s.x,C[q+K+5]=s.y,C[q+K+6]=s.z,C[q+K+7]=0),m===!0&&(s.fromBufferAttribute(N,O),C[q+K+8]=s.x,C[q+K+9]=s.y,C[q+K+10]=s.z,C[q+K+11]=N.itemSize===4?s.w:1)}}f={count:u,texture:P,size:new lt(I,A)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function np(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}class Jl extends Fe{constructor(t,e,n,s,r,o,a,l,c,h=gi){if(h!==gi&&h!==wi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===gi&&(n=$n),n===void 0&&h===wi&&(n=Si),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:tn,this.minFilter=l!==void 0?l:tn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Ql=new Fe,za=new Jl(1,1),tc=new Vl,ec=new Hh,nc=new Zl,Ga=[],Ha=[],Va=new Float32Array(16),Wa=new Float32Array(9),Xa=new Float32Array(4);function Pi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=Ga[s];if(r===void 0&&(r=new Float32Array(s),Ga[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Se(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function we(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function js(i,t){let e=Ha[t];e===void 0&&(e=new Int32Array(t),Ha[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function ip(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function sp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2fv(this.addr,t),we(e,t)}}function rp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Se(e,t))return;i.uniform3fv(this.addr,t),we(e,t)}}function op(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4fv(this.addr,t),we(e,t)}}function ap(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),we(e,t)}else{if(Se(e,n))return;Xa.set(n),i.uniformMatrix2fv(this.addr,!1,Xa),we(e,n)}}function lp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),we(e,t)}else{if(Se(e,n))return;Wa.set(n),i.uniformMatrix3fv(this.addr,!1,Wa),we(e,n)}}function cp(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),we(e,t)}else{if(Se(e,n))return;Va.set(n),i.uniformMatrix4fv(this.addr,!1,Va),we(e,n)}}function hp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function up(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2iv(this.addr,t),we(e,t)}}function dp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;i.uniform3iv(this.addr,t),we(e,t)}}function fp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4iv(this.addr,t),we(e,t)}}function pp(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function mp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2uiv(this.addr,t),we(e,t)}}function gp(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;i.uniform3uiv(this.addr,t),we(e,t)}}function _p(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4uiv(this.addr,t),we(e,t)}}function vp(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(za.compareFunction=zl,r=za):r=Ql,e.setTexture2D(t||r,s)}function xp(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||ec,s)}function Mp(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||nc,s)}function yp(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||tc,s)}function Sp(i){switch(i){case 5126:return ip;case 35664:return sp;case 35665:return rp;case 35666:return op;case 35674:return ap;case 35675:return lp;case 35676:return cp;case 5124:case 35670:return hp;case 35667:case 35671:return up;case 35668:case 35672:return dp;case 35669:case 35673:return fp;case 5125:return pp;case 36294:return mp;case 36295:return gp;case 36296:return _p;case 35678:case 36198:case 36298:case 36306:case 35682:return vp;case 35679:case 36299:case 36307:return xp;case 35680:case 36300:case 36308:case 36293:return Mp;case 36289:case 36303:case 36311:case 36292:return yp}}function wp(i,t){i.uniform1fv(this.addr,t)}function bp(i,t){const e=Pi(t,this.size,2);i.uniform2fv(this.addr,e)}function Tp(i,t){const e=Pi(t,this.size,3);i.uniform3fv(this.addr,e)}function Ep(i,t){const e=Pi(t,this.size,4);i.uniform4fv(this.addr,e)}function Ap(i,t){const e=Pi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Cp(i,t){const e=Pi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Rp(i,t){const e=Pi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Pp(i,t){i.uniform1iv(this.addr,t)}function Lp(i,t){i.uniform2iv(this.addr,t)}function Ip(i,t){i.uniform3iv(this.addr,t)}function Dp(i,t){i.uniform4iv(this.addr,t)}function Up(i,t){i.uniform1uiv(this.addr,t)}function Fp(i,t){i.uniform2uiv(this.addr,t)}function Np(i,t){i.uniform3uiv(this.addr,t)}function Op(i,t){i.uniform4uiv(this.addr,t)}function Bp(i,t,e){const n=this.cache,s=t.length,r=js(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Ql,r[o])}function kp(i,t,e){const n=this.cache,s=t.length,r=js(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||ec,r[o])}function zp(i,t,e){const n=this.cache,s=t.length,r=js(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||nc,r[o])}function Gp(i,t,e){const n=this.cache,s=t.length,r=js(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||tc,r[o])}function Hp(i){switch(i){case 5126:return wp;case 35664:return bp;case 35665:return Tp;case 35666:return Ep;case 35674:return Ap;case 35675:return Cp;case 35676:return Rp;case 5124:case 35670:return Pp;case 35667:case 35671:return Lp;case 35668:case 35672:return Ip;case 35669:case 35673:return Dp;case 5125:return Up;case 36294:return Fp;case 36295:return Np;case 36296:return Op;case 35678:case 36198:case 36298:case 36306:case 35682:return Bp;case 35679:case 36299:case 36307:return kp;case 35680:case 36300:case 36308:case 36293:return zp;case 36289:case 36303:case 36311:case 36292:return Gp}}class Vp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Sp(e.type)}}class Wp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Hp(e.type)}}class Xp{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Cr=/(\w+)(\])?(\[|\.)?/g;function qa(i,t){i.seq.push(t),i.map[t.id]=t}function qp(i,t,e){const n=i.name,s=n.length;for(Cr.lastIndex=0;;){const r=Cr.exec(n),o=Cr.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){qa(e,c===void 0?new Vp(a,i,t):new Wp(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Xp(a),qa(e,u)),e=u}}}class zs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);qp(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Ya(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Yp=37297;let $p=0;function Kp(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const $a=new kt;function Zp(i){$t._getMatrix($a,$t.workingColorSpace,i);const t=`mat3( ${$a.elements.map(e=>e.toFixed(4))} )`;switch($t.getTransfer(i)){case Zs:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ka(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Kp(i.getShaderSource(t),o)}else return s}function jp(i,t){const e=Zp(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Jp(i,t){let e;switch(t){case eh:e="Linear";break;case nh:e="Reinhard";break;case ih:e="Cineon";break;case Al:e="ACESFilmic";break;case rh:e="AgX";break;case oh:e="Neutral";break;case sh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ws=new R;function Qp(){$t.getLuminanceCoefficients(ws);const i=ws.x.toFixed(4),t=ws.y.toFixed(4),e=ws.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function tm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Gi).join(`
`)}function em(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function nm(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Gi(i){return i!==""}function Za(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ja(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const im=/^[ \t]*#include +<([\w\d./]+)>/gm;function wo(i){return i.replace(im,rm)}const sm=new Map;function rm(i,t){let e=Gt[t];if(e===void 0){const n=sm.get(t);if(n!==void 0)e=Gt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return wo(e)}const om=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ja(i){return i.replace(om,am)}function am(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qa(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function lm(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===bl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Tl?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===gn&&(t="SHADOWMAP_TYPE_VSM"),t}function cm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Mi:case yi:t="ENVMAP_TYPE_CUBE";break;case Ks:t="ENVMAP_TYPE_CUBE_UV";break}return t}function hm(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case yi:t="ENVMAP_MODE_REFRACTION";break}return t}function um(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case El:t="ENVMAP_BLENDING_MULTIPLY";break;case Qc:t="ENVMAP_BLENDING_MIX";break;case th:t="ENVMAP_BLENDING_ADD";break}return t}function dm(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function fm(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=lm(e),c=cm(e),h=hm(e),u=um(e),f=dm(e),d=tm(e),g=em(r),_=s.createProgram();let m,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Gi).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Gi).join(`
`),p.length>0&&(p+=`
`)):(m=[Qa(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Gi).join(`
`),p=[Qa(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Un?"#define TONE_MAPPING":"",e.toneMapping!==Un?Gt.tonemapping_pars_fragment:"",e.toneMapping!==Un?Jp("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Gt.colorspace_pars_fragment,jp("linearToOutputTexel",e.outputColorSpace),Qp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Gi).join(`
`)),o=wo(o),o=Za(o,e),o=ja(o,e),a=wo(a),a=Za(a,e),a=ja(a,e),o=Ja(o),a=Ja(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===ua?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ua?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=v+m+o,x=v+p+a,I=Ya(s,s.VERTEX_SHADER,M),A=Ya(s,s.FRAGMENT_SHADER,x);s.attachShader(_,I),s.attachShader(_,A),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function C(L){if(i.debug.checkShaderErrors){const W=s.getProgramInfoLog(_).trim(),U=s.getShaderInfoLog(I).trim(),N=s.getShaderInfoLog(A).trim();let q=!0,O=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,I,A);else{const K=Ka(s,I,"vertex"),T=Ka(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+W+`
`+K+`
`+T)}else W!==""?console.warn("THREE.WebGLProgram: Program Info Log:",W):(U===""||N==="")&&(O=!1);O&&(L.diagnostics={runnable:q,programLog:W,vertexShader:{log:U,prefix:m},fragmentShader:{log:N,prefix:p}})}s.deleteShader(I),s.deleteShader(A),P=new zs(s,_),w=nm(s,_)}let P;this.getUniforms=function(){return P===void 0&&C(this),P};let w;this.getAttributes=function(){return w===void 0&&C(this),w};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(_,Yp)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=$p++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=I,this.fragmentShader=A,this}let pm=0;class mm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new gm(t),e.set(t,n)),n}}class gm{constructor(t){this.id=pm++,this.code=t,this.usedTimes=0}}function _m(i,t,e,n,s,r,o){const a=new Wl,l=new mm,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures;let d=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(w){return c.add(w),w===0?"uv":`uv${w}`}function m(w,S,L,W,U){const N=W.fog,q=U.geometry,O=w.isMeshStandardMaterial?W.environment:null,K=(w.isMeshStandardMaterial?e:t).get(w.envMap||O),T=K&&K.mapping===Ks?K.image.height:null,F=g[w.type];w.precision!==null&&(d=s.getMaxPrecision(w.precision),d!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",d,"instead."));const D=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,z=D!==void 0?D.length:0;let J=0;q.morphAttributes.position!==void 0&&(J=1),q.morphAttributes.normal!==void 0&&(J=2),q.morphAttributes.color!==void 0&&(J=3);let tt,X,j,nt;if(F){const te=rn[F];tt=te.vertexShader,X=te.fragmentShader}else tt=w.vertexShader,X=w.fragmentShader,l.update(w),j=l.getVertexShaderID(w),nt=l.getFragmentShaderID(w);const rt=i.getRenderTarget(),_t=i.state.buffers.depth.getReversed(),vt=U.isInstancedMesh===!0,St=U.isBatchedMesh===!0,It=!!w.map,Dt=!!w.matcap,Vt=!!K,G=!!w.aoMap,xe=!!w.lightMap,Ht=!!w.bumpMap,Xt=!!w.normalMap,Lt=!!w.displacementMap,le=!!w.emissiveMap,Pt=!!w.metalnessMap,E=!!w.roughnessMap,y=w.anisotropy>0,Y=w.clearcoat>0,it=w.dispersion>0,ot=w.iridescence>0,et=w.sheen>0,Et=w.transmission>0,ft=y&&!!w.anisotropyMap,xt=Y&&!!w.clearcoatMap,Yt=Y&&!!w.clearcoatNormalMap,ct=Y&&!!w.clearcoatRoughnessMap,Mt=ot&&!!w.iridescenceMap,Ut=ot&&!!w.iridescenceThicknessMap,Ft=et&&!!w.sheenColorMap,yt=et&&!!w.sheenRoughnessMap,qt=!!w.specularMap,zt=!!w.specularColorMap,re=!!w.specularIntensityMap,B=Et&&!!w.transmissionMap,dt=Et&&!!w.thicknessMap,Q=!!w.gradientMap,st=!!w.alphaMap,gt=w.alphaTest>0,pt=!!w.alphaHash,Ot=!!w.extensions;let pe=Un;w.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(pe=i.toneMapping);const Ce={shaderID:F,shaderType:w.type,shaderName:w.name,vertexShader:tt,fragmentShader:X,defines:w.defines,customVertexShaderID:j,customFragmentShaderID:nt,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:d,batching:St,batchingColor:St&&U._colorsTexture!==null,instancing:vt,instancingColor:vt&&U.instanceColor!==null,instancingMorph:vt&&U.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:rt===null?i.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:Ai,alphaToCoverage:!!w.alphaToCoverage,map:It,matcap:Dt,envMap:Vt,envMapMode:Vt&&K.mapping,envMapCubeUVHeight:T,aoMap:G,lightMap:xe,bumpMap:Ht,normalMap:Xt,displacementMap:f&&Lt,emissiveMap:le,normalMapObjectSpace:Xt&&w.normalMapType===hh,normalMapTangentSpace:Xt&&w.normalMapType===kl,metalnessMap:Pt,roughnessMap:E,anisotropy:y,anisotropyMap:ft,clearcoat:Y,clearcoatMap:xt,clearcoatNormalMap:Yt,clearcoatRoughnessMap:ct,dispersion:it,iridescence:ot,iridescenceMap:Mt,iridescenceThicknessMap:Ut,sheen:et,sheenColorMap:Ft,sheenRoughnessMap:yt,specularMap:qt,specularColorMap:zt,specularIntensityMap:re,transmission:Et,transmissionMap:B,thicknessMap:dt,gradientMap:Q,opaque:w.transparent===!1&&w.blending===Yn&&w.alphaToCoverage===!1,alphaMap:st,alphaTest:gt,alphaHash:pt,combine:w.combine,mapUv:It&&_(w.map.channel),aoMapUv:G&&_(w.aoMap.channel),lightMapUv:xe&&_(w.lightMap.channel),bumpMapUv:Ht&&_(w.bumpMap.channel),normalMapUv:Xt&&_(w.normalMap.channel),displacementMapUv:Lt&&_(w.displacementMap.channel),emissiveMapUv:le&&_(w.emissiveMap.channel),metalnessMapUv:Pt&&_(w.metalnessMap.channel),roughnessMapUv:E&&_(w.roughnessMap.channel),anisotropyMapUv:ft&&_(w.anisotropyMap.channel),clearcoatMapUv:xt&&_(w.clearcoatMap.channel),clearcoatNormalMapUv:Yt&&_(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ct&&_(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Mt&&_(w.iridescenceMap.channel),iridescenceThicknessMapUv:Ut&&_(w.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&_(w.sheenColorMap.channel),sheenRoughnessMapUv:yt&&_(w.sheenRoughnessMap.channel),specularMapUv:qt&&_(w.specularMap.channel),specularColorMapUv:zt&&_(w.specularColorMap.channel),specularIntensityMapUv:re&&_(w.specularIntensityMap.channel),transmissionMapUv:B&&_(w.transmissionMap.channel),thicknessMapUv:dt&&_(w.thicknessMap.channel),alphaMapUv:st&&_(w.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Xt||y),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!q.attributes.uv&&(It||st),fog:!!N,useFog:w.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:_t,skinning:U.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:z,morphTextureStride:J,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:pe,decodeVideoTexture:It&&w.map.isVideoTexture===!0&&$t.getTransfer(w.map.colorSpace)===ne,decodeVideoTextureEmissive:le&&w.emissiveMap.isVideoTexture===!0&&$t.getTransfer(w.emissiveMap.colorSpace)===ne,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===fe,flipSided:w.side===Oe,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Ot&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ot&&w.extensions.multiDraw===!0||St)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Ce.vertexUv1s=c.has(1),Ce.vertexUv2s=c.has(2),Ce.vertexUv3s=c.has(3),c.clear(),Ce}function p(w){const S=[];if(w.shaderID?S.push(w.shaderID):(S.push(w.customVertexShaderID),S.push(w.customFragmentShaderID)),w.defines!==void 0)for(const L in w.defines)S.push(L),S.push(w.defines[L]);return w.isRawShaderMaterial===!1&&(v(S,w),M(S,w),S.push(i.outputColorSpace)),S.push(w.customProgramCacheKey),S.join()}function v(w,S){w.push(S.precision),w.push(S.outputColorSpace),w.push(S.envMapMode),w.push(S.envMapCubeUVHeight),w.push(S.mapUv),w.push(S.alphaMapUv),w.push(S.lightMapUv),w.push(S.aoMapUv),w.push(S.bumpMapUv),w.push(S.normalMapUv),w.push(S.displacementMapUv),w.push(S.emissiveMapUv),w.push(S.metalnessMapUv),w.push(S.roughnessMapUv),w.push(S.anisotropyMapUv),w.push(S.clearcoatMapUv),w.push(S.clearcoatNormalMapUv),w.push(S.clearcoatRoughnessMapUv),w.push(S.iridescenceMapUv),w.push(S.iridescenceThicknessMapUv),w.push(S.sheenColorMapUv),w.push(S.sheenRoughnessMapUv),w.push(S.specularMapUv),w.push(S.specularColorMapUv),w.push(S.specularIntensityMapUv),w.push(S.transmissionMapUv),w.push(S.thicknessMapUv),w.push(S.combine),w.push(S.fogExp2),w.push(S.sizeAttenuation),w.push(S.morphTargetsCount),w.push(S.morphAttributeCount),w.push(S.numDirLights),w.push(S.numPointLights),w.push(S.numSpotLights),w.push(S.numSpotLightMaps),w.push(S.numHemiLights),w.push(S.numRectAreaLights),w.push(S.numDirLightShadows),w.push(S.numPointLightShadows),w.push(S.numSpotLightShadows),w.push(S.numSpotLightShadowsWithMaps),w.push(S.numLightProbes),w.push(S.shadowMapType),w.push(S.toneMapping),w.push(S.numClippingPlanes),w.push(S.numClipIntersection),w.push(S.depthPacking)}function M(w,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),w.push(a.mask)}function x(w){const S=g[w.type];let L;if(S){const W=rn[S];L=Xs.clone(W.uniforms)}else L=w.uniforms;return L}function I(w,S){let L;for(let W=0,U=h.length;W<U;W++){const N=h[W];if(N.cacheKey===S){L=N,++L.usedTimes;break}}return L===void 0&&(L=new fm(i,S,w,r),h.push(L)),L}function A(w){if(--w.usedTimes===0){const S=h.indexOf(w);h[S]=h[h.length-1],h.pop(),w.destroy()}}function C(w){l.remove(w)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:I,releaseProgram:A,releaseShaderCache:C,programs:h,dispose:P}}function vm(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function xm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function tl(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function el(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,f,d,g,_,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),t++,p}function a(u,f,d,g,_,m){const p=o(u,f,d,g,_,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function l(u,f,d,g,_,m){const p=o(u,f,d,g,_,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||xm),n.length>1&&n.sort(f||tl),s.length>1&&s.sort(f||tl)}function h(){for(let u=t,f=i.length;u<f;u++){const d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Mm(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new el,i.set(n,[o])):s>=r.length?(o=new el,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function ym(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new R,color:new Rt};break;case"SpotLight":e={position:new R,direction:new R,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new R,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new R,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new R,halfWidth:new R,halfHeight:new R};break}return i[t.id]=e,e}}}function Sm(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let wm=0;function bm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Tm(i){const t=new ym,e=Sm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new R);const s=new R,r=new ae,o=new ae;function a(c){let h=0,u=0,f=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let d=0,g=0,_=0,m=0,p=0,v=0,M=0,x=0,I=0,A=0,C=0;c.sort(bm);for(let w=0,S=c.length;w<S;w++){const L=c[w],W=L.color,U=L.intensity,N=L.distance,q=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=W.r*U,u+=W.g*U,f+=W.b*U;else if(L.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(L.sh.coefficients[O],U);C++}else if(L.isDirectionalLight){const O=t.get(L);if(O.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const K=L.shadow,T=e.get(L);T.shadowIntensity=K.intensity,T.shadowBias=K.bias,T.shadowNormalBias=K.normalBias,T.shadowRadius=K.radius,T.shadowMapSize=K.mapSize,n.directionalShadow[d]=T,n.directionalShadowMap[d]=q,n.directionalShadowMatrix[d]=L.shadow.matrix,v++}n.directional[d]=O,d++}else if(L.isSpotLight){const O=t.get(L);O.position.setFromMatrixPosition(L.matrixWorld),O.color.copy(W).multiplyScalar(U),O.distance=N,O.coneCos=Math.cos(L.angle),O.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),O.decay=L.decay,n.spot[_]=O;const K=L.shadow;if(L.map&&(n.spotLightMap[I]=L.map,I++,K.updateMatrices(L),L.castShadow&&A++),n.spotLightMatrix[_]=K.matrix,L.castShadow){const T=e.get(L);T.shadowIntensity=K.intensity,T.shadowBias=K.bias,T.shadowNormalBias=K.normalBias,T.shadowRadius=K.radius,T.shadowMapSize=K.mapSize,n.spotShadow[_]=T,n.spotShadowMap[_]=q,x++}_++}else if(L.isRectAreaLight){const O=t.get(L);O.color.copy(W).multiplyScalar(U),O.halfWidth.set(L.width*.5,0,0),O.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=O,m++}else if(L.isPointLight){const O=t.get(L);if(O.color.copy(L.color).multiplyScalar(L.intensity),O.distance=L.distance,O.decay=L.decay,L.castShadow){const K=L.shadow,T=e.get(L);T.shadowIntensity=K.intensity,T.shadowBias=K.bias,T.shadowNormalBias=K.normalBias,T.shadowRadius=K.radius,T.shadowMapSize=K.mapSize,T.shadowCameraNear=K.camera.near,T.shadowCameraFar=K.camera.far,n.pointShadow[g]=T,n.pointShadowMap[g]=q,n.pointShadowMatrix[g]=L.shadow.matrix,M++}n.point[g]=O,g++}else if(L.isHemisphereLight){const O=t.get(L);O.skyColor.copy(L.color).multiplyScalar(U),O.groundColor.copy(L.groundColor).multiplyScalar(U),n.hemi[p]=O,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ut.LTC_FLOAT_1,n.rectAreaLTC2=ut.LTC_FLOAT_2):(n.rectAreaLTC1=ut.LTC_HALF_1,n.rectAreaLTC2=ut.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const P=n.hash;(P.directionalLength!==d||P.pointLength!==g||P.spotLength!==_||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==v||P.numPointShadows!==M||P.numSpotShadows!==x||P.numSpotMaps!==I||P.numLightProbes!==C)&&(n.directional.length=d,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+I-A,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=C,P.directionalLength=d,P.pointLength=g,P.spotLength=_,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=v,P.numPointShadows=M,P.numSpotShadows=x,P.numSpotMaps=I,P.numLightProbes=C,n.version=wm++)}function l(c,h){let u=0,f=0,d=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){const M=c[p];if(M.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),u++}else if(M.isSpotLight){const x=n.spot[d];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),d++}else if(M.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(M.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){const x=n.point[f];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:n}}function nl(i){const t=new Tm(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Em(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new nl(i),t.set(s,[a])):r>=o.length?(a=new nl(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class Am extends Kn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=lh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Cm extends Kn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Rm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Pm=`uniform sampler2D shadow_pass;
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
}`;function Lm(i,t,e){let n=new Uo;const s=new lt,r=new lt,o=new ie,a=new Am({depthPacking:ch}),l=new Cm,c={},h=e.maxTextureSize,u={[Sn]:Oe,[Oe]:Sn,[fe]:fe},f=new ge({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new lt},radius:{value:4}},vertexShader:Rm,fragmentShader:Pm}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new de;g.setAttribute("position",new Be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new k(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=bl;let p=this.type;this.render=function(A,C,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;const w=i.getRenderTarget(),S=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),W=i.state;W.setBlending(xn),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);const U=p!==gn&&this.type===gn,N=p===gn&&this.type!==gn;for(let q=0,O=A.length;q<O;q++){const K=A[q],T=K.shadow;if(T===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(T.autoUpdate===!1&&T.needsUpdate===!1)continue;s.copy(T.mapSize);const F=T.getFrameExtents();if(s.multiply(F),r.copy(T.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/F.x),s.x=r.x*F.x,T.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/F.y),s.y=r.y*F.y,T.mapSize.y=r.y)),T.map===null||U===!0||N===!0){const z=this.type!==gn?{minFilter:tn,magFilter:tn}:{};T.map!==null&&T.map.dispose(),T.map=new en(s.x,s.y,z),T.map.texture.name=K.name+".shadowMap",T.camera.updateProjectionMatrix()}i.setRenderTarget(T.map),i.clear();const D=T.getViewportCount();for(let z=0;z<D;z++){const J=T.getViewport(z);o.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),W.viewport(o),T.updateMatrices(K,z),n=T.getFrustum(),x(C,P,T.camera,K,this.type)}T.isPointLightShadow!==!0&&this.type===gn&&v(T,P),T.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(w,S,L)};function v(A,C){const P=t.update(_);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new en(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(C,null,P,f,_,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(C,null,P,d,_,null)}function M(A,C,P,w){let S=null;const L=P.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(L!==void 0)S=L;else if(S=P.isPointLight===!0?l:a,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const W=S.uuid,U=C.uuid;let N=c[W];N===void 0&&(N={},c[W]=N);let q=N[U];q===void 0&&(q=S.clone(),N[U]=q,C.addEventListener("dispose",I)),S=q}if(S.visible=C.visible,S.wireframe=C.wireframe,w===gn?S.side=C.shadowSide!==null?C.shadowSide:C.side:S.side=C.shadowSide!==null?C.shadowSide:u[C.side],S.alphaMap=C.alphaMap,S.alphaTest=C.alphaTest,S.map=C.map,S.clipShadows=C.clipShadows,S.clippingPlanes=C.clippingPlanes,S.clipIntersection=C.clipIntersection,S.displacementMap=C.displacementMap,S.displacementScale=C.displacementScale,S.displacementBias=C.displacementBias,S.wireframeLinewidth=C.wireframeLinewidth,S.linewidth=C.linewidth,P.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const W=i.properties.get(S);W.light=P}return S}function x(A,C,P,w,S){if(A.visible===!1)return;if(A.layers.test(C.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===gn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,A.matrixWorld);const U=t.update(A),N=A.material;if(Array.isArray(N)){const q=U.groups;for(let O=0,K=q.length;O<K;O++){const T=q[O],F=N[T.materialIndex];if(F&&F.visible){const D=M(A,F,w,S);A.onBeforeShadow(i,A,C,P,U,D,T),i.renderBufferDirect(P,null,U,D,A,T),A.onAfterShadow(i,A,C,P,U,D,T)}}}else if(N.visible){const q=M(A,N,w,S);A.onBeforeShadow(i,A,C,P,U,q,null),i.renderBufferDirect(P,null,U,q,A,null),A.onAfterShadow(i,A,C,P,U,q,null)}}const W=A.children;for(let U=0,N=W.length;U<N;U++)x(W[U],C,P,w,S)}function I(A){A.target.removeEventListener("dispose",I);for(const P in c){const w=c[P],S=A.target.uuid;S in w&&(w[S].dispose(),delete w[S])}}}const Im={[zr]:Gr,[Hr]:Xr,[Vr]:qr,[xi]:Wr,[Gr]:zr,[Xr]:Hr,[qr]:Vr,[Wr]:xi};function Dm(i,t){function e(){let B=!1;const dt=new ie;let Q=null;const st=new ie(0,0,0,0);return{setMask:function(gt){Q!==gt&&!B&&(i.colorMask(gt,gt,gt,gt),Q=gt)},setLocked:function(gt){B=gt},setClear:function(gt,pt,Ot,pe,Ce){Ce===!0&&(gt*=pe,pt*=pe,Ot*=pe),dt.set(gt,pt,Ot,pe),st.equals(dt)===!1&&(i.clearColor(gt,pt,Ot,pe),st.copy(dt))},reset:function(){B=!1,Q=null,st.set(-1,0,0,0)}}}function n(){let B=!1,dt=!1,Q=null,st=null,gt=null;return{setReversed:function(pt){if(dt!==pt){const Ot=t.get("EXT_clip_control");dt?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT);const pe=gt;gt=null,this.setClear(pe)}dt=pt},getReversed:function(){return dt},setTest:function(pt){pt?rt(i.DEPTH_TEST):_t(i.DEPTH_TEST)},setMask:function(pt){Q!==pt&&!B&&(i.depthMask(pt),Q=pt)},setFunc:function(pt){if(dt&&(pt=Im[pt]),st!==pt){switch(pt){case zr:i.depthFunc(i.NEVER);break;case Gr:i.depthFunc(i.ALWAYS);break;case Hr:i.depthFunc(i.LESS);break;case xi:i.depthFunc(i.LEQUAL);break;case Vr:i.depthFunc(i.EQUAL);break;case Wr:i.depthFunc(i.GEQUAL);break;case Xr:i.depthFunc(i.GREATER);break;case qr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}st=pt}},setLocked:function(pt){B=pt},setClear:function(pt){gt!==pt&&(dt&&(pt=1-pt),i.clearDepth(pt),gt=pt)},reset:function(){B=!1,Q=null,st=null,gt=null,dt=!1}}}function s(){let B=!1,dt=null,Q=null,st=null,gt=null,pt=null,Ot=null,pe=null,Ce=null;return{setTest:function(te){B||(te?rt(i.STENCIL_TEST):_t(i.STENCIL_TEST))},setMask:function(te){dt!==te&&!B&&(i.stencilMask(te),dt=te)},setFunc:function(te,Ye,cn){(Q!==te||st!==Ye||gt!==cn)&&(i.stencilFunc(te,Ye,cn),Q=te,st=Ye,gt=cn)},setOp:function(te,Ye,cn){(pt!==te||Ot!==Ye||pe!==cn)&&(i.stencilOp(te,Ye,cn),pt=te,Ot=Ye,pe=cn)},setLocked:function(te){B=te},setClear:function(te){Ce!==te&&(i.clearStencil(te),Ce=te)},reset:function(){B=!1,dt=null,Q=null,st=null,gt=null,pt=null,Ot=null,pe=null,Ce=null}}}const r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap;let h={},u={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,v=null,M=null,x=null,I=null,A=null,C=new Rt(0,0,0),P=0,w=!1,S=null,L=null,W=null,U=null,N=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,K=0;const T=i.getParameter(i.VERSION);T.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(T)[1]),O=K>=1):T.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(T)[1]),O=K>=2);let F=null,D={};const z=i.getParameter(i.SCISSOR_BOX),J=i.getParameter(i.VIEWPORT),tt=new ie().fromArray(z),X=new ie().fromArray(J);function j(B,dt,Q,st){const gt=new Uint8Array(4),pt=i.createTexture();i.bindTexture(B,pt),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ot=0;Ot<Q;Ot++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(dt,0,i.RGBA,1,1,st,0,i.RGBA,i.UNSIGNED_BYTE,gt):i.texImage2D(dt+Ot,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,gt);return pt}const nt={};nt[i.TEXTURE_2D]=j(i.TEXTURE_2D,i.TEXTURE_2D,1),nt[i.TEXTURE_CUBE_MAP]=j(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),nt[i.TEXTURE_2D_ARRAY]=j(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),nt[i.TEXTURE_3D]=j(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),rt(i.DEPTH_TEST),o.setFunc(xi),Ht(!1),Xt(oa),rt(i.CULL_FACE),G(xn);function rt(B){h[B]!==!0&&(i.enable(B),h[B]=!0)}function _t(B){h[B]!==!1&&(i.disable(B),h[B]=!1)}function vt(B,dt){return u[B]!==dt?(i.bindFramebuffer(B,dt),u[B]=dt,B===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=dt),B===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=dt),!0):!1}function St(B,dt){let Q=d,st=!1;if(B){Q=f.get(dt),Q===void 0&&(Q=[],f.set(dt,Q));const gt=B.textures;if(Q.length!==gt.length||Q[0]!==i.COLOR_ATTACHMENT0){for(let pt=0,Ot=gt.length;pt<Ot;pt++)Q[pt]=i.COLOR_ATTACHMENT0+pt;Q.length=gt.length,st=!0}}else Q[0]!==i.BACK&&(Q[0]=i.BACK,st=!0);st&&i.drawBuffers(Q)}function It(B){return g!==B?(i.useProgram(B),g=B,!0):!1}const Dt={[Wn]:i.FUNC_ADD,[Nc]:i.FUNC_SUBTRACT,[Oc]:i.FUNC_REVERSE_SUBTRACT};Dt[Bc]=i.MIN,Dt[kc]=i.MAX;const Vt={[zc]:i.ZERO,[Gc]:i.ONE,[Hc]:i.SRC_COLOR,[Br]:i.SRC_ALPHA,[$c]:i.SRC_ALPHA_SATURATE,[qc]:i.DST_COLOR,[Wc]:i.DST_ALPHA,[Vc]:i.ONE_MINUS_SRC_COLOR,[kr]:i.ONE_MINUS_SRC_ALPHA,[Yc]:i.ONE_MINUS_DST_COLOR,[Xc]:i.ONE_MINUS_DST_ALPHA,[Kc]:i.CONSTANT_COLOR,[Zc]:i.ONE_MINUS_CONSTANT_COLOR,[jc]:i.CONSTANT_ALPHA,[Jc]:i.ONE_MINUS_CONSTANT_ALPHA};function G(B,dt,Q,st,gt,pt,Ot,pe,Ce,te){if(B===xn){_===!0&&(_t(i.BLEND),_=!1);return}if(_===!1&&(rt(i.BLEND),_=!0),B!==Fc){if(B!==m||te!==w){if((p!==Wn||x!==Wn)&&(i.blendEquation(i.FUNC_ADD),p=Wn,x=Wn),te)switch(B){case Yn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case me:i.blendFunc(i.ONE,i.ONE);break;case aa:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case la:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case Yn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case me:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case aa:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case la:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}v=null,M=null,I=null,A=null,C.set(0,0,0),P=0,m=B,w=te}return}gt=gt||dt,pt=pt||Q,Ot=Ot||st,(dt!==p||gt!==x)&&(i.blendEquationSeparate(Dt[dt],Dt[gt]),p=dt,x=gt),(Q!==v||st!==M||pt!==I||Ot!==A)&&(i.blendFuncSeparate(Vt[Q],Vt[st],Vt[pt],Vt[Ot]),v=Q,M=st,I=pt,A=Ot),(pe.equals(C)===!1||Ce!==P)&&(i.blendColor(pe.r,pe.g,pe.b,Ce),C.copy(pe),P=Ce),m=B,w=!1}function xe(B,dt){B.side===fe?_t(i.CULL_FACE):rt(i.CULL_FACE);let Q=B.side===Oe;dt&&(Q=!Q),Ht(Q),B.blending===Yn&&B.transparent===!1?G(xn):G(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);const st=B.stencilWrite;a.setTest(st),st&&(a.setMask(B.stencilWriteMask),a.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),a.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),le(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?rt(i.SAMPLE_ALPHA_TO_COVERAGE):_t(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ht(B){S!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),S=B)}function Xt(B){B!==Dc?(rt(i.CULL_FACE),B!==L&&(B===oa?i.cullFace(i.BACK):B===Uc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):_t(i.CULL_FACE),L=B}function Lt(B){B!==W&&(O&&i.lineWidth(B),W=B)}function le(B,dt,Q){B?(rt(i.POLYGON_OFFSET_FILL),(U!==dt||N!==Q)&&(i.polygonOffset(dt,Q),U=dt,N=Q)):_t(i.POLYGON_OFFSET_FILL)}function Pt(B){B?rt(i.SCISSOR_TEST):_t(i.SCISSOR_TEST)}function E(B){B===void 0&&(B=i.TEXTURE0+q-1),F!==B&&(i.activeTexture(B),F=B)}function y(B,dt,Q){Q===void 0&&(F===null?Q=i.TEXTURE0+q-1:Q=F);let st=D[Q];st===void 0&&(st={type:void 0,texture:void 0},D[Q]=st),(st.type!==B||st.texture!==dt)&&(F!==Q&&(i.activeTexture(Q),F=Q),i.bindTexture(B,dt||nt[B]),st.type=B,st.texture=dt)}function Y(){const B=D[F];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function it(){try{i.compressedTexImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ot(){try{i.compressedTexImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function et(){try{i.texSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Et(){try{i.texSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ft(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function xt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Yt(){try{i.texStorage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ct(){try{i.texStorage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Mt(){try{i.texImage2D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Ut(){try{i.texImage3D.apply(i,arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Ft(B){tt.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),tt.copy(B))}function yt(B){X.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),X.copy(B))}function qt(B,dt){let Q=c.get(dt);Q===void 0&&(Q=new WeakMap,c.set(dt,Q));let st=Q.get(B);st===void 0&&(st=i.getUniformBlockIndex(dt,B.name),Q.set(B,st))}function zt(B,dt){const st=c.get(dt).get(B);l.get(dt)!==st&&(i.uniformBlockBinding(dt,st,B.__bindingPointIndex),l.set(dt,st))}function re(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},F=null,D={},u={},f=new WeakMap,d=[],g=null,_=!1,m=null,p=null,v=null,M=null,x=null,I=null,A=null,C=new Rt(0,0,0),P=0,w=!1,S=null,L=null,W=null,U=null,N=null,tt.set(0,0,i.canvas.width,i.canvas.height),X.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:rt,disable:_t,bindFramebuffer:vt,drawBuffers:St,useProgram:It,setBlending:G,setMaterial:xe,setFlipSided:Ht,setCullFace:Xt,setLineWidth:Lt,setPolygonOffset:le,setScissorTest:Pt,activeTexture:E,bindTexture:y,unbindTexture:Y,compressedTexImage2D:it,compressedTexImage3D:ot,texImage2D:Mt,texImage3D:Ut,updateUBOMapping:qt,uniformBlockBinding:zt,texStorage2D:Yt,texStorage3D:ct,texSubImage2D:et,texSubImage3D:Et,compressedTexSubImage2D:ft,compressedTexSubImage3D:xt,scissor:Ft,viewport:yt,reset:re}}function il(i,t,e,n){const s=Um(n);switch(e){case Il:return i*t;case Ul:return i*t;case Fl:return i*t*2;case Nl:return i*t/s.components*s.byteLength;case Ro:return i*t/s.components*s.byteLength;case Ol:return i*t*2/s.components*s.byteLength;case Po:return i*t*2/s.components*s.byteLength;case Dl:return i*t*3/s.components*s.byteLength;case Je:return i*t*4/s.components*s.byteLength;case Lo:return i*t*4/s.components*s.byteLength;case Fs:case Ns:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Os:case Bs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Zr:case Jr:return Math.max(i,16)*Math.max(t,8)/4;case Kr:case jr:return Math.max(i,8)*Math.max(t,8)/2;case Qr:case to:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case eo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case no:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case io:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case so:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ro:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case oo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ao:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case lo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case co:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ho:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case uo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case fo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case po:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case mo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case go:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ks:case _o:case vo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Bl:case xo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Mo:case yo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Um(i){switch(i){case wn:case Rl:return{byteLength:1,components:1};case Yi:case Pl:case Mn:return{byteLength:2,components:1};case Ao:case Co:return{byteLength:2,components:4};case $n:case Eo:case _n:return{byteLength:4,components:1};case Ll:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Fm(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new lt,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,y){return d?new OffscreenCanvas(E,y):Ws("canvas")}function _(E,y,Y){let it=1;const ot=Pt(E);if((ot.width>Y||ot.height>Y)&&(it=Y/Math.max(ot.width,ot.height)),it<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){const et=Math.floor(it*ot.width),Et=Math.floor(it*ot.height);u===void 0&&(u=g(et,Et));const ft=y?g(et,Et):u;return ft.width=et,ft.height=Et,ft.getContext("2d").drawImage(E,0,0,et,Et),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ot.width+"x"+ot.height+") to ("+et+"x"+Et+")."),ft}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ot.width+"x"+ot.height+")."),E;return E}function m(E){return E.generateMipmaps}function p(E){i.generateMipmap(E)}function v(E){return E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?i.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(E,y,Y,it,ot=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let et=y;if(y===i.RED&&(Y===i.FLOAT&&(et=i.R32F),Y===i.HALF_FLOAT&&(et=i.R16F),Y===i.UNSIGNED_BYTE&&(et=i.R8)),y===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(et=i.R8UI),Y===i.UNSIGNED_SHORT&&(et=i.R16UI),Y===i.UNSIGNED_INT&&(et=i.R32UI),Y===i.BYTE&&(et=i.R8I),Y===i.SHORT&&(et=i.R16I),Y===i.INT&&(et=i.R32I)),y===i.RG&&(Y===i.FLOAT&&(et=i.RG32F),Y===i.HALF_FLOAT&&(et=i.RG16F),Y===i.UNSIGNED_BYTE&&(et=i.RG8)),y===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(et=i.RG8UI),Y===i.UNSIGNED_SHORT&&(et=i.RG16UI),Y===i.UNSIGNED_INT&&(et=i.RG32UI),Y===i.BYTE&&(et=i.RG8I),Y===i.SHORT&&(et=i.RG16I),Y===i.INT&&(et=i.RG32I)),y===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(et=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(et=i.RGB16UI),Y===i.UNSIGNED_INT&&(et=i.RGB32UI),Y===i.BYTE&&(et=i.RGB8I),Y===i.SHORT&&(et=i.RGB16I),Y===i.INT&&(et=i.RGB32I)),y===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(et=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(et=i.RGBA16UI),Y===i.UNSIGNED_INT&&(et=i.RGBA32UI),Y===i.BYTE&&(et=i.RGBA8I),Y===i.SHORT&&(et=i.RGBA16I),Y===i.INT&&(et=i.RGBA32I)),y===i.RGB&&Y===i.UNSIGNED_INT_5_9_9_9_REV&&(et=i.RGB9_E5),y===i.RGBA){const Et=ot?Zs:$t.getTransfer(it);Y===i.FLOAT&&(et=i.RGBA32F),Y===i.HALF_FLOAT&&(et=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(et=Et===ne?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT_4_4_4_4&&(et=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(et=i.RGB5_A1)}return(et===i.R16F||et===i.R32F||et===i.RG16F||et===i.RG32F||et===i.RGBA16F||et===i.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function x(E,y){let Y;return E?y===null||y===$n||y===Si?Y=i.DEPTH24_STENCIL8:y===_n?Y=i.DEPTH32F_STENCIL8:y===Yi&&(Y=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===$n||y===Si?Y=i.DEPTH_COMPONENT24:y===_n?Y=i.DEPTH_COMPONENT32F:y===Yi&&(Y=i.DEPTH_COMPONENT16),Y}function I(E,y){return m(E)===!0||E.isFramebufferTexture&&E.minFilter!==tn&&E.minFilter!==on?Math.log2(Math.max(y.width,y.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?y.mipmaps.length:1}function A(E){const y=E.target;y.removeEventListener("dispose",A),P(y),y.isVideoTexture&&h.delete(y)}function C(E){const y=E.target;y.removeEventListener("dispose",C),S(y)}function P(E){const y=n.get(E);if(y.__webglInit===void 0)return;const Y=E.source,it=f.get(Y);if(it){const ot=it[y.__cacheKey];ot.usedTimes--,ot.usedTimes===0&&w(E),Object.keys(it).length===0&&f.delete(Y)}n.remove(E)}function w(E){const y=n.get(E);i.deleteTexture(y.__webglTexture);const Y=E.source,it=f.get(Y);delete it[y.__cacheKey],o.memory.textures--}function S(E){const y=n.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),n.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(y.__webglFramebuffer[it]))for(let ot=0;ot<y.__webglFramebuffer[it].length;ot++)i.deleteFramebuffer(y.__webglFramebuffer[it][ot]);else i.deleteFramebuffer(y.__webglFramebuffer[it]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[it])}else{if(Array.isArray(y.__webglFramebuffer))for(let it=0;it<y.__webglFramebuffer.length;it++)i.deleteFramebuffer(y.__webglFramebuffer[it]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let it=0;it<y.__webglColorRenderbuffer.length;it++)y.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[it]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const Y=E.textures;for(let it=0,ot=Y.length;it<ot;it++){const et=n.get(Y[it]);et.__webglTexture&&(i.deleteTexture(et.__webglTexture),o.memory.textures--),n.remove(Y[it])}n.remove(E)}let L=0;function W(){L=0}function U(){const E=L;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),L+=1,E}function N(E){const y=[];return y.push(E.wrapS),y.push(E.wrapT),y.push(E.wrapR||0),y.push(E.magFilter),y.push(E.minFilter),y.push(E.anisotropy),y.push(E.internalFormat),y.push(E.format),y.push(E.type),y.push(E.generateMipmaps),y.push(E.premultiplyAlpha),y.push(E.flipY),y.push(E.unpackAlignment),y.push(E.colorSpace),y.join()}function q(E,y){const Y=n.get(E);if(E.isVideoTexture&&Lt(E),E.isRenderTargetTexture===!1&&E.version>0&&Y.__version!==E.version){const it=E.image;if(it===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(Y,E,y);return}}e.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+y)}function O(E,y){const Y=n.get(E);if(E.version>0&&Y.__version!==E.version){X(Y,E,y);return}e.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+y)}function K(E,y){const Y=n.get(E);if(E.version>0&&Y.__version!==E.version){X(Y,E,y);return}e.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+y)}function T(E,y){const Y=n.get(E);if(E.version>0&&Y.__version!==E.version){j(Y,E,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+y)}const F={[Te]:i.REPEAT,[Dn]:i.CLAMP_TO_EDGE,[$r]:i.MIRRORED_REPEAT},D={[tn]:i.NEAREST,[ah]:i.NEAREST_MIPMAP_NEAREST,[is]:i.NEAREST_MIPMAP_LINEAR,[on]:i.LINEAR,[nr]:i.LINEAR_MIPMAP_NEAREST,[qn]:i.LINEAR_MIPMAP_LINEAR},z={[uh]:i.NEVER,[_h]:i.ALWAYS,[dh]:i.LESS,[zl]:i.LEQUAL,[fh]:i.EQUAL,[gh]:i.GEQUAL,[ph]:i.GREATER,[mh]:i.NOTEQUAL};function J(E,y){if(y.type===_n&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===on||y.magFilter===nr||y.magFilter===is||y.magFilter===qn||y.minFilter===on||y.minFilter===nr||y.minFilter===is||y.minFilter===qn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,F[y.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,F[y.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,F[y.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,D[y.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,D[y.minFilter]),y.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,z[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===tn||y.minFilter!==is&&y.minFilter!==qn||y.type===_n&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const Y=t.get("EXT_texture_filter_anisotropic");i.texParameterf(E,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function tt(E,y){let Y=!1;E.__webglInit===void 0&&(E.__webglInit=!0,y.addEventListener("dispose",A));const it=y.source;let ot=f.get(it);ot===void 0&&(ot={},f.set(it,ot));const et=N(y);if(et!==E.__cacheKey){ot[et]===void 0&&(ot[et]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Y=!0),ot[et].usedTimes++;const Et=ot[E.__cacheKey];Et!==void 0&&(ot[E.__cacheKey].usedTimes--,Et.usedTimes===0&&w(y)),E.__cacheKey=et,E.__webglTexture=ot[et].texture}return Y}function X(E,y,Y){let it=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(it=i.TEXTURE_3D);const ot=tt(E,y),et=y.source;e.bindTexture(it,E.__webglTexture,i.TEXTURE0+Y);const Et=n.get(et);if(et.version!==Et.__version||ot===!0){e.activeTexture(i.TEXTURE0+Y);const ft=$t.getPrimaries($t.workingColorSpace),xt=y.colorSpace===In?null:$t.getPrimaries(y.colorSpace),Yt=y.colorSpace===In||ft===xt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Yt);let ct=_(y.image,!1,s.maxTextureSize);ct=le(y,ct);const Mt=r.convert(y.format,y.colorSpace),Ut=r.convert(y.type);let Ft=M(y.internalFormat,Mt,Ut,y.colorSpace,y.isVideoTexture);J(it,y);let yt;const qt=y.mipmaps,zt=y.isVideoTexture!==!0,re=Et.__version===void 0||ot===!0,B=et.dataReady,dt=I(y,ct);if(y.isDepthTexture)Ft=x(y.format===wi,y.type),re&&(zt?e.texStorage2D(i.TEXTURE_2D,1,Ft,ct.width,ct.height):e.texImage2D(i.TEXTURE_2D,0,Ft,ct.width,ct.height,0,Mt,Ut,null));else if(y.isDataTexture)if(qt.length>0){zt&&re&&e.texStorage2D(i.TEXTURE_2D,dt,Ft,qt[0].width,qt[0].height);for(let Q=0,st=qt.length;Q<st;Q++)yt=qt[Q],zt?B&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,yt.width,yt.height,Mt,Ut,yt.data):e.texImage2D(i.TEXTURE_2D,Q,Ft,yt.width,yt.height,0,Mt,Ut,yt.data);y.generateMipmaps=!1}else zt?(re&&e.texStorage2D(i.TEXTURE_2D,dt,Ft,ct.width,ct.height),B&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ct.width,ct.height,Mt,Ut,ct.data)):e.texImage2D(i.TEXTURE_2D,0,Ft,ct.width,ct.height,0,Mt,Ut,ct.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){zt&&re&&e.texStorage3D(i.TEXTURE_2D_ARRAY,dt,Ft,qt[0].width,qt[0].height,ct.depth);for(let Q=0,st=qt.length;Q<st;Q++)if(yt=qt[Q],y.format!==Je)if(Mt!==null)if(zt){if(B)if(y.layerUpdates.size>0){const gt=il(yt.width,yt.height,y.format,y.type);for(const pt of y.layerUpdates){const Ot=yt.data.subarray(pt*gt/yt.data.BYTES_PER_ELEMENT,(pt+1)*gt/yt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,pt,yt.width,yt.height,1,Mt,Ot)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,yt.width,yt.height,ct.depth,Mt,yt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Q,Ft,yt.width,yt.height,ct.depth,0,yt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else zt?B&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Q,0,0,0,yt.width,yt.height,ct.depth,Mt,Ut,yt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Q,Ft,yt.width,yt.height,ct.depth,0,Mt,Ut,yt.data)}else{zt&&re&&e.texStorage2D(i.TEXTURE_2D,dt,Ft,qt[0].width,qt[0].height);for(let Q=0,st=qt.length;Q<st;Q++)yt=qt[Q],y.format!==Je?Mt!==null?zt?B&&e.compressedTexSubImage2D(i.TEXTURE_2D,Q,0,0,yt.width,yt.height,Mt,yt.data):e.compressedTexImage2D(i.TEXTURE_2D,Q,Ft,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):zt?B&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,yt.width,yt.height,Mt,Ut,yt.data):e.texImage2D(i.TEXTURE_2D,Q,Ft,yt.width,yt.height,0,Mt,Ut,yt.data)}else if(y.isDataArrayTexture)if(zt){if(re&&e.texStorage3D(i.TEXTURE_2D_ARRAY,dt,Ft,ct.width,ct.height,ct.depth),B)if(y.layerUpdates.size>0){const Q=il(ct.width,ct.height,y.format,y.type);for(const st of y.layerUpdates){const gt=ct.data.subarray(st*Q/ct.data.BYTES_PER_ELEMENT,(st+1)*Q/ct.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,st,ct.width,ct.height,1,Mt,Ut,gt)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ct.width,ct.height,ct.depth,Mt,Ut,ct.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ft,ct.width,ct.height,ct.depth,0,Mt,Ut,ct.data);else if(y.isData3DTexture)zt?(re&&e.texStorage3D(i.TEXTURE_3D,dt,Ft,ct.width,ct.height,ct.depth),B&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ct.width,ct.height,ct.depth,Mt,Ut,ct.data)):e.texImage3D(i.TEXTURE_3D,0,Ft,ct.width,ct.height,ct.depth,0,Mt,Ut,ct.data);else if(y.isFramebufferTexture){if(re)if(zt)e.texStorage2D(i.TEXTURE_2D,dt,Ft,ct.width,ct.height);else{let Q=ct.width,st=ct.height;for(let gt=0;gt<dt;gt++)e.texImage2D(i.TEXTURE_2D,gt,Ft,Q,st,0,Mt,Ut,null),Q>>=1,st>>=1}}else if(qt.length>0){if(zt&&re){const Q=Pt(qt[0]);e.texStorage2D(i.TEXTURE_2D,dt,Ft,Q.width,Q.height)}for(let Q=0,st=qt.length;Q<st;Q++)yt=qt[Q],zt?B&&e.texSubImage2D(i.TEXTURE_2D,Q,0,0,Mt,Ut,yt):e.texImage2D(i.TEXTURE_2D,Q,Ft,Mt,Ut,yt);y.generateMipmaps=!1}else if(zt){if(re){const Q=Pt(ct);e.texStorage2D(i.TEXTURE_2D,dt,Ft,Q.width,Q.height)}B&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Mt,Ut,ct)}else e.texImage2D(i.TEXTURE_2D,0,Ft,Mt,Ut,ct);m(y)&&p(it),Et.__version=et.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function j(E,y,Y){if(y.image.length!==6)return;const it=tt(E,y),ot=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+Y);const et=n.get(ot);if(ot.version!==et.__version||it===!0){e.activeTexture(i.TEXTURE0+Y);const Et=$t.getPrimaries($t.workingColorSpace),ft=y.colorSpace===In?null:$t.getPrimaries(y.colorSpace),xt=y.colorSpace===In||Et===ft?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xt);const Yt=y.isCompressedTexture||y.image[0].isCompressedTexture,ct=y.image[0]&&y.image[0].isDataTexture,Mt=[];for(let st=0;st<6;st++)!Yt&&!ct?Mt[st]=_(y.image[st],!0,s.maxCubemapSize):Mt[st]=ct?y.image[st].image:y.image[st],Mt[st]=le(y,Mt[st]);const Ut=Mt[0],Ft=r.convert(y.format,y.colorSpace),yt=r.convert(y.type),qt=M(y.internalFormat,Ft,yt,y.colorSpace),zt=y.isVideoTexture!==!0,re=et.__version===void 0||it===!0,B=ot.dataReady;let dt=I(y,Ut);J(i.TEXTURE_CUBE_MAP,y);let Q;if(Yt){zt&&re&&e.texStorage2D(i.TEXTURE_CUBE_MAP,dt,qt,Ut.width,Ut.height);for(let st=0;st<6;st++){Q=Mt[st].mipmaps;for(let gt=0;gt<Q.length;gt++){const pt=Q[gt];y.format!==Je?Ft!==null?zt?B&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt,0,0,pt.width,pt.height,Ft,pt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt,qt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):zt?B&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt,0,0,pt.width,pt.height,Ft,yt,pt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt,qt,pt.width,pt.height,0,Ft,yt,pt.data)}}}else{if(Q=y.mipmaps,zt&&re){Q.length>0&&dt++;const st=Pt(Mt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,dt,qt,st.width,st.height)}for(let st=0;st<6;st++)if(ct){zt?B&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0,0,0,Mt[st].width,Mt[st].height,Ft,yt,Mt[st].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0,qt,Mt[st].width,Mt[st].height,0,Ft,yt,Mt[st].data);for(let gt=0;gt<Q.length;gt++){const Ot=Q[gt].image[st].image;zt?B&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt+1,0,0,Ot.width,Ot.height,Ft,yt,Ot.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt+1,qt,Ot.width,Ot.height,0,Ft,yt,Ot.data)}}else{zt?B&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0,0,0,Ft,yt,Mt[st]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0,qt,Ft,yt,Mt[st]);for(let gt=0;gt<Q.length;gt++){const pt=Q[gt];zt?B&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt+1,0,0,Ft,yt,pt.image[st]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+st,gt+1,qt,Ft,yt,pt.image[st])}}}m(y)&&p(i.TEXTURE_CUBE_MAP),et.__version=ot.version,y.onUpdate&&y.onUpdate(y)}E.__version=y.version}function nt(E,y,Y,it,ot,et){const Et=r.convert(Y.format,Y.colorSpace),ft=r.convert(Y.type),xt=M(Y.internalFormat,Et,ft,Y.colorSpace),Yt=n.get(y),ct=n.get(Y);if(ct.__renderTarget=y,!Yt.__hasExternalTextures){const Mt=Math.max(1,y.width>>et),Ut=Math.max(1,y.height>>et);ot===i.TEXTURE_3D||ot===i.TEXTURE_2D_ARRAY?e.texImage3D(ot,et,xt,Mt,Ut,y.depth,0,Et,ft,null):e.texImage2D(ot,et,xt,Mt,Ut,0,Et,ft,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),Xt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,ot,ct.__webglTexture,0,Ht(y)):(ot===i.TEXTURE_2D||ot>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ot<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,ot,ct.__webglTexture,et),e.bindFramebuffer(i.FRAMEBUFFER,null)}function rt(E,y,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,E),y.depthBuffer){const it=y.depthTexture,ot=it&&it.isDepthTexture?it.type:null,et=x(y.stencilBuffer,ot),Et=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=Ht(y);Xt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ft,et,y.width,y.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,ft,et,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,et,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Et,i.RENDERBUFFER,E)}else{const it=y.textures;for(let ot=0;ot<it.length;ot++){const et=it[ot],Et=r.convert(et.format,et.colorSpace),ft=r.convert(et.type),xt=M(et.internalFormat,Et,ft,et.colorSpace),Yt=Ht(y);Y&&Xt(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Yt,xt,y.width,y.height):Xt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Yt,xt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,xt,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function _t(E,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const it=n.get(y.depthTexture);it.__renderTarget=y,(!it.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),q(y.depthTexture,0);const ot=it.__webglTexture,et=Ht(y);if(y.depthTexture.format===gi)Xt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0,et):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ot,0);else if(y.depthTexture.format===wi)Xt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0,et):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ot,0);else throw new Error("Unknown depthTexture format")}function vt(E){const y=n.get(E),Y=E.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==E.depthTexture){const it=E.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),it){const ot=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,it.removeEventListener("dispose",ot)};it.addEventListener("dispose",ot),y.__depthDisposeCallback=ot}y.__boundDepthTexture=it}if(E.depthTexture&&!y.__autoAllocateDepthBuffer){if(Y)throw new Error("target.depthTexture not supported in Cube render targets");_t(y.__webglFramebuffer,E)}else if(Y){y.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[it]),y.__webglDepthbuffer[it]===void 0)y.__webglDepthbuffer[it]=i.createRenderbuffer(),rt(y.__webglDepthbuffer[it],E,!1);else{const ot=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,et=y.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,et),i.framebufferRenderbuffer(i.FRAMEBUFFER,ot,i.RENDERBUFFER,et)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),rt(y.__webglDepthbuffer,E,!1);else{const it=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ot),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,ot)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function St(E,y,Y){const it=n.get(E);y!==void 0&&nt(it.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&vt(E)}function It(E){const y=E.texture,Y=n.get(E),it=n.get(y);E.addEventListener("dispose",C);const ot=E.textures,et=E.isWebGLCubeRenderTarget===!0,Et=ot.length>1;if(Et||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=y.version,o.memory.textures++),et){Y.__webglFramebuffer=[];for(let ft=0;ft<6;ft++)if(y.mipmaps&&y.mipmaps.length>0){Y.__webglFramebuffer[ft]=[];for(let xt=0;xt<y.mipmaps.length;xt++)Y.__webglFramebuffer[ft][xt]=i.createFramebuffer()}else Y.__webglFramebuffer[ft]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){Y.__webglFramebuffer=[];for(let ft=0;ft<y.mipmaps.length;ft++)Y.__webglFramebuffer[ft]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(Et)for(let ft=0,xt=ot.length;ft<xt;ft++){const Yt=n.get(ot[ft]);Yt.__webglTexture===void 0&&(Yt.__webglTexture=i.createTexture(),o.memory.textures++)}if(E.samples>0&&Xt(E)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let ft=0;ft<ot.length;ft++){const xt=ot[ft];Y.__webglColorRenderbuffer[ft]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[ft]);const Yt=r.convert(xt.format,xt.colorSpace),ct=r.convert(xt.type),Mt=M(xt.internalFormat,Yt,ct,xt.colorSpace,E.isXRRenderTarget===!0),Ut=Ht(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ut,Mt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,Y.__webglColorRenderbuffer[ft])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),rt(Y.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(et){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),J(i.TEXTURE_CUBE_MAP,y);for(let ft=0;ft<6;ft++)if(y.mipmaps&&y.mipmaps.length>0)for(let xt=0;xt<y.mipmaps.length;xt++)nt(Y.__webglFramebuffer[ft][xt],E,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,xt);else nt(Y.__webglFramebuffer[ft],E,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0);m(y)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Et){for(let ft=0,xt=ot.length;ft<xt;ft++){const Yt=ot[ft],ct=n.get(Yt);e.bindTexture(i.TEXTURE_2D,ct.__webglTexture),J(i.TEXTURE_2D,Yt),nt(Y.__webglFramebuffer,E,Yt,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,0),m(Yt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let ft=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(ft=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ft,it.__webglTexture),J(ft,y),y.mipmaps&&y.mipmaps.length>0)for(let xt=0;xt<y.mipmaps.length;xt++)nt(Y.__webglFramebuffer[xt],E,y,i.COLOR_ATTACHMENT0,ft,xt);else nt(Y.__webglFramebuffer,E,y,i.COLOR_ATTACHMENT0,ft,0);m(y)&&p(ft),e.unbindTexture()}E.depthBuffer&&vt(E)}function Dt(E){const y=E.textures;for(let Y=0,it=y.length;Y<it;Y++){const ot=y[Y];if(m(ot)){const et=v(E),Et=n.get(ot).__webglTexture;e.bindTexture(et,Et),p(et),e.unbindTexture()}}}const Vt=[],G=[];function xe(E){if(E.samples>0){if(Xt(E)===!1){const y=E.textures,Y=E.width,it=E.height;let ot=i.COLOR_BUFFER_BIT;const et=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=n.get(E),ft=y.length>1;if(ft)for(let xt=0;xt<y.length;xt++)e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let xt=0;xt<y.length;xt++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(ot|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(ot|=i.STENCIL_BUFFER_BIT)),ft){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Et.__webglColorRenderbuffer[xt]);const Yt=n.get(y[xt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Yt,0)}i.blitFramebuffer(0,0,Y,it,0,0,Y,it,ot,i.NEAREST),l===!0&&(Vt.length=0,G.length=0,Vt.push(i.COLOR_ATTACHMENT0+xt),E.depthBuffer&&E.resolveDepthBuffer===!1&&(Vt.push(et),G.push(et),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,G)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Vt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ft)for(let xt=0;xt<y.length;xt++){e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.RENDERBUFFER,Et.__webglColorRenderbuffer[xt]);const Yt=n.get(y[xt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Et.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xt,i.TEXTURE_2D,Yt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){const y=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Ht(E){return Math.min(s.maxSamples,E.samples)}function Xt(E){const y=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Lt(E){const y=o.render.frame;h.get(E)!==y&&(h.set(E,y),E.update())}function le(E,y){const Y=E.colorSpace,it=E.format,ot=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||Y!==Ai&&Y!==In&&($t.getTransfer(Y)===ne?(it!==Je||ot!==wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Y)),y}function Pt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=W,this.setTexture2D=q,this.setTexture2DArray=O,this.setTexture3D=K,this.setTextureCube=T,this.rebindTextures=St,this.setupRenderTarget=It,this.updateRenderTargetMipmap=Dt,this.updateMultisampleRenderTarget=xe,this.setupDepthRenderbuffer=vt,this.setupFrameBufferTexture=nt,this.useMultisampledRTT=Xt}function Nm(i,t){function e(n,s=In){let r;const o=$t.getTransfer(s);if(n===wn)return i.UNSIGNED_BYTE;if(n===Ao)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Co)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ll)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Rl)return i.BYTE;if(n===Pl)return i.SHORT;if(n===Yi)return i.UNSIGNED_SHORT;if(n===Eo)return i.INT;if(n===$n)return i.UNSIGNED_INT;if(n===_n)return i.FLOAT;if(n===Mn)return i.HALF_FLOAT;if(n===Il)return i.ALPHA;if(n===Dl)return i.RGB;if(n===Je)return i.RGBA;if(n===Ul)return i.LUMINANCE;if(n===Fl)return i.LUMINANCE_ALPHA;if(n===gi)return i.DEPTH_COMPONENT;if(n===wi)return i.DEPTH_STENCIL;if(n===Nl)return i.RED;if(n===Ro)return i.RED_INTEGER;if(n===Ol)return i.RG;if(n===Po)return i.RG_INTEGER;if(n===Lo)return i.RGBA_INTEGER;if(n===Fs||n===Ns||n===Os||n===Bs)if(o===ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Fs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ns)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Os)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Bs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Fs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ns)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Os)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Bs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Kr||n===Zr||n===jr||n===Jr)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Kr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Zr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===jr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Jr)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Qr||n===to||n===eo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Qr||n===to)return o===ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===eo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===no||n===io||n===so||n===ro||n===oo||n===ao||n===lo||n===co||n===ho||n===uo||n===fo||n===po||n===mo||n===go)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===no)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===io)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===so)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ro)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===oo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ao)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===lo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===co)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ho)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===uo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===po)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===mo)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===go)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ks||n===_o||n===vo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ks)return o===ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===_o)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===vo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Bl||n===xo||n===Mo||n===yo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ks)return r.COMPRESSED_RED_RGTC1_EXT;if(n===xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Mo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Si?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}class Om extends He{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class ee extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bm={type:"move"};class Rr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ee,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ee,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ee,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(c,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Bm)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ee;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const km=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zm=`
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

}`;class Gm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Fe,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new ge({vertexShader:km,fragmentShader:zm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new k(new Wt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Hm extends Ci{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null;const _=new Gm,m=e.getContextAttributes();let p=null,v=null;const M=[],x=[],I=new lt;let A=null;const C=new He;C.viewport=new ie;const P=new He;P.viewport=new ie;const w=[C,P],S=new Om;let L=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let j=M[X];return j===void 0&&(j=new Rr,M[X]=j),j.getTargetRaySpace()},this.getControllerGrip=function(X){let j=M[X];return j===void 0&&(j=new Rr,M[X]=j),j.getGripSpace()},this.getHand=function(X){let j=M[X];return j===void 0&&(j=new Rr,M[X]=j),j.getHandSpace()};function U(X){const j=x.indexOf(X.inputSource);if(j===-1)return;const nt=M[j];nt!==void 0&&(nt.update(X.inputSource,X.frame,c||o),nt.dispatchEvent({type:X.type,data:X.inputSource}))}function N(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",q);for(let X=0;X<M.length;X++){const j=x[X];j!==null&&(x[X]=null,M[X].disconnect(j))}L=null,W=null,_.reset(),t.setRenderTarget(p),d=null,f=null,u=null,s=null,v=null,tt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(I.width,I.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",N),s.addEventListener("inputsourceschange",q),m.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(I),s.renderState.layers===void 0){const j={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,j),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new en(d.framebufferWidth,d.framebufferHeight,{format:Je,type:wn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let j=null,nt=null,rt=null;m.depth&&(rt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,j=m.stencil?wi:gi,nt=m.stencil?Si:$n);const _t={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(_t),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new en(f.textureWidth,f.textureHeight,{format:Je,type:wn,depthTexture:new Jl(f.textureWidth,f.textureHeight,nt,void 0,void 0,void 0,void 0,void 0,void 0,j),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),tt.setContext(s),tt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function q(X){for(let j=0;j<X.removed.length;j++){const nt=X.removed[j],rt=x.indexOf(nt);rt>=0&&(x[rt]=null,M[rt].disconnect(nt))}for(let j=0;j<X.added.length;j++){const nt=X.added[j];let rt=x.indexOf(nt);if(rt===-1){for(let vt=0;vt<M.length;vt++)if(vt>=x.length){x.push(nt),rt=vt;break}else if(x[vt]===null){x[vt]=nt,rt=vt;break}if(rt===-1)break}const _t=M[rt];_t&&_t.connect(nt)}}const O=new R,K=new R;function T(X,j,nt){O.setFromMatrixPosition(j.matrixWorld),K.setFromMatrixPosition(nt.matrixWorld);const rt=O.distanceTo(K),_t=j.projectionMatrix.elements,vt=nt.projectionMatrix.elements,St=_t[14]/(_t[10]-1),It=_t[14]/(_t[10]+1),Dt=(_t[9]+1)/_t[5],Vt=(_t[9]-1)/_t[5],G=(_t[8]-1)/_t[0],xe=(vt[8]+1)/vt[0],Ht=St*G,Xt=St*xe,Lt=rt/(-G+xe),le=Lt*-G;if(j.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(le),X.translateZ(Lt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),_t[10]===-1)X.projectionMatrix.copy(j.projectionMatrix),X.projectionMatrixInverse.copy(j.projectionMatrixInverse);else{const Pt=St+Lt,E=It+Lt,y=Ht-le,Y=Xt+(rt-le),it=Dt*It/E*Pt,ot=Vt*It/E*Pt;X.projectionMatrix.makePerspective(y,Y,it,ot,Pt,E),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function F(X,j){j===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(j.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let j=X.near,nt=X.far;_.texture!==null&&(_.depthNear>0&&(j=_.depthNear),_.depthFar>0&&(nt=_.depthFar)),S.near=P.near=C.near=j,S.far=P.far=C.far=nt,(L!==S.near||W!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),L=S.near,W=S.far),C.layers.mask=X.layers.mask|2,P.layers.mask=X.layers.mask|4,S.layers.mask=C.layers.mask|P.layers.mask;const rt=X.parent,_t=S.cameras;F(S,rt);for(let vt=0;vt<_t.length;vt++)F(_t[vt],rt);_t.length===2?T(S,C,P):S.projectionMatrix.copy(C.projectionMatrix),D(X,S,rt)};function D(X,j,nt){nt===null?X.matrix.copy(j.matrixWorld):(X.matrix.copy(nt.matrixWorld),X.matrix.invert(),X.matrix.multiply(j.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(j.projectionMatrix),X.projectionMatrixInverse.copy(j.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=$i*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=X)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(S)};let z=null;function J(X,j){if(h=j.getViewerPose(c||o),g=j,h!==null){const nt=h.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let rt=!1;nt.length!==S.cameras.length&&(S.cameras.length=0,rt=!0);for(let vt=0;vt<nt.length;vt++){const St=nt[vt];let It=null;if(d!==null)It=d.getViewport(St);else{const Vt=u.getViewSubImage(f,St);It=Vt.viewport,vt===0&&(t.setRenderTargetTextures(v,Vt.colorTexture,f.ignoreDepthValues?void 0:Vt.depthStencilTexture),t.setRenderTarget(v))}let Dt=w[vt];Dt===void 0&&(Dt=new He,Dt.layers.enable(vt),Dt.viewport=new ie,w[vt]=Dt),Dt.matrix.fromArray(St.transform.matrix),Dt.matrix.decompose(Dt.position,Dt.quaternion,Dt.scale),Dt.projectionMatrix.fromArray(St.projectionMatrix),Dt.projectionMatrixInverse.copy(Dt.projectionMatrix).invert(),Dt.viewport.set(It.x,It.y,It.width,It.height),vt===0&&(S.matrix.copy(Dt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),rt===!0&&S.cameras.push(Dt)}const _t=s.enabledFeatures;if(_t&&_t.includes("depth-sensing")){const vt=u.getDepthInformation(nt[0]);vt&&vt.isValid&&vt.texture&&_.init(t,vt,s.renderState)}}for(let nt=0;nt<M.length;nt++){const rt=x[nt],_t=M[nt];rt!==null&&_t!==void 0&&_t.update(rt,j,c||o)}z&&z(X,j),j.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:j}),g=null}const tt=new jl;tt.setAnimationLoop(J),this.setAnimationLoop=function(X){z=X},this.dispose=function(){}}}const Gn=new an,Vm=new ae;function Wm(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,$l(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,M,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,v,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Oe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Oe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const v=t.get(p),M=v.envMap,x=v.envMapRotation;M&&(m.envMap.value=M,Gn.copy(x),Gn.x*=-1,Gn.y*=-1,Gn.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Gn.y*=-1,Gn.z*=-1),m.envMapRotation.value.setFromMatrix4(Vm.makeRotationFromEuler(Gn)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=M*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const v=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Xm(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,M){const x=M.program;n.uniformBlockBinding(v,x)}function c(v,M){let x=s[v.id];x===void 0&&(g(v),x=h(v),s[v.id]=x,v.addEventListener("dispose",m));const I=M.program;n.updateUBOMapping(v,I);const A=t.render.frame;r[v.id]!==A&&(f(v),r[v.id]=A)}function h(v){const M=u();v.__bindingPointIndex=M;const x=i.createBuffer(),I=v.__size,A=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,I,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,x),x}function u(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){const M=s[v.id],x=v.uniforms,I=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let A=0,C=x.length;A<C;A++){const P=Array.isArray(x[A])?x[A]:[x[A]];for(let w=0,S=P.length;w<S;w++){const L=P[w];if(d(L,A,w,I)===!0){const W=L.__offset,U=Array.isArray(L.value)?L.value:[L.value];let N=0;for(let q=0;q<U.length;q++){const O=U[q],K=_(O);typeof O=="number"||typeof O=="boolean"?(L.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,W+N,L.__data)):O.isMatrix3?(L.__data[0]=O.elements[0],L.__data[1]=O.elements[1],L.__data[2]=O.elements[2],L.__data[3]=0,L.__data[4]=O.elements[3],L.__data[5]=O.elements[4],L.__data[6]=O.elements[5],L.__data[7]=0,L.__data[8]=O.elements[6],L.__data[9]=O.elements[7],L.__data[10]=O.elements[8],L.__data[11]=0):(O.toArray(L.__data,N),N+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,W,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(v,M,x,I){const A=v.value,C=M+"_"+x;if(I[C]===void 0)return typeof A=="number"||typeof A=="boolean"?I[C]=A:I[C]=A.clone(),!0;{const P=I[C];if(typeof A=="number"||typeof A=="boolean"){if(P!==A)return I[C]=A,!0}else if(P.equals(A)===!1)return P.copy(A),!0}return!1}function g(v){const M=v.uniforms;let x=0;const I=16;for(let C=0,P=M.length;C<P;C++){const w=Array.isArray(M[C])?M[C]:[M[C]];for(let S=0,L=w.length;S<L;S++){const W=w[S],U=Array.isArray(W.value)?W.value:[W.value];for(let N=0,q=U.length;N<q;N++){const O=U[N],K=_(O),T=x%I,F=T%K.boundary,D=T+F;x+=F,D!==0&&I-D<K.storage&&(x+=I-D),W.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=x,x+=K.storage}}}const A=x%I;return A>0&&(x+=I-A),v.__size=x,v.__cache={},this}function _(v){const M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=48,M.storage=48):v.isMatrix4?(M.boundary=64,M.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),M}function m(v){const M=v.target;M.removeEventListener("dispose",m);const x=o.indexOf(M.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(const v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}class qm{constructor(t={}){const{canvas:e=Uh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,p=null;const v=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=se,this.toneMapping=Un,this.toneMappingExposure=1;const x=this;let I=!1,A=0,C=0,P=null,w=-1,S=null;const L=new ie,W=new ie;let U=null;const N=new Rt(0);let q=0,O=e.width,K=e.height,T=1,F=null,D=null;const z=new ie(0,0,O,K),J=new ie(0,0,O,K);let tt=!1;const X=new Uo;let j=!1,nt=!1;const rt=new ae,_t=new ae,vt=new R,St=new ie,It={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Dt=!1;function Vt(){return P===null?T:1}let G=n;function xe(b,H){return e.getContext(b,H)}try{const b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${To}`),e.addEventListener("webglcontextlost",st,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",pt,!1),G===null){const H="webgl2";if(G=xe(H,b),G===null)throw xe(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Ht,Xt,Lt,le,Pt,E,y,Y,it,ot,et,Et,ft,xt,Yt,ct,Mt,Ut,Ft,yt,qt,zt,re,B;function dt(){Ht=new jf(G),Ht.init(),zt=new Nm(G,Ht),Xt=new Xf(G,Ht,t,zt),Lt=new Dm(G,Ht),Xt.reverseDepthBuffer&&f&&Lt.buffers.depth.setReversed(!0),le=new tp(G),Pt=new vm,E=new Fm(G,Ht,Lt,Pt,Xt,zt,le),y=new Yf(x),Y=new Zf(x),it=new ou(G),re=new Vf(G,it),ot=new Jf(G,it,le,re),et=new np(G,ot,it,le),Ft=new ep(G,Xt,E),ct=new qf(Pt),Et=new _m(x,y,Y,Ht,Xt,re,ct),ft=new Wm(x,Pt),xt=new Mm,Yt=new Em(Ht),Ut=new Hf(x,y,Y,Lt,et,d,l),Mt=new Lm(x,et,Xt),B=new Xm(G,le,Xt,Lt),yt=new Wf(G,Ht,le),qt=new Qf(G,Ht,le),le.programs=Et.programs,x.capabilities=Xt,x.extensions=Ht,x.properties=Pt,x.renderLists=xt,x.shadowMap=Mt,x.state=Lt,x.info=le}dt();const Q=new Hm(x,G);this.xr=Q,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){const b=Ht.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Ht.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return T},this.setPixelRatio=function(b){b!==void 0&&(T=b,this.setSize(O,K,!1))},this.getSize=function(b){return b.set(O,K)},this.setSize=function(b,H,$=!0){if(Q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=b,K=H,e.width=Math.floor(b*T),e.height=Math.floor(H*T),$===!0&&(e.style.width=b+"px",e.style.height=H+"px"),this.setViewport(0,0,b,H)},this.getDrawingBufferSize=function(b){return b.set(O*T,K*T).floor()},this.setDrawingBufferSize=function(b,H,$){O=b,K=H,T=$,e.width=Math.floor(b*$),e.height=Math.floor(H*$),this.setViewport(0,0,b,H)},this.getCurrentViewport=function(b){return b.copy(L)},this.getViewport=function(b){return b.copy(z)},this.setViewport=function(b,H,$,Z){b.isVector4?z.set(b.x,b.y,b.z,b.w):z.set(b,H,$,Z),Lt.viewport(L.copy(z).multiplyScalar(T).round())},this.getScissor=function(b){return b.copy(J)},this.setScissor=function(b,H,$,Z){b.isVector4?J.set(b.x,b.y,b.z,b.w):J.set(b,H,$,Z),Lt.scissor(W.copy(J).multiplyScalar(T).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(b){Lt.setScissorTest(tt=b)},this.setOpaqueSort=function(b){F=b},this.setTransparentSort=function(b){D=b},this.getClearColor=function(b){return b.copy(Ut.getClearColor())},this.setClearColor=function(){Ut.setClearColor.apply(Ut,arguments)},this.getClearAlpha=function(){return Ut.getClearAlpha()},this.setClearAlpha=function(){Ut.setClearAlpha.apply(Ut,arguments)},this.clear=function(b=!0,H=!0,$=!0){let Z=0;if(b){let V=!1;if(P!==null){const ht=P.texture.format;V=ht===Lo||ht===Po||ht===Ro}if(V){const ht=P.texture.type,mt=ht===wn||ht===$n||ht===Yi||ht===Si||ht===Ao||ht===Co,wt=Ut.getClearColor(),bt=Ut.getClearAlpha(),Nt=wt.r,Bt=wt.g,Tt=wt.b;mt?(g[0]=Nt,g[1]=Bt,g[2]=Tt,g[3]=bt,G.clearBufferuiv(G.COLOR,0,g)):(_[0]=Nt,_[1]=Bt,_[2]=Tt,_[3]=bt,G.clearBufferiv(G.COLOR,0,_))}else Z|=G.COLOR_BUFFER_BIT}H&&(Z|=G.DEPTH_BUFFER_BIT),$&&(Z|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",st,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),xt.dispose(),Yt.dispose(),Pt.dispose(),y.dispose(),Y.dispose(),et.dispose(),re.dispose(),B.dispose(),Et.dispose(),Q.dispose(),Q.removeEventListener("sessionstart",Ho),Q.removeEventListener("sessionend",Vo),Fn.stop()};function st(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),I=!0}function gt(){console.log("THREE.WebGLRenderer: Context Restored."),I=!1;const b=le.autoReset,H=Mt.enabled,$=Mt.autoUpdate,Z=Mt.needsUpdate,V=Mt.type;dt(),le.autoReset=b,Mt.enabled=H,Mt.autoUpdate=$,Mt.needsUpdate=Z,Mt.type=V}function pt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ot(b){const H=b.target;H.removeEventListener("dispose",Ot),pe(H)}function pe(b){Ce(b),Pt.remove(b)}function Ce(b){const H=Pt.get(b).programs;H!==void 0&&(H.forEach(function($){Et.releaseProgram($)}),b.isShaderMaterial&&Et.releaseShaderCache(b))}this.renderBufferDirect=function(b,H,$,Z,V,ht){H===null&&(H=It);const mt=V.isMesh&&V.matrixWorld.determinant()<0,wt=gc(b,H,$,Z,V);Lt.setMaterial(Z,mt);let bt=$.index,Nt=1;if(Z.wireframe===!0){if(bt=ot.getWireframeAttribute($),bt===void 0)return;Nt=2}const Bt=$.drawRange,Tt=$.attributes.position;let Zt=Bt.start*Nt,oe=(Bt.start+Bt.count)*Nt;ht!==null&&(Zt=Math.max(Zt,ht.start*Nt),oe=Math.min(oe,(ht.start+ht.count)*Nt)),bt!==null?(Zt=Math.max(Zt,0),oe=Math.min(oe,bt.count)):Tt!=null&&(Zt=Math.max(Zt,0),oe=Math.min(oe,Tt.count));const ce=oe-Zt;if(ce<0||ce===1/0)return;re.setup(V,Z,wt,$,bt);let Ne,jt=yt;if(bt!==null&&(Ne=it.get(bt),jt=qt,jt.setIndex(Ne)),V.isMesh)Z.wireframe===!0?(Lt.setLineWidth(Z.wireframeLinewidth*Vt()),jt.setMode(G.LINES)):jt.setMode(G.TRIANGLES);else if(V.isLine){let At=Z.linewidth;At===void 0&&(At=1),Lt.setLineWidth(At*Vt()),V.isLineSegments?jt.setMode(G.LINES):V.isLineLoop?jt.setMode(G.LINE_LOOP):jt.setMode(G.LINE_STRIP)}else V.isPoints?jt.setMode(G.POINTS):V.isSprite&&jt.setMode(G.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)jt.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(Ht.get("WEBGL_multi_draw"))jt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const At=V._multiDrawStarts,hn=V._multiDrawCounts,Jt=V._multiDrawCount,$e=bt?it.get(bt).bytesPerElement:1,Zn=Pt.get(Z).currentProgram.getUniforms();for(let ke=0;ke<Jt;ke++)Zn.setValue(G,"_gl_DrawID",ke),jt.render(At[ke]/$e,hn[ke])}else if(V.isInstancedMesh)jt.renderInstances(Zt,ce,V.count);else if($.isInstancedBufferGeometry){const At=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,hn=Math.min($.instanceCount,At);jt.renderInstances(Zt,ce,hn)}else jt.render(Zt,ce)};function te(b,H,$){b.transparent===!0&&b.side===fe&&b.forceSinglePass===!1?(b.side=Oe,b.needsUpdate=!0,es(b,H,$),b.side=Sn,b.needsUpdate=!0,es(b,H,$),b.side=fe):es(b,H,$)}this.compile=function(b,H,$=null){$===null&&($=b),p=Yt.get($),p.init(H),M.push(p),$.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),b!==$&&b.traverseVisible(function(V){V.isLight&&V.layers.test(H.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights();const Z=new Set;return b.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const ht=V.material;if(ht)if(Array.isArray(ht))for(let mt=0;mt<ht.length;mt++){const wt=ht[mt];te(wt,$,V),Z.add(wt)}else te(ht,$,V),Z.add(ht)}),M.pop(),p=null,Z},this.compileAsync=function(b,H,$=null){const Z=this.compile(b,H,$);return new Promise(V=>{function ht(){if(Z.forEach(function(mt){Pt.get(mt).currentProgram.isReady()&&Z.delete(mt)}),Z.size===0){V(b);return}setTimeout(ht,10)}Ht.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let Ye=null;function cn(b){Ye&&Ye(b)}function Ho(){Fn.stop()}function Vo(){Fn.start()}const Fn=new jl;Fn.setAnimationLoop(cn),typeof self<"u"&&Fn.setContext(self),this.setAnimationLoop=function(b){Ye=b,Q.setAnimationLoop(b),b===null?Fn.stop():Fn.start()},Q.addEventListener("sessionstart",Ho),Q.addEventListener("sessionend",Vo),this.render=function(b,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Q.enabled===!0&&Q.isPresenting===!0&&(Q.cameraAutoUpdate===!0&&Q.updateCamera(H),H=Q.getCamera()),b.isScene===!0&&b.onBeforeRender(x,b,H,P),p=Yt.get(b,M.length),p.init(H),M.push(p),_t.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),X.setFromProjectionMatrix(_t),nt=this.localClippingEnabled,j=ct.init(this.clippingPlanes,nt),m=xt.get(b,v.length),m.init(),v.push(m),Q.enabled===!0&&Q.isPresenting===!0){const ht=x.xr.getDepthSensingMesh();ht!==null&&er(ht,H,-1/0,x.sortObjects)}er(b,H,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(F,D),Dt=Q.enabled===!1||Q.isPresenting===!1||Q.hasDepthSensing()===!1,Dt&&Ut.addToRenderList(m,b),this.info.render.frame++,j===!0&&ct.beginShadows();const $=p.state.shadowsArray;Mt.render($,b,H),j===!0&&ct.endShadows(),this.info.autoReset===!0&&this.info.reset();const Z=m.opaque,V=m.transmissive;if(p.setupLights(),H.isArrayCamera){const ht=H.cameras;if(V.length>0)for(let mt=0,wt=ht.length;mt<wt;mt++){const bt=ht[mt];Xo(Z,V,b,bt)}Dt&&Ut.render(b);for(let mt=0,wt=ht.length;mt<wt;mt++){const bt=ht[mt];Wo(m,b,bt,bt.viewport)}}else V.length>0&&Xo(Z,V,b,H),Dt&&Ut.render(b),Wo(m,b,H);P!==null&&(E.updateMultisampleRenderTarget(P),E.updateRenderTargetMipmap(P)),b.isScene===!0&&b.onAfterRender(x,b,H),re.resetDefaultState(),w=-1,S=null,M.pop(),M.length>0?(p=M[M.length-1],j===!0&&ct.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function er(b,H,$,Z){if(b.visible===!1)return;if(b.layers.test(H.layers)){if(b.isGroup)$=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(H);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||X.intersectsSprite(b)){Z&&St.setFromMatrixPosition(b.matrixWorld).applyMatrix4(_t);const mt=et.update(b),wt=b.material;wt.visible&&m.push(b,mt,wt,$,St.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||X.intersectsObject(b))){const mt=et.update(b),wt=b.material;if(Z&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),St.copy(b.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),St.copy(mt.boundingSphere.center)),St.applyMatrix4(b.matrixWorld).applyMatrix4(_t)),Array.isArray(wt)){const bt=mt.groups;for(let Nt=0,Bt=bt.length;Nt<Bt;Nt++){const Tt=bt[Nt],Zt=wt[Tt.materialIndex];Zt&&Zt.visible&&m.push(b,mt,Zt,$,St.z,Tt)}}else wt.visible&&m.push(b,mt,wt,$,St.z,null)}}const ht=b.children;for(let mt=0,wt=ht.length;mt<wt;mt++)er(ht[mt],H,$,Z)}function Wo(b,H,$,Z){const V=b.opaque,ht=b.transmissive,mt=b.transparent;p.setupLightsView($),j===!0&&ct.setGlobalState(x.clippingPlanes,$),Z&&Lt.viewport(L.copy(Z)),V.length>0&&ts(V,H,$),ht.length>0&&ts(ht,H,$),mt.length>0&&ts(mt,H,$),Lt.buffers.depth.setTest(!0),Lt.buffers.depth.setMask(!0),Lt.buffers.color.setMask(!0),Lt.setPolygonOffset(!1)}function Xo(b,H,$,Z){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Z.id]===void 0&&(p.state.transmissionRenderTarget[Z.id]=new en(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?Mn:wn,minFilter:qn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$t.workingColorSpace}));const ht=p.state.transmissionRenderTarget[Z.id],mt=Z.viewport||L;ht.setSize(mt.z,mt.w);const wt=x.getRenderTarget();x.setRenderTarget(ht),x.getClearColor(N),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),Dt&&Ut.render($);const bt=x.toneMapping;x.toneMapping=Un;const Nt=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),p.setupLightsView(Z),j===!0&&ct.setGlobalState(x.clippingPlanes,Z),ts(b,$,Z),E.updateMultisampleRenderTarget(ht),E.updateRenderTargetMipmap(ht),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let Tt=0,Zt=H.length;Tt<Zt;Tt++){const oe=H[Tt],ce=oe.object,Ne=oe.geometry,jt=oe.material,At=oe.group;if(jt.side===fe&&ce.layers.test(Z.layers)){const hn=jt.side;jt.side=Oe,jt.needsUpdate=!0,qo(ce,$,Z,Ne,jt,At),jt.side=hn,jt.needsUpdate=!0,Bt=!0}}Bt===!0&&(E.updateMultisampleRenderTarget(ht),E.updateRenderTargetMipmap(ht))}x.setRenderTarget(wt),x.setClearColor(N,q),Nt!==void 0&&(Z.viewport=Nt),x.toneMapping=bt}function ts(b,H,$){const Z=H.isScene===!0?H.overrideMaterial:null;for(let V=0,ht=b.length;V<ht;V++){const mt=b[V],wt=mt.object,bt=mt.geometry,Nt=Z===null?mt.material:Z,Bt=mt.group;wt.layers.test($.layers)&&qo(wt,H,$,bt,Nt,Bt)}}function qo(b,H,$,Z,V,ht){b.onBeforeRender(x,H,$,Z,V,ht),b.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),V.onBeforeRender(x,H,$,Z,b,ht),V.transparent===!0&&V.side===fe&&V.forceSinglePass===!1?(V.side=Oe,V.needsUpdate=!0,x.renderBufferDirect($,H,Z,V,b,ht),V.side=Sn,V.needsUpdate=!0,x.renderBufferDirect($,H,Z,V,b,ht),V.side=fe):x.renderBufferDirect($,H,Z,V,b,ht),b.onAfterRender(x,H,$,Z,V,ht)}function es(b,H,$){H.isScene!==!0&&(H=It);const Z=Pt.get(b),V=p.state.lights,ht=p.state.shadowsArray,mt=V.state.version,wt=Et.getParameters(b,V.state,ht,H,$),bt=Et.getProgramCacheKey(wt);let Nt=Z.programs;Z.environment=b.isMeshStandardMaterial?H.environment:null,Z.fog=H.fog,Z.envMap=(b.isMeshStandardMaterial?Y:y).get(b.envMap||Z.environment),Z.envMapRotation=Z.environment!==null&&b.envMap===null?H.environmentRotation:b.envMapRotation,Nt===void 0&&(b.addEventListener("dispose",Ot),Nt=new Map,Z.programs=Nt);let Bt=Nt.get(bt);if(Bt!==void 0){if(Z.currentProgram===Bt&&Z.lightsStateVersion===mt)return $o(b,wt),Bt}else wt.uniforms=Et.getUniforms(b),b.onBeforeCompile(wt,x),Bt=Et.acquireProgram(wt,bt),Nt.set(bt,Bt),Z.uniforms=wt.uniforms;const Tt=Z.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Tt.clippingPlanes=ct.uniform),$o(b,wt),Z.needsLights=vc(b),Z.lightsStateVersion=mt,Z.needsLights&&(Tt.ambientLightColor.value=V.state.ambient,Tt.lightProbe.value=V.state.probe,Tt.directionalLights.value=V.state.directional,Tt.directionalLightShadows.value=V.state.directionalShadow,Tt.spotLights.value=V.state.spot,Tt.spotLightShadows.value=V.state.spotShadow,Tt.rectAreaLights.value=V.state.rectArea,Tt.ltc_1.value=V.state.rectAreaLTC1,Tt.ltc_2.value=V.state.rectAreaLTC2,Tt.pointLights.value=V.state.point,Tt.pointLightShadows.value=V.state.pointShadow,Tt.hemisphereLights.value=V.state.hemi,Tt.directionalShadowMap.value=V.state.directionalShadowMap,Tt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Tt.spotShadowMap.value=V.state.spotShadowMap,Tt.spotLightMatrix.value=V.state.spotLightMatrix,Tt.spotLightMap.value=V.state.spotLightMap,Tt.pointShadowMap.value=V.state.pointShadowMap,Tt.pointShadowMatrix.value=V.state.pointShadowMatrix),Z.currentProgram=Bt,Z.uniformsList=null,Bt}function Yo(b){if(b.uniformsList===null){const H=b.currentProgram.getUniforms();b.uniformsList=zs.seqWithValue(H.seq,b.uniforms)}return b.uniformsList}function $o(b,H){const $=Pt.get(b);$.outputColorSpace=H.outputColorSpace,$.batching=H.batching,$.batchingColor=H.batchingColor,$.instancing=H.instancing,$.instancingColor=H.instancingColor,$.instancingMorph=H.instancingMorph,$.skinning=H.skinning,$.morphTargets=H.morphTargets,$.morphNormals=H.morphNormals,$.morphColors=H.morphColors,$.morphTargetsCount=H.morphTargetsCount,$.numClippingPlanes=H.numClippingPlanes,$.numIntersection=H.numClipIntersection,$.vertexAlphas=H.vertexAlphas,$.vertexTangents=H.vertexTangents,$.toneMapping=H.toneMapping}function gc(b,H,$,Z,V){H.isScene!==!0&&(H=It),E.resetTextureUnits();const ht=H.fog,mt=Z.isMeshStandardMaterial?H.environment:null,wt=P===null?x.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Ai,bt=(Z.isMeshStandardMaterial?Y:y).get(Z.envMap||mt),Nt=Z.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Bt=!!$.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Tt=!!$.morphAttributes.position,Zt=!!$.morphAttributes.normal,oe=!!$.morphAttributes.color;let ce=Un;Z.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(ce=x.toneMapping);const Ne=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,jt=Ne!==void 0?Ne.length:0,At=Pt.get(Z),hn=p.state.lights;if(j===!0&&(nt===!0||b!==S)){const Ve=b===S&&Z.id===w;ct.setState(Z,b,Ve)}let Jt=!1;Z.version===At.__version?(At.needsLights&&At.lightsStateVersion!==hn.state.version||At.outputColorSpace!==wt||V.isBatchedMesh&&At.batching===!1||!V.isBatchedMesh&&At.batching===!0||V.isBatchedMesh&&At.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&At.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&At.instancing===!1||!V.isInstancedMesh&&At.instancing===!0||V.isSkinnedMesh&&At.skinning===!1||!V.isSkinnedMesh&&At.skinning===!0||V.isInstancedMesh&&At.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&At.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&At.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&At.instancingMorph===!1&&V.morphTexture!==null||At.envMap!==bt||Z.fog===!0&&At.fog!==ht||At.numClippingPlanes!==void 0&&(At.numClippingPlanes!==ct.numPlanes||At.numIntersection!==ct.numIntersection)||At.vertexAlphas!==Nt||At.vertexTangents!==Bt||At.morphTargets!==Tt||At.morphNormals!==Zt||At.morphColors!==oe||At.toneMapping!==ce||At.morphTargetsCount!==jt)&&(Jt=!0):(Jt=!0,At.__version=Z.version);let $e=At.currentProgram;Jt===!0&&($e=es(Z,H,V));let Zn=!1,ke=!1,Li=!1;const he=$e.getUniforms(),nn=At.uniforms;if(Lt.useProgram($e.program)&&(Zn=!0,ke=!0,Li=!0),Z.id!==w&&(w=Z.id,ke=!0),Zn||S!==b){Lt.buffers.depth.getReversed()?(rt.copy(b.projectionMatrix),Nh(rt),Oh(rt),he.setValue(G,"projectionMatrix",rt)):he.setValue(G,"projectionMatrix",b.projectionMatrix),he.setValue(G,"viewMatrix",b.matrixWorldInverse);const bn=he.map.cameraPosition;bn!==void 0&&bn.setValue(G,vt.setFromMatrixPosition(b.matrixWorld)),Xt.logarithmicDepthBuffer&&he.setValue(G,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&he.setValue(G,"isOrthographic",b.isOrthographicCamera===!0),S!==b&&(S=b,ke=!0,Li=!0)}if(V.isSkinnedMesh){he.setOptional(G,V,"bindMatrix"),he.setOptional(G,V,"bindMatrixInverse");const Ve=V.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),he.setValue(G,"boneTexture",Ve.boneTexture,E))}V.isBatchedMesh&&(he.setOptional(G,V,"batchingTexture"),he.setValue(G,"batchingTexture",V._matricesTexture,E),he.setOptional(G,V,"batchingIdTexture"),he.setValue(G,"batchingIdTexture",V._indirectTexture,E),he.setOptional(G,V,"batchingColorTexture"),V._colorsTexture!==null&&he.setValue(G,"batchingColorTexture",V._colorsTexture,E));const Ii=$.morphAttributes;if((Ii.position!==void 0||Ii.normal!==void 0||Ii.color!==void 0)&&Ft.update(V,$,$e),(ke||At.receiveShadow!==V.receiveShadow)&&(At.receiveShadow=V.receiveShadow,he.setValue(G,"receiveShadow",V.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(nn.envMap.value=bt,nn.flipEnvMap.value=bt.isCubeTexture&&bt.isRenderTargetTexture===!1?-1:1),Z.isMeshStandardMaterial&&Z.envMap===null&&H.environment!==null&&(nn.envMapIntensity.value=H.environmentIntensity),ke&&(he.setValue(G,"toneMappingExposure",x.toneMappingExposure),At.needsLights&&_c(nn,Li),ht&&Z.fog===!0&&ft.refreshFogUniforms(nn,ht),ft.refreshMaterialUniforms(nn,Z,T,K,p.state.transmissionRenderTarget[b.id]),zs.upload(G,Yo(At),nn,E)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(zs.upload(G,Yo(At),nn,E),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&he.setValue(G,"center",V.center),he.setValue(G,"modelViewMatrix",V.modelViewMatrix),he.setValue(G,"normalMatrix",V.normalMatrix),he.setValue(G,"modelMatrix",V.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){const Ve=Z.uniformsGroups;for(let bn=0,Tn=Ve.length;bn<Tn;bn++){const Ko=Ve[bn];B.update(Ko,$e),B.bind(Ko,$e)}}return $e}function _c(b,H){b.ambientLightColor.needsUpdate=H,b.lightProbe.needsUpdate=H,b.directionalLights.needsUpdate=H,b.directionalLightShadows.needsUpdate=H,b.pointLights.needsUpdate=H,b.pointLightShadows.needsUpdate=H,b.spotLights.needsUpdate=H,b.spotLightShadows.needsUpdate=H,b.rectAreaLights.needsUpdate=H,b.hemisphereLights.needsUpdate=H}function vc(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(b,H,$){Pt.get(b.texture).__webglTexture=H,Pt.get(b.depthTexture).__webglTexture=$;const Z=Pt.get(b);Z.__hasExternalTextures=!0,Z.__autoAllocateDepthBuffer=$===void 0,Z.__autoAllocateDepthBuffer||Ht.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,H){const $=Pt.get(b);$.__webglFramebuffer=H,$.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(b,H=0,$=0){P=b,A=H,C=$;let Z=!0,V=null,ht=!1,mt=!1;if(b){const bt=Pt.get(b);if(bt.__useDefaultFramebuffer!==void 0)Lt.bindFramebuffer(G.FRAMEBUFFER,null),Z=!1;else if(bt.__webglFramebuffer===void 0)E.setupRenderTarget(b);else if(bt.__hasExternalTextures)E.rebindTextures(b,Pt.get(b.texture).__webglTexture,Pt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Tt=b.depthTexture;if(bt.__boundDepthTexture!==Tt){if(Tt!==null&&Pt.has(Tt)&&(b.width!==Tt.image.width||b.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(b)}}const Nt=b.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(mt=!0);const Bt=Pt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Bt[H])?V=Bt[H][$]:V=Bt[H],ht=!0):b.samples>0&&E.useMultisampledRTT(b)===!1?V=Pt.get(b).__webglMultisampledFramebuffer:Array.isArray(Bt)?V=Bt[$]:V=Bt,L.copy(b.viewport),W.copy(b.scissor),U=b.scissorTest}else L.copy(z).multiplyScalar(T).floor(),W.copy(J).multiplyScalar(T).floor(),U=tt;if(Lt.bindFramebuffer(G.FRAMEBUFFER,V)&&Z&&Lt.drawBuffers(b,V),Lt.viewport(L),Lt.scissor(W),Lt.setScissorTest(U),ht){const bt=Pt.get(b.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+H,bt.__webglTexture,$)}else if(mt){const bt=Pt.get(b.texture),Nt=H||0;G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,bt.__webglTexture,$||0,Nt)}w=-1},this.readRenderTargetPixels=function(b,H,$,Z,V,ht,mt){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let wt=Pt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&mt!==void 0&&(wt=wt[mt]),wt){Lt.bindFramebuffer(G.FRAMEBUFFER,wt);try{const bt=b.texture,Nt=bt.format,Bt=bt.type;if(!Xt.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xt.textureTypeReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=b.width-Z&&$>=0&&$<=b.height-V&&G.readPixels(H,$,Z,V,zt.convert(Nt),zt.convert(Bt),ht)}finally{const bt=P!==null?Pt.get(P).__webglFramebuffer:null;Lt.bindFramebuffer(G.FRAMEBUFFER,bt)}}},this.readRenderTargetPixelsAsync=async function(b,H,$,Z,V,ht,mt){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let wt=Pt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&mt!==void 0&&(wt=wt[mt]),wt){const bt=b.texture,Nt=bt.format,Bt=bt.type;if(!Xt.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xt.textureTypeReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(H>=0&&H<=b.width-Z&&$>=0&&$<=b.height-V){Lt.bindFramebuffer(G.FRAMEBUFFER,wt);const Tt=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,Tt),G.bufferData(G.PIXEL_PACK_BUFFER,ht.byteLength,G.STREAM_READ),G.readPixels(H,$,Z,V,zt.convert(Nt),zt.convert(Bt),0);const Zt=P!==null?Pt.get(P).__webglFramebuffer:null;Lt.bindFramebuffer(G.FRAMEBUFFER,Zt);const oe=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Fh(G,oe,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,Tt),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,ht),G.deleteBuffer(Tt),G.deleteSync(oe),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,H=null,$=0){b.isTexture!==!0&&(zi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),H=arguments[0]||null,b=arguments[1]);const Z=Math.pow(2,-$),V=Math.floor(b.image.width*Z),ht=Math.floor(b.image.height*Z),mt=H!==null?H.x:0,wt=H!==null?H.y:0;E.setTexture2D(b,0),G.copyTexSubImage2D(G.TEXTURE_2D,$,0,0,mt,wt,V,ht),Lt.unbindTexture()},this.copyTextureToTexture=function(b,H,$=null,Z=null,V=0){b.isTexture!==!0&&(zi("WebGLRenderer: copyTextureToTexture function signature has changed."),Z=arguments[0]||null,b=arguments[1],H=arguments[2],V=arguments[3]||0,$=null);let ht,mt,wt,bt,Nt,Bt,Tt,Zt,oe;const ce=b.isCompressedTexture?b.mipmaps[V]:b.image;$!==null?(ht=$.max.x-$.min.x,mt=$.max.y-$.min.y,wt=$.isBox3?$.max.z-$.min.z:1,bt=$.min.x,Nt=$.min.y,Bt=$.isBox3?$.min.z:0):(ht=ce.width,mt=ce.height,wt=ce.depth||1,bt=0,Nt=0,Bt=0),Z!==null?(Tt=Z.x,Zt=Z.y,oe=Z.z):(Tt=0,Zt=0,oe=0);const Ne=zt.convert(H.format),jt=zt.convert(H.type);let At;H.isData3DTexture?(E.setTexture3D(H,0),At=G.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(E.setTexture2DArray(H,0),At=G.TEXTURE_2D_ARRAY):(E.setTexture2D(H,0),At=G.TEXTURE_2D),G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,H.flipY),G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),G.pixelStorei(G.UNPACK_ALIGNMENT,H.unpackAlignment);const hn=G.getParameter(G.UNPACK_ROW_LENGTH),Jt=G.getParameter(G.UNPACK_IMAGE_HEIGHT),$e=G.getParameter(G.UNPACK_SKIP_PIXELS),Zn=G.getParameter(G.UNPACK_SKIP_ROWS),ke=G.getParameter(G.UNPACK_SKIP_IMAGES);G.pixelStorei(G.UNPACK_ROW_LENGTH,ce.width),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,ce.height),G.pixelStorei(G.UNPACK_SKIP_PIXELS,bt),G.pixelStorei(G.UNPACK_SKIP_ROWS,Nt),G.pixelStorei(G.UNPACK_SKIP_IMAGES,Bt);const Li=b.isDataArrayTexture||b.isData3DTexture,he=H.isDataArrayTexture||H.isData3DTexture;if(b.isRenderTargetTexture||b.isDepthTexture){const nn=Pt.get(b),Ii=Pt.get(H),Ve=Pt.get(nn.__renderTarget),bn=Pt.get(Ii.__renderTarget);Lt.bindFramebuffer(G.READ_FRAMEBUFFER,Ve.__webglFramebuffer),Lt.bindFramebuffer(G.DRAW_FRAMEBUFFER,bn.__webglFramebuffer);for(let Tn=0;Tn<wt;Tn++)Li&&G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Pt.get(b).__webglTexture,V,Bt+Tn),b.isDepthTexture?(he&&G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Pt.get(H).__webglTexture,V,oe+Tn),G.blitFramebuffer(bt,Nt,ht,mt,Tt,Zt,ht,mt,G.DEPTH_BUFFER_BIT,G.NEAREST)):he?G.copyTexSubImage3D(At,V,Tt,Zt,oe+Tn,bt,Nt,ht,mt):G.copyTexSubImage2D(At,V,Tt,Zt,oe+Tn,bt,Nt,ht,mt);Lt.bindFramebuffer(G.READ_FRAMEBUFFER,null),Lt.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else he?b.isDataTexture||b.isData3DTexture?G.texSubImage3D(At,V,Tt,Zt,oe,ht,mt,wt,Ne,jt,ce.data):H.isCompressedArrayTexture?G.compressedTexSubImage3D(At,V,Tt,Zt,oe,ht,mt,wt,Ne,ce.data):G.texSubImage3D(At,V,Tt,Zt,oe,ht,mt,wt,Ne,jt,ce):b.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,V,Tt,Zt,ht,mt,Ne,jt,ce.data):b.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,V,Tt,Zt,ce.width,ce.height,Ne,ce.data):G.texSubImage2D(G.TEXTURE_2D,V,Tt,Zt,ht,mt,Ne,jt,ce);G.pixelStorei(G.UNPACK_ROW_LENGTH,hn),G.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Jt),G.pixelStorei(G.UNPACK_SKIP_PIXELS,$e),G.pixelStorei(G.UNPACK_SKIP_ROWS,Zn),G.pixelStorei(G.UNPACK_SKIP_IMAGES,ke),V===0&&H.generateMipmaps&&G.generateMipmap(At),Lt.unbindTexture()},this.copyTextureToTexture3D=function(b,H,$=null,Z=null,V=0){return b.isTexture!==!0&&(zi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),$=arguments[0]||null,Z=arguments[1]||null,b=arguments[2],H=arguments[3],V=arguments[4]||0),zi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,H,$,Z,V)},this.initRenderTarget=function(b){Pt.get(b).__webglFramebuffer===void 0&&E.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?E.setTextureCube(b,0):b.isData3DTexture?E.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?E.setTexture2DArray(b,0):E.setTexture2D(b,0),Lt.unbindTexture()},this.resetState=function(){A=0,C=0,P=null,Lt.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=$t._getDrawingBufferColorSpace(t),e.unpackColorSpace=$t._getUnpackColorSpace()}}class Vi{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Rt(t),this.density=e}clone(){return new Vi(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Ym extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new an,this.environmentIntensity=1,this.environmentRotation=new an,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Oo extends Kn{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const qs=new R,Ys=new R,sl=new ae,Bi=new Do,bs=new Ji,Pr=new R,rl=new R;class Ki extends ye{constructor(t=new de,e=new Oo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)qs.fromBufferAttribute(e,s-1),Ys.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=qs.distanceTo(Ys);t.setAttribute("lineDistance",new Qt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bs.copy(n.boundingSphere),bs.applyMatrix4(s),bs.radius+=r,t.ray.intersectsSphere(bs)===!1)return;sl.copy(s).invert(),Bi.copy(t.ray).applyMatrix4(sl);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){const d=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=c){const p=h.getX(_),v=h.getX(_+1),M=Ts(this,t,Bi,l,p,v);M&&e.push(M)}if(this.isLineLoop){const _=h.getX(g-1),m=h.getX(d),p=Ts(this,t,Bi,l,_,m);p&&e.push(p)}}else{const d=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let _=d,m=g-1;_<m;_+=c){const p=Ts(this,t,Bi,l,_,_+1);p&&e.push(p)}if(this.isLineLoop){const _=Ts(this,t,Bi,l,g-1,d);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ts(i,t,e,n,s,r){const o=i.geometry.attributes.position;if(qs.fromBufferAttribute(o,s),Ys.fromBufferAttribute(o,r),e.distanceSqToSegment(qs,Ys,Pr,rl)>n)return;Pr.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Pr);if(!(l<t.near||l>t.far))return{distance:l,point:rl.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const ol=new R,al=new R;class ic extends Ki{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)ol.fromBufferAttribute(e,s),al.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ol.distanceTo(al);t.setAttribute("lineDistance",new Qt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class $m extends Ki{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class sc extends Kn{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Rt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const ll=new ae,bo=new Do,Es=new Ji,As=new R;class Km extends ye{constructor(t=new de,e=new sc){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Es.copy(n.boundingSphere),Es.applyMatrix4(s),Es.radius+=r,t.ray.intersectsSphere(Es)===!1)return;ll.copy(s).invert(),bo.copy(t.ray).applyMatrix4(ll);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){const f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let g=f,_=d;g<_;g++){const m=c.getX(g);As.fromBufferAttribute(u,m),cl(As,m,l,s,t,e,this)}}else{const f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let g=f,_=d;g<_;g++)As.fromBufferAttribute(u,g),cl(As,g,l,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function cl(i,t,e,n,s,r,o){const a=bo.distanceSqToPoint(i);if(a<e){const l=new R;bo.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class Ee extends Fe{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ln{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new lt:new R);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new R,s=[],r=[],o=[],a=new R,l=new ae;for(let d=0;d<=t;d++){const g=d/t;s[d]=this.getTangentAt(g,new R)}r[0]=new R,o[0]=new R;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(Ae(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(Ae(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],d*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Bo extends ln{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new lt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Zm extends Bo{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function ko(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const Cs=new R,Lr=new ko,Ir=new ko,Dr=new ko;class jm extends ln{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new R){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Cs.subVectors(s[0],s[1]).add(s[0]),c=Cs);const u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Cs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Cs),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),d),_=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),Lr.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,_,m),Ir.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,_,m),Dr.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(Lr.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ir.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Dr.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Lr.calc(l),Ir.calc(l),Dr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new R().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function hl(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function Jm(i,t){const e=1-i;return e*e*t}function Qm(i,t){return 2*(1-i)*i*t}function t0(i,t){return i*i*t}function Wi(i,t,e,n){return Jm(i,t)+Qm(i,e)+t0(i,n)}function e0(i,t){const e=1-i;return e*e*e*t}function n0(i,t){const e=1-i;return 3*e*e*i*t}function i0(i,t){return 3*(1-i)*i*i*t}function s0(i,t){return i*i*i*t}function Xi(i,t,e,n,s){return e0(i,t)+n0(i,e)+i0(i,n)+s0(i,s)}class rc extends ln{constructor(t=new lt,e=new lt,n=new lt,s=new lt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new lt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Xi(t,s.x,r.x,o.x,a.x),Xi(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class r0 extends ln{constructor(t=new R,e=new R,n=new R,s=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new R){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Xi(t,s.x,r.x,o.x,a.x),Xi(t,s.y,r.y,o.y,a.y),Xi(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class oc extends ln{constructor(t=new lt,e=new lt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new lt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new lt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class o0 extends ln{constructor(t=new R,e=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new R){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new R){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ac extends ln{constructor(t=new lt,e=new lt,n=new lt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new lt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Wi(t,s.x,r.x,o.x),Wi(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class a0 extends ln{constructor(t=new R,e=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new R){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Wi(t,s.x,r.x,o.x),Wi(t,s.y,r.y,o.y),Wi(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class lc extends ln{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new lt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(hl(a,l.x,c.x,h.x,u.x),hl(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new lt().fromArray(s))}return this}}var ul=Object.freeze({__proto__:null,ArcCurve:Zm,CatmullRomCurve3:jm,CubicBezierCurve:rc,CubicBezierCurve3:r0,EllipseCurve:Bo,LineCurve:oc,LineCurve3:o0,QuadraticBezierCurve:ac,QuadraticBezierCurve3:a0,SplineCurve:lc});class l0 extends ln{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ul[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new ul[s.type]().fromJSON(s))}return this}}class c0 extends l0{constructor(t){super(),this.type="Path",this.currentPoint=new lt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new oc(this.currentPoint.clone(),new lt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new ac(this.currentPoint.clone(),new lt(t,e),new lt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new rc(this.currentPoint.clone(),new lt(t,e),new lt(n,s),new lt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new lc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){const c=new Bo(t,e,n,s,r,o,a,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Js extends de{constructor(t=[new lt(0,-.5),new lt(.5,0),new lt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Ae(s,0,Math.PI*2);const r=[],o=[],a=[],l=[],c=[],h=1/e,u=new R,f=new lt,d=new R,g=new R,_=new R;let m=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-m,d.z=p*0,_.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(_.x,_.y,_.z);break;default:m=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=_.x,d.y+=_.y,d.z+=_.z,d.normalize(),l.push(d.x,d.y,d.z),_.copy(g)}for(let v=0;v<=e;v++){const M=n+v*h*s,x=Math.sin(M),I=Math.cos(M);for(let A=0;A<=t.length-1;A++){u.x=t[A].x*x,u.y=t[A].y,u.z=t[A].x*I,o.push(u.x,u.y,u.z),f.x=v/e,f.y=A/(t.length-1),a.push(f.x,f.y);const C=l[3*A+0]*x,P=l[3*A+1],w=l[3*A+0]*I;c.push(C,P,w)}}for(let v=0;v<e;v++)for(let M=0;M<t.length-1;M++){const x=M+v*t.length,I=x,A=x+t.length,C=x+t.length+1,P=x+1;r.push(I,A,P),r.push(C,P,A)}this.setIndex(r),this.setAttribute("position",new Qt(o,3)),this.setAttribute("uv",new Qt(a,2)),this.setAttribute("normal",new Qt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Js(t.points,t.segments,t.phiStart,t.phiLength)}}class mi extends Js{constructor(t=1,e=1,n=4,s=8){const r=new c0;r.absarc(0,-e/2,t,Math.PI*1.5,0),r.absarc(0,e/2,t,0,Math.PI*.5),super(r.getPoints(n),s),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:s}}static fromJSON(t){return new mi(t.radius,t.length,t.capSegments,t.radialSegments)}}class zo extends de{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new R,h=new lt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=n+u/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Qt(o,3)),this.setAttribute("normal",new Qt(a,3)),this.setAttribute("uv",new Qt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zo(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Kt extends de{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],f=[],d=[];let g=0;const _=[],m=n/2;let p=0;v(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Qt(u,3)),this.setAttribute("normal",new Qt(f,3)),this.setAttribute("uv",new Qt(d,2));function v(){const x=new R,I=new R;let A=0;const C=(e-t)/n;for(let P=0;P<=r;P++){const w=[],S=P/r,L=S*(e-t)+t;for(let W=0;W<=s;W++){const U=W/s,N=U*l+a,q=Math.sin(N),O=Math.cos(N);I.x=L*q,I.y=-S*n+m,I.z=L*O,u.push(I.x,I.y,I.z),x.set(q,C,O).normalize(),f.push(x.x,x.y,x.z),d.push(U,1-S),w.push(g++)}_.push(w)}for(let P=0;P<s;P++)for(let w=0;w<r;w++){const S=_[w][P],L=_[w+1][P],W=_[w+1][P+1],U=_[w][P+1];(t>0||w!==0)&&(h.push(S,L,U),A+=3),(e>0||w!==r-1)&&(h.push(L,W,U),A+=3)}c.addGroup(p,A,0),p+=A}function M(x){const I=g,A=new lt,C=new R;let P=0;const w=x===!0?t:e,S=x===!0?1:-1;for(let W=1;W<=s;W++)u.push(0,m*S,0),f.push(0,S,0),d.push(.5,.5),g++;const L=g;for(let W=0;W<=s;W++){const N=W/s*l+a,q=Math.cos(N),O=Math.sin(N);C.x=w*O,C.y=m*S,C.z=w*q,u.push(C.x,C.y,C.z),f.push(0,S,0),A.x=q*.5+.5,A.y=O*.5*S+.5,d.push(A.x,A.y),g++}for(let W=0;W<s;W++){const U=I+W,N=L+W;x===!0?h.push(N,N+1,U):h.push(N+1,N,U),P+=3}c.addGroup(p,P,x===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Kt(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Rs=new R,Ps=new R,Ur=new R,Ls=new Xe;class cc extends de{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const s=Math.pow(10,4),r=Math.cos(_i*e),o=t.getIndex(),a=t.getAttribute("position"),l=o?o.count:a.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),f={},d=[];for(let g=0;g<l;g+=3){o?(c[0]=o.getX(g),c[1]=o.getX(g+1),c[2]=o.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:_,b:m,c:p}=Ls;if(_.fromBufferAttribute(a,c[0]),m.fromBufferAttribute(a,c[1]),p.fromBufferAttribute(a,c[2]),Ls.getNormal(Ur),u[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,u[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,u[2]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let v=0;v<3;v++){const M=(v+1)%3,x=u[v],I=u[M],A=Ls[h[v]],C=Ls[h[M]],P=`${x}_${I}`,w=`${I}_${x}`;w in f&&f[w]?(Ur.dot(f[w].normal)<=r&&(d.push(A.x,A.y,A.z),d.push(C.x,C.y,C.z)),f[w]=null):P in f||(f[P]={index0:c[v],index1:c[M],normal:Ur.clone()})}}for(const g in f)if(f[g]){const{index0:_,index1:m}=f[g];Rs.fromBufferAttribute(a,_),Ps.fromBufferAttribute(a,m),d.push(Rs.x,Rs.y,Rs.z),d.push(Ps.x,Ps.y,Ps.z)}this.setAttribute("position",new Qt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Qs extends de{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],h=[];let u=t;const f=(e-t)/s,d=new R,g=new lt;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){const p=r+m/n*o;d.x=u*Math.cos(p),d.y=u*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/e+1)/2,g.y=(d.y/e+1)/2,h.push(g.x,g.y)}u+=f}for(let _=0;_<s;_++){const m=_*(n+1);for(let p=0;p<n;p++){const v=p+m,M=v,x=v+n+1,I=v+n+2,A=v+1;a.push(M,x,A),a.push(x,I,A)}}this.setIndex(a),this.setAttribute("position",new Qt(l,3)),this.setAttribute("normal",new Qt(c,3)),this.setAttribute("uv",new Qt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qs(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Qe extends de{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new R,f=new R,d=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const v=[],M=p/n;let x=0;p===0&&o===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let I=0;I<=e;I++){const A=I/e;u.x=-t*Math.cos(s+A*r)*Math.sin(o+M*a),u.y=t*Math.cos(o+M*a),u.z=t*Math.sin(s+A*r)*Math.sin(o+M*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),_.push(f.x,f.y,f.z),m.push(A+x,1-M),v.push(c++)}h.push(v)}for(let p=0;p<n;p++)for(let v=0;v<e;v++){const M=h[p][v+1],x=h[p][v],I=h[p+1][v],A=h[p+1][v+1];(p!==0||o>0)&&d.push(M,x,A),(p!==n-1||l<Math.PI)&&d.push(x,I,A)}this.setIndex(d),this.setAttribute("position",new Qt(g,3)),this.setAttribute("normal",new Qt(_,3)),this.setAttribute("uv",new Qt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qe(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ti extends de{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],l=[],c=[],h=new R,u=new R,f=new R;for(let d=0;d<=n;d++)for(let g=0;g<=s;g++){const _=g/s*r,m=d/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(_),u.y=(t+e*Math.cos(m))*Math.sin(_),u.z=e*Math.sin(m),a.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=s;g++){const _=(s+1)*d+g-1,m=(s+1)*(d-1)+g-1,p=(s+1)*(d-1)+g,v=(s+1)*d+g;o.push(_,m,v),o.push(m,p,v)}this.setIndex(o),this.setAttribute("position",new Qt(a,3)),this.setAttribute("normal",new Qt(l,3)),this.setAttribute("uv",new Qt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ti(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ct extends Kn{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kl,this.normalScale=new lt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class qi extends Oo{static get type(){return"LineDashedMaterial"}constructor(t){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class tr extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class h0 extends tr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Fr=new ae,dl=new R,fl=new R;class hc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new lt(512,512),this.map=null,this.mapPass=null,this.matrix=new ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Uo,this._frameExtents=new lt(1,1),this._viewportCount=1,this._viewports=[new ie(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;dl.setFromMatrixPosition(t.matrixWorld),e.position.copy(dl),fl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(fl),e.updateMatrixWorld(),Fr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const pl=new ae,ki=new R,Nr=new R;class u0 extends hc{constructor(){super(new He(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new lt(4,2),this._viewportCount=6,this._viewports=[new ie(2,1,1,1),new ie(0,1,1,1),new ie(3,1,1,1),new ie(1,1,1,1),new ie(3,0,1,1),new ie(1,0,1,1)],this._cubeDirections=[new R(1,0,0),new R(-1,0,0),new R(0,0,1),new R(0,0,-1),new R(0,1,0),new R(0,-1,0)],this._cubeUps=[new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,1,0),new R(0,0,1),new R(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),ki.setFromMatrixPosition(t.matrixWorld),n.position.copy(ki),Nr.copy(n.position),Nr.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Nr),n.updateMatrixWorld(),s.makeTranslation(-ki.x,-ki.y,-ki.z),pl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pl)}}class Le extends tr{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new u0}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class d0 extends hc{constructor(){super(new Fo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class ml extends tr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new d0}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class f0 extends tr{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class p0{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=gl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=gl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function gl(){return performance.now()}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:To}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=To);const uc={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class Qi{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const m0=new Fo(-1,1,1,-1,0,1);class g0 extends de{constructor(){super(),this.setAttribute("position",new Qt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Qt([0,2,0,0,2,0],2))}}const _0=new g0;class dc{constructor(t){this._mesh=new k(_0,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,m0)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class fc extends Qi{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof ge?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Xs.clone(t.uniforms),this.material=new ge({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new dc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class _l extends Qi{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}}class v0 extends Qi{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class x0{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new lt);this._width=n.width,this._height=n.height,e=new en(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Mn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new fc(uc),this.copyPass.material.blending=xn,this.clock=new p0}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let s=0,r=this.passes.length;s<r;s++){const o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){const a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}_l!==void 0&&(o instanceof _l?n=!0:o instanceof v0&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new lt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class M0 extends Qi{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Rt}render(t,e,n){const s=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=s}}const y0={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Rt(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class Ei extends Qi{constructor(t,e,n,s){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new lt(t.x,t.y):new lt(256,256),this.clearColor=new Rt(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new en(r,o,{type:Mn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const f=new en(r,o,{type:Mn});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);const d=new en(r,o,{type:Mn});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}const a=y0;this.highPassUniforms=Xs.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ge({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new lt(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=uc;this.copyUniforms=Xs.clone(h.uniforms),this.blendMaterial=new ge({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:me,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Rt,this.oldClearAlpha=1,this.basic=new ue,this.fsQuad=new dc(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new lt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=Ei.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Ei.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),a=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=o}getSeperableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new ge({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new lt(.5,.5)},direction:{value:new lt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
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
				}`})}getCompositeMaterial(t){return new ge({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}Ei.BlurDirectionX=new lt(1,0);Ei.BlurDirectionY=new lt(0,1);function Ue(i,t={}){const e=new Rt(t.color??13162216),n=t.power??3.1,s=t.strength??.28;return i.onBeforeCompile=r=>{r.uniforms.uRimColor={value:e},r.uniforms.uRimPower={value:n},r.uniforms.uRimStrength={value:s},r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uRimColor;
        uniform float uRimPower;
        uniform float uRimStrength;`).replace("#include <dithering_fragment>",`vec3 rimViewDir = normalize(vViewPosition);
        float rimNdotV = clamp(abs(dot(normalize(normal), rimViewDir)), 0.0, 1.0);
        float rimFactor = pow(1.0 - rimNdotV, uRimPower) * uRimStrength;
        gl_FragColor.rgb += uRimColor * rimFactor;
        #include <dithering_fragment>`)},i.customProgramCacheKey=()=>"cinematic_rim_v1",i}function S0(){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:Yn,uniforms:{uTime:{value:0},uOrigin:{value:new lt(0,0)},uRange:{value:4},uSnapped:{value:0},uIndifferent:{value:0},uOpacity:{value:1},uColorblind:{value:1},uReduceFlash:{value:0}},vertexShader:`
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

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 delta = vWorldPos.xz - uOrigin;
        float dist = length(delta);
        float normDist = clamp(dist / max(uRange, 0.001), 0.0, 1.0);
        float ang = atan(delta.y, delta.x);

        float motionTime = mix(uTime, 0.0, uReduceFlash);
        float breath = 0.95 + 0.05 * sin(motionTime * 2.4 + dist * 0.6);

        // Crisp subtle micro-serrated outer arc boundary (D-015) — clean & taut, not blobby!
        float serration = sin(ang * 56.0 + motionTime * 9.0) * 0.007
                        + sin(ang * 112.0 - motionTime * 11.5) * 0.004;
        float edgeMask = 1.0 - smoothstep(0.935 + serration, 0.998, normDist);

        // Soft drifting spotlight mist texture inside cone
        float haze = 0.86 + 0.14 * valueNoise(vWorldPos.xz * 1.35 - vec2(motionTime * 0.18, motionTime * 0.12));

        // Refined hairline diagonal etching (fine editorial engraving, 100% readable D-015 dual-channel!)
        float diagCoord = (vWorldPos.x - vWorldPos.z) * 32.0 - motionTime * 1.1;
        float fineHatch = smoothstep(0.42, 0.84, 0.5 + 0.5 * sin(diagCoord));
        float hatchMod = mix(1.0, 0.74 + 0.26 * fineHatch, uColorblind);

        // Moody theatre crimson palette (vivid enough even against pale-blue Act 3 Cold Room!)
        vec3 deepCrimson = vec3(0.76, 0.09, 0.14);
        vec3 snapCrimson = vec3(0.96, 0.18, 0.18);
        vec3 coldCrimson = vec3(0.74, 0.14, 0.20);
        vec3 baseColor = mix(deepCrimson, snapCrimson, uSnapped * 0.78);
        baseColor = mix(baseColor, coldCrimson, uIndifferent * 0.65);

        // Soft luminous focal falloff from observer origin outward
        float originHot = exp(-normDist * 2.9) * 0.30;
        float poolFalloff = pow(1.0 - normDist * 0.52, 1.25) * 0.44;
        // Thin crisp etched outer rim so safe cover shadow edges read instantaneously
        float outerRim = smoothstep(0.905 + serration, 0.945 + serration, normDist) * edgeMask * 0.42;
        float hatchEtch = fineHatch * uColorblind * (0.09 + 0.08 * uSnapped);

        float alpha = ((poolFalloff + originHot) * hatchMod * haze + outerRim) * breath * edgeMask * uOpacity;
        vec3 finalColor = baseColor * (0.94 + 0.24 * originHot) + vec3(0.26, 0.04, 0.06) * (hatchEtch + outerRim * 0.9);

        gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.72));
      }
    `})}function w0(){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uTime:{value:0},uSnapped:{value:0},uIndifferent:{value:0},uOpacity:{value:1},uReduceFlash:{value:0}},vertexShader:`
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
      uniform float uReduceFlash;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float motionTime = mix(uTime, 0.0, uReduceFlash);
        float distFade = pow(1.0 - clamp(vUv.y, 0.0, 1.0), 1.18);
        float heightFade = smoothstep(0.02, 0.22, vWorldPos.y) * (1.0 - smoothstep(1.20, 1.95, vWorldPos.y));
        float wispA = noise(vec2(vWorldPos.x * 1.5 + motionTime * 0.14, vWorldPos.z * 1.5 - motionTime * 0.10));
        float wispB = noise(vec2(vWorldPos.y * 2.1 - motionTime * 0.18, (vWorldPos.x + vWorldPos.z) * 1.0));
        float mist = 0.72 + 0.42 * (wispA * 0.6 + wispB * 0.4);
        float rayRib = 0.88 + 0.12 * sin(vUv.x * 24.0 + motionTime * 0.5);

        vec3 baseRed = mix(vec3(0.86, 0.10, 0.16), vec3(1.0, 0.22, 0.18), uSnapped * 0.72);
        vec3 col = mix(baseRed, vec3(0.76, 0.16, 0.24), uIndifferent * 0.65);
        float intensity = mix(0.28, 0.38, uSnapped);
        float alpha = distFade * (0.30 + 0.70 * heightFade) * mist * rayRib * intensity * uOpacity;

        gl_FragColor = vec4(col * alpha, alpha);
      }
    `})}function b0(){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uTime:{value:0},uPower:{value:.8},uCharge:{value:0},uBurst:{value:0},uLeak:{value:0},uStealthed:{value:0},uSputter:{value:0},uColorblind:{value:1}},vertexShader:`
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

        float candleFlicker = 0.96 + 0.04 * sin(uTime * 2.1) + 0.014 * sin(uTime * 5.7);
        float coreRadius = mix(0.11, 0.44, uPower) * candleFlicker;

        // Soft velvety amber floor illumination pool (restrained brightness -> never clips to white!)
        float warmPool = exp(-pow(r / max(coreRadius, 0.05), 1.9)) * (0.12 + 0.24 * uPower);
        float softHalo = exp(-pow(r / max(coreRadius * 1.75, 0.14), 2.1)) * (0.05 + 0.12 * uPower);
        float emberRim = exp(-pow((r - coreRadius * 0.92) / 0.020, 2.0)) * (0.04 + 0.10 * uPower);
        float baseGlow = (warmPool + softHalo + emberRim) * mix(1.0, 0.10, uStealthed);

        // Delicate concentric candlelight ripples (D-015 colorblind dual-channel)
        float ringFreq = mix(18.0, 25.0, uCharge);
        float ringWave = 0.5 + 0.5 * sin(r * ringFreq - uTime * (1.7 + uCharge * 4.0));
        float rings = smoothstep(0.78, 0.98, ringWave) * pow(1.0 - r, 1.2)
                    * (0.05 * uPower * (1.0 - uStealthed) + uCharge * 0.30);

        // Expanding warm charge wave front (reaches exact LIGHT_BURST_RADIUS at r = 0.95)
        float chargeR = mix(0.14, 0.95, uCharge);
        float chargeWave = exp(-pow((r - chargeR) / 0.022, 2.0)) * step(0.02, uCharge) * 0.48;
        float chargeWash = exp(-pow((r - chargeR * 0.84) / 0.20, 2.0)) * step(0.02, uCharge) * 0.13 * uCharge;

        // Subtle dotted reach boundary at r=0.95 while charging
        float ang = atan(p.y, p.x);
        float reachDots = smoothstep(0.48, 0.84, 0.5 + 0.5 * sin(ang * 32.0));
        float reachPreview = exp(-pow((r - 0.95) / 0.011, 2.0)) * reachDots * step(0.03, uCharge) * 0.24;

        // Breakthrough warm light ripple
        float burstR = mix(0.10, 0.98, 1.0 - uBurst);
        float burstWave = exp(-pow((r - burstR) / 0.050, 2.0)) * uBurst * 0.72;

        // TA involuntary tender micro-leak ripple (D-008)
        float leakR = mix(0.10, 0.66, 1.0 - uLeak);
        float leakWave = exp(-pow((r - leakR) / 0.036, 2.0)) * uLeak * 0.52;

        float sputterJitter = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 52.0));

        float total = (baseGlow + rings * mix(0.45, 1.0, uColorblind) + chargeWave + chargeWash + reachPreview + burstWave + leakWave) * sputterJitter;
        vec3 warmHoney = vec3(0.98, 0.80, 0.48);
        vec3 deepAmber = vec3(0.86, 0.48, 0.16);
        vec3 col = mix(warmHoney, deepAmber, clamp(r * 1.15, 0.0, 1.0));

        float mask = 1.0 - smoothstep(0.92, 1.0, r);
        gl_FragColor = vec4(col * total, clamp(total * mask, 0.0, 0.68));
      }
    `})}function T0(){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uTime:{value:0},uCharge:{value:0},uGazeCount:{value:0},uExposure:{value:0},uStealthed:{value:0},uStealthDeflect:{value:0},uSputter:{value:0}},vertexShader:`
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

        // 1. Hairline Warm Amber Light Charge Progress Arc
        if (uCharge > 0.015) {
          float jitter = uGazeCount >= 1.5
            ? sin(ang * 24.0 + uTime * 38.0) * 0.022
            : uGazeCount >= 0.5
              ? sin(ang * 14.0 + uTime * 20.0) * 0.010
              : 0.0;
          float trackBand = exp(-pow((r - 0.72) / 0.014, 2.0));
          float fillMask = step(normAng, uCharge);
          float leadSpark = exp(-pow(abs(normAng - uCharge) / 0.022, 2.0)) * exp(-pow((r - 0.72) / 0.036, 2.0));

          vec3 cleanAmber = vec3(0.98, 0.80, 0.46);
          vec3 gritAmber  = vec3(0.96, 0.50, 0.18);
          vec3 lockRed    = vec3(0.94, 0.15, 0.18);
          vec3 arcCol = uGazeCount >= 1.5 ? lockRed : (uGazeCount >= 0.5 ? gritAmber : cleanAmber);

          float sputterMod = 1.0 - uSputter * (0.48 + 0.48 * sin(uTime * 52.0));
          float arcBand = exp(-pow((r - (0.72 + jitter)) / 0.022, 2.0));

          outCol += arcCol * (trackBand * 0.12 + arcBand * fillMask * 0.66 + leadSpark * 0.82) * sputterMod;
          outAlpha += (trackBand * 0.12 + arcBand * fillMask * 0.62 + leadSpark * 0.76) * sputterMod;
        }

        // 2. Unstealthed Red Exposure Pressure Ring
        if (uExposure > 0.02 && uStealthed < 0.5) {
          float targetR = mix(0.88, 0.42, uExposure);
          float teeth = sin(ang * 28.0 - uTime * 15.0) * 0.015 * uExposure;
          float ring = exp(-pow((r - (targetR + teeth)) / 0.024, 2.0));
          vec3 dangerCol = vec3(0.94, 0.14, 0.18);
          float pulse = 0.78 + 0.22 * sin(uTime * 16.0);
          outCol += dangerCol * ring * (0.32 + 0.54 * uExposure) * pulse;
          outAlpha += ring * (0.30 + 0.52 * uExposure) * pulse;
        }

        // 3. Hushed Silver-Ash Stealth Cocoon Contour
        if (uStealthed > 0.05) {
          float dash = smoothstep(0.32, 0.72, 0.5 + 0.5 * sin(ang * 14.0 + uTime * 1.4));
          float cloakR = 0.55 + 0.010 * sin(uTime * 2.2);
          float cloakRing = exp(-pow((r - cloakR) / 0.018, 2.0)) * (0.30 + 0.70 * dash);
          float deflectWave = exp(-pow((r - (0.63 + 0.12 * sin(uTime * 11.0))) / 0.032, 2.0)) * uStealthDeflect;
          vec3 ashShield = vec3(0.68, 0.76, 0.86);
          vec3 deflectCol = vec3(0.88, 0.94, 1.0);
          outCol += (ashShield * cloakRing * 0.34 + deflectCol * deflectWave * 0.72) * uStealthed;
          outAlpha += (cloakRing * 0.30 + deflectWave * 0.62) * uStealthed;
        }

        if (outAlpha < 0.004) discard;
        gl_FragColor = vec4(outCol, clamp(outAlpha, 0.0, 0.76));
      }
    `})}function E0(){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uBurst:{value:0}},vertexShader:`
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
        float mainRing = exp(-pow((r - waveR) / 0.048, 2.0));
        float innerGlow = exp(-pow((r - waveR * 0.82) / 0.15, 2.0)) * 0.24;
        float fade = pow(uBurst, 0.78) * (1.0 - smoothstep(0.88, 1.0, r));

        vec3 col = mix(vec3(1.0, 0.88, 0.62), vec3(0.92, 0.56, 0.22), r);
        float a = (mainRing + innerGlow) * fade * 0.80;
        gl_FragColor = vec4(col * a, a);
      }
    `})}function $s(i,t=.28){const e=new Rt(i);return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uColor:{value:e},uOpacity:{value:t},uTime:{value:0}},vertexShader:`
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

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 19.19);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float sideFade = smoothstep(0.0, 0.30, vUv.x) * (1.0 - smoothstep(0.70, 1.0, vUv.x));
        float lenFade = smoothstep(1.0, 0.80, vUv.y) * pow(vUv.y, 1.25);
        float paneRays = 0.80 + 0.20 * smoothstep(0.15, 0.85, sin(vUv.x * 9.4247));
        float dust = 0.80 + 0.32 * noise(vec2(vUv.x * 4.2 + uTime * 0.06, vUv.y * 4.8 - uTime * 0.09));
        float a = sideFade * lenFade * paneRays * dust * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `})}function pc(i=16760412,t=.42){return new ge({transparent:!0,depthWrite:!1,side:fe,blending:me,uniforms:{uColor:{value:new Rt(i)},uOpacity:{value:t},uTime:{value:0}},vertexShader:`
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
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float core = exp(-r * r * 6.5);
        float halo = exp(-r * r * 2.1) * 0.42;
        float breathe = 0.94 + 0.06 * sin(uTime * 2.6);
        float a = (core + halo) * (1.0 - smoothstep(0.76, 1.0, r)) * breathe * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `})}const A0={uniforms:{tDiffuse:{value:null},uTime:{value:0},uRedVignette:{value:0},uChargeTension:{value:0},uStealthTint:{value:0},uColdGrade:{value:0},uHapticPulse:{value:0},uFadeBlack:{value:0},uGrainStrength:{value:.02}},vertexShader:`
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

      // Selective Semantic Color Preservation:
      // Architecture lives in poetic cool silver-slate monochrome,
      // while Crimson Gaze, Warm Candlelight Amber, and Cool-Frost Request Box carry pure emotional hue!
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      float redness = max(0.0, col.r - max(col.g, col.b) * 1.15);
      float warmth  = max(0.0, min(col.r, col.g * 1.12) - col.b * 1.08);
      float coolBox = max(0.0, col.b - col.r * 1.08);
      float semanticKeep = clamp(redness * 3.6 + warmth * 2.9 + coolBox * 1.25, 0.0, 1.0);

      // Airy Silver-Gelatin Tonal Curve (INSIDE look):
      // Lift dark shadows slightly & open midtones so wood grain, terrazzo, desks & silhouettes breathe!
      float liftedLuma = pow(clamp(luma, 0.0, 1.0), 0.90) * 0.95 + 0.036;
      vec3 shadowColor = vec3(0.085, 0.105, 0.138); // cool airy charcoal-slate, NEVER dead black
      vec3 midColor    = vec3(0.91, 0.95, 1.02);    // cool overcast silver
      vec3 hiColor     = vec3(0.99, 0.99, 0.98);
      vec3 mono = mix(shadowColor, vec3(liftedLuma) * midColor, smoothstep(0.03, 0.52, liftedLuma));
      mono = mix(mono, vec3(liftedLuma) * hiColor, smoothstep(0.58, 1.0, liftedLuma));

      // Lock architectural unity while keeping 100% pure emotional warmth/crimson
      col = mix(mono, col, mix(0.24, 1.0, semanticKeep));

      // Underwater hushed indigo-slate immersion during Stealth
      float sLuma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 underwater = vec3(sLuma * 0.78, sLuma * 0.86, sLuma * 0.98) + vec3(0.016, 0.025, 0.042);
      col = mix(col, underwater, uStealthTint * 0.66);

      // Act 3 Cold Room: restrained pale slate-ice clinical atmosphere (never overexposed white!)
      vec3 coldCol = mix(vec3(luma * 0.92), col, max(0.52, semanticKeep)) * vec3(0.88, 0.94, 1.03);
      col = mix(col, coldCol, uColdGrade * (1.0 - semanticKeep * 0.78) * 0.72);

      // Subtle optical cinema framing vignette (tightens softly into stealth cocoon)
      vec2 centered = vUv - 0.5;
      float dist = length(centered * vec2(1.04, 1.0)) * 1.414;
      float softVig = smoothstep(0.64, 1.42, dist);
      vec3 vigTarget = mix(vec3(0.048, 0.060, 0.082), vec3(0.56, 0.64, 0.74), uColdGrade * 0.75);
      col = mix(col, col * 0.62 + vigTarget * 0.14, softVig * (0.28 + uStealthTint * 0.24));

      // Subtle psychological crimson periphery when charging Light
      float chargeEdge = smoothstep(0.56, 1.28, dist) * uChargeTension;
      col = mix(col, vec3(0.32, 0.04, 0.06), clamp(chargeEdge * 0.34, 0.0, 0.30));

      // Breathing oppressive crimson vignette when caught in red gaze
      float breath = 0.88 + 0.12 * sin(uTime * 5.2);
      float redEdge = smoothstep(0.44, 1.18, dist) * uRedVignette * breath;
      col = mix(col, vec3(0.52, 0.05, 0.08), clamp(redEdge * 0.56, 0.0, 0.52));

      // Accessibility corner haptic pulse (non-spoiler warm ivory glow)
      if (uHapticPulse > 0.001) {
        float corner = smoothstep(0.78, 1.18, dist) * uHapticPulse * 0.24;
        col += vec3(0.96, 0.88, 0.70) * corner;
      }

      // Fine organic 35mm silver-halide film grain
      float grain = (rand(vUv * vec2(960.0, 540.0) + fract(uTime * 0.83)) - 0.5) * uGrainStrength;
      col += grain;

      // Fade to absolute black (transitions / epilogue crisp 'ka' cut)
      col *= (1.0 - clamp(uFadeBlack, 0.0, 1.0));

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `};function C0(){const i=document.createElement("canvas");i.width=512,i.height=512;const t=i.getContext("2d"),e=document.createElement("canvas");e.width=512,e.height=512;const n=e.getContext("2d");if(t&&n){t.fillStyle="#566172",t.fillRect(0,0,512,512),n.fillStyle="#6c6c6c",n.fillRect(0,0,512,512);for(let D=0;D<42;D++){const z=Math.random()*512,J=Math.random()*512,tt=45+Math.random()*110,X=Math.random()>.5?"rgba(116, 128, 146, 0.16)":"rgba(42, 48, 60, 0.18)",j=t.createRadialGradient(z,J,4,z,J,tt);j.addColorStop(0,X),j.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=j,t.fillRect(z-tt,J-tt,tt*2,tt*2);const nt=n.createRadialGradient(z,J,4,z,J,tt),rt=Math.random()>.45?"rgba(54, 54, 54, 0.45)":"rgba(166, 166, 166, 0.36)";nt.addColorStop(0,rt),nt.addColorStop(1,"rgba(110,110,110,0)"),n.fillStyle=nt,n.fillRect(z-tt,J-tt,tt*2,tt*2)}for(let D=0;D<12e3;D++){const z=64+Math.floor(Math.random()*68);t.fillStyle=`rgba(${z}, ${z+4}, ${z+10}, 0.24)`;const J=Math.random()>.85?3:1.5;t.fillRect(Math.random()*512,Math.random()*512,J,J)}t.strokeStyle="rgba(28, 34, 44, 0.48)",t.lineWidth=1.25,n.strokeStyle="rgba(210, 210, 210, 0.85)",n.lineWidth=2;for(let D=0;D<=512;D+=128)t.beginPath(),t.moveTo(D,0),t.lineTo(D,512),t.stroke(),t.beginPath(),t.moveTo(0,D),t.lineTo(512,D),t.stroke(),n.beginPath(),n.moveTo(D,0),n.lineTo(D,512),n.stroke(),n.beginPath(),n.moveTo(0,D),n.lineTo(512,D),n.stroke()}const s=new Ee(i);s.wrapS=Te,s.wrapT=Te,s.colorSpace=se;const r=new Ee(e);r.wrapS=Te,r.wrapT=Te;const o=document.createElement("canvas");o.width=512,o.height=512;const a=o.getContext("2d"),l=document.createElement("canvas");l.width=512,l.height=512;const c=l.getContext("2d");if(a&&c){a.fillStyle="#5c6576",a.fillRect(0,0,512,512),c.fillStyle="#848484",c.fillRect(0,0,512,512);const D=64;for(let z=0;z<8;z++){const J=z*D,tt=82+z*17%22;a.fillStyle=`rgb(${tt}, ${tt+6}, ${tt+14})`,a.fillRect(0,J,512,D);const X=96+z*29%48;c.fillStyle=`rgb(${X}, ${X}, ${X})`,c.fillRect(0,J,512,D);const j=(z*173+90)%460+24;a.fillStyle="rgba(26, 31, 40, 0.56)",a.fillRect(j,J,1.5,D),a.fillStyle=`rgba(${tt+12}, ${tt+15}, ${tt+20}, 0.24)`,a.fillRect(j+2,J,512-j,D)}for(let z=0;z<650;z++){const J=Math.random()*512,tt=64+Math.floor(Math.random()*52);a.fillStyle=`rgba(${tt}, ${tt+4}, ${tt+10}, 0.22)`,a.fillRect(0,J,512,1+Math.random()*1.8)}a.strokeStyle="rgba(24, 29, 38, 0.56)",a.lineWidth=1.4,c.strokeStyle="rgba(212, 212, 212, 0.9)",c.lineWidth=2;for(let z=0;z<=512;z+=D)a.beginPath(),a.moveTo(0,z),a.lineTo(512,z),a.stroke(),c.beginPath(),c.moveTo(0,z),c.lineTo(512,z),c.stroke()}const h=new Ee(o);h.wrapS=Te,h.wrapT=Te,h.colorSpace=se;const u=new Ee(l);u.wrapS=Te,u.wrapT=Te;const f=document.createElement("canvas");f.width=512,f.height=512;const d=f.getContext("2d");if(d){const D=d.createLinearGradient(0,0,0,512);D.addColorStop(0,"#4f5869"),D.addColorStop(.55,"#3b4352"),D.addColorStop(1,"#2a303c"),d.fillStyle=D,d.fillRect(0,0,512,512);for(let z=0;z<1200;z++){const J=Math.random()*512,tt=50+Math.floor(Math.random()*44);d.fillStyle=`rgba(${tt}, ${tt+4}, ${tt+10}, 0.24)`,d.fillRect(J,Math.random()*512,1.4,20+Math.random()*56)}}const g=new Ee(f);g.wrapS=Te,g.wrapT=Te,g.colorSpace=se;const _=document.createElement("canvas");_.width=512,_.height=256;const m=_.getContext("2d");if(m){const D=m.createLinearGradient(0,0,0,256);D.addColorStop(0,"#5a6b82"),D.addColorStop(.32,"#96a9c0"),D.addColorStop(.64,"#cfdbe9"),D.addColorStop(.84,"#e3ebf5"),D.addColorStop(1,"#9eb0c4"),m.fillStyle=D,m.fillRect(0,0,512,256);for(let tt=0;tt<14;tt++){const X=20+tt*11,j=m.createLinearGradient(0,X-8,0,X+12);j.addColorStop(0,"rgba(225, 235, 248, 0.0)"),j.addColorStop(.5,tt%2===0?"rgba(235, 242, 252, 0.14)":"rgba(92, 108, 130, 0.10)"),j.addColorStop(1,"rgba(225, 235, 248, 0.0)"),m.fillStyle=j,m.fillRect(0,X-8,512,20)}const z=m.createLinearGradient(0,178,0,256);z.addColorStop(0,"rgba(82, 95, 114, 0.24)"),z.addColorStop(.55,"rgba(66, 78, 96, 0.34)"),z.addColorStop(1,"rgba(54, 65, 82, 0.48)"),m.fillStyle=z,m.beginPath(),m.moveTo(0,256),m.lineTo(0,198),m.lineTo(68,198),m.lineTo(68,182),m.lineTo(154,182),m.lineTo(154,204),m.lineTo(242,204),m.lineTo(242,176),m.lineTo(348,176),m.lineTo(348,196),m.lineTo(445,196),m.lineTo(445,186),m.lineTo(512,186),m.lineTo(512,256),m.closePath(),m.fill();const J=m.createLinearGradient(0,165,0,256);J.addColorStop(0,"rgba(218, 228, 240, 0.0)"),J.addColorStop(.52,"rgba(218, 228, 240, 0.36)"),J.addColorStop(1,"rgba(182, 196, 214, 0.42)"),m.fillStyle=J,m.fillRect(0,165,512,91)}const p=new Ee(_);p.colorSpace=se;const v=document.createElement("canvas");v.width=512,v.height=512;const M=v.getContext("2d"),x=document.createElement("canvas");x.width=512,x.height=512;const I=x.getContext("2d");if(M&&I){M.fillStyle="#a4b5c8",M.fillRect(0,0,512,512),I.fillStyle="#686868",I.fillRect(0,0,512,512);for(let D=0;D<6e3;D++){const z=152+Math.floor(Math.random()*28);M.fillStyle=`rgba(${z}, ${z+8}, ${z+18}, 0.24)`,M.fillRect(Math.random()*512,Math.random()*512,2,2)}M.strokeStyle="rgba(84, 102, 122, 0.42)",M.lineWidth=1.6,I.strokeStyle="rgba(195, 195, 195, 0.85)",I.lineWidth=2;for(let D=0;D<=512;D+=128)M.beginPath(),M.moveTo(D,0),M.lineTo(D,512),M.stroke(),M.beginPath(),M.moveTo(0,D),M.lineTo(512,D),M.stroke(),I.beginPath(),I.moveTo(D,0),I.lineTo(D,512),I.stroke(),I.beginPath(),I.moveTo(0,D),I.lineTo(512,D),I.stroke()}const A=new Ee(v);A.wrapS=Te,A.wrapT=Te,A.colorSpace=se;const C=new Ee(x);C.wrapS=Te,C.wrapT=Te;const P=document.createElement("canvas");P.width=512,P.height=256;const w=P.getContext("2d");if(w){w.fillStyle="#242b35",w.fillRect(0,0,512,256);for(let D=0;D<48;D++){const z=36+Math.random()*440,J=30+Math.random()*195,tt=w.createRadialGradient(z,J,4,z,J,42+Math.random()*52);tt.addColorStop(0,"rgba(222, 232, 244, 0.085)"),tt.addColorStop(1,"rgba(222, 232, 244, 0)"),w.fillStyle=tt,w.fillRect(z-96,J-96,192,192)}w.strokeStyle="rgba(232, 238, 248, 0.44)",w.lineWidth=1.6;for(let D=0;D<4;D++){let z=48;const J=56+D*40;for(w.beginPath(),w.moveTo(z,J);z<310+D%2*110;)z+=10+Math.random()*18,w.lineTo(z,J+(Math.random()-.5)*6);w.stroke()}w.strokeStyle="rgba(222, 230, 242, 0.34)",w.strokeRect(365,58,92,66),w.beginPath(),w.moveTo(365,124),w.lineTo(457,58),w.stroke()}const S=new Ee(P);S.colorSpace=se;const L=document.createElement("canvas");L.width=256,L.height=256;const W=L.getContext("2d");if(W){const D=W.createLinearGradient(0,0,0,256);D.addColorStop(0,"#96a1b2"),D.addColorStop(.55,"#808b9d"),D.addColorStop(1,"#626d7f"),W.fillStyle=D,W.fillRect(0,0,256,256);for(let z=0;z<6500;z++){const J=98+Math.floor(Math.random()*44);W.fillStyle=`rgba(${J}, ${J+4}, ${J+10}, 0.18)`,W.fillRect(Math.random()*256,Math.random()*256,2,2)}}const U=new Ee(L);U.wrapS=Te,U.wrapT=Dn,U.colorSpace=se;const N=document.createElement("canvas");N.width=128,N.height=128;const q=N.getContext("2d");if(q){const D=q.createRadialGradient(64,64,14,64,64,62);D.addColorStop(0,"rgba(6, 8, 12, 0.72)"),D.addColorStop(.55,"rgba(6, 8, 12, 0.34)"),D.addColorStop(.84,"rgba(6, 8, 12, 0.08)"),D.addColorStop(1,"rgba(6, 8, 12, 0.0)"),q.fillStyle=D,q.fillRect(0,0,128,128)}const O=new Ee(N);O.colorSpace=se;const K=document.createElement("canvas");K.width=64,K.height=64;const T=K.getContext("2d");if(T){const D=T.createRadialGradient(32,32,1,32,32,30);D.addColorStop(0,"rgba(244, 248, 255, 0.92)"),D.addColorStop(.35,"rgba(216, 226, 240, 0.42)"),D.addColorStop(.75,"rgba(196, 208, 224, 0.10)"),D.addColorStop(1,"rgba(196, 208, 224, 0.0)"),T.fillStyle=D,T.fillRect(0,0,64,64)}const F=new Ee(K);return F.colorSpace=se,{mistVista:p,terrazzoFloor:s,terrazzoRoughness:r,woodPlanks:h,woodRoughness:u,monolithSlate:g,coldTileFloor:A,coldRoughness:C,chalkboard:S,plasterWall:U,softAO:O,bokehDust:F}}function Go(){const i=document.createElement("canvas");i.width=256,i.height=128;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(0,0,0,128);n.addColorStop(0,"rgba(255, 226, 156, 0.94)"),n.addColorStop(.28,"rgba(255, 204, 118, 0.44)"),n.addColorStop(.7,"rgba(255, 184, 92, 0.10)"),n.addColorStop(1,"rgba(255, 184, 92, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,128),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,256,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.18,"rgba(0,0,0,1)"),s.addColorStop(.82,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,128)}const e=new Ee(i);return e.colorSpace=se,e}function mc(){const i=document.createElement("canvas");i.width=256,i.height=256;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(0,0,256,0);n.addColorStop(0,"rgba(218, 230, 246, 0.42)"),n.addColorStop(.45,"rgba(196, 210, 230, 0.20)"),n.addColorStop(.85,"rgba(176, 192, 214, 0.04)"),n.addColorStop(1,"rgba(176, 192, 214, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,256),t.globalCompositeOperation="destination-out",t.fillStyle="rgba(0, 0, 0, 0.64)",t.fillRect(0,120,256,12),t.fillRect(102,0,11,256),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,0,256);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.14,"rgba(0,0,0,1)"),s.addColorStop(.86,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,256)}const e=new Ee(i);return e.colorSpace=se,e}function R0(){const i=document.createElement("canvas");i.width=256,i.height=128;const t=i.getContext("2d");if(t){const n=t.createLinearGradient(256,0,0,0);n.addColorStop(0,"rgba(255, 224, 148, 0.96)"),n.addColorStop(.32,"rgba(255, 206, 118, 0.50)"),n.addColorStop(.72,"rgba(255, 188, 96, 0.15)"),n.addColorStop(1,"rgba(255, 188, 96, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,128),t.globalCompositeOperation="destination-in";const s=t.createLinearGradient(0,0,0,128);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.2,"rgba(0,0,0,1)"),s.addColorStop(.8,"rgba(0,0,0,1)"),s.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=s,t.fillRect(0,0,256,128)}const e=new Ee(i);return e.colorSpace=se,e}function qe(i,t,e,n,s,r,o=.65){const a=new k(new Wt(s,r),new ue({map:t,transparent:!0,opacity:o,depthWrite:!1}));a.rotation.x=-Math.PI/2,a.position.set(e,.008,n),i.add(a)}function P0(i,t){const e=new Wt(i,t,10,6),n=e.getAttribute("position");for(let s=0;s<n.count;s++){const r=n.getX(s),o=n.getY(s),a=(t*.5-o)/t,l=Math.sin(r*16)*(.025+a*.045),c=Math.sin(a*Math.PI)*.08;n.setZ(s,l+c)}return e.computeVertexNormals(),e}function L0(i,t,e){const n=new ee,s=1/t,r=i.coldTint>.6,o=i.actId==="act2",a=[],l=[],c=[],h=[],u=(i.bounds.w+340)*s,f=(i.bounds.h+340)*s,d=!r&&(i.actId==="act1a"||o),g=r?e.coldTileFloor:d?e.woodPlanks:e.terrazzoFloor,_=r?e.coldRoughness:d?e.woodRoughness:e.terrazzoRoughness,m=g.clone();m.needsUpdate=!0,m.repeat.set(Math.max(3,u/2.8),Math.max(3,f/2.8));const p=_.clone();p.needsUpdate=!0,p.repeat.copy(m.repeat);const v=new Wt(u,f);v.rotateX(-Math.PI/2);const M=new Ct({map:m,roughnessMap:p,color:r?12767970:12503256,roughness:r?.62:.66,metalness:r?.06:.12,envMapIntensity:r?.46:.82}),x=new k(v,M);x.position.set((i.bounds.x+i.bounds.w/2)*s,0,(i.bounds.y+i.bounds.h/2)*s),x.receiveShadow=!0,n.add(x);const I=new Ct({map:r?null:e.plasterWall,color:r?11846870:8819364,roughness:r?.62:.8,metalness:.04,envMapIntensity:r?.42:.6}),A=Ue(new Ct({color:r?10137282:5002854,roughness:.56,metalness:.16,envMapIntensity:.72}),{color:12768490,power:3.1,strength:r?.08:.24}),C=Ue(new Ct({map:e.woodPlanks,color:r?12899556:9411245,roughness:.58,metalness:.06,envMapIntensity:.68}),{color:13031148,power:3.2,strength:r?.08:.22}),P=Ue(new Ct({color:r?7307670:2370358,roughness:.44,metalness:.42,envMapIntensity:.82}),{color:12110562,power:3,strength:.2}),w=new Ct({color:r?13820142:9148587,roughness:.46,metalness:.18,envMapIntensity:.82});for(const T of i.props){const F=T.id.endsWith("_south")&&i.actId!=="act3_cold";T.kind==="window_wall"&&!r?I0(T,s,n,I,A,P,e.mistVista,e.softAO,a,l,i.actId==="act4b"?13820146:14411766,i.actId==="act1a"?.34:i.actId==="act4b"?.28:.3):D0(T,s,n,{wallMat:I,trimMat:A,coverEdgeMat:w,woodMat:C,darkMetalMat:P,aoTex:e.softAO,isCold:r,isParty:o,cutawayHeight:F?.2:void 0})}if(i.actId==="act1a"||i.actId==="act1b"){const T=(i.bounds.y+4)*s,F=new k(new at(5.3,1.62,.14),P);F.position.set(0,2.02,T),F.castShadow=!0,n.add(F);const D=new k(new Wt(5.02,1.38),new Ct({map:e.chalkboard,roughness:.86}));D.position.set(0,2.02,T+.08),n.add(D);const z=new k(new at(5.04,.06,.2),A);z.position.set(0,1.24,T+.13),n.add(z);const J=new k(new Kt(.012,.012,.11,6),new Ct({color:15133940,roughness:.9}));J.rotation.z=Math.PI/2,J.position.set(-.8,1.285,T+.16);const tt=new k(new at(.18,.045,.06),new Ct({color:3685962,roughness:.85}));tt.position.set(1.1,1.29,T+.16),n.add(J,tt);const X=new k(new Kt(.22,.22,.05,24),P);X.rotation.x=Math.PI/2,X.position.set(0,3.12,T+.04);const j=new k(new zo(.19,24),new Ct({color:13292511,roughness:.6}));j.position.set(0,3.12,T+.07),n.add(X,j);const nt=new Le(13163248,1.5,16,1.5);nt.position.set(-3.2,2.8,.4),n.add(nt);const rt=new Ct({color:13621219,roughness:.84}),_t=new Ct({color:4542045,roughness:.78});for(const vt of i.props)if(vt.kind==="desk"||vt.kind==="bench"){const St=(vt.rect.x+vt.rect.w*.36)*s,It=(vt.rect.y+vt.rect.h*.48)*s,Dt=new k(new at(.26,.022,.2),rt);if(Dt.position.set(St,vt.height+.012,It),Dt.rotation.y=St*1.9%.45-.22,n.add(Dt),Math.abs(St)>1.2){const Vt=new k(new at(.24,.045,.18),_t);Vt.position.set(St+.42,vt.height+.024,It-.05),Vt.rotation.y=.14,n.add(Vt)}}}if(o){const T=new Ct({color:16052196,emissive:new Rt(14341320),emissiveIntensity:1.55,roughness:.2}),F=new Oo({color:2501688}),D=new Ct({color:1711654,roughness:.6}),z=[[new R(-7.6,3.65,-5.1),new R(7.6,3.65,-4.5)],[new R(-7.6,3.72,-2.2),new R(7.6,3.72,-1.7)],[new R(-7.6,3.68,1.1),new R(7.6,3.68,1.6)]];for(const[_t,vt]of z){const St=[];for(let It=0;It<=16;It++){const Dt=It/16,Vt=new R().lerpVectors(_t,vt,Dt);if(Vt.y-=Math.sin(Dt*Math.PI)*.44,St.push(Vt),It>1&&It<15&&It%2===0){const G=new k(new Kt(.016,.02,.045,6),D);G.position.copy(Vt).add(new R(0,-.025,0));const xe=new k(new Qe(.036,8,8),T);xe.position.copy(Vt).add(new R(0,-.068,0)),n.add(G,xe)}}n.add(new Ki(new de().setFromPoints(St),F))}const J=new k(new Kt(.14,.16,.025,16),P);J.position.set(.45,.015,-3.55);const tt=new k(new Kt(.012,.014,1.48,8),P);tt.position.set(.45,.75,-3.55);const X=new k(new Qe(.036,10,8),w);X.position.set(.39,1.5,-3.48),n.add(J,tt,X);const j=new Le(14082802,2.2,12.5,1.5);j.position.set(0,3.6,-2.9),n.add(j);const nt=new Le(10465996,1.45,16,1.45);nt.position.set(.5,3.3,1.4),n.add(nt);const rt=new Le(12374766,1.15,8.5,1.6);rt.position.set(-5.8,2.5,-2.5),n.add(rt)}if(i.actId==="act3"){const T=Ue(new Ct({color:3554892,roughness:.54,metalness:.3}),{color:12110818,power:3,strength:.25}),F=new Ct({color:1448482,roughness:.85});for(let nt=0;nt<6;nt++){const rt=-8.6+nt*.82,_t=new k(new at(.76,1.94,.44),T);_t.position.set(rt,.97,-3.2),_t.castShadow=!0,_t.receiveShadow=!0,n.add(_t);for(let St=0;St<3;St++){const It=new k(new at(.42,.022,.02),F);It.position.set(rt,1.68-St*.065,-2.975),n.add(It)}const vt=new k(new at(.03,.14,.04),w);vt.position.set(rt+.24,1.05,-2.97),n.add(vt)}qe(n,e.softAO,-6.55,-3.1,5.4,1.15,.62);const D=new k(new Wt(22,1.18),new ue({map:e.mistVista}));D.position.set(-.5,2.92,-3.56),n.add(D);const z=new k(new at(22.8,.14,.18),P);z.position.set(-.5,3.52,-3.48);const J=new k(new at(22.8,.12,.18),P);J.position.set(-.5,2.32,-3.48),n.add(z,J);const tt=mc(),X=new ue({map:tt,transparent:!0,opacity:.34,blending:me,depthWrite:!1});for(let nt=-10.5;nt<=9.5;nt+=2.5){const rt=new k(new at(.09,1.22,.16),P);if(rt.position.set(nt,2.92,-3.47),n.add(rt),Math.abs(nt+.5)<9.5&&Math.round(nt)%5===0){const _t=new k(new at(.24,3.55,.24),A);_t.position.set(nt,1.775,-3.42),_t.castShadow=!0,n.add(_t);const vt=$s(13951732,.16);l.push(vt);const St=new k(new Wt(1.85,5.2),vt);St.position.set(nt+1.2,1.48,-1.6),St.rotation.x=-Math.PI*.32,n.add(St);const It=new k(new Wt(2.4,3.6),X);It.rotation.x=-Math.PI/2,It.rotation.z=-Math.PI/2,It.position.set(nt+1.25,.015,-1.1),n.add(It)}}const j=new Le(13623541,1.55,18,1.45);j.position.set(-2,3.2,-.4),n.add(j)}if(r){const T=new Ct({color:8294564,roughness:.42,metalness:.36}),F=new Ct({color:15135487,emissive:new Rt(13427964),emissiveIntensity:1.15});for(const J of[-2.4,-.6]){const tt=new k(new at(5.6,.08,.28),T);tt.position.set(0,3.25,J);const X=new k(new at(5.4,.045,.18),F);X.position.set(0,3.2,J),n.add(tt,X)}const D=new Ct({color:7307926,roughness:.4,metalness:.42});for(const J of[-1.75,0,1.75]){const tt=new k(new at(.46,.04,.42),D);tt.position.set(J,.46,-2.62);const X=new k(new at(.46,.42,.04),D);X.position.set(J,.72,-2.82),n.add(tt,X)}const z=new k(new Wt(14,7),new Ct({map:e.terrazzoFloor,color:2501688,roughness:.84}));z.rotation.x=-Math.PI/2,z.position.set(0,.008,7.2),n.add(z)}if(i.actId==="act4a"){const T=new k(new Wt(11.5,6.4),new ue({map:e.mistVista}));T.position.set(0,2.55,-8.5),n.add(T);const F=Ue(new Ct({color:4015702,roughness:.74,metalness:.08}),{color:13689077,power:2.6,strength:.35});for(const j of[-1.35,1.35]){const nt=new k(new at(.46,3.85,.56),F);nt.position.set(j,1.925,-7.28),nt.castShadow=!0,n.add(nt)}const D=new k(new at(3.4,.42,.62),F);D.position.set(0,3.65,-7.28),n.add(D);for(const j of[-4.2,-1.2,1.8]){const nt=new k(new at(.24,3.4,.28),A);nt.position.set(5.52,1.7,j),nt.castShadow=!0,n.add(nt)}const z=new k(new Wt(4.2,6.6),new ue({map:Go(),color:12768490,transparent:!0,opacity:.44,blending:me,depthWrite:!1}));z.rotation.x=-Math.PI/2,z.position.set(0,.016,-4.4),n.add(z);const J=$s(14214904,.24);l.push(J);const tt=new k(new Wt(3.2,5.8),J);tt.position.set(0,1.65,-5.2),tt.rotation.x=-Math.PI*.34,n.add(tt);const X=new Le(14477560,3.4,16,1.35);X.position.set(0,2.75,-5.8),n.add(X)}if(i.actId==="act4b"){for(const D of[-6.2,-8.5,-10.8,-13]){const z=new k(new at(.28,3.8,.32),A);z.position.set(3.22,1.9,D),z.castShadow=!0,n.add(z)}const T=new Le(13359596,2,18,1.45);T.position.set(-1.6,4.4,.4),n.add(T);const F=new Le(14083318,3.2,18,1.3);F.position.set(-.4,3.6,-10.8),n.add(F)}for(const T of i.guides){const F=(T.to.x-T.from.x)*s,D=(T.to.y-T.from.y)*s,z=Math.hypot(F,D);if(!(z<.05))if(T.color==="warm"){const J=new Wt(z,.09);J.rotateX(-Math.PI/2);const tt=new ue({color:16043132,transparent:!0,opacity:(T.opacity??.3)*.48,blending:me,depthWrite:!1}),X=new k(J,tt);X.position.set((T.from.x+T.to.x)*.5*s,.014,(T.from.y+T.to.y)*.5*s),X.rotation.y=-Math.atan2(D,F),n.add(X),h.push(X)}else{const J=new de().setFromPoints([new R(T.from.x*s,.016,T.from.y*s),new R(T.to.x*s,.016,T.to.y*s)]),tt=new qi({color:10402004,dashSize:.24,gapSize:.18,transparent:!0,opacity:(T.opacity??.34)*.72}),X=new Ki(J,tt);X.computeLineDistances(),n.add(X),h.push(X)}}let S=null;if(i.dynamicDoor&&(S=U0(i.dynamicDoor,s,e,c),n.add(S.group)),i.epilogueFarDoor){const T=i.epilogueFarDoor,F=new ee;F.position.set(T.x*s,0,T.y*s);const D=T.width*s,z=4.55,J=Ue(new Ct({color:6055544,roughness:.54,metalness:.22}),{color:13689077,power:2.8,strength:.36}),tt=Ue(new Ct({map:e.monolithSlate,color:3159876,roughness:.68,metalness:.16}),{color:12505320,power:3,strength:.26}),X=new k(new at(D+.84,.48,.68),J);X.position.set(0,z+.24,0);const j=new k(new at(D+1.02,.12,.78),J);j.position.set(0,z+.52,0),F.add(X,j);for(const It of[-1,1]){const Dt=new k(new at(.42,z,.62),J);Dt.position.set(It*(D/2+.21),z/2,0),F.add(Dt)}const nt=new k(new at(D,z,.3),tt);nt.position.set(0,z/2,0),nt.castShadow=!0,nt.receiveShadow=!0,F.add(nt);const rt=new Ct({color:2106671,roughness:.74});for(const It of[-D*.24,D*.24])for(const Dt of[1.25,3.15]){const Vt=new k(new at(D*.34,1.35,.04),rt);Vt.position.set(It,Dt,.155),F.add(Vt)}const _t=new k(new at(.045,z-.1,.34),new ue({color:922136}));_t.position.set(0,z/2,.01),F.add(_t);const vt=new k(new Wt(D+3.2,6.2),new ue({map:e.mistVista,transparent:!0,opacity:.72}));vt.position.set(0,3.1,-.85),F.add(vt);const St=new Le(14214904,4.4,17.5,1.3);St.position.set(0,3.8,3.8),F.add(St),qe(F,e.softAO,0,.4,D+1.2,1.6,.68),n.add(F)}const L=new Map;for(const T of i.boxes){const F=F0(T,s,e.softAO);n.add(F.group),n.add(F.trailLine),n.add(F.dropMarker),L.set(T.id,F)}const W=new Map;for(const T of i.nodes){const F=N0(T,s,e.softAO,c);n.add(F.group),W.set(T.id,F)}const U=155,N=new Float32Array(U*3);for(let T=0;T<U;T++)N[T*3]=(i.bounds.x+Math.random()*i.bounds.w)*s,N[T*3+1]=.25+Math.random()*3,N[T*3+2]=(i.bounds.y+Math.random()*i.bounds.h)*s;const q=new de;q.setAttribute("position",new Be(N,3));const O=new sc({color:14477044,map:e.bokehDust,size:.095,transparent:!0,opacity:r?.1:.3,alphaTest:.01,blending:me,depthWrite:!1}),K=new Km(q,O);return n.add(K),{root:n,dustPoints:K,curtains:a,sunbeamMats:l,animatedEmbers:c,guideMeshes:h,dynamicDoor:S,boxVisuals:L,nodeVisuals:W}}function I0(i,t,e,n,s,r,o,a,l,c,h,u){const f=i.rect.w*t,d=i.rect.h*t,g=Math.max(3.65,i.height+.85),_=(i.rect.x+i.rect.w/2)*t,m=(i.rect.y+i.rect.h/2)*t,p=new k(new at(f,.96,d),n);p.position.set(_,.48,m),p.receiveShadow=!0,e.add(p);const v=new k(new at(f+.05,.14,d+.04),r);v.position.set(_,.07,m),e.add(v),qe(e,a,_+f*.65,m,.95,d,.56);const M=new k(new at(f+.14,.07,d+.06),s);M.position.set(_+.04,.995,m),M.receiveShadow=!0,e.add(M);const x=3.15,I=Math.max(.42,g-x),A=new k(new at(f,I,d),n);A.position.set(_,x+I/2,m),e.add(A);const C=new k(new at(f*.58,.065,d),r);C.position.set(_,2.52,m),C.castShadow=!0,e.add(C);const P=Math.max(2,Math.floor(d/2.45)),w=d/P,S=i.rect.y*t,L=document.createElement("canvas");L.width=128,L.height=256;const W=L.getContext("2d");if(W){const F=W.createLinearGradient(0,0,0,256);F.addColorStop(0,"rgba(220, 232, 246, 0.56)"),F.addColorStop(.45,"rgba(210, 224, 242, 0.30)"),F.addColorStop(.85,"rgba(196, 212, 234, 0.14)"),F.addColorStop(1,"rgba(196, 212, 234, 0.0)"),W.fillStyle=F,W.fillRect(0,0,128,256),W.globalCompositeOperation="destination-in";const D=W.createLinearGradient(0,0,128,0);D.addColorStop(0,"rgba(0,0,0,0.95)"),D.addColorStop(.55,"rgba(0,0,0,0.65)"),D.addColorStop(1,"rgba(0,0,0,0.0)"),W.fillStyle=D,W.fillRect(0,0,128,256)}const U=new Ee(L);U.colorSpace=se;const N=new ue({map:U,transparent:!0,opacity:.46,side:fe,depthWrite:!1}),q=P0(.74,2.15),O=mc(),K=new ue({map:O,transparent:!0,opacity:.52,blending:me,depthWrite:!1});for(let F=0;F<=P;F++){const D=S+F*w,z=F===0||F===P||F%2===0,J=new k(new at(z?f*.92:f*.56,x-.96,z?.2:.08),z?n:r);if(J.position.set(_,(x+.96)*.5,D),J.castShadow=!0,e.add(J),F<P){const tt=new k(q,N);if(tt.position.set(_+f/2+.04,2.08,D+.36),tt.rotation.y=Math.PI/2,tt.userData.phase=F*1.35,e.add(tt),l.push(tt),F%2===0||P<=3){const X=$s(h,u);c.push(X);const j=new k(new Wt(2.6,8.2),X);j.position.set(_+f/2+3.1,1.56,D+w*.5),j.rotation.order="YXZ",j.rotation.y=Math.PI/2,j.rotation.x=-Math.PI*.36,e.add(j);const nt=new k(new Wt(2.4,7.6),X);nt.position.set(_+f/2+2.95,1.52,D+w*.5),nt.rotation.order="YXZ",nt.rotation.y=Math.PI*.43,nt.rotation.x=-Math.PI*.36,e.add(nt);const rt=new k(new Wt(6.4,Math.min(2.85,w*.94)),K);rt.rotation.x=-Math.PI/2,rt.position.set(_+f/2+3.25,.015,D+w*.52),e.add(rt)}}}const T=new k(new Wt(d+2,5.4),new ue({map:o}));T.position.set(_-f/2-1.4,2.35,m),T.rotation.y=Math.PI/2,e.add(T)}function D0(i,t,e,n){const s=i.rect.w*t,r=i.rect.h*t,o=i.kind==="wall"&&!n.cutawayHeight&&i.height>=2.5?i.height+.75:i.height,a=n.cutawayHeight??o,l=(i.rect.x+i.rect.w/2)*t,c=(i.rect.y+i.rect.h/2)*t;if(i.kind==="pillar"){const u=s*.84,f=r*.84,d=Math.max(.5,a-.24-.16),g=new k(new at(s,.24,r),n.trimMat);g.position.set(l,.24/2,c),g.castShadow=!0,g.receiveShadow=!0,e.add(g);const _=new k(new at(u,d,f),n.wallMat);_.position.set(l,.24+d/2,c),_.castShadow=!0,_.receiveShadow=!0,e.add(_);for(const p of[-1,1])for(const v of[-1,1]){const M=new k(new at(.06,d,.06),n.coverEdgeMat);M.position.set(l+p*(u*.48),.24+d/2,c+v*(f*.48)),e.add(M)}const m=new k(new at(s*.98,.14,r*.98),n.trimMat);m.position.set(l,a-.07,c),m.castShadow=!0,e.add(m),qe(e,n.aoTex,l,c,s+.65,r+.65,.68)}else if(i.kind==="wall"||i.kind==="window_wall"){if(n.isParty&&i.id==="a2_part_l"){const f=new k(new at(s,.1,r*.85),n.darkMetalMat);f.position.set(l,.05,c);const d=new k(new at(s,.08,r*.85),n.darkMetalMat);d.position.set(l,a-.04,c),e.add(f,d);const g=Math.max(5,Math.floor(s/.22));for(let _=0;_<=g;_++){const m=l-s/2+.08+_/g*(s-.16),p=new k(new at(.075,a-.12,r*.65),n.woodMat);p.position.set(m,a/2,c),p.castShadow=!0,p.receiveShadow=!0,e.add(p)}qe(e,n.aoTex,l,c,s+.45,r+.55,.62);return}const h=new k(new at(s,a,r),n.wallMat);h.position.set(l,a/2,c),h.castShadow=!n.cutawayHeight,h.receiveShadow=!0,e.add(h);const u=new k(new at(s+.04,.07,r+.04),n.trimMat);if(u.position.set(l,a+.035,c),e.add(u),!n.cutawayHeight&&a>1.3&&!n.isCold){const f=new k(new at(s+.04,.055,r+.04),n.trimMat);f.position.set(l,1.12,c),e.add(f)}if(!n.cutawayHeight&&!n.isCold){const f=new k(new at(s+.05,.14,r+.05),n.darkMetalMat);f.position.set(l,.07,c),e.add(f),qe(e,n.aoTex,l,c,s+.55,r+.55,.54)}}else if(i.kind==="desk"||i.kind==="table"||i.kind==="bench"){const u=i.accent==="cold",f=u?new Ct({color:12373209,roughness:.3,metalness:.14,envMapIntensity:.65}):n.woodMat,d=new k(new at(s,.055,r),f);if(d.position.set(l,a-.055/2,c),d.castShadow=!0,d.receiveShadow=!0,e.add(d),!u&&a>=.72){const v=i.kind==="table"&&n.isParty?a*.42:.14,M=i.kind==="table"&&n.isParty?new Ct({color:3883599,roughness:.9}):n.trimMat,x=new k(new at(s*.9,v,r*.84),M);x.position.set(l,a-.055-v/2,c),x.castShadow=!0,x.receiveShadow=!0,e.add(x)}if(i.blocksGaze&&!n.isCold){const v=new k(new at(s+.015,.016,r+.015),n.coverEdgeMat);v.position.set(l,a-.004,c),e.add(v)}const g=a-.055,_=new Kt(.024,.02,g,8),m=Math.max(.08,s/2-.1),p=Math.max(.08,r/2-.1);for(const[v,M]of[[-m,-p],[m,-p],[-m,p],[m,p]]){const x=new k(_,n.darkMetalMat);x.position.set(l+v,g/2,c+M),x.castShadow=!0,e.add(x)}for(const v of[-m,m]){const M=new k(new Kt(.014,.014,p*2,6),n.darkMetalMat);M.rotation.x=Math.PI/2,M.position.set(l+v,.16,c),e.add(M)}if((i.kind==="desk"||i.kind==="bench")&&!n.isCold&&s>1.35&&(s>2.6?[-s*.3,0,s*.3]:[-s*.24,s*.24]).forEach((M,x)=>{const I=new ee,A=(x*17+Math.round(l*10))%5*.025,C=((x*23+Math.round(c*10))%7-3)*.055;I.position.set(l+M,0,c+r/2+.22+A),I.rotation.y=C;const P=new k(new at(.38,.032,.36),n.woodMat);P.position.y=.44,P.castShadow=!0,I.add(P);const w=new k(new at(.38,.28,.032),n.woodMat);w.position.set(0,.68,.17),w.rotation.x=-.14,w.castShadow=!0,I.add(w);const S=new Kt(.014,.012,.44,6);for(const[L,W]of[[-.16,-.15],[.16,-.15],[-.16,.15],[.16,.15]]){const U=new k(S,n.darkMetalMat);U.position.set(L,.22,W),I.add(U)}for(const L of[-.15,.15]){const W=new k(new Kt(.012,.012,.34,6),n.darkMetalMat);W.position.set(L,.56,.16),W.rotation.x=-.1,I.add(W)}e.add(I)}),i.kind==="table"&&n.isParty){const v=new Ct({color:12108496,roughness:.3,metalness:.1}),M=new k(new Kt(.04,.034,.09,10),v);M.position.set(l-s*.22,a+.045,c-.06);const x=new k(new Kt(.036,.03,.11,10),v);x.position.set(l+s*.18,a+.055,c+.08),e.add(M,x)}qe(e,n.aoTex,l,c+(i.kind==="desk"?.12:0),s+.52,r+.65,.62)}else if(i.kind==="podium"){const h=new k(new at(s+.16,.14,r+.16),n.trimMat);h.position.set(l,.07,c),h.receiveShadow=!0,e.add(h);const u=Math.max(.25,a-.14),f=new k(new at(s,u,r),n.woodMat);f.position.set(l,.14+u/2,c),f.castShadow=!0,f.receiveShadow=!0,e.add(f);const d=new k(new at(s+.06,.045,r+.06),n.trimMat);if(d.position.set(l,a+.02,c),e.add(d),a>=.85){const g=new k(new at(.32,.015,.24),new Ct({color:13687012,roughness:.82}));g.position.set(l-.2,a+.05,c),g.rotation.y=.12,e.add(g)}qe(e,n.aoTex,l,c,s+.65,r+.65,.64)}else if(i.kind==="terminal"){const h=new k(new at(s*.92,a*.56,r),n.darkMetalMat);h.position.set(l,a*.28,c),h.castShadow=!0,e.add(h);const u=new k(new Kt(.032,.04,a*.24,8),n.darkMetalMat);u.position.set(l,a*.66,c),e.add(u);const f=new k(new at(s*.88,a*.38,.055),n.darkMetalMat);f.position.set(l,a*.88,c),f.castShadow=!0,e.add(f);const d=i.accent==="cold"?13822463:14214389,g=new k(new Wt(s*.8,a*.3),new Ct({color:d,emissive:new Rt(d),emissiveIntensity:i.accent==="cold"?1.65:1.25,side:fe}));g.position.set(l,a*.88,c+.032),e.add(g)}else if(i.kind==="stair_railing"){const h=new k(new Kt(.028,.028,s,10),n.coverEdgeMat);h.rotation.z=Math.PI/2,h.position.set(l,a,c),h.castShadow=!0,e.add(h);for(const f of[-s*.44,0,s*.44]){const d=new k(new Kt(.022,.022,a,8),n.darkMetalMat);d.position.set(l+f,a/2,c),e.add(d)}const u=new k(new at(s,a-.14,.03),new Ct({color:11188428,transparent:!0,opacity:.22,roughness:.18}));u.position.set(l,a*.5,c),e.add(u)}}function U0(i,t,e,n){const s=new ee;s.position.set(i.x*t,0,i.y*t);const r=i.width*t,o=i.kind==="finale_monument"?4.15:i.kind==="cold_closing"?2.38:2.95,a=Ue(new Ct({color:i.kind==="cold_closing"?10135736:5199976,roughness:.54,metalness:.22}),{color:13162734,power:2.8,strength:.32});if(i.kind==="narrowing_opportunity"){const q=Ue(new Ct({map:e.monolithSlate,color:3488842,roughness:.62,metalness:.18}),{color:16765568,power:2.6,strength:.28}),O=r*.5,K=new k(new at(.26,o,O),q);K.position.set(0,o/2,-r*.5),K.castShadow=!0,s.add(K);const T=new k(new at(.26,o,O),q);T.position.set(0,o/2,r*.5),T.castShadow=!0,s.add(T);const F=new k(new Wt(r*.96,o*.96),new ue({color:16768916}));F.rotation.y=-Math.PI/2,F.position.set(.09,o*.48,0),s.add(F);const D=$s(16764792,.32);n.push(D);const z=new k(new Wt(r*.9,5.4),D);z.position.set(-2.35,o*.44,0),z.rotation.order="YXZ",z.rotation.y=Math.PI/2,z.rotation.x=Math.PI*.42,s.add(z);const J=new k(new Wt(14.5,r*2.25),new ue({map:R0(),transparent:!0,opacity:.94,depthWrite:!1,blending:me}));J.rotation.x=-Math.PI/2,J.position.set(-7.25,.022,0),s.add(J);const tt=new Le(16763760,5.8,16.5,1.38);tt.position.set(-1.1,1.75,0),s.add(tt);const X=new k(new at(.48,.36,r+.56),a);return X.position.set(0,o+.18,0),s.add(X),{kind:i.kind,group:s,leafA:K,leafB:T,slitGlow:J,slitBeam:z,slitLight:tt,baseWidthM:r}}if(i.kind==="cold_closing"){const q=new Ct({color:8096154,roughness:.4,metalness:.38}),O=new Ct({color:13361397,emissive:new Rt(10204623),emissiveIntensity:.14,roughness:.22,transparent:!0,opacity:.58}),K=r*.52,T=z=>{const J=new ee;J.position.set(z,0,0);const tt=new k(new at(K,.92,.16),q);tt.position.y=.46;const X=new k(new at(K,.2,.16),q);X.position.y=o-.1;const j=o-1.12,nt=.92+j/2,rt=new k(new at(.11,j,.16),q);rt.position.set(-K/2+.055,nt,0);const _t=new k(new at(.11,j,.16),q);_t.position.set(K/2-.055,nt,0);const vt=new k(new at(K-.22,j,.05),O);return vt.position.y=nt,J.add(tt,X,rt,_t,vt),J},F=T(-r*.4),D=T(r*.4);return s.add(F,D),{kind:i.kind,group:s,leafA:F,leafB:D,baseWidthM:r}}const l=Ue(new Ct({color:5397356,roughness:.54,metalness:.2}),{color:13689077,power:2.7,strength:.36}),c=new k(new at(.42,o+.28,.68),l);c.position.set(-r/2-.21,(o+.28)/2,0),c.castShadow=!0,s.add(c);const h=new k(new at(.42,o+.28,.68),l);h.position.set(r/2+.21,(o+.28)/2,0),h.castShadow=!0,s.add(h);const u=new k(new at(r+.88,.46,.74),l);u.position.set(0,o+.24,0),u.castShadow=!0,s.add(u);const f=new k(new at(r+1.06,.11,.82),l);f.position.set(0,o+.52,0),s.add(f);const d=r*.5,g=new ee;g.position.set(-d,0,0),s.add(g);const _=new ee;_.position.set(d,0,0),s.add(_);const m=e.monolithSlate.clone();m.needsUpdate=!0,m.repeat.set(.8,1.8);const p=Ue(new Ct({map:m,color:3817807,roughness:.66,metalness:.16,envMapIntensity:.75}),{color:12768491,power:3,strength:.28}),v=new Ct({color:2369844,roughness:.7,metalness:.2}),M=new Ct({color:9345450,roughness:.34,metalness:.68}),x=new k(new at(d-.008,o,.26),p);x.position.set(d/2,o/2,0),x.castShadow=!0,x.receiveShadow=!0,g.add(x);const I=new k(new at(d-.008,o,.26),p);I.position.set(-d/2,o/2,0),I.castShadow=!0,I.receiveShadow=!0,_.add(I);for(const q of[1.1,2.95]){const O=new k(new at(d*.68,1.38,.03),v);O.position.set(d*.5,q,.135),g.add(O);const K=new k(new at(d*.68,1.38,.03),v);K.position.set(-d*.5,q,.135),_.add(K)}const A=new k(new Kt(.022,.022,.64,10),M);A.position.set(d-.14,1.48,.19),g.add(A);const C=new k(new Kt(.022,.022,.64,10),M);C.position.set(-d+.14,1.48,.19),_.add(C);const P=new Le(13162734,2.4,10.5,1.45);P.position.set(0,3.6,2.7),s.add(P),qe(s,e.softAO,0,.35,r+1.1,1.4,.66);const w=new ue({map:Go(),color:16769698,transparent:!0,opacity:0,blending:me,depthWrite:!1}),S=new k(new Wt(r*1.28,1.45),w);S.rotation.x=-Math.PI/2,S.position.set(0,.022,.72),s.add(S);const L=[{side:"L",points:[[.2,.32],[.36,.72],[.32,1.08],[.58,1.52],[.54,1.84],[.84,2.18]],branch:[[.32,1.08],[.62,1.2],[.8,1.38]]},{side:"L",points:[[.86,.14],[1.06,.58],[.82,1.02],[.68,1.48],[1.12,1.98],[.92,2.52],[.84,3.04],[1.1,3.52],[1,3.92]],branch:[[1.12,1.98],[.76,2.26],[.52,2.18],[.38,2.44]],crooked:!0},{side:"R",points:[[2.08,.38],[1.82,.84],[1.88,1.18],[1.58,1.64],[1.5,2.08],[1.26,2.48]],branch:[[1.88,1.18],[2.1,1.46],[2.18,1.72]]},{side:"L",points:[[.18,3.52],[.48,3.18],[.44,2.86],[.78,2.6],[.96,2.38],[1.1,2.16]],branch:[[.44,2.86],[.32,2.5],[.48,2.22]]},{side:"R",points:[[1.32,3.98],[1.24,3.52],[1.4,3.06],[1.26,2.58],[1.46,2.1],[1.3,1.48],[1.42,.9]]},{side:"R",points:[[2.18,2.74],[1.96,2.54],[1.86,2.32],[1.62,2.62],[1.52,2.94],[1.34,3.26]],branch:[[1.86,2.32],[2.04,1.98],[1.98,1.72]]},{side:"R",points:[[1.62,.16],[1.46,.6],[1.6,.98],[1.74,1.32],[1.46,1.76]]},{side:"R",points:[[2.16,3.78],[1.88,3.52],[1.78,3.22],[1.52,2.96],[1.28,2.66]]},{side:"L",points:[[.14,2.08],[.42,1.92],[.64,2.1],[.84,1.96],[1.08,2.02]]}],W=r/2.33,U=L.map(q=>{const O=new ee;O.visible=!1;const K=[],T=new Ct({color:16775398,emissive:new Rt(q.crooked?16754738:16770202),emissiveIntensity:0,roughness:.16,transparent:!0,opacity:0});K.push(T);const F=q.side==="L"?0:r,D=(J,tt)=>{const X=J.length-1;for(let j=0;j<X;j++){const nt=new R(J[j][0]*W-F,J[j][1],.152),rt=new R(J[j+1][0]*W-F,J[j+1][1],.152),_t=j/X,vt=(j+1)/X,St=Math.max(.26,Math.sin(_t*Math.PI))*tt,It=Math.max(.22,Math.sin(vt*Math.PI))*tt,Dt=new R().subVectors(rt,nt),Vt=Dt.length(),G=new R().addVectors(nt,rt).multiplyScalar(.5),xe=new k(new Kt(It,St,Vt+.012,6,1),T);xe.position.copy(G),xe.quaternion.setFromUnitVectors(new R(0,1,0),Dt.normalize()),O.add(xe);const Ht=new k(new Qe(It*1.04,6,6),T);Ht.position.copy(rt),O.add(Ht)}},z=q.crooked?.025:.012;return D(q.points,z),q.branch&&D(q.branch,z*.56),q.side==="L"?g.add(O):_.add(O),{group:O,materials:K,isCrookedSlot:!!q.crooked}}),N=new Le(16767116,0,12.5,1.45);return N.position.set(0,2,-.5),s.add(N),{kind:i.kind,group:s,leafA:g,leafB:_,slitLight:N,doorFrontLight:P,bottomCrackGlow:w,crackGroups:U,baseWidthM:r}}function F0(i,t,e){const n=new ee;n.position.set(i.pos.x*t,0,i.pos.y*t);const s=i.heavy?.6:.44,r=s*.82,o=s*.9,a=Ue(new Ct({color:8294050,emissive:new Rt(4083040),emissiveIntensity:.16,roughness:.72,metalness:.06}),{color:13163762,power:2.6,strength:.34}),l=new k(new at(s,r,o),a);l.position.y=r/2,l.castShadow=!0,l.receiveShadow=!0,n.add(l);const c=new Ct({color:6056572,roughness:.8}),h=new k(new at(s+.008,r+.008,.065),c);h.position.y=r/2;const u=new k(new at(.065,r+.008,o+.008),c);u.position.y=r/2,n.add(h,u),qe(n,e,0,0,s+.45,o+.45,.62);const f=new cc(new at(s+.05,r+.05,o+.05)),d=new qi({color:13951730,dashSize:.085,gapSize:.055,transparent:!0,opacity:.88}),g=new ic(f,d);g.position.y=r/2,g.computeLineDistances(),n.add(g);const _=[],m=i.heavy?.72:.54;for(let W=0;W<=40;W++){const U=W/40*Math.PI*2;_.push(new R(Math.cos(U)*m,.022,Math.sin(U)*m))}const p=new de().setFromPoints(_),v=new qi({color:12768488,dashSize:.13,gapSize:.09,transparent:!0,opacity:.78}),M=new $m(p,v);M.computeLineDistances(),n.add(M);const x=[new R(i.homePos.x*t,.018,i.homePos.y*t),new R(i.dropTarget.x*t,.018,i.dropTarget.y*t)],I=new de().setFromPoints(x),A=new qi({color:10204367,dashSize:.22,gapSize:.16,transparent:!0,opacity:.55}),C=new Ki(I,A);C.computeLineDistances();const P=new ee;P.position.set(i.dropTarget.x*t,.02,i.dropTarget.y*t);const w=new k(new Qs(.48,.56,32),new ue({color:11717346,side:fe,transparent:!0,opacity:.58,depthWrite:!1}));w.rotation.x=-Math.PI/2,P.add(w);const S=new ue({color:10139864,transparent:!0,opacity:.06,side:fe,blending:me,depthWrite:!1}),L=new k(new Kt(.42,.52,1.15,20,1,!0),S);return L.position.y=.58,P.add(L),{id:i.id,group:n,dashedRing:M,wireMat:d,trailLine:C,dropMarker:P,dropBeaconMat:S}}function N0(i,t,e,n){const s=new ee;s.position.set(i.pos.x*t,0,i.pos.y*t);const r=i.kind==="act_exit_door",o=i.kind==="act2_stage_zone"||i.kind==="act1_call_zone",a=i.kind==="tutorial_lamp",l=o?1.02:r?.72:.68,c=new ue({color:o?14231602:16042876,side:fe,transparent:!0,opacity:i.active?.42:0,blending:me,depthWrite:!1}),h=new k(new Qs(l-.036,l,40),c);h.rotation.x=-Math.PI/2,h.position.y=.022,s.add(h);const u=new Ct({color:a?16771258:15394008,emissive:new Rt(o?12853804:16039520),emissiveIntensity:i.active?a?.78:.85:0,roughness:.34,side:a?fe:Sn});let f,d,g;if(a){const _=Ue(new Ct({color:3686220,roughness:.42,metalness:.55}),{color:16765568,power:2.8,strength:.28}),m=new k(new Kt(.22,.26,.045,24),_);m.position.y=.022;const p=new k(new Kt(.11,.16,.05,20),_);p.position.y=.065;const v=new k(new Kt(.02,.026,1.38,12),_);v.position.y=.76,v.castShadow=!0;const M=new k(new Kt(.19,.33,.38,24,1,!0),u);M.position.y=1.48,M.castShadow=!0;const x=new k(new Ti(.19,.012,8,24),_);x.rotation.x=Math.PI/2,x.position.y=1.67;const I=new k(new Ti(.33,.012,8,24),_);I.rotation.x=Math.PI/2,I.position.y=1.29;const A=new k(new Qe(.065,12,10),new ue({color:16774358}));A.position.y=1.46;const C=pc(16763248,.44);n.push(C);const P=new k(new Wt(1.55,1.55),C);P.position.set(0,1.46,.05),s.add(m,p,v,M,x,I,A,P),qe(s,e,0,0,.85,.85,.62),f=new Le(16763764,1.5,10.5,1.5),f.position.set(0,1.42,0),s.add(f)}else if(i.kind==="act1_opt"||i.kind==="act2_opt"){const _=new k(new Kt(.24,.24,.04,18),new Ct({color:4542045,roughness:.68}));_.position.y=.72,_.castShadow=!0;const m=new k(new Kt(.032,.045,.7,10),new Ct({color:2369844,roughness:.5,metalness:.45}));m.position.y=.35;const p=new k(new Kt(.18,.21,.035,16),new Ct({color:2369844,roughness:.5,metalness:.45}));p.position.y=.018;const v=new k(new at(.28,.025,.2),u);v.position.y=.755,v.rotation.y=.22,s.add(_,m,p,v),qe(s,e,0,0,.72,.72,.58)}else if(r){const _=new ee,m=i.id==="act4a_exit";m?(_.rotation.y=-Math.PI/2,_.position.x=.55):_.position.z=-.22;const p=1.38,v=2.62,M=Ue(new Ct({color:5660784,roughness:.54,metalness:.18}),{color:13294062,power:2.8,strength:.28}),x=new Ct({color:3291462,roughness:.68}),I=new k(new at(.16,v+.16,.32),M);I.position.set(-p/2-.08,(v+.16)/2,0);const A=new k(new at(.16,v+.16,.32),M);A.position.set(p/2+.08,(v+.16)/2,0);const C=new k(new at(p+.34,.18,.34),M);C.position.set(0,v+.09,0),_.add(I,A,C);const P=new k(new Wt(p,v),u);P.position.set(0,v/2,-.06),_.add(P),d=new ee,d.position.set(-p/2,0,.04);const w=new k(new at(p,v,.09),x);w.position.set(p/2,v/2,0),w.castShadow=!0;const S=new k(new at(p*.72,v*.74,.02),new Ct({color:2370100,roughness:.76}));S.position.set(p/2,v*.52,.048);const L=new k(new Qe(.042,10,10),new Ct({color:12240084,roughness:.32,metalness:.68}));L.position.set(p-.15,1.08,.075),d.add(w,S,L),_.add(d),g=new ue({map:Go(),color:16768918,transparent:!0,opacity:i.active?.74:0,blending:me,depthWrite:!1});const W=new k(new Wt(p*1.6,3.2),g);W.rotation.x=-Math.PI/2,W.position.set(0,.022,1.6),_.add(W),s.add(_),f=new Le(16765568,i.active?3.2:0,8.8,1.5),f.position.set(0,1.45,m?0:.72),s.add(f)}return{id:i.id,group:s,ringMesh:h,ringMat:c,coreMat:u,pointLight:f,doorPivot:d,doorSpillMat:g}}let di=null;function O0(){if(di)return di;const i=document.createElement("canvas");i.width=128,i.height=128;const t=i.getContext("2d");if(t){const e=t.createRadialGradient(64,64,6,64,64,62);e.addColorStop(0,"rgba(6, 8, 12, 0.72)"),e.addColorStop(.45,"rgba(6, 8, 12, 0.36)"),e.addColorStop(.78,"rgba(6, 8, 12, 0.08)"),e.addColorStop(1,"rgba(6, 8, 12, 0.0)"),t.fillStyle=e,t.fillRect(0,0,128,128)}return di=new Ee(i),di.colorSpace=se,di.userData={shared:!0},di}function B0(i,t){const e=t?[new lt(0,-.14*i),new lt(.225,-.14*i),new lt(.205,.08*i),new lt(.168,.28*i),new lt(.185,.46*i),new lt(.165,.58*i),new lt(.082,.63*i),new lt(0,.63*i)]:[new lt(0,-.02*i),new lt(.202,-.02*i),new lt(.194,.14*i),new lt(.178,.34*i),new lt(.192,.5*i),new lt(.168,.59*i),new lt(.088,.63*i),new lt(0,.63*i)];return new Js(e,18)}class vl{group=new ee;bodyGroup=new ee;upperBody=new ee;headGroup=new ee;leftLegPivot=new ee;rightLegPivot=new ee;leftArmPivot=new ee;rightArmPivot=new ee;taHairPivot=null;fadeMaterials=[];chestOrb=null;chestMat=null;chestHalo=null;chestHaloMat=null;chestLight=null;ripplePlane=null;rippleMat=null;chargeArcMat=null;burstWaveMat=null;chargeMotes=[];alertGlint=null;carriedBoxGroup=null;walkCycle=0;currentScale=1;constructor(t,e={}){this.group.add(this.bodyGroup);const n=Math.floor(Math.random()*4),r={player:{coat:2896704,pants:1514276,hair:1250845,skin:10266036,accent:4542306,rimColor:13689590,rimStrength:.34,height:1,hasHood:!0,hasBackpack:!0},ta:{coat:11450568,pants:2633531,hair:1514018,skin:12239826,accent:8161178,rimColor:14872316,rimStrength:.28,height:1.02,longCoat:!0,hasTote:!0},roommate:{coat:4871012,pants:1975085,hair:1448226,skin:10134450,accent:6450562,rimColor:12768490,rimStrength:.3,height:.98,hasHood:!0},captain:{coat:3489100,pants:1646119,hair:1316639,skin:10003120,accent:5595252,rimColor:12900076,rimStrength:.32,height:1.08},teacher:{coat:4147030,pants:1777705,hair:2896445,skin:10266292,accent:6582146,rimColor:12900074,rimStrength:.3,height:1.06,longCoat:!0},crowd:{coat:[2764860,3488843,4212825,3159877][n],pants:1580069,hair:1382432,skin:9871534,accent:4936806,rimColor:11978974,rimStrength:.26,height:.96+(n-1.5)*.03,longCoat:n===2}}[t],o=r.height,a=(U,N=.78,q=1)=>{const O=new Ct({color:U,roughness:N,metalness:.04,envMapIntensity:.7,transparent:!0,opacity:1});return Ue(O,{color:r.rimColor,power:2.8,strength:r.rimStrength*q}),this.fadeMaterials.push(O),O},l=a(r.coat,.76,1),c=a(r.accent,.8,.85),h=a(r.pants,.86,.65),u=a(1119258,.64,.5),f=a(r.skin,.68,.75),d=a(r.hair,.72,1.1),g=.8*o;this.leftLegPivot.position.set(-.088,g,0),this.rightLegPivot.position.set(.088,g,0),this.bodyGroup.add(this.leftLegPivot,this.rightLegPivot);const _=new Kt(.066,.048,.72*o,10),m=new mi(.042,.115,5,8);m.rotateX(Math.PI/2);for(const U of[this.leftLegPivot,this.rightLegPivot]){const N=new k(_,h);N.position.y=-.37*o,N.castShadow=!0,N.receiveShadow=!0,U.add(N);const q=new k(m,u);q.position.set(0,-.755*o,.036),q.scale.set(1.05,.76,1),q.castShadow=!0,U.add(q)}this.upperBody.position.set(0,g,0),this.bodyGroup.add(this.upperBody);const p=B0(o,!!r.longCoat),v=new k(p,l);v.scale.set(1.06,1,.84),v.castShadow=!0,v.receiveShadow=!0,this.upperBody.add(v);const M=new mi(.084,.25,6,12);M.rotateZ(Math.PI/2);const x=new k(M,l);if(x.position.set(0,.565*o,0),x.scale.set(1,.86,.88),x.castShadow=!0,this.upperBody.add(x),r.hasHood){const U=new k(new Ti(.112,.042,8,18,Math.PI*1.45),c);U.rotation.x=Math.PI*.56,U.rotation.z=Math.PI*.78,U.position.set(0,.615*o,-.045),U.castShadow=!0,this.upperBody.add(U)}else{const U=new k(new Kt(.095,.118,.085,14),c);U.position.set(0,.625*o,-.01),U.castShadow=!0,this.upperBody.add(U)}if(r.hasBackpack){const U=new k(new mi(.115,.18*o,6,12),c);U.scale.set(1.12,1,.62),U.position.set(0,.36*o,-.175),U.rotation.x=.06,U.castShadow=!0,this.upperBody.add(U)}if(r.hasTote){const U=new k(new at(.065,.3*o,.25),c);U.position.set(.225,.12*o,.01),U.rotation.z=-.06,U.castShadow=!0;const N=new k(new Ti(.11,.012,6,14,Math.PI),c);N.position.set(.21,.31*o,.01),N.rotation.y=Math.PI/2,this.upperBody.add(U,N)}const I=.56*o;this.leftArmPivot.position.set(-.21,I,0),this.rightArmPivot.position.set(.21,I,0),this.upperBody.add(this.leftArmPivot,this.rightArmPivot);const A=new Kt(.056,.042,.48*o,10),C=new mi(.03,.055,5,8);for(const U of[this.leftArmPivot,this.rightArmPivot]){const N=new k(A,l);N.position.y=-.24*o,N.castShadow=!0,U.add(N);const q=new k(C,f);q.position.y=-.5*o,q.scale.set(.85,1,1.15),U.add(q)}this.headGroup.position.set(0,.625*o,.012),this.upperBody.add(this.headGroup);const P=new k(new Kt(.05,.064,.095,10),l);P.position.y=.035,this.headGroup.add(P);const w=new k(new Kt(.044,.05,.055,10),f);w.position.y=.085,this.headGroup.add(w);const S=new k(new Qe(.13,18,16),f);S.position.set(0,.185,.01),S.scale.set(.88,1.08,.94),S.castShadow=!0,this.headGroup.add(S);const L=new k(new Qe(.141,18,14,0,Math.PI*2,0,Math.PI*.68),d);if(L.position.set(0,.2,-.008),L.scale.set(.92,1.08,.98),L.rotation.x=-.26,L.castShadow=!0,this.headGroup.add(L),t==="ta"){this.taHairPivot=new ee,this.taHairPivot.position.set(0,.2,-.02);const U=new k(new Kt(.125,.148,.24,14,1,!1,Math.PI*.42,Math.PI*1.16),d);U.position.set(0,-.09,-.015),U.castShadow=!0,this.taHairPivot.add(U),this.headGroup.add(this.taHairPivot)}const W=new k(new Wt(.92,.92),new ue({map:O0(),transparent:!0,opacity:.78,depthWrite:!1}));if(W.rotation.x=-Math.PI/2,W.position.y=.012,this.group.add(W),(t==="player"||e.cuppingLight)&&(this.chestMat=new Ct({color:16774619,emissive:new Rt(16760404),emissiveIntensity:t==="player"?2.6:1.3,roughness:.16}),this.chestOrb=new k(new Qe(t==="player"?.068:.048,14,12),this.chestMat),this.chestOrb.scale.set(.92,1.14,.92),this.chestOrb.position.set(0,.37*o,.21),this.upperBody.add(this.chestOrb),this.chestHaloMat=pc(16761444,t==="player"?.56:.32),this.chestHalo=new k(new Wt(.76,.76),this.chestHaloMat),this.chestHalo.position.set(0,.37*o,.23),this.upperBody.add(this.chestHalo),this.chestLight=new Le(16763762,t==="player"?3.8:1.4,8.2,1.55),this.chestLight.position.set(0,.48*o,.28),this.upperBody.add(this.chestLight)),t==="player"){this.rippleMat=b0();const U=new Wt(4.84,4.84);U.rotateX(-Math.PI/2),this.ripplePlane=new k(U,this.rippleMat),this.ripplePlane.position.y=.032,this.group.add(this.ripplePlane),this.chargeArcMat=T0();const N=new Wt(1.85,1.85);N.rotateX(-Math.PI/2);const q=new k(N,this.chargeArcMat);q.position.y=.046,this.group.add(q),this.burstWaveMat=E0();const O=new Wt(4.84,4.84);O.rotateX(-Math.PI/2);const K=new k(O,this.burstWaveMat);K.position.y=.056,this.group.add(K);const T=new Qe(.026,6,6),F=new ue({color:16770730,transparent:!0,opacity:.88,blending:me,depthWrite:!1});for(let D=0;D<18;D++){const z=new k(T,F);z.visible=!1,z.userData={angle:D/18*Math.PI*2,phase:D*.37%1,heightOff:.35+D%5*.24},this.group.add(z),this.chargeMotes.push(z)}}if(t==="crowd"||t==="teacher"||t==="roommate"){const U=new Wt(.085,.28),N=new ue({color:16723e3,transparent:!0,opacity:.88,side:fe,blending:me,depthWrite:!1});this.alertGlint=new k(U,N),this.alertGlint.position.set(0,2.02*o,0),this.alertGlint.visible=!1,this.group.add(this.alertGlint)}if(t==="player"||t==="roommate"){this.carriedBoxGroup=new ee;const U=new k(new at(.42,.33,.36),new Ct({color:8425636,roughness:.74}));U.castShadow=!0;const N=new k(new at(.425,.05,.365),new Ct({color:6056056,roughness:.82})),q=new ic(new cc(new at(.44,.35,.38)),new qi({color:13951730,dashSize:.06,gapSize:.045}));q.computeLineDistances(),this.carriedBoxGroup.add(U,N,q),this.carriedBoxGroup.position.set(0,.26*o,.36),this.carriedBoxGroup.visible=!1,this.upperBody.add(this.carriedBoxGroup)}if(e.holdingPhone){const U=new k(new at(.095,.016,.165),new Ct({color:14411768,emissive:new Rt(10139876),emissiveIntensity:1.05,roughness:.24}));U.position.set(0,.31*o,.32),U.rotation.x=.44,this.upperBody.add(U);const N=new Le(11717872,.62,2.6,1.8);N.position.set(0,.45*o,.35),this.upperBody.add(N),this.leftArmPivot.rotation.set(-.78,0,.22),this.rightArmPivot.rotation.set(-.78,0,-.22),this.headGroup.rotation.x=.42,this.upperBody.rotation.x=.08}e.cuppingLight&&(this.leftArmPivot.rotation.set(-.88,0,.34),this.rightArmPivot.rotation.set(-.88,0,-.34),this.headGroup.rotation.x=.38,this.upperBody.rotation.x=.24)}updatePlayer(t){this.group.position.set(t.x,0,t.z);let e=Math.PI/2-t.facing;t.squeezingGap&&(e+=Math.PI*.42),this.bodyGroup.rotation.y=e;const n=t.speed>10;n&&(this.walkCycle+=t.dt*(t.squeezingGap?4.2:Math.min(10.2,t.speed*.043)));const s=n?Math.sin(this.walkCycle)*(t.squeezingGap?.18:.44):0,r=n?Math.abs(Math.sin(this.walkCycle))*(t.stealthed?.015:.04):Math.sin(t.time*1.9)*.008;this.leftLegPivot.rotation.x=s,this.rightLegPivot.rotation.x=-s;const o=t.stealthed&&t.taStutterFlash<.4?1:0,a=o?.42:1;for(const v of this.fadeMaterials)v.opacity+=(a-v.opacity)*Math.min(1,t.dt*12);const l=o?.91:1;this.currentScale+=(l-this.currentScale)*Math.min(1,t.dt*10),this.bodyGroup.scale.set(this.currentScale,o?.89:1,this.currentScale);const c=t.lightCharge>.04||t.sputterPhase==="rising"||t.sputterPhase==="crackling",h=o?.34:t.carryingBox?t.carryingHeavy?.18:.09:c?-.07*Math.max(.35,t.lightCharge):.03+.016*Math.sin(t.time*1.7);this.upperBody.rotation.x+=(h-this.upperBody.rotation.x)*Math.min(1,t.dt*9.5);const u=o?.52:c?-.18*Math.max(.35,t.lightCharge):t.gazeCount>0&&!t.stealthed?.24:.06;this.headGroup.rotation.x+=(u-this.headGroup.rotation.x)*Math.min(1,t.dt*9.5);let f=0;if(t.glanceWorldAngle!==void 0&&t.glanceWorldAngle!==null){let M=Math.PI/2-t.glanceWorldAngle-e;for(;M>Math.PI;)M-=Math.PI*2;for(;M<-Math.PI;)M+=Math.PI*2;f=Math.max(-.88,Math.min(.88,M*.78))}if(this.headGroup.rotation.y+=(f-this.headGroup.rotation.y)*Math.min(1,t.dt*6),t.carryingBox)this.leftArmPivot.rotation.set(-.92,0,.2),this.rightArmPivot.rotation.set(-.92,0,-.2);else if(c){const v=.62+t.lightCharge*.38;this.leftArmPivot.rotation.set(-v,0,.38),this.rightArmPivot.rotation.set(-v,0,-.38)}else o?(this.leftArmPivot.rotation.set(-.28-s*.18,0,.26),this.rightArmPivot.rotation.set(-.28+s*.18,0,-.26)):(this.leftArmPivot.rotation.set(-s*.62,0,.06),this.rightArmPivot.rotation.set(s*.62,0,-.06));const d=(t.gazeCount>0&&!t.stealthed?.013:0)+(t.lightCharge>.05&&t.gazeCount>0?.022*t.lightCharge:0)+(t.sputterPhase==="crackling"?.032:t.sputterPhase==="rising"?.015:0),g=d>0?(Math.random()-.5)*d*2:0,_=d>0?(Math.random()-.5)*d*2:0,m=t.squeezingGap&&n?Math.sin(this.walkCycle*1.5)*.07:0;if(this.bodyGroup.rotation.z=m,this.bodyGroup.position.set(g,r,_),this.carriedBoxGroup){this.carriedBoxGroup.visible=t.carryingBox;const v=t.carryingHeavy?1.24:.84;this.carriedBoxGroup.scale.setScalar(v)}if(this.chestOrb&&this.chestMat&&this.chestLight){const v=t.sputterPhase==="crackling"?Math.sin(t.time*58)>0?1.15:.06:t.sputterPhase==="extinguished"?.08:1,M=.94+.06*Math.sin(t.time*3.1)+.02*Math.sin(t.time*7.3),x=(t.lightPower*(o?.16:1)+t.lightCharge*1.05+t.burstFlash*1.45+t.taLeakPulse*.62)*v*M,I=Math.max(.24,.36+t.lightPower*.54+t.lightCharge*.58);if(this.chestOrb.scale.set(I*.92,I*1.16,I*.92),this.chestMat.emissiveIntensity=Math.max(.16,x*2.6),this.chestLight.intensity=Math.max(.18,x*3.8),this.chestLight.distance=4.2+t.lightPower*4.6+t.lightCharge*3.5+t.burstFlash*4.5,this.chestHalo&&this.chestHaloMat){this.chestHaloMat.uniforms.uTime.value=t.time,this.chestHaloMat.uniforms.uOpacity.value=Math.min(.75,Math.max(.06,x*.48));const A=Math.max(.35,.55+t.lightPower*.65+t.lightCharge*.72);this.chestHalo.scale.setScalar(A)}}this.rippleMat&&(this.rippleMat.uniforms.uTime.value=t.time,this.rippleMat.uniforms.uPower.value=t.lightPower,this.rippleMat.uniforms.uCharge.value=t.lightCharge,this.rippleMat.uniforms.uBurst.value=t.burstFlash,this.rippleMat.uniforms.uLeak.value=t.taLeakPulse,this.rippleMat.uniforms.uStealthed.value=o,this.rippleMat.uniforms.uSputter.value=t.sputterPhase==="crackling"?1:0,this.rippleMat.uniforms.uColorblind.value=t.colorblind?1:0),this.chargeArcMat&&(this.chargeArcMat.uniforms.uTime.value=t.time,this.chargeArcMat.uniforms.uCharge.value=t.lightCharge,this.chargeArcMat.uniforms.uGazeCount.value=t.gazeCount,this.chargeArcMat.uniforms.uExposure.value=t.exposureFrac,this.chargeArcMat.uniforms.uStealthed.value=o,this.chargeArcMat.uniforms.uStealthDeflect.value=t.stealthDeflect,this.chargeArcMat.uniforms.uSputter.value=t.sputterPhase==="crackling"?1:0),this.burstWaveMat&&(this.burstWaveMat.uniforms.uBurst.value=t.burstFlash);const p=t.lightCharge>.03;for(const v of this.chargeMotes){if(v.visible=p,!p)continue;const M=v.userData.angle,x=v.userData.phase,I=v.userData.heightOff,A=t.gazeCount>=2,C=A?-2.4:1.35+t.lightCharge*1.4,P=((x+t.time*C)%1+1)%1,w=A?.25+P*1.35:1.42*(1-P)+.14,S=M+t.time*(A?3.2:1.35)+P*1.1,L=1.08+(I-.85)*(1-P*.72);v.position.set(Math.cos(S)*w,L,Math.sin(S)*w);const W=.45+Math.sin(P*Math.PI)*(.62+t.lightCharge*.55);v.scale.setScalar(W)}}updateNPC(t){if(this.group.visible=!t.hidden,!t.hidden){if(this.group.position.set(t.x,0,t.z),this.bodyGroup.rotation.y=Math.PI/2-t.facing,this.alertGlint&&(this.alertGlint.visible=!!t.snappedToPlayer,t.snappedToPlayer)){const e=.86+.24*Math.sin(t.time*14);this.alertGlint.scale.set(e,.9+.3*e,1)}if(t.walking){this.walkCycle+=(t.dt??.016)*5.6;const e=Math.sin(this.walkCycle)*.34;this.leftLegPivot.rotation.x=e,this.rightLegPivot.rotation.x=-e,this.bodyGroup.position.y=Math.abs(Math.sin(this.walkCycle))*.028,t.holdingBox||(this.leftArmPivot.rotation.set(-e*.46,0,.06),this.rightArmPivot.rotation.set(e*.46,0,-.06)),this.taHairPivot&&(this.taHairPivot.rotation.z=Math.sin(this.walkCycle)*.06,this.taHairPivot.rotation.x=.06+Math.abs(Math.sin(this.walkCycle))*.05)}else this.leftLegPivot.rotation.x*=.85,this.rightLegPivot.rotation.x*=.85,this.bodyGroup.position.y=Math.sin(t.time*1.6+t.x)*.006,this.taHairPivot&&(this.taHairPivot.rotation.z=Math.sin(t.time*.9)*.025);if(t.holdingBox?(this.leftArmPivot.rotation.set(-.92,0,.2),this.rightArmPivot.rotation.set(-.92,0,-.2),this.headGroup.rotation.x=.32,this.upperBody.rotation.x=.16,this.carriedBoxGroup&&(this.carriedBoxGroup.visible=!0,this.carriedBoxGroup.scale.setScalar(1.18))):this.carriedBoxGroup&&(this.carriedBoxGroup.visible=!1),t.cuppingLight&&this.chestMat&&this.chestLight){const e=Math.sin(t.time*26)*.015;this.bodyGroup.position.x=e,this.upperBody.rotation.x=.24;const n=.62+.38*Math.sin(t.time*18);this.chestMat.emissiveIntensity=1.4*n,this.chestLight.intensity=1.45*n,this.chestHaloMat&&(this.chestHaloMat.uniforms.uTime.value=t.time,this.chestHaloMat.uniforms.uOpacity.value=.28*n)}}}}const Or={act1a:{bgHex:1910066,fogHex:2107960,fogDensity:.02,ambientHex:10400458,ambientInt:.44,hemiSkyHex:12768490,hemiGroundHex:2502719,hemiInt:.74,keyHex:14871802,keyInt:2.55,keyOffset:[-12.5,8.8,3.8],rimHex:11454178,rimInt:.72,rimOffset:[8.5,6.8,-9],bloomStrength:.28,bloomRadius:.58,bloomThreshold:.74,exposure:1.12,coldEnv:!1},act1b:{bgHex:1712686,fogHex:1976118,fogDensity:.019,ambientHex:10663630,ambientInt:.46,hemiSkyHex:13031662,hemiGroundHex:2634306,hemiInt:.76,keyHex:15003387,keyInt:2.65,keyOffset:[-12,9.6,4.4],rimHex:11585764,rimInt:.74,rimOffset:[9,7.2,-8.5],bloomStrength:.28,bloomRadius:.56,bloomThreshold:.74,exposure:1.14,coldEnv:!1},act2:{bgHex:1449256,fogHex:1712688,fogDensity:.022,ambientHex:9610942,ambientInt:.4,hemiSkyHex:11716318,hemiGroundHex:2239032,hemiInt:.68,keyHex:14477303,keyInt:2.25,keyOffset:[-11,9.4,4.2],rimHex:11585250,rimInt:.72,rimOffset:[8,6.5,-9],bloomStrength:.3,bloomRadius:.58,bloomThreshold:.74,exposure:1.08,coldEnv:!1},act3:{bgHex:1844274,fogHex:2107962,fogDensity:.018,ambientHex:10795216,ambientInt:.46,hemiSkyHex:13163248,hemiGroundHex:2765892,hemiInt:.78,keyHex:15134972,keyInt:2.6,keyOffset:[-7.5,10,-6.2],rimHex:11716836,rimInt:.68,rimOffset:[9,6.6,7],bloomStrength:.3,bloomRadius:.58,bloomThreshold:.74,exposure:1.14,coldEnv:!1},act3_cold:{bgHex:10137282,fogHex:10795212,fogDensity:.02,ambientHex:12571882,ambientInt:.44,hemiSkyHex:14478328,hemiGroundHex:6978962,hemiInt:.46,keyHex:14872831,keyInt:.88,keyOffset:[-3.2,13.5,3.6],rimHex:12638964,rimInt:.28,rimOffset:[5,7,-6],bloomStrength:.14,bloomRadius:.45,bloomThreshold:.88,exposure:.82,coldEnv:!0},act4a:{bgHex:1844531,fogHex:2239806,fogDensity:.02,ambientHex:10400458,ambientInt:.42,hemiSkyHex:12900076,hemiGroundHex:2371133,hemiInt:.72,keyHex:15134714,keyInt:2.45,keyOffset:[-7,8.8,-8.5],rimHex:13163248,rimInt:.82,rimOffset:[0,5.4,-12],bloomStrength:.3,bloomRadius:.6,bloomThreshold:.74,exposure:1.12,coldEnv:!1},act4b:{bgHex:1515565,fogHex:1844790,fogDensity:.017,ambientHex:10005700,ambientInt:.42,hemiSkyHex:12243176,hemiGroundHex:2305341,hemiInt:.72,keyHex:14740472,keyInt:2.45,keyOffset:[-11.5,10.6,4.4],rimHex:11848420,rimInt:.74,rimOffset:[9,7.4,-9.5],bloomStrength:.34,bloomRadius:.62,bloomThreshold:.7,exposure:1.12,coldEnv:!1}};function xl(i,t){const e=document.createElement("canvas");e.width=64,e.height=32;const n=e.getContext("2d");if(n){const a=n.createLinearGradient(0,0,0,32);t?(a.addColorStop(0,"#b8cce0"),a.addColorStop(.48,"#9eb4ca"),a.addColorStop(1,"#627488")):(a.addColorStop(0,"#6a7e98"),a.addColorStop(.42,"#c0d2e6"),a.addColorStop(.65,"#465468"),a.addColorStop(1,"#1a212d")),n.fillStyle=a,n.fillRect(0,0,64,32);const l=n.createRadialGradient(20,12,1,20,12,16);l.addColorStop(0,t?"rgba(255,255,255,0.45)":"rgba(220,234,250,0.52)"),l.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=l,n.fillRect(0,0,64,32)}const s=new Ee(e);s.mapping=Hs,s.colorSpace=se;const r=new So(i),o=r.fromEquirectangular(s);return s.dispose(),r.dispose(),o.texture}class k0{renderer;scene=new Ym;camera;composer;bloomPass;postPass;textures;darkEnvTex;coldEnvTex;ambientLight;keyLight;rimLight;fillLight;worldGroup=new ee;arch=null;playerRig=null;npcRigs=new Map;coneMeshes=new Map;cameraTarget=new R(0,.9,0);currentCamOffset=new R(0,6.4,8);currentMood=Or.act1a;stealthTintSmooth=0;redVignetteSmooth=0;chargeTensionSmooth=0;coldGradeSmooth=0;hapticPulse=0;keyOffset=new R(-12,9,4);rimOffset=new R(8.5,6.5,-9);config;container;constructor(t,e){this.container=t,this.config=e,this.renderer=new qm({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(t.clientWidth||1280,t.clientHeight||720),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Tl,this.renderer.toneMapping=Al,this.renderer.toneMappingExposure=1.06,t.appendChild(this.renderer.domElement),this.darkEnvTex=xl(this.renderer,!1),this.coldEnvTex=xl(this.renderer,!0),this.scene.environment=this.darkEnvTex,this.scene.background=new Rt(1448998),this.scene.fog=new Vi(1581100,.022);const n=(t.clientWidth||1280)/(t.clientHeight||720);this.camera=new He(35,n,.2,120),this.camera.position.set(0,6.4,8),this.camera.lookAt(0,.9,0),this.ambientLight=new f0(9347772,.24),this.scene.add(this.ambientLight),this.fillLight=new h0(11453148,1646378,.56),this.scene.add(this.fillLight),this.keyLight=new ml(14477303,2.35),this.keyLight.position.set(-12.5,8.6,3.6),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(1024,1024),this.keyLight.shadow.camera.near=2,this.keyLight.shadow.camera.far=54;const s=19;this.keyLight.shadow.camera.left=-s,this.keyLight.shadow.camera.right=s,this.keyLight.shadow.camera.top=s,this.keyLight.shadow.camera.bottom=-s,this.keyLight.shadow.bias=-4e-4,this.keyLight.shadow.normalBias=.025,this.keyLight.shadow.radius=2.8,this.scene.add(this.keyLight),this.scene.add(this.keyLight.target),this.rimLight=new ml(10401492,.62),this.rimLight.position.set(8.5,6.5,-9),this.scene.add(this.rimLight),this.scene.add(this.rimLight.target),this.textures=C0(),this.scene.add(this.worldGroup),this.composer=new x0(this.renderer),this.composer.addPass(new M0(this.scene,this.camera)),this.bloomPass=new Ei(new lt(Math.max(256,Math.floor((t.clientWidth||1280)*.5)),Math.max(144,Math.floor((t.clientHeight||720)*.5))),.32,.6,.72),this.composer.addPass(this.bloomPass),this.postPass=new fc(A0),this.composer.addPass(this.postPass)}resize(){const t=this.container.clientWidth||window.innerWidth,e=this.container.clientHeight||window.innerHeight;this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e),this.composer.setSize(t,e),this.bloomPass.setSize(Math.max(256,Math.floor(t*.5)),Math.max(144,Math.floor(e*.5)))}triggerHapticCornerPulse(t=1){this.hapticPulse=Math.max(this.hapticPulse,t)}snapCamera(t,e=.9,n){const s=1/this.config.PX_PER_METER;this.cameraTarget.set(t.x*s,e,t.y*s),n&&this.currentCamOffset.set(0,n.y,n.z),this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset),this.camera.lookAt(this.cameraTarget)}loadLevel(t,e){this.clearLevel();const n=Or[t.actId]??Or.act1a;this.currentMood=n,this.scene.environment=n.coldEnv?this.coldEnvTex:this.darkEnvTex,this.scene.background=new Rt(n.bgHex),this.scene.fog=new Vi(n.fogHex,n.fogDensity),this.ambientLight.color.setHex(n.ambientHex),this.ambientLight.intensity=n.ambientInt,this.fillLight.color.setHex(n.hemiSkyHex),this.fillLight.groundColor.setHex(n.hemiGroundHex),this.fillLight.intensity=n.hemiInt,this.keyLight.color.setHex(n.keyHex),this.keyLight.intensity=n.keyInt,this.keyOffset.set(...n.keyOffset),this.rimLight.color.setHex(n.rimHex),this.rimLight.intensity=n.rimInt,this.rimOffset.set(...n.rimOffset),this.bloomPass.strength=n.bloomStrength,this.bloomPass.radius=n.bloomRadius,this.bloomPass.threshold=n.bloomThreshold,this.renderer.toneMappingExposure=n.exposure,this.arch=L0(t,this.config.PX_PER_METER,this.textures),this.worldGroup.add(this.arch.root),this.playerRig=new vl("player"),this.worldGroup.add(this.playerRig.group);for(const r of t.npcs){if(!r.invisibleBody){const o=new vl(r.kind,{holdingPhone:r.holdingPhone,cuppingLight:r.cuppingLight});this.worldGroup.add(o.group),this.npcRigs.set(r.id,o)}if(r.cone){const o=S0(),a=new de,l=new k(a,o);l.position.y=.028,l.frustumCulled=!1,this.worldGroup.add(l);const c=w0(),h=new de,u=new k(h,c);u.frustumCulled=!1,this.worldGroup.add(u),this.coneMeshes.set(r.id,{mesh:l,material:o,geometry:a,volMesh:u,volMaterial:c,volGeometry:h})}}const s=1/this.config.PX_PER_METER;this.cameraTarget.set(e.x*s,.9,e.y*s),this.currentCamOffset.set(0,t.cameraOffset.y,t.cameraOffset.z),this.camera.position.copy(this.cameraTarget).add(this.currentCamOffset),this.camera.lookAt(this.cameraTarget)}clearLevel(){const t=new Set(Object.values(this.textures));this.worldGroup.traverse(e=>{const n=e;n.geometry&&n.geometry.dispose();const s=n.material;if(s){const r=Array.isArray(s)?s:[s];for(const o of r){const a=o;a.map&&!t.has(a.map)&&!a.map.userData?.shared&&a.map.dispose(),a.roughnessMap&&!t.has(a.roughnessMap)&&!a.roughnessMap.userData?.shared&&a.roughnessMap.dispose(),o.dispose()}}}),this.coneMeshes.clear(),this.npcRigs.clear(),this.playerRig=null,this.arch=null,this.scene.remove(this.worldGroup),this.worldGroup=new ee,this.scene.add(this.worldGroup)}dispose(){this.clearLevel();for(const t of Object.values(this.textures))t.dispose();this.darkEnvTex.dispose(),this.coldEnvTex.dispose(),this.composer.dispose(),this.renderer.dispose()}projectWorldToScreen(t,e=1.98){const n=1/this.config.PX_PER_METER,s=new R(t.x*n,e,t.y*n);s.project(this.camera);const r=this.container.clientWidth||window.innerWidth,o=this.container.clientHeight||window.innerHeight;return{x:(s.x*.5+.5)*r,y:(-s.y*.5+.5)*o,visible:s.z<1&&s.x>=-1.15&&s.x<=1.15&&s.y>=-1.15&&s.y<=1.15}}renderFrame(t){const e=1/this.config.PX_PER_METER,{level:n,player:s,npcs:r,occluders:o,act3:a,act4:l,settings:c,time:h,dt:u}=t;if(this.playerRig){const N=n.boxes.find(K=>K.id===s.carryingBoxId),q=Math.min(1,s.exposureTimer/Math.max(.1,this.config.GAZE_EXPOSURE_STAGGER)),O=s.stealthed&&s.gazeCount>0?1:0;this.playerRig.updatePlayer({x:s.pos.x*e,z:s.pos.y*e,facing:s.facing,speed:Math.hypot(s.vel.x,s.vel.y),stealthed:s.stealthed,lightPower:s.lightPower,lightCharge:s.lightCharge,burstFlash:s.burstFlash,taLeakPulse:s.taLeakPulse,taStutterFlash:s.taStutterFlash,gazeCount:s.gazeCount,exposureFrac:q,stealthDeflect:O,sputterPhase:s.sputterPhase,carryingBox:!!N,carryingHeavy:!!N?.heavy,squeezingGap:s.squeezingGap,glanceWorldAngle:t.glanceWorldAngle,colorblind:c.colorblindDualChannel,time:h,dt:u})}for(const N of r){const q=this.npcRigs.get(N.id);if(q){const K=!!(N.walkingAway||N.patrolPath&&N.patrolPath.length>=2),T=N.id==="a3c_roommate_outside"||N.id==="roommate_npc"&&!!(n.boxes[0]&&n.boxes[0].state==="rejected");q.updateNPC({x:N.pos.x*e,z:N.pos.y*e,facing:N.facing,cuppingLight:N.cuppingLight,walking:K,holdingBox:T,snappedToPlayer:!!N.snappedToPlayer,time:h,dt:u,hidden:N.hidden})}const O=this.coneMeshes.get(N.id);if(O&&N.cone){const K=N.cone.active&&!N.hidden;if(O.mesh.visible=K,O.volMesh.visible=K,K){const T=Lc(N.cone,o);this.updateConeGeometry(O.geometry,N.cone.origin,T,e),this.updateVolumetricConeGeometry(O.volGeometry,N.cone.origin,T,e,N.invisibleBody?2.45:1.46);let F=1;n.actId==="act4b"&&N.id!=="epilogue_far_gaze"&&(l.phase==="final_window"?F=.24:(l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor")&&(F=0));const D=O.material.uniforms;D.uTime.value=h,D.uOrigin.value.set(N.cone.origin.x*e,N.cone.origin.y*e),D.uRange.value=N.cone.range*e,D.uSnapped.value=N.snappedToPlayer?1:0,D.uIndifferent.value=N.cone.indifferent?1:0,D.uColorblind.value=c.colorblindDualChannel?1:0,D.uReduceFlash.value=c.reduceFlash?1:0,D.uOpacity.value=F;const z=O.volMaterial.uniforms;z.uTime.value=h,z.uSnapped.value=N.snappedToPlayer?1:0,z.uIndifferent.value=N.cone.indifferent?1:0,z.uReduceFlash.value=c.reduceFlash?1:0,z.uOpacity.value=F}}}const f=n.actId==="act4b"&&(l.phase==="revealing_cracks"||l.phase==="opening_door"),d=n.actId==="act4b"&&(l.phase==="walking_through"||l.phase==="epilogue_corridor");if(n.actId==="act4b"){const N=f?this.currentMood.keyInt*.45:d?this.currentMood.keyInt*.88:this.currentMood.keyInt;this.keyLight.intensity+=(N-this.keyLight.intensity)*Math.min(1,u*3.5);const q=d?.024:this.currentMood.fogDensity;this.scene.fog instanceof Vi&&(this.scene.fog.density+=(q-this.scene.fog.density)*Math.min(1,u*2.5))}if(this.arch){const N=n.actId==="act4b"&&(l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"||l.phase==="credits");for(const T of this.arch.guideMeshes)T.visible=!N;for(const T of this.arch.curtains){const F=T.userData.phase||0;T.rotation.z=Math.sin(h*.85+F)*.065,T.rotation.x=Math.cos(h*.62+F*1.15)*.048}for(const T of this.arch.sunbeamMats)T.uniforms.uTime.value=h;for(const T of this.arch.animatedEmbers)T.uniforms.uTime.value=h;const q=this.config.LIGHT_BURST_RADIUS;for(const T of n.boxes){const F=this.arch.boxVisuals.get(T.id);if(!F)continue;const D=T.state==="waiting";F.group.visible=D,F.trailLine.visible=D||T.state==="carried",F.group.position.set(T.pos.x*e,0,T.pos.y*e),F.dashedRing.rotation.y=h*.22;const J=D&&Me(s.pos,T.pos)<=q?s.lightCharge:0;F.dashedRing.scale.setScalar(1+J*.14),F.wireMat.color.setHex(J>.05?16769184:13951730),F.dropMarker.visible=D||T.state==="carried";const tt=T.state==="carried"?.28+.1*Math.sin(h*3.4):.06;F.dropBeaconMat.opacity+=(tt-F.dropBeaconMat.opacity)*Math.min(1,u*6)}for(const T of n.nodes){const F=this.arch.nodeVisuals.get(T.id);if(!F)continue;const D=.84+.16*Math.sin(h*2.2),J=Me(s.pos,T.pos)<=Math.max(T.radius,q)&&s.lightCharge>.02?s.lightCharge:0;if(F.ringMesh.scale.setScalar(1+J*.16),F.ringMat.opacity=T.active&&!T.completed&&!N?Math.min(.88,.36*D+J*.44):0,T.kind==="tutorial_lamp"){const tt=T.completed?2.85:.72+.2*D+J*1.35;if(F.coreMat.emissiveIntensity+=(tt-F.coreMat.emissiveIntensity)*Math.min(1,u*5.5),F.pointLight){const X=T.completed?5.2:1.45*D+J*2.1;F.pointLight.intensity+=(X-F.pointLight.intensity)*Math.min(1,u*5)}}else if(T.kind==="act_exit_door"){if(F.coreMat.emissiveIntensity=T.active?2.1*D:0,F.pointLight&&(F.pointLight.intensity=T.active?3.8:0),F.doorPivot){const tt=T.active?-Math.PI*.46:0;F.doorPivot.rotation.y+=(tt-F.doorPivot.rotation.y)*Math.min(1,u*4.5)}if(F.doorSpillMat){const tt=T.active?.76*D:0;F.doorSpillMat.opacity+=(tt-F.doorSpillMat.opacity)*Math.min(1,u*5)}}else T.kind==="act4_final_door"&&l.phase==="final_window"&&l.doorInhalePulse>0&&(F.ringMat.opacity=.26*l.doorInhalePulse+J*.45)}const O=this.arch.dynamicDoor;if(O){if(O.kind==="narrowing_opportunity"&&O.leafB&&O.slitGlow&&O.slitLight){const T=O.baseWidthM*.46*a.doorOpenFraction,F=O.baseWidthM*.25;O.leafA.position.z=-(T+F),O.leafB.position.z=T+F,O.slitGlow.scale.y=Math.max(.01,a.doorOpenFraction),O.slitGlow.material.opacity=a.doorOpenFraction<=.005?0:.14+.8*a.doorOpenFraction,O.slitBeam&&(O.slitBeam.visible=a.doorOpenFraction>.02,O.slitBeam.scale.x=Math.max(.05,a.doorOpenFraction)),O.slitLight.intensity=5.4*a.doorOpenFraction}else if(O.kind==="cold_closing"&&O.leafB){const T=O.baseWidthM*.46*a.coldRoomDoorSlitFraction,F=O.baseWidthM*.26;O.leafA.position.x=-(T+F),O.leafB.position.x=T+F}else if(O.kind==="finale_monument"&&O.crackGroups){const T=l.phase==="revealing_cracks"||l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"||l.phase==="credits",F=new Set;if(T){const z=[0,2,3,4,5,6,7,8];let J=0;for(const tt of l.revealedCrackIndices)t.crackLog[tt]?.isCrookedEmbarrassment?F.add(1):J<z.length&&F.add(z[J++])}if(O.crackGroups.forEach((z,J)=>{const tt=F.has(J);if(z.group.visible=tt,tt){const X=l.phase==="revealing_cracks"?3.5:2.1;for(const j of z.materials)j.opacity=Math.min(1,j.opacity+u*9),j.emissiveIntensity+=(X-j.emissiveIntensity)*Math.min(1,u*8)}}),O.bottomCrackGlow){const z=T?Math.min(1,l.revealedCrackIndices.length/Math.max(1,t.crackLog.length)):0,J=l.phase==="revealing_cracks"?.56*z:l.phase==="opening_door"||l.phase==="walking_through"?.78*Math.max(z,l.doorOpenProgress):0;O.bottomCrackGlow.opacity+=(J-O.bottomCrackGlow.opacity)*Math.min(1,u*6)}const D=l.doorMode==="full"?Math.PI*.48*l.doorOpenProgress:l.doorMode==="narrow"?Math.PI*.125*l.doorOpenProgress:0;if(O.leafA.rotation.y=-D,O.leafB&&(O.leafB.rotation.y=D),O.doorFrontLight){const z=l.phase==="revealing_cracks"?2.15:2.65;O.doorFrontLight.intensity+=(z-O.doorFrontLight.intensity)*Math.min(1,u*4)}O.slitLight&&(O.slitLight.intensity=l.phase==="revealing_cracks"?1.5*Math.min(1,l.revealedCrackIndices.length/4):l.phase==="opening_door"||l.phase==="walking_through"||l.phase==="epilogue_corridor"?(l.doorMode==="full"?4.4:2.1)*l.doorOpenProgress:0)}}const K=this.arch.dustPoints.geometry.getAttribute("position");for(let T=0;T<K.count;T++){const F=K.getY(T)+Math.sin(h*.38+T*1.1)*u*.028,D=K.getX(T)+Math.cos(h*.26+T*.7)*u*.022;K.setXYZ(T,D,F>3.4?.28:F<.15?3.1:F,K.getZ(T))}K.needsUpdate=!0}const g=!t.cameraFocusOverride&&!t.cameraZoomOverride,_=g&&s.stealthed?1:0,m=g?fa.clamp(s.vel.x*.0014,-.35,.35):0,p=g?fa.clamp(s.vel.y*.0014,-.35,.35):0,v=(t.cameraFocusOverride?.x??s.pos.x)*e+m,M=(t.cameraFocusOverride?.y??s.pos.y)*e+p,x=t.cameraTargetY??.92-_*.18,I=new R(v,x,M);this.cameraTarget.lerp(I,Math.min(1,u*4.6));const A=(t.cameraZoomOverride?.y??n.cameraOffset.y)-_*.5,C=(t.cameraZoomOverride?.z??n.cameraOffset.z)-_*.44;this.currentCamOffset.lerp(new R(0,A,C),Math.min(1,u*3.4));const P=t.trauma*t.trauma*.2*c.shakeScale,w=P>5e-4?(Math.random()-.5)*2*P:0,S=P>5e-4?(Math.random()-.5)*2*P:0;this.camera.position.set(this.cameraTarget.x+this.currentCamOffset.x+w,this.cameraTarget.y+this.currentCamOffset.y,this.cameraTarget.z+this.currentCamOffset.z+S),this.camera.lookAt(this.cameraTarget),this.keyLight.position.set(this.cameraTarget.x+this.keyOffset.x,this.keyOffset.y,this.cameraTarget.z+this.keyOffset.z),this.keyLight.target.position.copy(this.cameraTarget),this.keyLight.target.updateMatrixWorld(),this.rimLight.position.set(this.cameraTarget.x+this.rimOffset.x,this.rimOffset.y,this.cameraTarget.z+this.rimOffset.z),this.rimLight.target.position.copy(this.cameraTarget),this.rimLight.target.updateMatrixWorld();const L=s.stealthed?1:0;this.stealthTintSmooth+=(L-this.stealthTintSmooth)*Math.min(1,u*10);const W=s.chargingLight||s.sputterPhase==="rising"||s.sputterPhase==="crackling"?Math.min(1,.32+s.lightCharge*.68):0;this.chargeTensionSmooth+=(W-this.chargeTensionSmooth)*Math.min(1,u*8.5);const U=!s.stealthed&&s.gazeCount>0?Math.min(1,.42+s.gazeCount*.24+s.lightCharge*.24):s.rejectStaggerTimer>0?.82:0;this.redVignetteSmooth+=(U-this.redVignetteSmooth)*Math.min(1,u*8),this.coldGradeSmooth+=(n.coldTint-this.coldGradeSmooth)*Math.min(1,u*3.5),this.hapticPulse=Math.max(0,this.hapticPulse-u*2.6),this.postPass.uniforms.uTime.value=h,this.postPass.uniforms.uRedVignette.value=this.redVignetteSmooth,this.postPass.uniforms.uChargeTension.value=this.chargeTensionSmooth,this.postPass.uniforms.uStealthTint.value=this.stealthTintSmooth,this.postPass.uniforms.uColdGrade.value=this.coldGradeSmooth,this.postPass.uniforms.uHapticPulse.value=c.audioHapticPulse?this.hapticPulse:0,this.postPass.uniforms.uFadeBlack.value=t.fadeBlack,this.composer.render()}updateConeGeometry(t,e,n,s){const r=n.length;if(r<2)return;const o=r-1,a=new Float32Array(o*9),l=e.x*s,c=e.y*s;for(let h=0;h<o;h++){const u=n[h],f=n[h+1],d=h*9;a[d]=l,a[d+1]=0,a[d+2]=c,a[d+3]=u.x*s,a[d+4]=0,a[d+5]=u.y*s,a[d+6]=f.x*s,a[d+7]=0,a[d+8]=f.y*s}t.setAttribute("position",new Be(a,3)),t.computeVertexNormals()}updateVolumetricConeGeometry(t,e,n,s,r){const o=n.length;if(o<2)return;const a=o-1,l=[Math.floor(o*.34),Math.floor(o*.66)],c=a+2+l.length,h=new Float32Array(c*9),u=new Float32Array(c*6),f=e.x*s,d=e.y*s;for(let _=0;_<a;_++){const m=n[_],p=n[_+1],v=_*9,M=_*6;h[v]=f,h[v+1]=r,h[v+2]=d,h[v+3]=m.x*s,h[v+4]=.04,h[v+5]=m.y*s,h[v+6]=p.x*s,h[v+7]=.04,h[v+8]=p.y*s,u[M]=.5,u[M+1]=0,u[M+2]=_/a,u[M+3]=1,u[M+4]=(_+1)/a,u[M+5]=1}const g=[n[0],n[o-1],...l.map(_=>n[Math.max(0,Math.min(o-1,_))])];for(let _=0;_<g.length;_++){const m=g[_],p=a+_,v=p*9,M=p*6;h[v]=f,h[v+1]=r,h[v+2]=d,h[v+3]=f,h[v+4]=.04,h[v+5]=d,h[v+6]=m.x*s,h[v+7]=.04,h[v+8]=m.y*s,u[M]=.25+_*.15,u[M+1]=0,u[M+2]=.25+_*.15,u[M+3]=.3,u[M+4]=.85,u[M+5]=1}t.setAttribute("position",new Be(h,3)),t.setAttribute("uv",new Be(u,2))}}const z0=new Set(["ShiftLeft","ShiftRight","ControlLeft","ControlRight","MetaLeft","MetaRight"]);function G0(){return{stealth:"KeyJ",light:"KeyK"}}function sn(i){return i.startsWith("Key")?i.slice(3):i==="Space"?"空格":i.startsWith("Digit")?i.slice(5):i}class H0{keys=new Set;leftMouseHeld=!1;rightMouseHeld=!1;prevLightHeld=!1;prevStealthHeld=!1;latchedLightPress=!1;latchedStealthPress=!1;bindings;onPauseToggle;onAnyGesture;rebindingTarget=null;rebindCallback=null;canvasEl;constructor(t,e,n,s){this.canvasEl=t,this.bindings={...e},this.onPauseToggle=n,this.onAnyGesture=s,window.addEventListener("keydown",this.handleKeyDown,{passive:!1}),window.addEventListener("keyup",this.handleKeyUp),window.addEventListener("blur",this.handleBlur),t.addEventListener("mousedown",this.handleMouseDown),window.addEventListener("mouseup",this.handleMouseUp),t.addEventListener("contextmenu",this.handleContextMenu)}getBindings(){return{...this.bindings}}startRebind(t,e){this.rebindingTarget=t,this.rebindCallback=e}cancelRebind(){this.rebindingTarget=null,this.rebindCallback=null}clearAll(){this.keys.clear(),this.leftMouseHeld=!1,this.rightMouseHeld=!1,this.latchedLightPress=!1,this.latchedStealthPress=!1}handleKeyDown=t=>{if(this.onAnyGesture(),(t.code==="Space"||t.code==="ArrowUp"||t.code==="ArrowDown"||t.code==="ArrowLeft"||t.code==="ArrowRight")&&t.preventDefault(),this.rebindingTarget&&this.rebindCallback){if(t.preventDefault(),t.code==="Escape"){const n=this.rebindCallback;this.cancelRebind(),n(null,"已取消改键");return}if(z0.has(t.code)){this.rebindCallback(null,"为避免粘滞键或关闭标签页，禁止绑定 Shift / Ctrl");return}this.bindings[this.rebindingTarget]=t.code;const e=this.rebindCallback;this.cancelRebind(),e(t.code);return}if(t.code==="Escape"&&!t.repeat){this.onPauseToggle();return}t.repeat||((t.code===this.bindings.light||t.code==="Space")&&(this.latchedLightPress=!0),t.code===this.bindings.stealth&&(this.latchedStealthPress=!0)),this.keys.add(t.code)};handleKeyUp=t=>{this.keys.delete(t.code)};handleMouseDown=t=>{this.onAnyGesture(),t.button===0&&(this.leftMouseHeld=!0,this.latchedLightPress=!0),t.button===2&&(t.preventDefault(),this.rightMouseHeld=!0,this.latchedStealthPress=!0)};handleMouseUp=t=>{t.button===0&&(this.leftMouseHeld=!1),t.button===2&&(this.rightMouseHeld=!1)};handleContextMenu=t=>{t.preventDefault()};handleBlur=()=>{this.clearAll()};poll(){let t=0,e=0;(this.keys.has("KeyA")||this.keys.has("ArrowLeft"))&&(t-=1),(this.keys.has("KeyD")||this.keys.has("ArrowRight"))&&(t+=1),(this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(e-=1),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(e+=1);const n=this.keys.has(this.bindings.stealth)||this.rightMouseHeld,s=this.keys.has(this.bindings.light)||this.keys.has("Space")||this.leftMouseHeld,r={moveX:t,moveY:e,stealthHeld:n,lightHeld:s,lightJustPressed:this.latchedLightPress||s&&!this.prevLightHeld,stealthJustPressed:this.latchedStealthPress||n&&!this.prevStealthHeld};return this.latchedLightPress=!1,this.latchedStealthPress=!1,this.prevLightHeld=s,this.prevStealthHeld=n,r}dispose(){window.removeEventListener("keydown",this.handleKeyDown),window.removeEventListener("keyup",this.handleKeyUp),window.removeEventListener("blur",this.handleBlur),this.canvasEl.removeEventListener("mousedown",this.handleMouseDown),window.removeEventListener("mouseup",this.handleMouseUp),this.canvasEl.removeEventListener("contextmenu",this.handleContextMenu)}}class V0{root;titleEl;pauseBtnEl;actWhisperEl;clockEl;bubbleLayerEl;actionWhisperEl;intertitleEl;intertitleTextEl;creditsEl;creditsContentEl;pauseModalEl;stealthKeyBtn;lightKeyBtn;rebindNoteEl;debugMetaEl=null;bubbleNodes=new Map;whisperTimeout=null;constructor(t,e,n,s,r,o){this.root=t,this.root.innerHTML="",this.titleEl=document.createElement("section"),this.titleEl.className="title-screen",this.titleEl.innerHTML=`
      <div class="title-ember" aria-hidden="true"></div>
      <h1 class="title-heading">别看我</h1>
      <p class="title-sub">按住隐身躲开目光 · 长按亮灯推开自己的门</p>
      <button type="button" class="btn-start" id="btn-start-game">走进走廊</button>
      <div class="title-controls">
        <span><kbd>WASD</kbd> / 方向键 移动</span>
        <span><kbd>${sn(n.stealth)}</kbd> / 右键 隐身</span>
        <span><kbd>${sn(n.light)}</kbd> / <kbd>空格</kbd> / 左键 亮灯</span>
      </div>
    `,this.root.appendChild(this.titleEl),this.titleEl.querySelector("#btn-start-game")?.addEventListener("click",g=>{g.currentTarget?.blur(),this.titleEl.classList.add("hidden"),o.onStartGame()}),this.actWhisperEl=document.createElement("div"),this.actWhisperEl.className="act-whisper",this.root.appendChild(this.actWhisperEl),this.pauseBtnEl=document.createElement("button"),this.pauseBtnEl.type="button",this.pauseBtnEl.className="pause-trigger hidden",this.pauseBtnEl.textContent="ESC · 设置",this.pauseBtnEl.addEventListener("click",()=>o.onTogglePause()),this.root.appendChild(this.pauseBtnEl),this.clockEl=document.createElement("div"),this.clockEl.className="arena-clock",this.clockEl.textContent="05:00",this.root.appendChild(this.clockEl),this.bubbleLayerEl=document.createElement("div"),this.bubbleLayerEl.className="bubble-layer",this.root.appendChild(this.bubbleLayerEl),this.actionWhisperEl=document.createElement("div"),this.actionWhisperEl.className="action-whisper",this.root.appendChild(this.actionWhisperEl),this.intertitleEl=document.createElement("div"),this.intertitleEl.className="intertitle-layer",this.intertitleTextEl=document.createElement("p"),this.intertitleTextEl.className="intertitle-text",this.intertitleEl.appendChild(this.intertitleTextEl),this.root.appendChild(this.intertitleEl),this.creditsEl=document.createElement("div"),this.creditsEl.className="credits-layer",this.creditsContentEl=document.createElement("div"),this.creditsContentEl.className="credits-content",this.creditsContentEl.innerHTML=`
      <p class="credits-title">别看我</p>
      <p class="credits-line">Don't Look At Me</p>
      <p class="credits-line" style="margin-top: 18px;">谢谢你走完这一程</p>
      <button type="button" class="btn-replay" id="btn-replay-game">重新走一遍</button>
    `,this.creditsEl.appendChild(this.creditsContentEl),this.root.appendChild(this.creditsEl),this.creditsEl.querySelector("#btn-replay-game")?.addEventListener("click",()=>{o.onReplayGame()}),this.pauseModalEl=document.createElement("div"),this.pauseModalEl.className="pause-modal hidden",this.pauseModalEl.innerHTML=`
      <div class="pause-panel" role="dialog" aria-label="暂停与无障碍设置">
        <h2>暂停与无障碍</h2>
        <div class="setting-row">
          <span>隐身按键（兼支持鼠标右键）</span>
          <button type="button" class="rebind-btn" id="rebind-stealth">${sn(n.stealth)}</button>
        </div>
        <div class="setting-row">
          <span>亮灯按键（兼支持空格 / 左键）</span>
          <button type="button" class="rebind-btn" id="rebind-light">${sn(n.light)}</button>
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
    `,this.root.appendChild(this.pauseModalEl),this.stealthKeyBtn=this.pauseModalEl.querySelector("#rebind-stealth"),this.lightKeyBtn=this.pauseModalEl.querySelector("#rebind-light"),this.rebindNoteEl=this.pauseModalEl.querySelector("#rebind-note"),this.stealthKeyBtn.addEventListener("click",()=>{this.stealthKeyBtn.classList.add("listening"),this.rebindNoteEl.textContent="请按下新的隐身键（Esc 取消）…",o.onStartRebind("stealth",(g,_)=>{this.stealthKeyBtn.classList.remove("listening"),g?(this.stealthKeyBtn.textContent=sn(g),this.rebindNoteEl.textContent=`已将隐身键改为 ${sn(g)}`):_&&(this.rebindNoteEl.textContent=_)})}),this.lightKeyBtn.addEventListener("click",()=>{this.lightKeyBtn.classList.add("listening"),this.rebindNoteEl.textContent="请按下新的亮灯键（Esc 取消）…",o.onStartRebind("light",(g,_)=>{this.lightKeyBtn.classList.remove("listening"),g?(this.lightKeyBtn.textContent=sn(g),this.rebindNoteEl.textContent=`已将亮灯键改为 ${sn(g)}`):_&&(this.rebindNoteEl.textContent=_)})});const a=this.pauseModalEl.querySelector("#opt-shake"),l=this.pauseModalEl.querySelector("#shake-val");a.addEventListener("input",()=>{const g=Number(a.value);l.textContent=`${g}%`,o.onSettingsChange({shakeScale:g/100})});const c=this.pauseModalEl.querySelector("#opt-reduce-flash");c.addEventListener("change",()=>{o.onSettingsChange({reduceFlash:c.checked})});const h=this.pauseModalEl.querySelector("#opt-colorblind");h.addEventListener("change",()=>{o.onSettingsChange({colorblindDualChannel:h.checked})});const u=this.pauseModalEl.querySelector("#opt-haptic");u.addEventListener("change",()=>{o.onSettingsChange({audioHapticPulse:u.checked})});const f=this.pauseModalEl.querySelector("#opt-vol"),d=this.pauseModalEl.querySelector("#vol-val");f.addEventListener("input",()=>{const g=Number(f.value);d.textContent=`${g}%`,o.onSettingsChange({masterVolume:g/100})}),this.pauseModalEl.querySelector("#btn-resume-game")?.addEventListener("click",()=>{o.onResumeGame()}),r&&this.mountDebugPanel(s,o)}mountDebugPanel(t,e){const n=document.createElement("aside");n.className="debug-panel",n.id="debug-panel",n.innerHTML=`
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
    `,this.root.appendChild(n),this.debugMetaEl=n.querySelector("#debug-meta"),n.querySelectorAll("[data-jump]").forEach(o=>{o.addEventListener("click",()=>{this.titleEl.classList.add("hidden"),e.onDebugJump?.(o.dataset.jump||"act1a")})}),n.querySelectorAll("[data-sfx]").forEach(o=>{o.addEventListener("click",()=>{e.onDebugAudioTest?.(o.dataset.sfx)})});const s=[{key:"BASE_MOVE_SPEED",label:"移速",min:140,max:300,step:5},{key:"STEALTH_SPEED_MULT",label:"隐身倍率",min:.9,max:1.25,step:.01},{key:"LIGHT_CHARGE_TIME",label:"亮灯蓄力s",min:.6,max:2.2,step:.05},{key:"CRACK_SEED_DB_OFFSET",label:"埋点dB",min:-26,max:-4,step:1},{key:"GAZE_EXPOSURE_STAGGER",label:"暴露硬直s",min:.8,max:3,step:.1}],r=n.querySelector("#debug-sliders");for(const o of s){const a=document.createElement("div");a.className="debug-slider-row";const l=document.createElement("span");l.textContent=`${o.label}: ${t[o.key]}`;const c=document.createElement("input");c.type="range",c.min=String(o.min),c.max=String(o.max),c.step=String(o.step),c.value=String(t[o.key]),c.addEventListener("input",()=>{const h=Number(c.value);l.textContent=`${o.label}: ${h}`,e.onDebugConfigChange?.(o.key,h)}),a.appendChild(l),a.appendChild(c),r.appendChild(a)}}showTitle(){this.titleEl.classList.remove("hidden"),this.pauseBtnEl.classList.add("hidden"),this.hideCredits(),this.hideIntertitle(),this.setArenaClock(null),this.setActionWhisper(null)}hideTitle(){this.titleEl.classList.add("hidden")}setPauseButtonVisible(t){this.pauseBtnEl.classList.toggle("hidden",!t)}setPaused(t){this.pauseModalEl.classList.toggle("hidden",!t)}setActionWhisper(t){if(!t){this.actionWhisperEl.classList.remove("visible");return}this.actionWhisperEl.textContent!==t&&(this.actionWhisperEl.textContent=t),this.actionWhisperEl.classList.add("visible")}flashActWhisper(t){t&&(this.actWhisperEl.textContent=t,this.actWhisperEl.classList.add("visible"),this.whisperTimeout!==null&&window.clearTimeout(this.whisperTimeout),this.whisperTimeout=window.setTimeout(()=>{this.actWhisperEl.classList.remove("visible")},3400))}clearActWhisper(){this.whisperTimeout!==null&&(window.clearTimeout(this.whisperTimeout),this.whisperTimeout=null),this.actWhisperEl.classList.remove("visible")}setArenaClock(t,e=!1){if(!t){this.clockEl.classList.remove("visible","urgent");return}this.clockEl.textContent=t,this.clockEl.classList.add("visible"),this.clockEl.classList.toggle("urgent",e)}showIntertitle(t){this.intertitleTextEl.textContent=t,this.intertitleEl.classList.add("visible")}hideIntertitle(){this.intertitleEl.classList.remove("visible")}showCredits(t){this.pauseBtnEl.classList.add("hidden"),this.setArenaClock(null),this.clearBubbles(),this.setActionWhisper(null),this.creditsEl.classList.toggle("instant",t),this.creditsEl.classList.add("visible"),this.creditsContentEl.classList.remove("shown"),window.setTimeout(()=>{this.creditsContentEl.classList.add("shown")},t?1200:500)}hideCredits(){this.creditsEl.classList.remove("visible","instant"),this.creditsContentEl.classList.remove("shown")}updateBubbles(t){const e=new Set;for(const n of t){if(!n.visible||!n.text)continue;e.add(n.id);let s=this.bubbleNodes.get(n.id);s||(s=document.createElement("div"),s.className="world-bubble",this.bubbleLayerEl.appendChild(s),this.bubbleNodes.set(n.id,s)),s.textContent=n.text,s.className=`world-bubble ${n.tone!=="neutral"?n.tone:""}`,s.style.left=`${Math.round(n.screenX)}px`,s.style.top=`${Math.round(n.screenY)}px`}for(const[n,s]of this.bubbleNodes.entries())e.has(n)||(s.remove(),this.bubbleNodes.delete(n))}clearBubbles(){for(const t of this.bubbleNodes.values())t.remove();this.bubbleNodes.clear(),this.setActionWhisper(null)}updateDebugMeta(t){this.debugMetaEl&&(this.debugMetaEl.innerHTML=`
      Act: ${t.actId} (${t.phase})<br/>
      Cracks: ${t.crackCount}/9 [${t.crackIds.join(", ")}]<br/>
      LightPower: ${t.lightPower.toFixed(2)} | Gazes: ${t.gazeCount}<br/>
      Roommate: ${t.bond}
    `)}}class W0{config;ledger=new Rc;sound;renderer;input;ui;settings={shakeScale:.85,reduceFlash:!1,colorblindDualChannel:!0,audioHapticPulse:!1,masterVolume:.82};level;player;act3=Di();act4=ns();roommateBond="bond_warm";started=!1;paused=!1;renderFrozen=!1;debugEnabled;rafId=null;lastTimestamp=0;elapsedTime=0;hitstopTimer=0;trauma=0;fadeBlack=0;transitionState={active:!1,phase:"out",timer:0};act1CallActive=!1;act2StageActive=!1;act2ApplauseTimer=0;act3OpeningPanTimer=0;act4CaptainGlimpseTimer=0;act4CaptainGlimpseStarted=!1;act4TaTimer=0;act4TaDeparted=!1;epilogueGraceTimer=0;creditsShown=!1;transientBubbles=[];constructor(t,e){this.config=yc(),this.debugEnabled=typeof window<"u"&&new URLSearchParams(window.location.search).get("debug")==="1",this.sound=new xc(this.config),this.renderer=new k0(t,this.config);const n=G0();this.input=new H0(t,n,()=>this.togglePause(),()=>this.sound.unlock()),this.ui=new V0(e,this.settings,n,this.config,this.debugEnabled,{onStartGame:()=>this.startNewRun(),onReplayGame:()=>this.startNewRun(),onResumeGame:()=>this.setPaused(!1),onTogglePause:()=>this.togglePause(),onSettingsChange:s=>this.applySettings(s),onStartRebind:(s,r)=>this.input.startRebind(s,r),onDebugJump:s=>this.handleDebugJump(s),onDebugConfigChange:(s,r)=>{this.config[s]=r,this.sound.setConfig(this.config)},onDebugAudioTest:s=>{this.sound.unlock(),s==="buried"?this.sound.playCrackSeed("buried"):s==="finale"?this.sound.playCrackSeed("finale"):s==="epilogue"?this.sound.playCrackSeed("epilogue"):s==="door_narrow"?this.sound.playDoorOpen("narrow"):s==="door_full"?this.sound.playDoorOpen("full"):this.sound.playFinaleCrackWithEcho(s,0)}}),this.level=sa("act1a",this.config,this.roommateBond),this.player=ra(this.level.playerStart,.85),this.renderer.loadLevel(this.level,this.player.pos),window.addEventListener("resize",()=>this.renderer.resize()),window.addEventListener("beforeunload",()=>this.dispose()),this.exposeTestHook(),this.startLoop()}exposeTestHook(){const t=window;t.__GAME_TEST__={start:()=>{this.ui.hideTitle(),this.startNewRun()},jump:e=>{this.ui.hideTitle(),this.handleDebugJump(e)},getState:()=>({started:this.started,paused:this.paused,actId:this.level.actId,playerPos:{...this.player.pos},lightPower:this.player.lightPower,stealthed:this.player.stealthed,gazeCount:this.player.gazeCount,crackCount:this.ledger.count,crackLog:this.ledger.log.map(e=>({event_id:e.event_id,scene_echo_tag:e.scene_echo_tag,outcome:e.outcome})),roommateBond:this.roommateBond,act3Outcome:this.act3.outcome,act4Phase:this.act4.phase,act4DoorMode:this.act4.doorMode,revealedCracks:[...this.act4.revealedCrackIndices]}),stepAct2SputterDemo:()=>{this.ui.hideTitle(),this.started=!0,this.loadAct("act2",.78),this.player.pos={x:0,y:-185},this.renderer.snapCamera({x:-75,y:-168},.95,{y:5.2,z:6.8}),this.activateAct2Stage(),this.player.sputterPhase="rising",this.player.sputterTimer=.35,this.player.lightCharge=.38},triggerFinaleRevealAtMidpoint:e=>{this.ui.hideTitle(),this.started=!0,this.ledger.seedForDebug(e),this.loadAct("act4b",.2),this.player.pos={x:0,y:-148},Us(this.act4,this.ledger,this.config),this.act4.revealTimer=.2,this.act4.revealedCrackIndices=this.act4.revealSchedule.map(n=>n.index),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-254},2.02,{y:.55,z:7})},setPlayerPos:(e,n)=>{this.player.pos.x=e,this.player.pos.y=n,this.renderer.snapCamera(this.player.pos,.85)},togglePause:()=>this.togglePause(),setRenderFrozen:e=>{this.renderFrozen!==e&&(this.renderFrozen=e,e?this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null):(this.lastTimestamp=performance.now(),this.startLoop()))}}}startNewRun(){this.sound.unlock(),this.started=!0,this.paused=!1,this.creditsShown=!1,this.ledger.reset(),this.roommateBond="bond_warm",this.act3=Di(),this.act4=ns(),this.ui.hideCredits(),this.ui.hideIntertitle(),this.ui.setPaused(!1),this.ui.setPauseButtonVisible(!0),this.loadAct("act1a",.85)}applySettings(t){this.settings={...this.settings,...t},t.masterVolume!==void 0&&this.sound.setMasterVolume(t.masterVolume)}togglePause(){!this.started||this.creditsShown||this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="epilogue_corridor")||this.setPaused(!this.paused)}setPaused(t){this.paused=t,this.ui.setPaused(t),t?this.input.clearAll():this.lastTimestamp=performance.now()}handleDebugJump(t){if(this.sound.unlock(),this.started=!0,this.paused=!1,this.creditsShown=!1,this.ui.hideCredits(),this.ui.hideIntertitle(),this.ui.setPaused(!1),this.ui.setPauseButtonVisible(!0),t==="act3_cold"){this.act3=Di(),this.roommateBond="bond_cooled",this.act3.roommateState="rejected",this.act3.bond="bond_cooled",this.act3.outcome="rejected_entered",this.act3.coldRoomActive=!0,this.act3.coldRoomStartPower=.78,this.act3.coldRoomTimer=0,this.loadAct("act3_cold",.78),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:68},.9,{y:4.4,z:6.9});return}if(t.startsWith("finale_")){const s=Number(t.split("_")[1]||6);this.ledger.seedForDebug(s),this.loadAct("act4b",.2),this.player.pos={x:0,y:-148},Us(this.act4,this.ledger,this.config),this.sound.cutToAbsoluteSilence(),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-254},2.02,{y:.55,z:7});return}if(t==="epilogue"){this.ledger.seedForDebug(6),this.loadAct("act4b",.2),Us(this.act4,this.ledger,this.config),this.act4.revealedCrackIndices=this.act4.revealSchedule.map(s=>s.index),this.act4.doorOpenProgress=1,this.act4.phase="epilogue_corridor",this.player.pos={x:0,y:-495},this.player.stealthDisabled=!1,this.epilogueGraceTimer=.8,this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null),this.renderer.snapCamera({x:0,y:-640},1.65,{y:2.05,z:7.4}),this.sound.setAmbient("empty_room"),this.sound.startEpilogueBreeze();return}const e={act1a:{act:"act1a",power:.85},act1b:{act:"act1b",power:.85},act2:{act:"act2",power:.78},act3:{act:"act3",power:.72},act4a:{act:"act4a",power:.2},act4b:{act:"act4b",power:.2}},n=e[t]??e.act1a;n.act==="act3"&&(this.act3=Di()),n.act==="act4b"&&(this.act4=ns(),this.ledger.count<2&&(this.ledger.commitAttempt("act1_call","success"),this.ledger.commitAttempt("act2_party","sputtered"))),this.loadAct(n.act,n.power)}loadAct(t,e){this.level=sa(t,this.config,this.roommateBond),this.player=ra(this.level.playerStart,e),this.player.stealthDisabled=this.level.stealthDisabledByDefault,this.transientBubbles=[],this.act1CallActive=!1,this.act2StageActive=!1,this.act2ApplauseTimer=0,this.act3OpeningPanTimer=t==="act3"?1.6:0,this.act4CaptainGlimpseTimer=0,this.act4CaptainGlimpseStarted=!1,this.act4TaTimer=0,this.act4TaDeparted=!1,this.epilogueGraceTimer=0,t==="act3"?(this.act3=Di(),this.act3.doorElapsed=Math.max(0,this.config.ACT3_DOOR_WINDOW-11.6),this.act3.doorOpenFraction=ve(1-this.act3.doorElapsed/this.config.ACT3_DOOR_WINDOW,0,1)):t==="act4b"&&(this.act4=ns(),this.player.lightPower=Ds(e,this.config)),this.renderer.loadLevel(this.level,this.player.pos),this.sound.stopEpilogueBreeze(.04),this.sound.setAmbient(this.level.ambientKind),t==="act1a"?this.sound.playFeltPianoNote(62,.09,3.2,.25):t==="act3_cold"?this.sound.playFeltPianoNote(57,.085,3.4,.15):t==="act4a"&&this.sound.playFeltPianoInterval([55,62],.08,.45,3.6),this.ui.clearBubbles(),this.ui.hideIntertitle(),this.ui.setArenaClock(t==="act4b"?ea(this.act4.displayClockSec):null),this.ui.setPauseButtonVisible(t!=="act3_cold"),t!=="act3_cold"&&this.ui.flashActWhisper(this.level.title)}beginTransition(t){this.transitionState.active||(this.transitionState={active:!0,phase:"out",timer:0,nextAct:t})}startLoop(){this.lastTimestamp=performance.now();const t=e=>{if(this.renderFrozen){this.rafId=requestAnimationFrame(t);return}const n=Math.min(.05,Math.max(.001,(e-this.lastTimestamp)/1e3));if(this.lastTimestamp=e,this.paused){this.rafId=requestAnimationFrame(t);return}if(this.hitstopTimer>0){this.hitstopTimer=Math.max(0,this.hitstopTimer-n),this.trauma=Math.max(0,this.trauma-n*1.4),this.renderCurrentFrame(n*.08),this.rafId=requestAnimationFrame(t);return}this.elapsedTime+=n,this.trauma=Math.max(0,this.trauma-n*1.65),this.started&&!this.creditsShown&&this.stepSimulation(n),this.renderCurrentFrame(n),this.rafId=requestAnimationFrame(t)};this.rafId=requestAnimationFrame(t)}getCollisionRects(){const t=[];for(const e of this.level.props)e.blocksMovement&&t.push(e.rect);if(this.level.actId==="act3"){const e=this.level.boxes[0];e&&e.state==="waiting"&&t.push({x:-16,y:-54,w:46,h:108})}return this.level.actId==="act4b"&&(this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"||this.act4.phase==="credits"?this.act4.doorMode==="narrow"&&(t.push({x:-72,y:-268,w:48,h:28}),t.push({x:24,y:-268,w:48,h:28})):t.push({x:-72,y:-268,w:144,h:28})),t}getGazeOccluders(){const t=[];for(const e of this.level.props)e.blocksGaze&&t.push(...jo(e.rect));return this.level.actId==="act4b"&&(this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"||t.push(...jo({x:-72,y:-268,w:144,h:28}))),t}stepSimulation(t){if(this.transitionState.active){if(this.transitionState.timer+=t,this.transitionState.phase==="out"){if(this.fadeBlack=ve(this.transitionState.timer/.65,0,1),this.transitionState.timer>=.65&&this.transitionState.nextAct){const p=this.transitionState.nextAct;this.loadAct(p,this.player.lightPower),this.transitionState.phase="in",this.transitionState.timer=0}}else this.fadeBlack=ve(1-this.transitionState.timer/.7,0,1),this.transitionState.timer>=.7&&(this.fadeBlack=0,this.transitionState.active=!1);return}const e=this.input.poll(),n=this.getGazeOccluders(),s=this.getCollisionRects();for(let p=this.transientBubbles.length-1;p>=0;p--)this.transientBubbles[p].timer-=t,this.transientBubbles[p].timer<=0&&this.transientBubbles.splice(p,1);if(this.level.actId==="act3_cold"){this.stepAct3ColdRoom(t,n);return}const r=ia(this.level.npcs,this.player,t,this.elapsedTime,this.config,n),o=this.level.npcs.find(p=>p.kind==="ta"&&!p.hidden),a=this.level.boxes.find(p=>p.id===this.player.carryingBoxId)??null,l=this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="stopped_outside"),c=this.act2StageActive||this.act2ApplauseTimer>0,h=this.level.actId==="act3"&&this.act3.outcome!=="pending",u=!l&&!c&&!h&&this.act3OpeningPanTimer<=0;if(this.player.squeezingGap=this.level.actId==="act4b"&&this.act4.doorMode==="narrow"&&this.act4.phase==="walking_through"&&this.player.pos.y<-220&&this.player.pos.y>-288,this.level.actId==="act4b"&&this.act4.phase==="epilogue_corridor"){this.epilogueGraceTimer+=t;const p=this.epilogueGraceTimer>.65&&e.lightJustPressed;p&&(this.player.burstFlash=.55,this.sound.cutToAbsoluteSilence(),this.sound.playCrackSeed("epilogue"),this.renderer.triggerHapticCornerPulse(.7));let v=e.moveX,M=e.moveY;const x=Math.hypot(v,M);x>1&&(v/=x,M/=x),this.player.vel.x=v*this.config.BASE_MOVE_SPEED*.78,this.player.vel.y=M*this.config.BASE_MOVE_SPEED*.78,x>.05&&(this.player.facing=Math.atan2(M,v)),this.player.pos=Jo({x:this.player.pos.x+this.player.vel.x*t,y:this.player.pos.y+this.player.vel.y*t},this.config.PLAYER_RADIUS,s);const I=na(this.act4,t,!1,p,this.config);this.fadeBlack=this.act4.epilogueFadeAlpha,this.sound.updateContinuous({dt:t,stealthed:!1,gazeCount:0,gazeIntensity:0,chargingLight:!1,lightCharge:0,moveSpeed:Math.hypot(this.player.vel.x,this.player.vel.y),squeezingGap:!1,inSilenceBeat:!1}),I.enterCredits&&(this.creditsShown=!0,this.ui.showCredits(I.epilogueCrispCrackCut));return}const f=this.level.nodes.find(p=>p.kind==="act4_final_door"),d=this.level.actId==="act4b"&&this.act4.phase==="final_window"&&this.act4.gateUnlocked&&!!(f&&Me(this.player.pos,f.pos)<=f.radius+36),g=Ic(this.player,e,t,this.config,{gazeHitCount:r.hitCount,gazePushDir:r.averagePushDir,taPos:o?o.pos:null,carryingLightBox:!!(a&&!a.heavy),carryingHeavyBox:!!(a&&a.heavy),canMove:u,allowLightDecay:this.level.actId!=="act1a"&&this.level.actId!=="act4b",finalEmberEasyTrigger:d}),_={x:this.player.pos.x+this.player.vel.x*t,y:this.player.pos.y+this.player.vel.y*t};this.player.pos=Jo(_,this.config.PLAYER_RADIUS,s),this.player.pos.x=ve(this.player.pos.x,this.level.bounds.x+this.config.PLAYER_RADIUS,this.level.bounds.x+this.level.bounds.w-this.config.PLAYER_RADIUS),this.player.pos.y=ve(this.player.pos.y,this.level.bounds.y+this.config.PLAYER_RADIUS,this.level.bounds.y+this.level.bounds.h-this.config.PLAYER_RADIUS),g.stealthDenied&&(this.sound.playStealthDenied(),this.trauma=Math.min(1,this.trauma+.18)),g.gazeStaggered&&(this.sound.playMultiGazeBreak(),this.trauma=Math.min(1,this.trauma+.45)),g.taLeaked&&this.sound.playTASkippedBeat(),g.sputterIgnited&&this.sound.playSputterIgnite(),g.sputterCrackled&&(this.sound.playSputterCrackle(),this.trauma=Math.min(1,this.trauma+.25)),g.sputterFinished&&this.onAct2SputterExtinguished(),g.multiGazeBroken&&(this.sound.playMultiGazeBreak(),this.trauma=Math.min(1,this.trauma+.55),this.handleLightAttemptOutcome("failed")),g.burstTriggered&&this.handleLightAttemptOutcome("success");const m=this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door");this.sound.updateContinuous({dt:t,stealthed:this.player.stealthed,gazeCount:r.hitCount,gazeIntensity:r.closestIntensity,chargingLight:this.player.chargingLight,lightCharge:this.player.lightCharge,act1CallMode:this.player.act1CallMode,moveSpeed:Math.hypot(this.player.vel.x,this.player.vel.y),squeezingGap:this.player.squeezingGap,inSilenceBeat:m}),this.player.chargingLight&&r.hitCount>0&&(this.trauma=Math.max(this.trauma,.18+this.player.lightCharge*.26)),this.stepRequestBoxes(),this.stepActTriggers(t)}stepRequestBoxes(){for(const t of this.level.boxes)if(t.state==="waiting"){if(this.player.stealthed&&!this.player.carryingBoxId&&Me(this.player.pos,t.pos)<=68){t.state="carried",this.player.carryingBoxId=t.id;const e=this.level.npcs.find(n=>n.id===t.ownerId);e&&(e.bubbleTimer=0)}}else if(t.state==="carried"&&this.player.carryingBoxId===t.id){if(t.pos.x=this.player.pos.x,t.pos.y=this.player.pos.y,!this.player.stealthed){t.state="waiting",t.pos.x=t.homePos.x,t.pos.y=t.homePos.y,this.player.carryingBoxId=null;continue}Me(this.player.pos,t.dropTarget)<=56&&(t.state="delivered",this.player.carryingBoxId=null,this.sound.playWarmThanks(),this.pushBubble("box_thanks",{...t.dropTarget},t.thanksBubble,"warm",3),t.id==="act3_roommate_box"&&(Tc(this.act3),this.roommateBond="bond_warm"))}}handleLightAttemptOutcome(t){const e=this.config.LIGHT_BURST_RADIUS;if(t==="success"){for(const n of this.level.boxes)if(n.state==="waiting"&&Me(this.player.pos,n.pos)<=e){n.state="rejected";const s=this.level.npcs.find(r=>r.id===n.ownerId);n.id==="act3_roommate_box"?(Ec(this.act3),this.roommateBond="bond_cooled",this.commitCrackAndBuriedAudio("act3_reject","success"),this.sound.playRejectSting(),this.player.rejectStaggerTimer=this.config.REJECT_STAGGER_DURATION,this.player.staggerDir={x:-1,y:0},this.trauma=Math.min(1,this.trauma+.55),s&&(s.bubbleText=n.rejectBubble,s.bubbleTimer=3.2,s.walkingAway=!0,s.walkTarget={x:-690,y:-40},s.walkSpeed=64,s.cone&&(s.cone.active=!0)),this.pushBubble("rm_reject",{...n.pos},n.rejectBubble,"sting",3.2)):(this.sound.playBreakthroughChime(),this.pushBubble("cm_reject",{...n.pos},n.rejectBubble,"cold",2.4));return}}for(const n of this.level.nodes)if(!(!n.active||n.completed||!(n.kind==="act1_call_zone"&&this.act1CallActive)&&Me(this.player.pos,n.pos)>Math.max(n.radius,e))){if(n.kind==="tutorial_lamp"&&t==="success"){n.completed=!0,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(2),this.sound.playFeltPianoInterval([62,69],.085,.24,3);const r=this.level.nodes.find(o=>o.kind==="act_exit_door");r&&(r.active=!0);return}if(n.kind==="act1_opt"){n.completed=!0,this.commitCrackAndBuriedAudio("act1_opt",t),t==="success"&&(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(4),this.pushBubble("a1_opt_ok",{...n.pos},"原来是这样，谢了","warm",2.8));return}if(n.kind==="act1_call_zone"&&this.act1CallActive&&t==="success"){n.completed=!0,this.act1CallActive=!1,this.player.act1CallMode=!1,this.player.stealthDisabled=!1,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(5),this.sound.playFeltPianoInterval([64,71],.08,.28,3.2),this.commitCrackAndBuriedAudio("act1_call","success");const r=this.level.npcs.find(a=>a.id==="a1b_teacher");r&&(r.bubbleText="答得很透彻，请坐",r.bubbleTimer=4,r.cone&&(r.cone.active=!1));const o=this.level.nodes.find(a=>a.kind==="act_exit_door");o&&(o.active=!0);return}if(n.kind==="act2_opt"){n.completed=!0,this.commitCrackAndBuriedAudio("act2_opt",t),t==="success"?(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(0),this.pushBubble("a2_opt_ok",{...n.pos},"……哦，好吧","neutral",2.5)):this.pushBubble("a2_opt_fail",{...n.pos},"怎么突然不说话了","sting",2.6);return}if(n.kind==="act3_opportunity_door"){const r=Qo(this.act3,this.player.lightPower,this.config);this.commitCrackAndBuriedAudio("act3_door",r.entered?"success":"failed"),r.entered?(n.completed=!0,this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(-2),this.loadAct("act3_cold",this.player.lightPower)):this.sound.playDoorShutClick();return}if(n.kind==="act4_ta_window"&&!this.act4TaDeparted){n.completed=!0,this.commitCrackAndBuriedAudio("act4_ta",t),t==="success"&&(this.hitstopTimer=this.config.LIGHT_BURST_HITSTOP,this.sound.playBreakthroughChime(2));const r=this.level.npcs.find(o=>o.kind==="ta");r&&(r.bubbleText="保重",r.bubbleTimer=2,r.walkingAway=!0,r.walkTarget={x:0,y:-490},r.walkSpeed=52),this.act4TaDeparted=!0;return}if(n.kind==="act4_final_door"){const r=Ac(this.act4,this.ledger,this.config);r.action==="fail_knock_1"||r.action==="fail_knock_2"?(this.sound.playMultiGazeBreak(),r.crackAdded&&(this.sound.playCrackSeed("buried"),this.renderer.triggerHapticCornerPulse(.4)),this.trauma=Math.min(1,this.trauma+.48),this.player.staggerTimer=.42,this.player.staggerDir={x:0,y:1},r.action==="fail_knock_1"&&this.repatternArenaStage2()):r.action==="trigger_reveal"&&(this.player.pos={x:0,y:Math.max(this.player.pos.y,-152)},this.player.facing=-Math.PI/2,this.sound.cutToAbsoluteSilence(),this.ui.setArenaClock(null),this.ui.setPauseButtonVisible(!1),this.ui.clearActWhisper(),this.ui.setActionWhisper(null));return}}t==="success"&&this.sound.playBreakthroughChime(-5)}commitCrackAndBuriedAudio(t,e){this.ledger.commitAttempt(t,e).added&&(this.sound.playCrackSeed("buried"),this.renderer.triggerHapticCornerPulse(.38))}activateAct2Stage(){if(this.act2StageActive)return;this.act2StageActive=!0,this.player.stealthDisabled=!0,this.player.lightSputterOnly=!0,this.player.sputterPhase="idle",this.player.sputterTimer=0,this.player.sputterCommitted=!1;const t=this.level.npcs.find(e=>e.id==="a2_host");t&&(t.bubbleText="抽中了！来展示一个？",t.bubbleTimer=6);for(const e of["a2_aud_1","a2_aud_2","a2_host"]){const n=this.level.npcs.find(s=>s.id===e);n?.cone&&(n.cone.locked=!0,n.cone.baseAngle=Math.atan2(this.player.pos.y-n.pos.y,this.player.pos.x-n.pos.x),n.cone.angle=n.cone.baseAngle,n.cone.sweepAmplitude=.04)}}onAct2SputterExtinguished(){const t=this.level.nodes.find(n=>n.kind==="act2_stage_zone");t&&(t.completed=!0),this.act2StageActive=!1,this.act2ApplauseTimer=2.6,this.sound.playPoliteApplause(),this.commitCrackAndBuriedAudio("act2_party","sputtered");const e=this.level.npcs.find(n=>n.id==="a2_host");e&&(e.bubbleText="哈哈没事，下一个",e.bubbleTimer=3.2)}repatternArenaStage2(){const t=this.level.npcs.find(s=>s.id==="a4b_judge_l"),e=this.level.npcs.find(s=>s.id==="a4b_judge_r"),n=this.level.npcs.find(s=>s.id==="a4b_judge_mid");t?.cone&&(t.cone.sweepSpeed=1.38,t.cone.sweepAmplitude=.72),e?.cone&&(e.cone.sweepSpeed=1.25,e.cone.sweepAmplitude=.68),n?.cone&&(n.cone.baseAngle=-Math.PI*.56,n.cone.sweepSpeed=1.2)}stepAct3ColdRoom(t,e){const n=this.level.npcs.find(o=>o.id==="a3c_interviewer");n?.cone&&(n.cone.angle=Math.PI*(.3+this.act3.coldRoomBeamProgress*.42));const s=this.level.npcs.find(o=>o.id==="a3c_roommate_outside");s&&(s.hidden=!this.act3.coldRoomRoommateVisible),ia(this.level.npcs,this.player,t,this.elapsedTime,this.config,e);const r=ta(this.act3,t,this.player.lightPower,!1,this.config);r.updatedLightPower!==null&&(this.player.lightPower=r.updatedLightPower),this.sound.updateContinuous({dt:t,stealthed:!1,gazeCount:0,gazeIntensity:0,chargingLight:!1,lightCharge:0,moveSpeed:0,squeezingGap:!1,inSilenceBeat:!1}),r.transitionToAct4&&this.beginTransition("act4a")}stepActTriggers(t){if(this.level.actId==="act1a"){const e=this.level.nodes.find(n=>n.kind==="act_exit_door");e?.active&&Me(this.player.pos,e.pos)<=e.radius&&this.beginTransition("act1b");return}if(this.level.actId==="act1b"){const e=this.level.nodes.find(s=>s.kind==="act1_call_zone");if(e&&!e.completed&&!this.act1CallActive&&(Me(this.player.pos,e.pos)<=e.radius||this.player.pos.y<=-95)){this.act1CallActive=!0,this.player.stealthDisabled=!0,this.player.act1CallMode=!0;const s=this.level.npcs.find(r=>r.id==="a1b_teacher");s&&(s.bubbleText="后排那位同学，你来说一下",s.bubbleTimer=8,s.cone&&(s.cone.baseAngle=Math.atan2(this.player.pos.y-s.pos.y,this.player.pos.x-s.pos.x),s.cone.angle=s.cone.baseAngle,s.cone.sweepAmplitude=.02))}const n=this.level.nodes.find(s=>s.kind==="act_exit_door");n?.active&&Me(this.player.pos,n.pos)<=n.radius&&this.beginTransition("act2");return}if(this.level.actId==="act2"){const e=this.level.nodes.find(s=>s.kind==="act2_stage_zone");if(e&&!e.completed&&!this.act2StageActive&&Me(this.player.pos,e.pos)<=e.radius&&this.activateAct2Stage(),this.act2ApplauseTimer>0&&(this.act2ApplauseTimer=Math.max(0,this.act2ApplauseTimer-t),this.act2ApplauseTimer===0)){this.player.lightSputterOnly=!1,this.player.stealthDisabled=!1;const s=this.level.nodes.find(r=>r.kind==="act_exit_door");s&&(s.active=!0)}const n=this.level.nodes.find(s=>s.kind==="act_exit_door");n?.active&&Me(this.player.pos,n.pos)<=n.radius&&this.beginTransition("act3");return}if(this.level.actId==="act3"){this.act3OpeningPanTimer>0&&(this.act3OpeningPanTimer=Math.max(0,this.act3OpeningPanTimer-t));const e=this.level.nodes.find(r=>r.kind==="act3_opportunity_door"),n=!!(e&&Me(this.player.pos,e.pos)<=e.radius+16);if(n&&this.act3.outcome==="pending"&&this.act3.roommateState==="rejected"&&!this.act3.doorClosed&&this.player.pos.x>=580){const r=Qo(this.act3,this.player.lightPower,this.config);if(this.commitCrackAndBuriedAudio("act3_door",r.entered?"success":"failed"),r.entered){this.sound.playBreakthroughChime(-2),this.loadAct("act3_cold",this.player.lightPower);return}}const s=ta(this.act3,t,this.player.lightPower,n,this.config);s.doorJustClosed&&this.sound.playDoorShutClick(),s.showSettlementText&&this.ui.showIntertitle(s.showSettlementText),s.updatedLightPower!==null&&(this.player.lightPower=s.updatedLightPower),s.transitionToAct4&&this.beginTransition("act4a");return}if(this.level.actId==="act4a"){const e=this.level.npcs.find(r=>r.id==="captain_stairwell");e&&!e.hidden&&(!this.act4CaptainGlimpseStarted&&this.player.pos.y<245&&(this.act4CaptainGlimpseStarted=!0),this.act4CaptainGlimpseStarted&&(this.act4CaptainGlimpseTimer+=t,this.act4CaptainGlimpseTimer>=2.2&&!e.walkingAway&&(e.cuppingLight=!1,e.walkingAway=!0,e.walkTarget={x:-395,y:175},e.walkSpeed=95),this.act4CaptainGlimpseTimer>=3&&(e.hidden=!0)));const n=this.level.npcs.find(r=>r.kind==="ta");n&&!this.act4TaDeparted&&this.player.pos.y<-40&&(this.act4TaTimer+=t,this.act4TaTimer>=8.5&&(this.act4TaDeparted=!0,n.bubbleTimer=0,n.walkingAway=!0,n.walkTarget={x:0,y:-490},n.walkSpeed=52)),n&&n.pos.y<=-435&&(n.hidden=!0);const s=this.level.nodes.find(r=>r.kind==="act_exit_door");s?.active&&Me(this.player.pos,s.pos)<=s.radius&&this.beginTransition("act4b");return}if(this.level.actId==="act4b"){const e=this.act4.phase==="walking_through"&&this.player.pos.y<-295,n=na(this.act4,t,e,!1,this.config);this.act4.phase==="stage1"||this.act4.phase==="stage2"||this.act4.phase==="final_window"?this.ui.setArenaClock(ea(this.act4.displayClockSec),this.act4.phase==="final_window"):this.ui.setArenaClock(null);for(const s of n.newlyLitCracks)this.sound.playFinaleCrackWithEcho(s.entry.scene_echo_tag,s.index),this.trauma=Math.min(1,this.trauma+.14),this.renderer.triggerHapticCornerPulse(.85);n.doorOpenStarted&&this.sound.playDoorOpen(n.doorOpenStarted),n.playerControlRestored&&(this.player.stealthDisabled=!1,this.sound.setAmbient("empty_room"),this.sound.startEpilogueBreeze()),this.act4.phase==="stopped_outside"&&(this.ui.showIntertitle("你停在了门外。"),this.fadeBlack=this.act4.epilogueFadeAlpha),n.enterCredits&&(this.creditsShown=!0,this.ui.hideIntertitle(),this.ui.showCredits(!1))}}pushBubble(t,e,n,s,r){this.transientBubbles=this.transientBubbles.filter(o=>o.id!==t),this.transientBubbles.push({id:t,pos:e,text:n,tone:s,timer:r})}renderCurrentFrame(t){const e=this.getGazeOccluders();let n=null,s,r=null,o=null;if(this.level.actId==="act2"&&this.act2ApplauseTimer>.45){const l=this.level.npcs.find(c=>c.kind==="ta");l&&(n={x:this.player.pos.x*.25+l.pos.x*.75,y:this.player.pos.y*.25+l.pos.y*.75},s=1.05,r={y:4.6,z:6.2},o=Math.atan2(l.pos.y-this.player.pos.y,l.pos.x-this.player.pos.x))}else if(this.level.actId==="act3"&&this.act3OpeningPanTimer>.3)n={x:355,y:0},s=.95,r={y:6,z:7.8};else if(this.level.actId==="act3_cold")n={x:0,y:68},s=.9,r={y:4.4,z:6.9};else if(this.level.actId==="act4b"){if(this.act4.phase==="revealing_cracks")n={x:0,y:-254},s=2.02,r={y:.55,z:7};else if(this.act4.phase==="opening_door")n={x:0,y:-254},s=1.62,r={y:2.1,z:6.8};else if(this.act4.phase==="epilogue_corridor"){const l=Math.min(-640,this.player.pos.y-145);n={x:this.player.pos.x*.35,y:l},s=1.65,r={y:2.05,z:7.4}}}if(this.renderer.renderFrame({level:this.level,player:this.player,npcs:this.level.npcs,occluders:e,act3:this.act3,act4:this.act4,crackLog:this.ledger.log,settings:this.settings,cameraFocusOverride:n,cameraTargetY:s,cameraZoomOverride:r,glanceWorldAngle:o,trauma:this.trauma,fadeBlack:this.fadeBlack,time:this.elapsedTime,dt:t}),!this.started||this.creditsShown||this.level.actId==="act3_cold"||this.level.actId==="act4b"&&(this.act4.phase==="revealing_cracks"||this.act4.phase==="opening_door"||this.act4.phase==="walking_through"||this.act4.phase==="epilogue_corridor"))this.ui.clearBubbles();else{const l=[];for(const d of this.level.npcs)if(!d.hidden&&d.bubbleText&&(d.bubbleTimer??0)>0&&(Me(this.player.pos,d.pos)<=440||this.act1CallActive||this.act2StageActive||this.act2ApplauseTimer>0)){const g=this.renderer.projectWorldToScreen(d.pos,1.98);l.push({id:`npc_${d.id}`,text:d.bubbleText,screenX:g.x,screenY:g.y,tone:d.kind==="roommate"&&this.roommateBond==="bond_cooled"?"sting":"neutral",visible:g.visible})}for(const d of this.transientBubbles){const g=this.renderer.projectWorldToScreen(d.pos,1.85);l.push({id:d.id,text:d.text,screenX:g.x,screenY:g.y,tone:d.tone,visible:g.visible})}this.ui.updateBubbles(l);const c=this.input.getBindings(),h=sn(c.stealth),u=sn(c.light);let f=null;if(this.act1CallActive)f=`隐身失灵 · 长按 ${u} / 空格 坚持答完`;else if(this.act2StageActive)f=`隐身失灵 · 长按 ${u} / 空格`;else{const d=this.level.boxes.find(_=>_.state==="carried"),g=this.level.boxes.find(_=>_.state==="waiting"&&Me(this.player.pos,_.pos)<=175);if(d)f=d.heavy?`按住 ${h} 护送到左侧楼下光圈（松开即放下）`:`按住 ${h} 送到左侧课桌光圈`;else if(g)f=g.heavy?`按住 ${h} 隐身帮搬（往左反方向） · 长按 ${u} / 空格 亮灯推开`:`按住 ${h} 隐身顺手帮递 · 或直接离开`;else{for(const _ of this.level.nodes){if(!_.active||_.completed)continue;const m=Me(this.player.pos,_.pos);if(_.kind==="tutorial_lamp"&&m<=440){f=m<=125?`长按 ${u} / 空格 / 左键 点亮落地灯`:`走向前方落地灯 · 长按 ${u} / 空格 点亮`;break}if((_.kind==="act1_opt"||_.kind==="act2_opt")&&m<=165){f=`${_.label??"互动"} · 长按 ${u} / 空格`;break}if(_.kind==="act4_ta_window"&&!this.act4TaDeparted&&m<=170){f=`长按 ${u} / 空格 亮灯告别 · 或静默擦肩`;break}if(_.kind==="act4_final_door"&&this.level.actId==="act4b"&&(this.act4.phase==="stage1"||this.act4.phase==="stage2"||this.act4.phase==="final_window")&&m<=260){f=this.act4.phase==="final_window"?`长按 ${u} / 空格`:`到门前长按 ${u} / 空格 撞门`;break}if(_.kind==="act_exit_door"&&m<=360){f=this.level.actId==="act1a"?"走向敞开的门 → 走进走廊":this.level.actId==="act4a"?"走向右侧敞开的门 → 进入赛场":"走向敞开的门 →";break}}!f&&this.level.actId==="act3"&&this.act3.roommateState==="rejected"&&!this.act3.doorClosed&&this.act3.outcome==="pending"?f=`冲向右侧正在合拢的门（按住 ${h} 躲开红光） →`:!f&&this.level.actId==="act1b"&&this.player.pos.y>130&&!this.player.stealthed&&(f=`按住 ${h} / 右键 隐身穿过红光与掩体`)}}this.ui.setActionWhisper(f)}this.debugEnabled&&this.ui.updateDebugMeta({actId:this.level.actId,crackCount:this.ledger.count,crackIds:this.ledger.log.map(l=>l.event_id),lightPower:this.player.lightPower,bond:this.roommateBond,phase:this.level.actId==="act4b"?this.act4.phase:this.level.actId==="act3"?this.act3.outcome:"active",gazeCount:this.player.gazeCount})}dispose(){this.rafId!==null&&cancelAnimationFrame(this.rafId),this.input.dispose(),this.renderer.dispose()}}const Ml=document.getElementById("canvas-root"),yl=document.getElementById("overlay-root");Ml&&yl&&new W0(Ml,yl);
