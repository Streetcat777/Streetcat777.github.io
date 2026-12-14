/**
 * Self-contained monochrome "Focus Mat" WebGL1 ambient glow background.
 * No external dependencies. Exposes `initHeroGlow(heroElement, config)`.
 */

// Monochrome B&W palette constants (easy to tweak without touching shader logic)
const COLOR_BASE_C1 = "#000000"; // base glow (optionally #0a0a0a)
const COLOR_HIGHLIGHT_C2 = "#ffffff"; // highlight / glint (#b0b0b0 / #808080 for subtler)
const COLOR_SHADOW_C3 = "#1a1a1a"; // shadow

export const HERO_GLOW_DEFAULT_CONFIG = {
  colors: [COLOR_BASE_C1, COLOR_HIGHLIGHT_C2, COLOR_SHADOW_C3],
  speed: 1.0,
  strength: 1.0,
  frequency: 1.0,
  brightness: 1.1,
  darkness: 0.6,
  blurPx: 48,
  grain: false,
  fps: 30,
};

const VERTEX_SHADER_SOURCE =
  "attribute vec2 p; void main(){ gl_Position = vec4(p,0.0,1.0); }";

const FRAGMENT_SHADER_SOURCE = `
precision highp float;
uniform vec2 uRes; uniform float uT;
uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;
uniform float uStr; uniform float uFq; uniform float uBr; uniform float uDk;

// Simplex noise derived from webgl-noise by Ashima Arts and Stefan Gustavson (MIT).
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float hf(vec2 p,float t){
  vec2 w=vec2(snoise(vec3(p*0.7,t)),snoise(vec3(p*0.7+vec2(7.3,2.1),t)));
  return snoise(vec3(p*1.1+w*0.8,t*1.4));
}
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  float a=4.1015; float ca=cos(a); float sa=sin(a);
  uv=vec2(ca*uv.x-sa*uv.y, sa*uv.x+ca*uv.y)*1.6*uFq;
  float t=uT;
  float h=hf(uv,t);
  float e=0.01;
  vec2 slope = uStr==0.0 ? vec2(0.0)
             : vec2(hf(uv+vec2(e,0.0),t)-h, hf(uv+vec2(0.0,e),t)-h)/e;
  vec3 n=normalize(vec3(-slope*(0.35*uStr),1.0));
  float m=smoothstep(-0.75,0.85,h);
  vec3 col=mix(c3,c1,smoothstep(0.05,0.55,m));
  col=mix(col,c2,smoothstep(0.5,0.95,m));
  vec3 L=normalize(vec3(-0.4,0.6,0.7));
  float d=clamp(dot(n,L),0.0,1.0);
  vec3 H=normalize(L+vec3(0.0,0.0,1.0));
  float sp=pow(clamp(dot(n,H),0.0,1.0),40.0);
  col=col*(0.55+0.7*d)+c2*sp*0.25;
  gl_FragColor=vec4(col*uBr*(1.0-0.9*uDk),1.0);
}
`;

function hexToRgb01(hex) {
  if (Array.isArray(hex) && hex.length === 3) return hex;
  const clean = String(hex || "#000000").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function applyStaticFallback(heroElement) {
  if (!heroElement) return;
  heroElement.style.background =
    "radial-gradient(60% 50% at 30% 30%, #2a2a2a, transparent 70%), radial-gradient(50% 60% at 75% 70%, #1a1a1a, transparent 70%), #000";
}

function createGrainOverlay(heroElement, canvas) {
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 256;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  const img = tctx.createImageData(256, 256);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);

  const div = document.createElement("div");
  div.setAttribute("aria-hidden", "true");
  div.style.position = "absolute";
  div.style.inset = "0";
  div.style.zIndex = "0";
  div.style.pointerEvents = "none";
  div.style.mixBlendMode = "overlay";
  div.style.opacity = "0.2";
  div.style.backgroundImage = `url(${tile.toDataURL("image/png")})`;
  div.style.backgroundRepeat = "repeat";
  div.style.backgroundSize = "256px 256px";

  if (canvas && canvas.parentNode === heroElement) {
    heroElement.insertBefore(div, canvas.nextSibling);
  } else {
    heroElement.prepend(div);
  }
  return div;
}

/**
 * Mounts and animates the Focus Mat WebGL1 monochrome shader glow inside `heroElement`.
 * Returns a cleanup handler that tears down rAF, observers, grain overlay, and GL resources.
 */
export function initHeroGlow(heroElement, userConfig = {}) {
  if (typeof window === "undefined" || !heroElement) {
    return () => {};
  }

  const config = {
    ...HERO_GLOW_DEFAULT_CONFIG,
    ...userConfig,
    colors: userConfig.colors || HERO_GLOW_DEFAULT_CONFIG.colors,
  };

  let createdCanvas = false;
  let canvas = heroElement.querySelector("#hero-glow");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "hero-glow";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "0";
    canvas.style.pointerEvents = "none";
    heroElement.prepend(canvas);
    createdCanvas = true;
  }

  canvas.style.filter = `blur(${config.blurPx}px)`;
  canvas.style.transform = "scale(1.12)";
  canvas.style.maskImage = "linear-gradient(to bottom, #000 72%, transparent 94%)";
  canvas.style.webkitMaskImage =
    "linear-gradient(to bottom, #000 72%, transparent 94%)";

  let grainNode = null;
  if (config.grain) {
    grainNode = createGrainOverlay(heroElement, canvas);
  }

  const glAttrs = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  };
  const gl =
    canvas.getContext("webgl", glAttrs) ||
    canvas.getContext("experimental-webgl", glAttrs);

  if (!gl) {
    canvas.style.display = "none";
    applyStaticFallback(heroElement);
    return () => {
      if (grainNode && grainNode.parentNode) grainNode.parentNode.removeChild(grainNode);
      if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      heroElement.style.background = "";
    };
  }

  let program = null;
  let buffer = null;
  let uniforms = {};
  let vShader = null;
  let fShader = null;

  const setupGL = () => {
    vShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    fShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vShader || !fShader) return false;

    program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      program = null;
      return false;
    }

    gl.useProgram(program);

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const locP = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(locP);
    gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

    uniforms = {
      uRes: gl.getUniformLocation(program, "uRes"),
      uT: gl.getUniformLocation(program, "uT"),
      c1: gl.getUniformLocation(program, "c1"),
      c2: gl.getUniformLocation(program, "c2"),
      c3: gl.getUniformLocation(program, "c3"),
      uStr: gl.getUniformLocation(program, "uStr"),
      uFq: gl.getUniformLocation(program, "uFq"),
      uBr: gl.getUniformLocation(program, "uBr"),
      uDk: gl.getUniformLocation(program, "uDk"),
    };

    const [rgb1, rgb2, rgb3] = config.colors.map(hexToRgb01);
    gl.uniform3f(uniforms.c1, rgb1[0], rgb1[1], rgb1[2]);
    gl.uniform3f(uniforms.c2, rgb2[0], rgb2[1], rgb2[2]);
    gl.uniform3f(uniforms.c3, rgb3[0], rgb3[1], rgb3[2]);
    gl.uniform1f(uniforms.uStr, config.strength);
    gl.uniform1f(uniforms.uFq, config.frequency);
    gl.uniform1f(uniforms.uBr, config.brightness);
    gl.uniform1f(uniforms.uDk, config.darkness);

    return true;
  };

  if (!setupGL()) {
    canvas.style.display = "none";
    applyStaticFallback(heroElement);
    return () => {
      if (grainNode && grainNode.parentNode) grainNode.parentNode.removeChild(grainNode);
      if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      heroElement.style.background = "";
    };
  }

  let uT = 3.0;
  let rafId = 0;
  let resizeTimer = 0;
  let heroVisible = true;
  let tabVisible = document.visibilityState === "visible";
  let contextLost = false;
  let lastDrawTime = 0;
  let lastTickTime = 0;

  const frameInterval = 1000 / Math.max(1, config.fps || 30);
  const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionMq.matches;

  const sizeCanvas = () => {
    const rect = heroElement.getBoundingClientRect();
    const heroW = Math.max(1, rect.width);
    const heroH = Math.max(1, rect.height);
    const scale = Math.min(0.5, 1920 / heroW, 1080 / heroH);
    const nextW = Math.max(1, Math.round(heroW * scale));
    const nextH = Math.max(1, Math.round(heroH * scale));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    if (!contextLost) {
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  const drawFrame = (timeValue) => {
    if (contextLost || !program) return;
    gl.useProgram(program);
    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uT, timeValue);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const tick = (now) => {
    rafId = 0;
    if (contextLost || !heroVisible || !tabVisible || reducedMotion) return;

    if (!lastTickTime) lastTickTime = now;
    const rawDelta = now - lastTickTime;
    lastTickTime = now;
    const safeDelta = Math.min(Math.max(0, rawDelta), 100);
    uT += safeDelta * 0.0001 * config.speed;

    if (!lastDrawTime || now - lastDrawTime >= frameInterval - 1) {
      lastDrawTime = now;
      drawFrame(uT);
    }

    rafId = window.requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (contextLost || !heroVisible || !tabVisible || reducedMotion) return;
    if (!rafId) {
      lastTickTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const syncRunState = () => {
    if (reducedMotion) {
      stopLoop();
      drawFrame(3.0);
      return;
    }
    if (heroVisible && tabVisible && !contextLost) {
      startLoop();
    } else {
      stopLoop();
      lastTickTime = 0;
    }
  };

  const resizeObserver = new ResizeObserver(() => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      sizeCanvas();
      if (reducedMotion) {
        drawFrame(3.0);
      } else {
        drawFrame(uT);
      }
    }, 80);
  });
  resizeObserver.observe(heroElement);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      heroVisible = Boolean(entry?.isIntersecting);
      syncRunState();
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(heroElement);

  const onVisibilityChange = () => {
    tabVisible = document.visibilityState === "visible";
    syncRunState();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const onMotionChange = () => {
    reducedMotion = motionMq.matches;
    syncRunState();
  };
  motionMq.addEventListener("change", onMotionChange);

  const onContextLost = (e) => {
    e.preventDefault();
    contextLost = true;
    stopLoop();
  };

  const onContextRestored = () => {
    contextLost = false;
    if (setupGL()) {
      sizeCanvas();
      drawFrame(reducedMotion ? 3.0 : uT);
      syncRunState();
    }
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  sizeCanvas();
  drawFrame(reducedMotion ? 3.0 : uT);
  syncRunState();

  return () => {
    stopLoop();
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motionMq.removeEventListener("change", onMotionChange);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);

    try {
      if (buffer) gl.deleteBuffer(buffer);
      if (vShader) gl.deleteShader(vShader);
      if (fShader) gl.deleteShader(fShader);
      if (program) gl.deleteProgram(program);
    } catch {}

    if (grainNode && grainNode.parentNode) grainNode.parentNode.removeChild(grainNode);
    if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    heroElement.style.background = "";
  };
}
