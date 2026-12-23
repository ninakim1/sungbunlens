import {useEffect, useRef} from 'react';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
// 수면 아래 비치는 빛 그물. 물결로 휜 좌표에서 가장 가까운 두 점까지의 거리가 비슷한 곳이 밝아짐
const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform vec3 a,b,c;
vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float net(vec2 p,float k){
  p+=.22*vec2(sin(p.y*1.7+t*.5+k),cos(p.x*1.5-t*.4+k))+.1*vec2(sin(p.y*3.9-t*.7),cos(p.x*4.3+t*.6));
  vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h(i+g);o=.5+.42*sin(t*.45+6.283*o+k);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
  return pow(1.-smoothstep(0.,.34,d2-d1),2.4);
}
void main(){
  vec2 u=gl_FragCoord.xy/r.y*3.1;
  float n=net(u,0.),m=net(u*1.55+7.,2.);
  float s=.5+.5*sin(u.x*.9+u.y*1.3+t*.2);
  vec3 col=mix(a,b,.18+.32*s);
  col=mix(col,c,clamp(n*.72+m*.3,0.,.92));
  gl_FragColor=vec4(col,1.);
}`;

const rgb = (g: CSSStyleDeclaration, name: string) => {
  const x = Object.assign(document.createElement('canvas'), {width: 1, height: 1}).getContext('2d', {willReadFrequently: true})!;
  x.fillStyle = g.getPropertyValue(name);
  x.fillRect(0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255);
};

/** 물빛 면. stir 값이 바뀔 때마다 잠깐 일렁이다 멈춤. 계속 움직이지 않아 배터리를 쓰지 않음 */
export function Water({stir}: {stir?: number}) {
  const box = useRef<HTMLDivElement>(null);
  const kick = useRef<() => void>(() => {});
  const live = stir != null;
  useEffect(() => {
    if (!live || !box.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', {antialias: false, powerPreference: 'low-power'});
    if (!gl) return;
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const css = getComputedStyle(document.documentElement);
    gl.uniform3fv(u('a'), rgb(css, '--water-shade'));
    gl.uniform3fv(u('b'), rgb(css, '--water-deep'));
    gl.uniform3fv(u('c'), rgb(css, '--water-light'));
    const el = box.current;
    let t = 4, until = 0, last = 0, raf = 0;
    const draw = () => { gl.uniform1f(u('t'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const size = () => {
      const k = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.max(1, el.clientWidth * k);
      canvas.height = Math.max(1, el.clientHeight * k);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('r'), canvas.width, canvas.height);
      draw();
    };
    const step = (now: number) => {
      const left = until - now;
      t += Math.min(50, now - last) / 1000 * Math.min(1, Math.max(0, left) / 1800) * 1.6;
      last = now;
      draw();
      raf = left > 0 ? requestAnimationFrame(step) : 0;
    };
    kick.current = () => { until = performance.now() + 4500; if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    el.append(canvas);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.remove(); kick.current = () => {}; };
  }, [live]);
  useEffect(() => kick.current(), [stir]);
  return <div className="water" aria-hidden="true" ref={box} />;
}
