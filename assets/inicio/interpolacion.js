// Los mapas de movimiento se calculan una vez en tools/prepare-orbit.py.
// El navegador interpola a la frecuencia de la pantalla, en ambos sentidos.
function createOrbitRenderer(canvas, milk = false) {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false});
  if (!gl) return null;
  const program = gl.createProgram();
  function shader(type, code) {
    const part = gl.createShader(type);
    gl.shaderSource(part, code);
    gl.compileShader(part);
    if (!gl.getShaderParameter(part,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  shader(gl.VERTEX_SHADER, `#version 300 es
    out vec2 uv;
    void main(){
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      gl_Position = vec4(p*2.-1.,0.,1.);
      uv = vec2(p.x,1.-p.y);
    }`);
  shader(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D first, second, motion;
    uniform float frame, fraction;
    uniform bool ready;
    out vec4 color;
    vec2 tile(float n,vec2 p){
      const float grid = ${milk?'2.':'4.'};
      vec2 cell=vec2(mod(n,grid),mod(floor(n/grid),grid));
      return (cell+clamp(p,vec2(.0011),vec2(.9989)))/grid;
    }
    vec2 flow(float side){
      vec2 cell=vec2(2.*mod(frame,16.)+side,floor(frame/16.));
      vec2 at=(cell+clamp(uv,vec2(.006),vec2(.994)))/vec2(32.,15.);
      return (texture(motion,at).rg*255.-128.)/${milk?'(4.*vec2(384.,216.))':'(6.*vec2(288.,324.))'};
    }
    void main(){
      if(frame<0.){color=texture(first,uv);return;}
      vec2 a=uv,b=uv;
      if(ready && fraction>0.){
        a-=fraction*flow(0.);
        b-=(1.-fraction)*flow(1.);
      }
      vec3 c0=texture(first,tile(frame,a)).rgb;
      vec3 c1=texture(second,tile(frame+1.,b)).rgb;
      color=vec4(mix(c0,c1,fraction),1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program,name);
  const frame = uniform('frame'), fraction = uniform('fraction'), ready = uniform('ready');
  ['first','second','motion'].forEach((key,i)=>gl.uniform1i(uniform(key),i));
  const textures = new Map();
  function bind(slot, image) {
    gl.activeTexture(gl.TEXTURE0+slot);
    if (textures.has(image)) {
      gl.bindTexture(gl.TEXTURE_2D,textures.get(image));
      return;
    }
    const texture=gl.createTexture();
    textures.set(image,texture);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const name of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,name,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
  }
  return {
    release(image){
      gl.deleteTexture(textures.get(image));
      textures.delete(image);
    },
    warm(image){ bind(0,image); },
    draw(a,b,map,n,mix){
      gl.viewport(0,0,canvas.width,canvas.height);
      bind(0,a); bind(1,b); bind(2,map || a);
      gl.uniform1i(ready,!!map);
      gl.uniform1f(frame,n);
      gl.uniform1f(fraction,mix);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    clear(){
      for(const texture of textures.values()) gl.deleteTexture(texture);
      textures.clear();
    }
  };
}
