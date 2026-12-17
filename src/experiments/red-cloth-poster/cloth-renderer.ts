const textureWidth = 960;
const textureHeight = 1134;
const paperRatio = textureWidth / textureHeight;

export type ClothLayout = { width: number; height: number; left: number; top: number; paperWidth: number; paperHeight: number };
export type ClothMotion = { x: number; y: number; depth: number; energy: number; u: number; v: number };

export function measureCloth(width: number, height: number): ClothLayout {
  const top = Math.min(30, height * .045);
  const paperHeight = Math.min(height * .616, width * .56 / paperRatio, 520);
  const paperWidth = paperHeight * paperRatio;
  return { width, height, left: (width - paperWidth) / 2, top, paperWidth, paperHeight };
}

const vertexShader = `
precision highp float;
attribute vec2 aUv;
uniform vec2 uViewport;
uniform vec4 uLayout;
uniform vec4 uPull;
uniform vec2 uGrip;
uniform vec2 uClock;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFold;

vec3 cloth(vec2 uv) {
  float x = uv.x - .5;
  float y = uv.y;
  float pinned = smoothstep(0., .22, y);
  float time = uClock.x;
  float air = uClock.y;
  vec2 offset = uv - uGrip;
  float distanceToGrip = length(offset * vec2(1., .83));
  float energy = uPull.w;
  float grip = exp(-3.2 * abs(offset.x) - 1.8 * abs(offset.y));
  float reach = exp(-2.7 * abs(offset.x)) * pow(max(y, 0.), .8);
  float weight = mix(grip, reach, .36) * pinned;
  float sag = (.042 + .009 * air * sin(time * .85)) * sin(uv.x * 3.14159) * (1. - .69 * y);
  float trail = sin(y * 19. + x * 3. + time * 2.1);
  float curl = sin(x * 17. - y * 6. + time * 1.5);
  float fan = sin(atan(offset.y, offset.x + .0001) * 9. + distanceToGrip * 24.);
  float hem = pow(max(y, 0.), 2.1);
  vec3 point = vec3(x, y + sag, 0.);
  point.x += air * hem * (.015 * trail + .013 * curl);
  point.y += air * hem * .016 * sin(x * 11. + y * 6. + time * 1.8);
  point.z += (.024 * sin(y * 31. + x * 1.9) + .016 * sin(x * 14. + y * 5.)) * (1. - .45 * y);
  point.z += air * pinned * (.018 * trail + .016 * curl + .007 * sin(y * 42. - time * 3.));
  point.xy += uPull.xy * weight;
  point.x -= offset.x * energy * grip * pinned * .27;
  point.z += (uPull.z * weight * .19 + fan * energy * exp(-3.8 * distanceToGrip) * .033) * pinned;
  return point;
}

void main() {
  vec3 point = cloth(aUv);
  vec3 horizontal = cloth(aUv + vec2(.002,0.)) - cloth(aUv - vec2(.002,0.));
  vec3 vertical = cloth(aUv + vec2(0.,.002)) - cloth(aUv - vec2(0.,.002));
  vNormal = normalize(cross(horizontal, vertical));
  vUv = aUv;
  vFold = point.z;
  float perspective = 1. / (1. - point.z * .48);
  vec2 pixel = uLayout.xy + vec2(point.x * uLayout.z * perspective,
    (.45 + (point.y - .45) * perspective) * uLayout.w);
  vec2 ndc = pixel / uViewport * 2. - 1.;
  gl_Position = vec4(ndc.x, -ndc.y, -point.z * .72, 1.);
}
`;

const fragmentShader = `
precision mediump float;
uniform sampler2D uPoster;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFold;

void main() {
  vec3 print = texture2D(uPoster, vUv).rgb;
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = -normal;
  vec3 eye = normalize(vec3((.5-vUv.x)*.21, (.43-vUv.y)*.16, 1.));
  vec3 mirror = reflect(-eye, normal);
  vec3 key = normalize(vec3(-.35,-.57,.75));
  float light = max(dot(normal,key),0.);
  float stripPhase = mirror.y * 1.23 + mirror.x * .21 + vFold * .7;
  float strips = pow(max(0.,cos(stripPhase * 6.2831)),8.);
  float softbox = pow(max(0.,dot(mirror,normalize(vec3(-.34,-.35,.86)))),8.);
  float grain = fract(sin(dot(floor(vUv * vec2(1700.,1900.)),vec2(12.9898,78.233))) * 4375.1);
  float specular = strips * .34 + softbox * .17;
  vec3 lit = print * (.64 + .39 * light + .09 * vFold);
  lit = mix(lit, vec3(.91,.95,1.),specular * (.84 + grain * .26));
  lit += (grain-.5) * .024;
  gl_FragColor = vec4(lit,1.);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createMesh(columns: number, rows: number) {
  const coordinates: number[] = [];
  const triangles: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      coordinates.push(column / columns, row / rows);
      if (row === rows || column === columns) continue;
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      triangles.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { coordinates: new Float32Array(coordinates), triangles: new Uint16Array(triangles) };
}

export function createClothRenderer(canvas: HTMLCanvasElement, poster: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
  const program = gl.createProgram();
  const geometry = gl.createBuffer();
  const elements = gl.createBuffer();
  const texture = gl.createTexture();
  function dispose() {
    gl?.deleteTexture(texture);
    gl?.deleteBuffer(geometry);
    gl?.deleteBuffer(elements);
    gl?.deleteProgram(program);
    gl?.deleteShader(vertex);
    gl?.deleteShader(fragment);
  }
  if (!vertex || !fragment || !program || !geometry || !elements || !texture) {
    dispose();
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);

  const mesh = createMesh(54, 64);
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.coordinates, gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, "aUv");
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(uv);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.triangles, gl.STATIC_DRAW);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
  gl.uniform1i(gl.getUniformLocation(program, "uPoster"), 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const viewport = gl.getUniformLocation(program, "uViewport");
  const rectangle = gl.getUniformLocation(program, "uLayout");
  const pull = gl.getUniformLocation(program, "uPull");
  const grip = gl.getUniformLocation(program, "uGrip");
  const clock = gl.getUniformLocation(program, "uClock");

  return {
    resize(layout: ClothLayout) {
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(layout.width * density));
      canvas.height = Math.max(1, Math.round(layout.height * density));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(viewport, layout.width, layout.height);
      gl.uniform4f(rectangle, layout.left + layout.paperWidth / 2, layout.top, layout.paperWidth, layout.paperHeight);
    },
    render(motion: ClothMotion, time: number, wind: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pull, motion.x, motion.y, motion.depth, motion.energy);
      gl.uniform2f(grip, motion.u, motion.v);
      gl.uniform2f(clock, time, wind);
      gl.drawElements(gl.TRIANGLES, mesh.triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose,
  };
}

export function paintPoster(image: HTMLImageElement) {
  const texture = document.createElement("canvas");
  texture.width = textureWidth;
  texture.height = textureHeight;
  const context = texture.getContext("2d");
  if (!context) return texture;

  const scale = Math.max(textureWidth / image.naturalWidth, textureHeight / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, (textureWidth - width) / 2, (textureHeight - height) / 2, width, height);

  context.fillStyle = "#f7f5eb";
  context.textBaseline = "top";
  context.font = "bold 20px Arial";
  context.fillText("TIDELINE", 47, 41);

  context.textAlign = "center";
  context.font = "bold 18px Arial";
  context.fillText("MATERIAL STUDY", 480, 121);

  context.textAlign = "left";
  context.font = "bold 94px Arial";
  for (const [index, line] of ["AFTER", "THE TIDE"].entries()) {
    context.fillText(line, 89, 200 + index * 91, 780);
  }

  context.textAlign = "center";
  context.font = "bold 17px Arial";
  for (const [index, line] of ["NAUTILUS", "PEARL / COBALT"].entries()) {
    context.fillText(line, 480, 999 + index * 23);
  }
  return texture;
}
