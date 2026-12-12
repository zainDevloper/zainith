"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getGlowTexture } from "../../shared/glowTexture";

/* 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence). */
const noise = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+2.0*C.xxx;vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmp;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;
${noise}
void main(){
  float n = snoise(normal * 1.3 + uTime * 0.18);
  vNoise = n;
  vec3 pos = position + normal * n * uAmp;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uElectric;
uniform vec3 uCyan;
uniform vec3 uViolet;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;
void main(){
  float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 3.2);
  vec3 col = mix(uDeep, uElectric, smoothstep(-0.4, 0.8, vNoise) * 0.55);
  col = mix(col, uViolet, smoothstep(0.35, 0.9, vNoise) * 0.35);
  // thin bright "energy veins" where the noise crosses zero
  float vein = 1.0 - smoothstep(0.0, 0.06, abs(vNoise - 0.1));
  col += uCyan * vein * 0.35;
  col += mix(uElectric, uCyan, fres) * fres * 1.1;
  gl_FragColor = vec4(col, 1.0);
}`;

type Props = { animate: boolean; detail: number };

/** The glowing, slowly morphing heart of the Hero. */
export function EnergyCore({ animate, detail }: Props) {
  const mesh = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.05 },
      uDeep: { value: new THREE.Color("#050b22") },
      uElectric: { value: new THREE.Color("#2f6bff") },
      uCyan: { value: new THREE.Color("#3ee0ff") },
      uViolet: { value: new THREE.Color("#8b6cff") },
    }),
    [],
  );
  const glow = useMemo(() => getGlowTexture(), []);

  useFrame((_, delta) => {
    if (!animate) return;
    if (material.current) material.current.uniforms.uTime.value += delta;
    if (mesh.current) mesh.current.rotation.y += delta * 0.08;
    if (shell.current) {
      shell.current.rotation.y -= delta * 0.05;
      shell.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <group>
      {/* soft light bloom behind the core */}
      <sprite scale={4.6}>
        <spriteMaterial
          map={glow}
          color="#2f6bff"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <sprite scale={2.3}>
        <spriteMaterial
          map={glow}
          color="#3ee0ff"
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <mesh ref={mesh}>
        <icosahedronGeometry args={[0.95, detail]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>

      {/* faceted crystal lattice around the core */}
      <mesh ref={shell} scale={1.1}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshBasicMaterial
          color="#3ee0ff"
          wireframe
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
