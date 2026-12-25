import React, { useEffect, useRef } from "react";
const fragmentShader = `
uniform float clock;
varying vec2 coord;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fog(vec2 p){
 float a=.5,v=0.;
 for(int i=0;i<6;i++){
 v+=a*noise(p);p=mat2(1.64,1.22,-1.22,1.64)*p+8.4;a*=.52;
 }return v;
}
float glow(float d,float width){return width/(abs(d)+width);}
void main(){
 vec2 p=(coord-.5)*3.6;
 float r=length(p),ang=atan(p.y,p.x),t=clock*.12;
 float z=sqrt(max(0.,1.-r*r));
 vec2 q=mat2(.96,-.28,.28,.96)*p;
 vec3 ice=vec3(.44,.69,1.),white=vec3(.85,.94,1.);
 vec2 uv=q*2.5+vec2(t*.15,0.);
 float cloud=fog(uv+fog(uv+fog(uv)));
 vec3 col=ice*(.27*cloud*cloud+.16*glow(r-1.,.09))*(1.2+q.y*.5);
 float light=pow(abs(sin(ang-.66)),5.);
 if(r<1.){
 vec3 n=vec3(p,z);
 float fres=pow(1.-z,2.);
 float h=dot(n,normalize(vec3(-.64,.9,-.18)));
 vec2 w=q*(1.1+1.35*z);
 float f=fog(w*3.+fog(w*4.+t*.2)+t*.23);
 col=vec3(.012,.023,.048)+ice*(.58*f*f*f+.1*cloud+.67*fres);
 col+=white*(.6*pow(max(0.,h),6.)+.45*fres)*(.3+f);
 float arc=length(p+vec2(.045,-.09))-.922;
 col+=ice*glow(arc,.007)*(.22+.32*light);
 col+=ice*glow(r-.967,.004)*(.15+.6*light);
 col+=white*glow(r-.989,.0018);
 float lat=q.y-.20*z+.07*sin(t);
 float lon=atan(q.x,z)+t*.2;
 vec2 grid=vec2(lon,asin(q.y))*vec2(44.,44.);
 col+=ice*(1.-smoothstep(.04,.17,length(fract(grid)-.5)))*(.14+.65*pow(abs(q.x),2.));
 col+=ice*(.22*glow(lat,.06)+.65*glow(lat,.005));
 col+=white*glow(lat,.0025);
 col+=ice*.18*glow(r-.72,.01)*max(0.,q.y);
 }
 col+=white*(glow(r-1.,.0025)+.35*glow(r-1.,.024))*(.5+light);
 for(int i=0;i<3;i++){
 float j=float(i);
 float a=.28+.035*j+.045*sin(t+j);
 vec2 s=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
 float b=.19+.085*j;
 float R=1.57-.14*j;
 float d=(length(s/vec2(R,b))-1.)*b;
 float side=1.-smoothstep(-.02,.02,s.y);
 float front=max(smoothstep(.99,1.,r),side);
 col+=ice*front*(.62-.14*j)*(glow(d,.0017)+.19*glow(d,.018));
 float theta=t*.55+3.8+j*2.57;
 float l=length(s-vec2(R*cos(theta),b*sin(theta)));
 col+=front*white*pow(glow(l,.014),2.)*3.;
 }
 float dust=hash(floor(coord*740.));
 col+=ice*step(.9983,dust)*(.25+cloud);
 col+=.036*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.-smoothstep(1.15,1.8,r));
}`;
export default function Lens() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (
      matchMedia("(max-width:650px), (prefers-reduced-motion: reduce)").matches
    )
      return;
    let stop = false,
      dispose;
    import("three")
      .then((T) => {
        if (stop) return;
        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(760, 760, false);
        const scene = new T.Scene(),
          cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
        const mat = new T.ShaderMaterial({
          uniforms: { clock: { value: 0 } },
          vertexShader:
            "varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}",
          fragmentShader,
        });
        const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
        scene.add(mesh);
        let id,
          prev = -100;
        function draw(ms) {
          if (
            !document.hidden &&
            ms - prev > 65 &&
            el.getBoundingClientRect().bottom > 0
          ) {
            prev = ms;
            mat.uniforms.clock.value = ms / 1000;
            renderer.render(scene, cam);
          }
          id = requestAnimationFrame(draw);
        }
        draw(0);
        el.append(renderer.domElement);
        el.classList.add("ready");
        dispose = () => {
          cancelAnimationFrame(id);
          mesh.geometry.dispose();
          mat.dispose();
          renderer.dispose();
        };
      })
      .catch(() => {});
    return () => {
      stop = true;
      dispose?.();
    };
  }, []);
  return (
    <div
      className="lens"
      role="img"
      aria-label="Veritas glass inspection lens"
      ref={ref}
    >
      <div className="glass" />
      <div className="calibrate" />
      <div className="orbit" />
    </div>
  );
}
