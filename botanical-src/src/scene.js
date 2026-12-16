import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { createMorningGlory } from './flower-model.js';
import { createSpatialStage } from './spatial-stage.js';
import { createOrbitText } from './effects/orbit-text.js';
import { createFlowerBreath } from './effects/flower-breath.js';
import { createBotanicalAtmosphere } from './effects/botanical-atmosphere.js';
import { MOBILE_QUERY } from './useMobileMedia.js';
import { createPhoneBudget } from './effects/mobile-optics.js';
import { createDesktopBudget, desktopPixelRatio } from './effects/desktop-budget.js';
import { createProjectWheel } from './projectWheel.js';
import { createGalaxyDepth } from './effects/galaxy-depth.js';

// RGBA16F cannot store magnitudes above 65504. Compare unsigned magnitudes
// so NaN and infinity are rejected too, even with relaxed float comparisons.
const hdrGuardGLSL = `
bool invalidRadiance(vec3 rgb) {
  return any(greaterThan(floatBitsToUint(abs(rgb)), uvec3(floatBitsToUint(65504.0))));
}`;

const noiseGLSL = `
// pow(x, 2.) is undefined for negative x on some GLSL implementations.
float gaussian(float x){return exp(-x*x);}
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

function botanicalMaterial(kind, uniforms) {
  const options = {
    petal: { color: 0x6684ea, roughness: .42, metalness: .13, emissive: 0x060d2a },
    leaf: { color: 0x7c9494, roughness: .57, metalness: .2, emissive: 0x020810 },
    stem: { color: 0x789196, roughness: .47, metalness: .35 },
    pot: { color: 0x101d34, roughness: .25, metalness: .64 },
    detail: { color: 0xc6d5b9, roughness: .43, metalness: .25 },
  };
  const material = new THREE.MeshStandardMaterial({ ...options[kind], side: THREE.DoubleSide });
  material.userData.baseRoughness=material.roughness;
  material.userData.baseMetalness=material.metalness;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vBotanicalWorld;varying vec3 vBotanicalNormal;varying vec2 vBotanicalUv;`)
      .replace('#include <project_vertex>', `vBotanicalWorld=(modelMatrix*vec4(transformed,1.)).xyz;vBotanicalNormal=normalize(mat3(modelMatrix)*normal);vBotanicalUv=uv;\n#include <project_vertex>`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n
      varying vec3 vBotanicalWorld;varying vec3 vBotanicalNormal;varying vec2 vBotanicalUv;
      uniform float uTime;uniform float uSpectral;uniform vec3 uAccent;
      uniform float uIridescence;uniform float uFlow;uniform float uRipple;
      uniform vec3 uTouch;uniform float uTouchTime;
      ${noiseGLSL}
      ${hdrGuardGLSL}
      float scanBand(){float y=mod(uTime*.72,10.)-1.;return gaussian((vBotanicalWorld.y-y)*3.6);}
      float rippleBand(){float age=mod(uTime,5.);float distanceFromTouch=length(vBotanicalWorld-uTouch);return gaussian((distanceFromTouch-age*1.5)*11.)*exp(-age*.24);}
      float hoverBand(){float age=uTime-uTouchTime;if(age<0.||age>3.)return 0.;float distanceFromTouch=length(vBotanicalWorld-uTouch);return gaussian((distanceFromTouch-age*1.5)*11.)*(1.-smoothstep(1.8,3.,age));}
    `).replace('#include <color_fragment>', `#include <color_fragment>\n
      vec2 buv=vBotanicalUv;float grain=noise2(buv*vec2(210.,80.));float scan=scanBand();
      ${kind === 'petal' ? `
      float radial=buv.y;float angle=buv.x*6.283185;
      float fineVein=pow(abs(cos(angle*63.+radial*3.1)),24.);
      float mainVein=pow(abs(cos(angle*2.5)),25.);
      float fold=.5+.5*cos(angle*5.+radial*.7);
      vec3 petalBlue=mix(vec3(.018,.045,.22),uAccent*.30,.3);
      vec3 tone=mix(vec3(.62,.69,.63),petalBlue,smoothstep(.18,.84,radial));
      tone=mix(tone,vec3(.42,.55,.83),mainVein*.24+fineVein*.10);
      tone*=.78+fold*.18+grain*.06;
      tone=mix(tone,tone*vec3(.8,.94,1.2),uSpectral*.45);
      diffuseColor.rgb=mix(tone,vec3(.70,.86,1.),scan*uSpectral*.64);
      ` : kind === 'leaf' ? `
      vec3 tone=mix(vec3(.055,.105,.074),vec3(.21,.32,.37),uSpectral*.82);
      tone*=.78+grain*.15;
      diffuseColor.rgb=mix(tone,vec3(.62,.80,.89),scan*uSpectral*.6);
      ` : kind === 'stem' ? `
      diffuseColor.rgb=mix(vec3(.12,.17,.11),vec3(.37,.49,.50),uSpectral*.7)+scan*uSpectral*.20;
      ` : kind === 'pot' ? `
      float pattern=pow(abs(sin(buv.x*6.283185*12.+sin(buv.y*31.)*1.8)),20.);
      float ceramic=.66+noise2(buv*vec2(80.,120.))*.30;
      diffuseColor.rgb=vec3(.045,.075,.13)*ceramic+vec3(.04,.085,.12)*pattern;
      diffuseColor.rgb+=scan*uSpectral*vec3(.12,.22,.37);
      ` : ''}
      vec3 surfaceNormal=vBotanicalNormal/max(length(vBotanicalNormal),1.e-6);
      float facing=min(1.,abs(dot(surfaceNormal,normalize(cameraPosition-vBotanicalWorld))));
      float rim=pow(max(0.,1.-facing),2.2);
      float film=.5+.5*sin(facing*9.+vBotanicalWorld.y*.45-uTime*.19);
      vec3 pearl=mix(vec3(.07,.16,.36),vec3(.27,.075,.30),film);
      pearl=mix(pearl,vec3(.35,.62,.60),rim*.70)+vec3(.24,.31,.43)*pow(facing,6.);
      diffuseColor.rgb=mix(diffuseColor.rgb,pearl,uIridescence*${kind === 'petal' ? '.86' : '.65'});
      diffuseColor.rgb+=(uRipple*rippleBand()+hoverBand())*vec3(.24,.47,.64);
    `).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n
      totalEmissiveRadiance+=uSpectral*(scanBand()*${kind === 'petal' ? '1.45' : '.6'}+.018)*mix(vec3(.46,.65,1.),uAccent,.35);
      ${kind === 'petal' ? `totalEmissiveRadiance+=uSpectral*.075*pow(buv.y,12.)*vec3(.40,.57,1.);` : ''}
      float flowPhase=fract(buv.y*.82-uTime*.19+vBotanicalWorld.y*.035);
      float flowFront=gaussian((flowPhase-.30)*18.);
      ${kind === 'petal' ? `
      float flowVeins=pow(abs(cos(buv.x*6.283185*2.5)),22.)*.8+pow(abs(cos(buv.x*6.283185*25.)),65.)*.35;
      totalEmissiveRadiance+=uFlow*flowFront*flowVeins*vec3(.40,.78,1.3)*1.6;
      ` : kind === 'leaf' ? `
      float leafVein=gaussian((buv.x-.5)*40.);
      totalEmissiveRadiance+=uFlow*flowFront*leafVein*vec3(.2,.62,.77)*1.4;
      ` : `totalEmissiveRadiance+=uFlow*pow(max(0.,sin(vBotanicalWorld.y*5.-uTime*2.)),18.)*vec3(.03,.17,.24);`}
      totalEmissiveRadiance+=(uRipple*rippleBand()+hoverBand())*vec3(.35,.74,1.2)*1.55;
      totalEmissiveRadiance+=uIridescence*rim*vec3(.07,.12,.18)*.35;
    `).replace('#include <opaque_fragment>', `
      if(invalidRadiance(outgoingLight)) outgoingLight=diffuse;
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => `botanical-${kind}`;
  return material;
}

// An available WebGL2 context alone doesn't mean that the floating-point
// targets used by the sky, environment and composer can actually be drawn.
function supportsSceneTargets(renderer) {
  const gl=renderer.getContext();
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return false;
  const test=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});
  try{
    renderer.setRenderTarget(test);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  }finally{
    renderer.setRenderTarget(null);
    test.dispose();
  }
}

export function createBotanicalScene(host,callbacks={}) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phoneQuery=matchMedia(MOBILE_QUERY);
  const budget=createPhoneBudget();
  const desktop=createDesktopBudget(navigator);
  let mobile=phoneQuery.matches;
  let mobilePage='home', asleep=false;
  const phoneTarget=new THREE.WebGLRenderTarget(1,1,{
    type:THREE.HalfFloatType, depthTexture:new THREE.DepthTexture(1,1),
  });
  const scene=new THREE.Scene();
  let renderingDepth=false;
  scene.background=new THREE.Color(0x060b12);
  scene.fog=new THREE.FogExp2(0x060b12,.028);
  const camera=new THREE.PerspectiveCamera(40,host.clientWidth/host.clientHeight,.1,90);
  // Desktop only presents a fullscreen composite to the default framebuffer.
  // Multisampling this quad consumes memory without smoothing the model.
  const renderer=new THREE.WebGLRenderer({antialias:mobile,powerPreference:'high-performance',alpha:false});
  const gl=renderer.getContext();
  if(!supportsSceneTargets(renderer)){
    renderer.dispose();
    throw new Error('WebGL floating-point colour targets are unavailable.');
  }
  const maxSize=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const pixelRatio=(w,h)=>mobile?Math.min(devicePixelRatio,budget.profile.ratio):
    desktopPixelRatio(desktop.profile,w,h,devicePixelRatio,maxSize);
  let checkTargets=true,contextLost=false,failed=false,shaderFailed=false;
  renderer.debug.onShaderError=(_gl,program)=>{
    shaderFailed=true;
    console.warn('Scene shader failed to link',_gl.getProgramInfoLog(program));
  };
  renderer.setPixelRatio(pixelRatio(host.clientWidth,host.clientHeight));
  renderer.setSize(host.clientWidth,host.clientHeight,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.22;
  renderer.domElement.setAttribute('aria-hidden','true');
  // Three sets an inline display:block that would cover the fallback on loss.
  renderer.domElement.style.removeProperty('display');
  host.appendChild(renderer.domElement);
  function renderEnvironment(){
    const pmrem=new THREE.PMREMGenerator(renderer);
    const environment=new RoomEnvironment();
    try{return pmrem.fromScene(environment,.03);}
    finally{environment.dispose();pmrem.dispose();}
  }
  let envTarget=renderEnvironment();
  scene.environment=envTarget.texture;scene.environmentIntensity=.38;
  const uniforms={uTime:{value:0},uSpectral:{value:0},uIridescence:{value:0},uFlow:{value:1},uRipple:{value:0},uTouch:{value:new THREE.Vector3(.1,4.3,.2)},uTouchTime:{value:-100},uAccent:{value:new THREE.Color('#6384ff')}};
  const materials=Object.fromEntries(['petal','leaf','stem','pot','detail'].map(kind=>[kind,botanicalMaterial(kind,uniforms)]));
  const plant=createMorningGlory({materials});
  const stage=new THREE.Group();stage.name='Morning glory specimen';stage.add(plant.group);scene.add(stage);
  const breath=createFlowerBreath({flowerHeads:plant.flowerHeads});
  const orbit=createOrbitText({mobile});
  const atmosphere=createBotanicalAtmosphere({flowerHeads:plant.flowerHeads,mobile});
  stage.add(orbit.group,atmosphere.group);
  const spatial=createSpatialStage({THREE,uniforms,mobile});scene.add(spatial.group);
  scene.add(new THREE.AmbientLight(0x7186b1,.55));
  const key=new THREE.DirectionalLight(0xcbdcff,1.9);key.position.set(-3,8,7);scene.add(key);
  const fill=new THREE.DirectionalLight(0x375ecb,1.6);fill.position.set(4,5,-3);scene.add(fill);
  const top=new THREE.PointLight(0x90d5ff,17,18,2);top.position.set(0,7,3);scene.add(top);
  const edge=new THREE.PointLight(0x6e67ff,24,14,2);edge.position.set(-3,3,-1);scene.add(edge);
  const reflector=new Reflector(new THREE.PlaneGeometry(120,120),{clipBias:.003,textureWidth:mobile?512:1024,textureHeight:mobile?512:1024,color:0x182535,multisample:0});
  reflector.material.uniforms.uOpenFloor={value:0};
  reflector.material.transparent=true;
  reflector.material.depthWrite=false;
  reflector.material.vertexShader=reflector.material.vertexShader
    .replace('varying vec4 vUv;','varying vec4 vUv;varying vec3 vFloorWorld;')
    .replace('vUv = textureMatrix * vec4( position, 1.0 );','vUv = textureMatrix * vec4( position, 1.0 );vFloorWorld=(modelMatrix*vec4(position,1.)).xyz;');
  reflector.material.fragmentShader=reflector.material.fragmentShader
    .replace('varying vec4 vUv;','varying vec4 vUv;varying vec3 vFloorWorld;uniform float uOpenFloor;')
    .replace('void main()',hdrGuardGLSL+'\nvoid main()')
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
      if(abs(vUv.w)<1.e-6) discard;
      vec4 base = texture2DProj( tDiffuse, vUv );
      if(invalidRadiance(base.rgb)) discard;
    `)
    .replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );','gl_FragColor = vec4( blendOverlay( base.rgb, color ), mix(1.,.17*exp(-dot(vFloorWorld.xz,vFloorWorld.xz)*.16),uOpenFloor) );');
  reflector.rotation.x=-Math.PI/2;reflector.position.y=-.025;scene.add(reflector);
  const reflectColour=reflector.onBeforeRender;
  let lastReflection=-Infinity;
  reflector.onBeforeRender=function(renderer,renderScene,...args){
    if(renderScene.overrideMaterial||renderingDepth)return;
    const now=performance.now();
    const hz=mobile?budget.profile.mirrorHz:desktop.profile.mirrorHz;
    if(now-lastReflection<1000/hz-1)return;
    lastReflection=now;
    reflectColour.call(this,renderer,renderScene,...args);
  };
  const floorMaterial=new THREE.ShaderMaterial({
    uniforms:{uTime:uniforms.uTime,uReflection:{value:.76}},transparent:true,depthWrite:false,
    vertexShader:'varying vec3 vFloor;void main(){vFloor=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vFloor;uniform float uTime;uniform float uReflection;${noiseGLSL}void main(){float n=fbm(vFloor.xz*.18+vec2(uTime*.008,0.));float distanceFade=smoothstep(1.,25.,length(vFloor.xz));vec3 col=mix(vec3(.002,.004,.008),vec3(.0018,.0033,.006),distanceFade);col+=vec3(.001,.002,.004)*n*(1.-distanceFade);gl_FragColor=vec4(col,mix(uReflection,1.,distanceFade));}`,
  });
  const floorOverlay=new THREE.Mesh(new THREE.PlaneGeometry(120,120),floorMaterial);
  floorOverlay.rotation.x=-Math.PI/2;floorOverlay.position.y=-.021;scene.add(floorOverlay);

  const composer=new EffectComposer(renderer);
  // Use physical integer dimensions, also on fractional desktop zoom levels.
  composer.setPixelRatio(1);
  composer.addPass(new RenderPass(scene,camera));
  const bokeh=new BokehPass(scene,camera,{focus:14.7,aperture:mobile?.00045:.0007,maxblur:mobile?.0035:.0045});
  bokeh.materialDepth.side=THREE.DoubleSide;
  // RGBADepthPacking stores four 8-bit channels. Keep every depth pixel for
  // petal silhouettes and the galaxy mask without a half-float colour copy.
  bokeh.renderTargetDepth.texture.type=THREE.UnsignedByteType;
  bokeh.uniforms.uTapCount={value:0};
  bokeh.uniforms.uKernel={value:new Float32Array(24*2)};
  function setFocusKernel(taps){
    if(bokeh.uniforms.uTapCount.value===taps)return;
    bokeh.uniforms.uTapCount.value=taps;
    // Compute directions once per tier, not for every out-of-focus pixel.
    // Stagger the smaller rings so fine ribbons don't form a cross.
    const kernel=bokeh.uniforms.uKernel.value;
    for(let i=0;i<taps;i++){
      const inner=i>=taps/2;
      const angle=(i+(inner&&taps<24?.5:0))*4*Math.PI/taps;
      const ring=inner?.5:1;
      kernel[2*i]=Math.cos(angle)*ring;
      kernel[2*i+1]=Math.sin(angle)*ring;
    }
  }
  // Keep a clear focal volume around the plant. Reject nearer samples when
  // blurring distant scenery so bright petals do not bleed into background fog.
  bokeh.materialBokeh.fragmentShader=`
    #include <common>
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D tColor;uniform sampler2D tDepth;
    uniform float focus;uniform float aperture;uniform float maxblur;
    uniform float nearClip;uniform float farClip;uniform float aspect;
    uniform int uTapCount;
    uniform vec2 uKernel[24];
    float viewDepth(vec2 uv){return perspectiveDepthToViewZ(unpackRGBAToDepth(texture2D(tDepth,uv)),nearClip,farClip);}
    void main(){
      float z=viewDepth(vUv);float difference=focus+z;
      float radius=min(max(abs(difference)-2.2,0.)*aperture,maxblur);
      if(radius<.00001){gl_FragColor=texture2D(tColor,vUv);return;}
      for(int i=0;i<8;i++){
        float a=float(i)*6.283185/8.;
        vec2 edgeUv=clamp(vUv+vec2(cos(a),sin(a)*aspect)*maxblur*1.35,vec2(.001),vec2(.999));
        if(abs(focus+viewDepth(edgeUv))<2.2){gl_FragColor=texture2D(tColor,vUv);return;}
      }
      vec3 sum=texture2D(tColor,vUv).rgb;float weight=1.;
      for(int i=0;i<24;i++){
        if(i>=uTapCount)break;
        vec2 uv=clamp(vUv+uKernel[i]*vec2(radius,radius*aspect),vec2(.001),vec2(.999));
        float sampleZ=viewDepth(uv);
        float accepted=(z < -focus-2.2 && sampleZ>z+2.5)?0.:1.;
        sum+=texture2D(tColor,uv).rgb*accepted;weight+=accepted;
      }
      gl_FragColor=vec4(sum/weight,1.);
    }`;
  // Translucent light veils should not masquerade as opaque focal surfaces.
  const renderBokeh=bokeh.render.bind(bokeh),depthExclusions=[];
  // Transparent light does not provide an opaque focal surface. Lettering does:
  // its alpha-masked depth keeps the actual glyphs sharp without solid cards.
  depthExclusions.push(atmosphere.group,...orbit.group.children.filter(item=>item.isLine));
  const depthSwaps=[];
  scene.onBeforeRender=(_renderer,renderScene)=>{
    if(renderScene.overrideMaterial!==bokeh.materialDepth)return;
    renderingDepth=true;
    renderScene.traverse(item=>{
      if(!item.material)return;
      depthSwaps.push([item,item.material]);
      item.material=item===orbit.letters?orbit.depthMaterial:bokeh.materialDepth;
    });
    renderScene.overrideMaterial=null;
  };
  scene.onAfterRender=(_renderer,renderScene)=>{
    if(!renderingDepth)return;
    for(const [item,material] of depthSwaps)item.material=material;
    depthSwaps.length=0;renderScene.overrideMaterial=bokeh.materialDepth;renderingDepth=false;
  };
  spatial.group.traverse(item=>{if(item.isSprite||(item.material?.transparent&&!item.isLine))depthExclusions.push(item);});
  bokeh.render=(...args)=>{
    const visibility=depthExclusions.map(item=>item.visible);
    const colourBackground=scene.background;
    const floorVisibility=reflector.visible;
    if(depthVariant==='mist')reflector.visible=false;
    depthExclusions.forEach(item=>{item.visible=false;});
    scene.background=null;
    try{renderBokeh(...args);}finally{reflector.visible=floorVisibility;scene.background=colourBackground;depthExclusions.forEach((item,index)=>{item.visible=visibility[index];});}
  };
  composer.addPass(bokeh);
  const galaxy=createGalaxyDepth({camera,depthTexture:bokeh.renderTargetDepth.texture,mobile});
  const bloom=new UnrealBloomPass(new THREE.Vector2(host.clientWidth,host.clientHeight),.36,.5,1.05);composer.addPass(bloom);
  // A single bad sample spreads across a rectangle through five rounds of
  // horizontal and vertical blur. Skip it before blur and before addition,
  // leaving the actual image underneath intact. No extra pass or readback.
  for(const material of [bloom.materialHighPassFilter,bloom.blendMaterial]){
    material.fragmentShader=hdrGuardGLSL+material.fragmentShader.replace(
      'vec4 texel = texture2D( tDiffuse, vUv );',
      '$&\nif(invalidRadiance(texel.rgb)) texel=vec4(0.);',
    );
  }
  // The bloom chain only draws flat fullscreen quads.
  const bloomTargets=[bloom.renderTargetBright,...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical];
  for(const target of bloomTargets)target.depthBuffer=false;
  const grain=new ShaderPass({
    uniforms:{tDiffuse:{value:null},time:uniforms.uTime,uAccent:uniforms.uAccent,uView:{value:new THREE.Vector2()},uDepth:{value:1},uHaze:{value:.28},uAir:{value:0},tSceneDepth:{value:null},uCameraWorld:{value:new THREE.Matrix4()},uInverseProjection:{value:new THREE.Matrix4()},uFocus:{value:14.7}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      #include <packing>
      uniform sampler2D tDiffuse;uniform float time;uniform vec3 uAccent;uniform vec2 uView;uniform float uDepth;uniform float uHaze;
      uniform sampler2D tSceneDepth;uniform mat4 uCameraWorld;uniform mat4 uInverseProjection;uniform float uAir;uniform float uFocus;
      varying vec2 vUv;${noiseGLSL}
      void main(){vec3 col=texture2D(tDiffuse,vUv).rgb;
      vec2 farUv=vUv+uView*.009*uDepth;
      vec2 nearUv=vUv+uView*.042*uDepth;
      float base=fbm(farUv*vec2(4.,3.)+vec2(time*.009,-time*.004));
      float vapor=fbm(nearUv*vec2(7.,4.)+base*2.7-vec2(time*.006,0.));
      float ribbons=pow(max(0.,1.-abs(vapor-base-.13)*4.),5.);
      float sideMask=smoothstep(.04,.42,abs(vUv.x-.46));
      float haze=(ribbons*.23+pow(vapor,3.)*.7)*(.3+sideMask*.7)*(1.+uDepth*.28);
      vec3 hazeColor=mix(vec3(.010,.024,.065),uAccent*.07,.15);
      col=mix(col,hazeColor,haze*uHaze);
      float groundMist=gaussian((vUv.y-.36)*6.)*(.2+base*.3);
      col=mix(col,vec3(.003,.007,.015),groundMist*.3*uHaze);
      if(uAir>.001 && uDepth>.5){
        vec4 viewPoint=uInverseProjection*vec4(vUv*2.-1.,1.,1.);
        vec3 viewRay=normalize(viewPoint.xyz/viewPoint.w);
        vec3 worldRay=normalize((uCameraWorld*vec4(viewRay,0.)).xyz);
        vec3 origin=uCameraWorld[3].xyz;
        float sceneZ=-perspectiveDepthToViewZ(unpackRGBAToDepth(texture2D(tSceneDepth,vUv)),.1,90.);
        float rayLength=sceneZ/max(.05,-viewRay.z);
        float optical=0.;
        // Integrate low mist along the actual camera ray, ending at the opaque
        // scene surface. Ground and sky share the same air at the horizon.
        for(int i=0;i<7;i++){
          float distance=1.+float(i)*7.;
          float path=clamp(rayLength-distance,0.,7.);
          if(path>0.){
            vec3 point=origin+worldRay*(distance+path*.5);
            float layer=gaussian((point.y-2.)*.19);
            float cloud=noise2(point.xz*.13+vec2(point.y*.12+time*.008,time*.006));
            optical+=(.065+cloud*.055)*layer*path;
          }
        }
        vec3 surface=origin+worldRay*rayLength;
        float preserveSubject=mix(1.,smoothstep(1.8,3.8,abs(sceneZ-uFocus)),smoothstep(-.3,.5,surface.y));
        float air=(1.-exp(-optical))*preserveSubject*uAir;
        col=mix(col,vec3(.006,.016,.039)*(.88+base*.25),air);
      }
      float n=hash21(vUv*2000.+fract(time*.01));col+=(n-.5)*.002;
      float vignette=1.-smoothstep(.2,.85,length((vUv-.5)*vec2(1.1,.85)));
      col*=.66+.34*vignette;gl_FragColor=vec4(col,1.);}`,
  });
  grain.uniforms.time=uniforms.uTime;grain.uniforms.uAccent=uniforms.uAccent;
  grain.uniforms.tSceneDepth.value=bokeh.renderTargetDepth.texture;
  composer.addPass(grain);composer.addPass(new OutputPass());composer.addPass(galaxy.pass);
  // One optional first-home arrival. The final pass includes the existing sky
  // without changing its shader, then removes itself from the settled render.
  const introEnabled=Boolean(callbacks.intro)&&!reduced;
  const restingExposure=renderer.toneMappingExposure;
  const introPass=new ShaderPass({
    uniforms:{tDiffuse:{value:null},uGain:{value:1}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D tDiffuse;uniform float uGain;varying vec2 vUv;void main(){vec4 colour=texture2D(tDiffuse,vUv);gl_FragColor=vec4(colour.rgb*uGain,colour.a);}',
  });
  introPass.material.toneMapped=false;
  composer.addPass(introPass);
  let introStarted=null,introProgress=introEnabled?0:1,introBlend=introProgress;
  function applyIntroProgress(value,phase){
    introProgress=THREE.MathUtils.clamp(value,0,1);
    introBlend=1-Math.pow(1-introProgress,3);
    renderer.toneMappingExposure=restingExposure*THREE.MathUtils.lerp(.86,1,introBlend);
    introPass.uniforms.uGain.value=THREE.MathUtils.lerp(.38,1,introBlend);
    introPass.enabled=introProgress<1;
    host.dataset.introProgress=introProgress.toFixed(3);
    host.dataset.introPhase=phase||(introProgress<1?'entering':'complete');
  }
  applyIntroProgress(introProgress,introEnabled?'waiting':'skipped');

  let width=host.clientWidth,height=host.clientHeight,zoom=1;
  let angle=-.1,pitch=0,dragging=false,lastX=0,lastY=0;
  let manualBaseline=-.1;
  const projectPoses=[0,.28,-.14,.24,-.24,.16,-.18];
  let pointer={x:0,y:0},playing=!reduced,disposed=false,clock=4.5,previous=performance.now(),frame;
  let spectralTarget=0,activeIndex=-1,rotationVelocity=0,rotationTarget=-.1;
  let iridescenceTarget=0,flowTarget=1,rippleTarget=0,depthEnabled=true,currentMode='flow',lastTouch=-1;
  const depthProfiles={
    gallery:{fov:44,x:.85,y:4.9,parallax:1.05,aperture:.00055,blur:.004,haze:.28,fog:.023,reflection:.76,air:0},
    foreground:{fov:40,x:.15,y:4.15,parallax:1.25,aperture:.0026,blur:.012,haze:.20,fog:.031,reflection:.83,air:0},
    mist:{fov:48,x:.25,y:4.65,parallax:1.15,aperture:.0008,blur:.005,haze:.07,fog:.018,reflection:.70,air:.45},
  };
  let depthVariant='mist';
  const cameraProfile={...depthProfiles.mist};
  let readingTarget=0,readingMix=0,workspaceTarget=0,workspaceMix=0;
  let photoSpaceTarget=false;
  let modelLinkEnabled = false;
  let modelPress = null;
  let effectFlags={text:true,pollen:true,breath:true,ribbon:true};
  let hoveredFlower=null,orbitHovered=false,lastHover=-Infinity;
  const orbitHitMeshes=[];
  orbit.group.traverse(item=>{if(item.userData.hoverable)orbitHitMeshes.push(item);});
  function syncEffects(){
    const home=!readingTarget;
    orbit.setEnabled(home&&effectFlags.text);
    atmosphere.group.visible=home;
    atmosphere.setEnabled('pollen',home&&effectFlags.pollen);
    atmosphere.setEnabled('ribbon',home&&effectFlags.ribbon);
    breath.setEnabled(home&&effectFlags.breath);
    hoveredFlower=null;orbitHovered=false;
  }
  spatial.setVariant('mist');host.dataset.depthVariant='mist';
  const accentTarget=uniforms.uAccent.value.clone();
  let firstFrame=true;
  const positionTarget=new THREE.Vector3(),projected=new THREE.Vector3();
  // Cache the approved specimen envelope once. Eight projected corners are
  // enough to keep every branch out of the reading column while it rotates.
  const specimenBox=new THREE.Box3().setFromObject(plant.group).expandByScalar(.04);
  const specimenCorners=[];
  for(const x of [specimenBox.min.x,specimenBox.max.x])for(const y of [specimenBox.min.y,specimenBox.max.y])for(const z of [specimenBox.min.z,specimenBox.max.z])specimenCorners.push(new THREE.Vector3(x,y,z));
  const boundsPoint=new THREE.Vector3();
  let readingElement=null,readingRail=null;
  const compactLandscape=()=>host.parentElement.classList.contains('is-project-reader') && workspaceTarget && width>700 && width<=960 && height<=520;
  const measureReadingRail=()=>{
    if(mobile||photoSpaceTarget||!readingElement?.isConnected){readingRail=null;return;}
    const pane=readingElement.getBoundingClientRect(),hostRect=host.getBoundingClientRect();
    readingRail={
      left:pane.right-hostRect.left+40,
      right:width-Math.max(24,width*.04),
      top:compactLandscape()?pane.top-hostRect.top:Math.max(100,pane.top-hostRect.top-12),
      bottom:compactLandscape()?pane.bottom-hostRect.top-10:Math.min(height-105,pane.bottom-hostRect.top+5),
    };
  };
  const useReadingRail=()=>!mobile&&readingTarget&&!photoSpaceTarget&&(width>=1000||workspaceTarget);
  const readingObserver=new ResizeObserver(measureReadingRail);
  function specimenBounds(){
    stage.updateWorldMatrix(true,false);
    const bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
    for(const corner of specimenCorners){
      boundsPoint.copy(corner).applyMatrix4(stage.matrixWorld).project(camera);
      const x=(boundsPoint.x*.5+.5)*width,y=(-boundsPoint.y*.5+.5)*height;
      bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x);bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y);
    }
    return bounds;
  }
  const smoothPointer=new THREE.Vector2(),raycaster=new THREE.Raycaster(),pointerNdc=new THREE.Vector2();
  const controller=new AbortController(),eventOptions={signal:controller.signal};
  let cameraMotion=null,framingError=0;
  function cameraPlacement(delta=1/60){
    const narrow=mobile;
    stage.scale.setScalar(1);
    const selected=depthProfiles[depthVariant];
    const environmentStep=reduced?1:1-Math.exp(-4*delta);
    Object.keys(selected).forEach(key=>{cameraProfile[key]=THREE.MathUtils.lerp(cameraProfile[key],selected[key],environmentStep);});
    camera.fov=cameraProfile.fov;camera.updateProjectionMatrix();
    // Change the lens without changing the approved plant's apparent size.
    const lensScale=Math.tan(THREE.MathUtils.degToRad(20))/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    // Frame the vase just to the right of the vertical phone navigation.
    const landscape=mobile&&width>height;
    const phoneDistance=Math.max(8.22/(landscape?.72:.60),5.3/camera.aspect)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
    let distance=mobile?phoneDistance:Math.max(14.7,12.5/(width/height))*lensScale/zoom;
    const parallax=depthEnabled?(narrow?.45:cameraProfile.parallax):.22;
    camera.position.set((narrow?.15:cameraProfile.x)+smoothPointer.x*parallax,(narrow?4.15:cameraProfile.y)+smoothPointer.y*parallax*.34,distance);
    positionTarget.set(mobile?.09:.15,4.13,0);camera.lookAt(positionTarget);
    readingMix=THREE.MathUtils.lerp(readingMix,photoSpaceTarget?0:readingTarget,environmentStep);
    workspaceMix=THREE.MathUtils.lerp(workspaceMix,workspaceTarget,environmentStep);
    if(mobile)camera.setViewOffset(width,height,landscape?-width*.09:-width*.048,landscape?0:height*.075,width,height);
    else {
      // Reserve room for the index even in a nearly square desktop window.
      const homeOffset=.035+.12*(1-THREE.MathUtils.smoothstep(camera.aspect,.9,1.4));
      const offset=THREE.MathUtils.lerp(homeOffset,-.265-workspaceMix*.10,readingMix);
      camera.setViewOffset(width,height,offset*width,0,width,height);
    }
    // Only desktop reading views reserve a right-hand rail for the specimen.
    const framingRail=useReadingRail()?readingRail:null;
    if(framingRail&&framingRail.right-framingRail.left>100&&framingRail.bottom-framingRail.top>30){
      camera.clearViewOffset();camera.updateMatrixWorld();
      const railWidth=framingRail.right-framingRail.left-10,railHeight=framingRail.bottom-framingRail.top-10;
      let bounds=specimenBounds();
      for(let pass=0;pass<4;pass++){
        const ratio=Math.max((bounds.right-bounds.left)/railWidth,(bounds.bottom-bounds.top)/railHeight);
        if(ratio<=1)break;
        distance*=ratio*1.015;
        camera.position.z=distance;camera.lookAt(positionTarget);camera.updateMatrixWorld();
        bounds=specimenBounds();
      }
      const centerX=(bounds.left+bounds.right)/2,centerY=(bounds.top+bounds.bottom)/2;
      camera.setViewOffset(width,height,centerX-(framingRail.left+framingRail.right)/2,centerY-(framingRail.top+framingRail.bottom)/2,width,height);
    }
    // Compute a safe framing target first, then let the actual lens settle
    // continuously. The reading content fades in after this short movement.
    const targetFrame={distance:camera.position.z,x:camera.view?.offsetX??0,y:camera.view?.offsetY??0,scale:stage.scale.x};
    if(!cameraMotion)cameraMotion={...targetFrame};
    const framingStep=reduced?1:1-Math.exp(-delta/.07);
    for(const key of ['distance','x','y','scale'])cameraMotion[key]=THREE.MathUtils.lerp(cameraMotion[key],targetFrame[key],framingStep);
    framingError=Math.max(Math.abs(cameraMotion.x-targetFrame.x),Math.abs(cameraMotion.y-targetFrame.y),Math.abs(cameraMotion.scale-targetFrame.scale)*height,Math.abs(cameraMotion.distance-targetFrame.distance)/targetFrame.distance*height);
    if(framingError<.03){Object.assign(cameraMotion,targetFrame);framingError=0;}
    stage.scale.setScalar(cameraMotion.scale);
    // Apply arrival only after calculating the approved framing target: it
    // never changes specimen geometry, the rail fit or page-transition spring.
    camera.position.z=cameraMotion.distance*(1+(narrow?.018:.04)*(1-introBlend));camera.lookAt(positionTarget);
    camera.setViewOffset(width,height,cameraMotion.x,cameraMotion.y,width,height);
    bokeh.uniforms.focus.value=camera.position.distanceTo(positionTarget);
    bokeh.uniforms.aperture.value=cameraProfile.aperture*(narrow?.7:1);
    bokeh.uniforms.maxblur.value=cameraProfile.blur*(narrow?.7:1);
    grain.uniforms.uHaze.value=cameraProfile.haze;
    grain.uniforms.uAir.value=cameraProfile.air;
    grain.uniforms.uFocus.value=bokeh.uniforms.focus.value;
    camera.updateMatrixWorld();
    grain.uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    grain.uniforms.uInverseProjection.value.copy(camera.projectionMatrixInverse);
    scene.fog.density=cameraProfile.fog;
    floorMaterial.uniforms.uReflection.value=cameraProfile.reflection;
    reflector.material.uniforms.uOpenFloor.value=depthVariant==='mist'?1:0;
    floorOverlay.visible=!photoSpaceTarget&&depthVariant!=='mist';
    grain.uniforms.uView.value.copy(smoothPointer);
  }
  function measureGalaxyInterface(){
    const nav=mobile||photoSpaceTarget?null:document.querySelector('.project-index');
    if(!nav){galaxy.setQuietRect?.(null);return;}
    const rect=nav.getBoundingClientRect(),hostRect=host.getBoundingClientRect();
    galaxy.setQuietRect?.({left:rect.left-hostRect.left-8,top:rect.top-hostRect.top-8,right:rect.right-hostRect.left+8,bottom:rect.bottom-hostRect.top+8,width,height});
  }
  function applyResolution(){
    const profile=mobile?budget.profile:null;
    const ratio=pixelRatio(width,height);
    const canvas=renderer.domElement;
    if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)){
      renderer.setDrawingBufferSize(width,height,ratio);
    }
    if(mobile){
      phoneTarget.setSize(canvas.width,canvas.height);
    }else{
      composer.setSize(canvas.width,canvas.height);
      const detail=desktop.profile;
      setFocusKernel(detail.taps);
      galaxy.setDesktopProfile(detail);
      host.dataset.quality=detail.name;
    }
    const mirror=reflector.getRenderTarget();
    const size=profile?.mirror??desktop.profile.mirror;
    mirror.setSize(size,size);
    lastReflection=-Infinity;
    checkTargets=true;
    atmosphere.setDetail(profile,ratio);
    orbit.setMobile(mobile);
    galaxy.setPhoneProfile(profile,phoneTarget.depthTexture);
    host.style.touchAction=mobile?'pan-y pinch-zoom':'';
  }
  function resize(){
    if(disposed||failed||contextLost||!host.clientWidth||!host.clientHeight)return;
    desktop.reset();
    const oldWidth=width,oldHeight=height;
    width=host.clientWidth;height=host.clientHeight;
    if(mobile!==phoneQuery.matches){
      mobile=phoneQuery.matches;
      cameraMotion=null;
      updateVisibility();
    }else if(cameraMotion&&oldWidth&&oldHeight){
      cameraMotion.x*=width/oldWidth;cameraMotion.y*=height/oldHeight;
    }
    camera.aspect=width/height;
    applyResolution();
    measureReadingRail();measureGalaxyInterface();cameraPlacement();
    invalidateStill();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  phoneQuery.addEventListener('change',resize,eventOptions);
  let downX=0,downY=0,touchGesture=false;
  const projectWheel=createProjectWheel();
  let lastModelHover = -Infinity;
  let phonePointer=null,axis=null;
  const touchHitOffsets = [[0,0],[-6,0],[6,0],[0,-6],[0,6]];

  function hitsSpecimen(event, rect, touchPadding = false) {
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const padding = touchPadding ? 6 : 0;
    const bounds = specimenBounds();
    if (x < bounds.left - padding || x > bounds.right + padding
      || y < bounds.top - padding || y > bounds.bottom + padding) return false;
    plant.group.updateWorldMatrix(true, true);
    const offsets = touchPadding ? touchHitOffsets : [touchHitOffsets[0]];
    return offsets.some(([dx, dy]) => {
      pointerNdc.set((x + dx) / rect.width * 2 - 1, 1 - (y + dy) / rect.height * 2);
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObject(plant.group, true).length > 0;
    });
  }

  host.addEventListener('pointerdown', event => {
    modelPress = null;
    if (mobile&&(!event.isPrimary||mobilePage!=='home')) {
      phonePointer=null;dragging=false;return;
    }
    if (photoSpaceTarget || !event.isPrimary || event.button !== 0) return;
    if(mobile){phonePointer=event.pointerId;axis=null;}
    dragging = true;
    angle = stage.rotation.y;
    manualBaseline = angle - (projectPoses[activeIndex] ?? 0);
    rotationVelocity = 0;
    touchGesture = event.pointerType === 'touch';
    downX = lastX = event.clientX;
    downY = lastY = event.clientY;
    if (!mobile && modelLinkEnabled && hitsSpecimen(event, host.getBoundingClientRect(), touchGesture)) {
      modelPress = { pointerId: event.pointerId, touch: touchGesture };
    }
    host.setPointerCapture(event.pointerId);
  }, eventOptions);
  host.addEventListener('pointermove',event=>{
    if(mobile){
      if(!dragging||phonePointer!==event.pointerId||mobilePage!=='home')return;
      const dx=event.clientX-downX,dy=event.clientY-downY;
      if(!axis&&Math.hypot(dx,dy)>=7)axis=Math.abs(dx)>Math.abs(dy)*1.18?'x':'y';
      if(axis!=='x')return;
      const turn=(event.clientX-lastX)*.009;
      angle+=turn;manualBaseline+=turn;lastX=event.clientX;
      pointer.x=THREE.MathUtils.clamp(dx/width,-1,1);
      invalidateStill();
      return;
    }
    const rect=host.getBoundingClientRect();pointer.x=(event.clientX-rect.left)/width*2-1;pointer.y=-((event.clientY-rect.top)/height*2-1);
    if (modelPress?.pointerId === event.pointerId && Math.hypot(event.clientX - downX, event.clientY - downY) > 9) {
      modelPress = null;
    }
    if(dragging&&!touchGesture){const turn=(event.clientX-lastX)*.006;angle+=turn;manualBaseline+=turn;pitch=THREE.MathUtils.clamp(pitch+(event.clientY-lastY)*.003,-.23,.23);lastX=event.clientX;lastY=event.clientY;}
    if (modelLinkEnabled && !dragging && event.pointerType !== 'touch' && performance.now() - lastModelHover > 65) {
      renderer.domElement.style.cursor = hitsSpecimen(event, rect) ? 'pointer' : '';
      lastModelHover = performance.now();
    }
    if(!readingTarget&&!dragging&&performance.now()-lastHover>70){
      pointerNdc.set(pointer.x,pointer.y);raycaster.setFromCamera(pointerNdc,camera);
      orbitHovered=orbit.group.visible&&raycaster.intersectObjects(orbitHitMeshes,false).length>0;
      const hit=raycaster.intersectObjects(plant.flowerHeads,true)[0];
      hoveredFlower=null;
      for(let item=hit?.object;item;item=item.parent){if(plant.flowerHeads.includes(item)){hoveredFlower=item;break;}}
      if(hit&&playing&&performance.now()-lastTouch>150){uniforms.uTouch.value.copy(hit.point);uniforms.uTouchTime.value=clock;lastTouch=performance.now();}
      lastHover=performance.now();
    }
  },eventOptions);
  function release(event) {
    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    const released = event.type === 'pointerup';
    if(mobile){
      if(event.pointerId!==phonePointer)return;
      if(!axis&&released&&playing&&Math.hypot(dx,dy)<7){
        const rect=host.getBoundingClientRect();
        pointerNdc.set((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2);
        raycaster.setFromCamera(pointerNdc,camera);
        const hit=raycaster.intersectObjects(plant.flowerHeads,true)[0];
        if(hit){uniforms.uTouch.value.copy(hit.point);uniforms.uTouchTime.value=clock;}
      }
      phonePointer=null;
      pointer.x=0;
      invalidateStill();
    }
    if (!mobile && modelLinkEnabled && released && modelPress?.pointerId === event.pointerId
      && Math.hypot(dx, dy) <= 9
      && host.contains(document.elementFromPoint(event.clientX, event.clientY))
      && hitsSpecimen(event, host.getBoundingClientRect(), modelPress.touch)) {
      callbacks.onReturnHome?.();
    }
    modelPress = null;
    if (!mobile && dragging && touchGesture && !readingTarget && released && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      callbacks.onNavigate?.(dx < 0 ? 1 : -1);
    }
    dragging = false;
    touchGesture = false;
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
  }
  host.addEventListener('pointerup',release,eventOptions);host.addEventListener('pointercancel',release,eventOptions);
  host.addEventListener('lostpointercapture', event => {
    if (modelPress?.pointerId === event.pointerId) modelPress = null;
    if (phonePointer===event.pointerId){phonePointer=null;dragging=false;pointer.x=0;}
  }, eventOptions);
  host.addEventListener('pointerleave',event=>{renderer.domElement.style.cursor='';hoveredFlower=null;orbitHovered=false;if(!dragging&&(!event.relatedTarget||!host.parentElement.contains(event.relatedTarget)))pointer={x:0,y:0};},eventOptions);
  // The directory and the canvas share the same gesture. Never intercept a
  // zoom gesture, a reader's scroll or scrolling on a short viewport.
  if (callbacks.onNavigate) host.parentElement.addEventListener('wheel',event=>{
    if (mobile || readingTarget || dragging || event.ctrlKey || event.metaKey || event.defaultPrevented ||
        event.target.closest('.reading-layer,dialog') || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        window.innerHeight < host.parentElement.clientHeight) return;
    const unit=event.deltaMode===1 ? 16 : event.deltaMode===2 ? height : 1;
    const direction=projectWheel.step(event.deltaY * unit,event.timeStamp);
    if (event.cancelable) event.preventDefault();
    if (direction) callbacks.onNavigate(direction);
  },{...eventOptions,passive:false});
  host.addEventListener('keydown',event=>{if(readingTarget)return;
    if(mobile)invalidateStill();
    if(mobile&&['ArrowLeft','ArrowRight'].includes(event.key)){
      const turn=event.key==='ArrowLeft'?-.3:.3;
      angle+=turn;manualBaseline+=turn;event.preventDefault();return;
    }
    if(event.key==='ArrowLeft'){callbacks.onNavigate?.(-1);event.preventDefault();}if(event.key==='ArrowRight'){callbacks.onNavigate?.(1);event.preventDefault();}if(event.key==='Home'){manualBaseline=angle=-.1;rotationVelocity=0;pitch=0;zoom=1;event.preventDefault();}},eventOptions);
  function reportAnchors(now){
    // Position interactive links every frame, but only sample diagnostics
    // four times per second. Hidden reading views have no links to move.
    const report=firstFrame||now-lastReport>=250;
    if(report){
      lastReport=now;
      const bounds=specimenBounds();
      host.dataset.modelBounds=JSON.stringify(Object.fromEntries(Object.entries(bounds).map(([key,value])=>[key,Math.round(value*10)/10])));
      host.dataset.readingRail=useReadingRail()&&readingRail?JSON.stringify(readingRail):'';
      host.dataset.motion=JSON.stringify({rotation:Number(stage.rotation.y.toFixed(6)),target:Number(rotationTarget.toFixed(6)),velocity:Number(rotationVelocity.toFixed(6)),settled:Math.abs(stage.rotation.y-rotationTarget)<.003&&Math.abs(rotationVelocity)<.02,framingError:Number(framingError.toFixed(3)),framingSettled:framingError<1});
      host.dataset.effects=JSON.stringify({flags:effectFlags,home:!readingTarget,text:orbit.group.userData,breath:breath.stats,atmosphere:atmosphere.group.userData});
      host.dataset.galaxy=JSON.stringify(galaxy.stats);
    }
    if(readingTarget)return;
    stage.updateWorldMatrix(true,false);
    const result={};
    for(const [name,anchor] of Object.entries(plant.anchors)){projected.copy(anchor).applyMatrix4(stage.matrixWorld).project(camera);result[name]={x:(projected.x*.5+.5)*width,y:(-.5*projected.y+.5)*height,visible:projected.z<1};}
    if(result.corolla)result.corolla.x-=12;
    if(result.vine)result.vine.x+=12;if(result.vessel)result.vessel.x+=15;
    const labels=callbacks.onAnchors?.(result)??[];
    if(orbit.group.visible){
      orbit.letters.updateWorldMatrix(true,false);
      const positions=orbit.letters.geometry.attributes.position;
      const alphas=orbit.letters.geometry.attributes.glyphAlpha;
      let firstX=0,firstY=0,alphaChanged=false;
      const textBounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
      for(let i=0;i<positions.count;i+=report?1:2){
        boundsPoint.fromBufferAttribute(positions,i).applyMatrix4(orbit.letters.matrixWorld).project(camera);
        const x=(boundsPoint.x*.5+.5)*width,y=(-boundsPoint.y*.5+.5)*height;
        if(report){
          textBounds.left=Math.min(textBounds.left,x);textBounds.right=Math.max(textBounds.right,x);
          textBounds.top=Math.min(textBounds.top,y);textBounds.bottom=Math.max(textBounds.bottom,y);
        }
        // Reuse the opposed quad corners already projected for the orbit's
        // bounds. All four corners share one opacity, keeping each glyph intact.
        if(i%4===0){firstX=x;firstY=y;}
        if(i%4===2){
          const cx=(firstX+x)*.5,cy=(firstY+y)*.5;
          let distance=32;
          for(const label of labels){
            if(!label.visible)continue;
            const dy=Math.max(0,Math.abs(cy-label.y)-label.halfHeight);
            if(dy>=distance)continue;
            const dx=Math.max(0,Math.abs(cx-label.x)-label.halfWidth);
            distance=Math.min(distance,Math.sqrt(dx*dx+dy*dy));
          }
          const alpha=Math.fround(.09+.91*THREE.MathUtils.smoothstep(distance,3,32));
          if(alphas.getX(i)!==alpha){
            alphas.array.fill(alpha,i-2,i+2);
            alphaChanged=true;
          }
        }
      }
      if(alphaChanged)alphas.needsUpdate=true;
      if(!report)return;
      const middle=Math.floor(positions.count/8)*4;
      boundsPoint.fromBufferAttribute(positions,middle).add(new THREE.Vector3().fromBufferAttribute(positions,middle+2)).multiplyScalar(.5).applyMatrix4(orbit.letters.matrixWorld).project(camera);
      host.dataset.textHoverPoint=JSON.stringify({x:(boundsPoint.x*.5+.5)*width,y:(-.5*boundsPoint.y+.5)*height});
      host.dataset.textBounds=JSON.stringify(textBounds);
    }
  }
  // Reduced-motion phones repaint only on explicit input or layout changes.
  function invalidateStill(){
    if(mobile&&reduced&&frame===null&&!asleep&&!disposed){
      lastReflection=-Infinity;
      frame=requestAnimationFrame(animate);
    }
  }
  function updateVisibility(){
    if(disposed||failed||contextLost)return;
    const offstage=mobile&&mobilePage!=='home';
    if(document.hidden||offstage){
      // Let CSS fade the last frame; hand the GPU to the incoming reader.
      asleep=true;
      host.dataset.renderState='paused';
      cancelAnimationFrame(frame);
    }else{
      if(asleep||frame===null){
        asleep=false;
        previous=performance.now()-16;
        budget.reset();
        desktop.reset();
        lastReflection=-Infinity;
        frame=requestAnimationFrame(animate);
      }
      host.dataset.renderState='active';
    }
  }
  document.addEventListener('visibilitychange',updateVisibility,eventOptions);
  function showStill(cause){
    if(disposed||failed)return;
    failed=!contextLost;
    asleep=true;
    cancelAnimationFrame(frame);
    host.dataset.renderState='unavailable';
    callbacks.onUnavailable?.();
    if(cause)console.warn('Using a still of the scene.',cause);
  }
  renderer.domElement.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    contextLost=true;
    showStill();
    // Drop old framebuffer handles while the old context is still current.
    // Disposing them after restoration can invalidate the next resize.
    galaxy.invalidate();
    for(const target of [envTarget,reflector.getRenderTarget(),phoneTarget,
      composer.renderTarget1,composer.renderTarget2,bokeh.renderTargetDepth,...bloomTargets]){
      target.dispose();
    }
  },eventOptions);
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
    if(disposed||failed)return;
    contextLost=false;
    try{
      // Three restores GL objects, but the contents of generated textures
      // need to be regenerated even on a paused or reduced-motion page.
      if(!supportsSceneTargets(renderer))return showStill();
      shaderFailed=false;
      envTarget=renderEnvironment();
      scene.environment=envTarget.texture;
      lastReflection=-Infinity;
      firstFrame=true;
      checkTargets=true;
      resize();
      updateVisibility();
    }catch(error){showStill(error);}
  },eventOptions);
  let lastReport=-Infinity;
  function animate(now){
    if(disposed||asleep)return;
    try{drawFrame(now);}
    catch(error){showStill(error);}
  }
  function drawFrame(now){
    if(mobile&&!reduced&&!firstFrame&&now-previous<14){
      frame=requestAnimationFrame(animate);return;
    }
    const delta=Math.max(0,Math.min((now-previous)/1000,.12));previous=now;
    if(mobile&&playing&&introProgress===1&&mobilePage==='home'&&budget.sample(now))applyResolution();
    if(!mobile&&playing&&introProgress===1&&!readingTarget&&framingError<1&&desktop.sample(now))applyResolution();
    if(introProgress<1){
      if(readingTarget)applyIntroProgress(1);
      else{
        if(introStarted===null)introStarted=now;
        applyIntroProgress((now-introStarted)/1100);
      }
    }
    if(playing&&!document.hidden)clock+=delta;
    uniforms.uTime.value=clock;
    uniforms.uSpectral.value=THREE.MathUtils.lerp(uniforms.uSpectral.value,spectralTarget,.07);
    uniforms.uIridescence.value=THREE.MathUtils.lerp(uniforms.uIridescence.value,iridescenceTarget,.07);
    uniforms.uFlow.value=THREE.MathUtils.lerp(uniforms.uFlow.value,flowTarget,.07);
    uniforms.uRipple.value=THREE.MathUtils.lerp(uniforms.uRipple.value,rippleTarget,.07);
    uniforms.uAccent.value.lerp(accentTarget,.025);
    rotationTarget=angle+(reduced?0:pointer.x*.065+Math.sin(clock*.17)*.045);
    if(reduced){stage.rotation.y=rotationTarget;rotationVelocity=0;}
    else{
      // Exact critically damped spring: retargeting keeps the existing
      // velocity, and the response is independent of the display frame rate.
      const omega=mobile&&dragging?24:8,displacement=stage.rotation.y-rotationTarget,impulse=rotationVelocity+omega*displacement,decay=Math.exp(-omega*delta);
      stage.rotation.y=rotationTarget+(displacement+impulse*delta)*decay;
      rotationVelocity=(rotationVelocity-omega*impulse*delta)*decay;
    }
    stage.rotation.x=THREE.MathUtils.lerp(stage.rotation.x,pitch+(reduced?0:pointer.y*.014),reduced?1:1-Math.exp(-3.7*delta));
    pointerNdc.set(pointer.x,pointer.y);smoothPointer.lerp(pointerNdc,reduced?1:1-Math.exp(-2.75*delta));
    spatial.update(clock);plant.update(clock,playing?.12:0);
    const effectsPlaying=playing&&!document.hidden&&!readingTarget;
    breath.update(clock,delta,{playing:effectsPlaying,hoveredFlower,frequency:mobile?budget.profile.breathHz:24});
    atmosphere.update(clock,delta,{playing:effectsPlaying,hoveredFlower});
    orbit.update(clock,delta,{playing:effectsPlaying,hovered:orbitHovered});
    cameraPlacement(delta);
    galaxy.update(clock,delta,{playing:playing&&!document.hidden,reading:!!readingTarget&&!photoSpaceTarget,subjectScale:stage.scale.y,focus:bokeh.uniforms.focus.value,gain:introPass.uniforms.uGain.value});
    if(mobile){
      renderer.setRenderTarget(phoneTarget);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      galaxy.pass.renderToScreen=true;
      galaxy.pass.render(renderer,null,phoneTarget);
      if(reduced||now-lastReport>1000){
        lastReport=now;
        host.dataset.modelBounds=JSON.stringify(specimenBounds());
        host.dataset.galaxy=JSON.stringify(galaxy.stats);
      }
    }else{
      reportAnchors(now);composer.render();
    }
    if(checkTargets&&gl.isContextLost())return;
    // Query errors only after creating/reallocating GPU resources. A GL
    // readback on every frame would stall the animation.
    if(shaderFailed)return showStill();
    if(checkTargets){
      const error=gl.getError();
      if(error!==gl.NO_ERROR)return showStill('WebGL error '+error);
    }
    checkTargets=false;
    if(firstFrame){firstFrame=false;host.dataset.renderState='active';callbacks.onReady?.();}
    frame=mobile&&reduced?null:requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
  document.fonts?.ready.then(invalidateStill);
  return {
    setMobilePage(page){
      mobilePage=page;
      if(mobile&&page!=='home'){
        phonePointer=null;dragging=false;pointer.x=pointer.y=0;
        if(introProgress<1)applyIntroProgress(1);
      }
      updateVisibility();
    },
    setMode(mode){
      currentMode=mode;spectralTarget=mode==='spectral'?.9:0;
      iridescenceTarget=mode==='iridescent'?1:0;flowTarget=mode==='flow'?1:0;rippleTarget=mode==='ripple'?1:0;
      Object.entries(materials).forEach(([kind,material])=>{
        material.metalness=mode==='iridescent'?(kind==='pot'?.88:.62):material.userData.baseMetalness;
        material.roughness=mode==='iridescent'?(kind==='pot'?.16:.24):material.userData.baseRoughness;
      });
      bloom.strength=mode==='porcelain'?.16:mode==='iridescent'?.28:.36;
      if(mobile&&reduced){
        uniforms.uFlow.value=flowTarget;
        uniforms.uRipple.value=rippleTarget;
        uniforms.uIridescence.value=iridescenceTarget;
        uniforms.uSpectral.value=spectralTarget;
        invalidateStill();
      }
    },
    setDepth(value){depthEnabled=value;spatial.group.visible=value;bokeh.enabled=value;galaxy.pass.enabled=value;grain.uniforms.uDepth.value=value?1:0;},
    setDepthVariant(value){if(!depthProfiles[value])return;depthVariant=value;spatial.setVariant(value);host.dataset.depthVariant=value;},
    setReadingMode(value,workspace=false,modelLink=false,photoSpace=false){
      desktop.reset();
      lastReport=-Infinity;
      projectWheel.reset();
      readingTarget=value?1:0;workspaceTarget=workspace?1:0;
      photoSpaceTarget=value&&photoSpace;
      stage.visible=!photoSpaceTarget;
      reflector.visible=!photoSpaceTarget;
      modelLinkEnabled = value && modelLink && !photoSpaceTarget;
      modelPress = null;
      renderer.domElement.style.cursor = '';
      if(readingTarget&&introProgress<1)applyIntroProgress(1);
      // The outer layer fades the complete specimen as one, including its
      // lettering. Don't reframe or rebuild effects during a phone transition.
      if(mobile)return;
      syncEffects();
      readingObserver.disconnect();readingElement=value?document.querySelector('.reading-layer.is-current .content-view'):null;
      if(readingElement)readingObserver.observe(readingElement);
      measureReadingRail();
      measureGalaxyInterface();
    },
    setPlaying(value){playing=value;},
    setEffects(value){effectFlags={...effectFlags,...value};syncEffects();},
    setLanguage(value){orbit.setLanguage(value);measureGalaxyInterface();invalidateStill();},
    setProject(project,index){
      accentTarget.set(project.color);
      if(index===activeIndex)return;
      const next=manualBaseline+(projectPoses[index]??0);
      if(activeIndex<0||firstFrame){activeIndex=index;angle=next;stage.rotation.y=angle;rotationVelocity=0;return;}
      angle=stage.rotation.y+THREE.MathUtils.euclideanModulo(next-stage.rotation.y+Math.PI,Math.PI*2)-Math.PI;
      activeIndex=index;
      if(reduced){stage.rotation.y=angle;rotationVelocity=0;}
    },
    reset(){manualBaseline=angle=-.1;rotationVelocity=0;pitch=0;zoom=1;pointer={x:0,y:0};},
    dispose(){
      disposed=true;phoneTarget.dispose();host.style.touchAction='';cancelAnimationFrame(frame);controller.abort();observer.disconnect();readingObserver.disconnect();galaxy.dispose();breath.dispose();orbit.group.removeFromParent();orbit.dispose();atmosphere.dispose();scene.remove(spatial.group);spatial.dispose();const geometries=new Set(),materialSet=new Set();
      scene.traverse(item=>{if(item.geometry)geometries.add(item.geometry);if(item.material)(Array.isArray(item.material)?item.material:[item.material]).forEach(m=>materialSet.add(m));});
      geometries.forEach(g=>g.dispose());materialSet.forEach(m=>m.dispose());reflector.getRenderTarget().dispose();envTarget.dispose();bokeh.dispose();bloom.dispose();grain.dispose();introPass.dispose();composer.dispose();renderer.dispose();host.replaceChildren();
    },
  };
}
