export const vertexSource = `
  precision highp float;
  attribute vec2 a_uv;
  uniform float u_aspect;
  uniform vec4 u_card;
  uniform vec4 u_optics;
  varying vec2 v_uv;
  varying float v_lens;

  void main() {
    float x = u_card.x + (a_uv.x - .5) * u_card.y;
    float lens = smoothstep(.30, .59, abs(x)) * u_optics.y;
    float bend = pow(lens, 1.85);
    x += sign(x) * bend * .14;
    float height = u_card.z * (1. + bend * 1.37 + (a_uv.x - .5) * u_card.w);
    float y = (a_uv.y - .5) * height;
    vec2 clip = vec2(x * 2., -.052 - y * 2. * u_aspect);
    gl_Position = vec4(clip, 0., 1.);
    v_uv = a_uv;
    v_lens = lens;
  }
`;

export const fragmentSource = `
  precision highp float;
  uniform sampler2D u_pigment;
  uniform sampler2D u_detail;
  uniform vec3 u_glassTint;
  // Horizontal refraction direction, lens strength, signed incidence, and visibility.
  uniform vec4 u_optics;
  varying vec2 v_uv;
  varying float v_lens;

  float roundedDistance(vec2 p) {
    vec2 q = abs(p) - vec2(.354, .454);
    return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .046;
  }

  void main() {
    vec2 p = (v_uv - .5) * vec2(.8, 1.);
    float distance = roundedDistance(p);
    float lens = v_lens;
    float side = smoothstep(.52, .96, abs(u_optics.z)) * u_optics.y;
    float outer = smoothstep(.10, .64, lens);
    float coverage = 1. - smoothstep(-.0022 - outer * .009, .0022 + outer * .011, distance);
    float outside = max(distance, 0.);
    float halo = exp(-outside * 65.) * outer * (1. - coverage);
    if (coverage + halo < .006) discard;

    // A thick side lens radiates from the outer edge and pulls the metric into a horizontal streak.
    float direction = u_optics.x;
    float opticalY = v_uv.y - .50 - direction * p.x * .13;
    float belt = exp(-pow(abs(opticalY) / .112, 2.));
    float stretch = outer * belt * .98;
    vec2 uv = mix(v_uv, vec2(.50 - .12 * direction, .50), stretch * vec2(1., .38));
    float split = outer * (.009 + belt * .052);
    vec2 dispersion = vec2(split * direction, split * .45);
    float blur = .45 + side * .40 + outer * 1.60;

    vec2 glassUv = mix(v_uv, uv, .68);
    vec3 pigment = texture2D(u_pigment, glassUv, blur).rgb;
    vec3 warm = texture2D(u_pigment, glassUv + dispersion, blur).rgb;
    vec3 cool = texture2D(u_pigment, glassUv - dispersion, blur).rgb;
    vec3 glass = mix(pigment, vec3(warm.r, pigment.g, cool.b), .78);

    float tintPeak = max(u_glassTint.r, max(u_glassTint.g, u_glassTint.b));
    vec3 tint = mix(pigment, u_glassTint, step(.001, tintPeak));
    float wideLight = exp(-pow(abs(opticalY + .17) / .22, 2.));
    float lowerLight = exp(-pow(abs(opticalY - .29) / .14, 2.));
    float reflection = side * (.16 * wideLight + outer * (.36 * wideLight + .24 * lowerLight));
    vec3 transmitted = glass * mix(vec3(1.), .74 + tint * .44, side);
    glass = mix(transmitted, tint, reflection);
    glass += tint * reflection * .19;

    vec4 engraving = texture2D(u_detail, uv, blur);
    vec4 warmInk = texture2D(u_detail, uv + dispersion, blur);
    vec4 coolInk = texture2D(u_detail, uv - dispersion, blur);
    vec3 baseInk = glass * (1. - engraving.a) + engraving.rgb;
    vec3 warmTint = glass * (1. - warmInk.a) + warmInk.rgb;
    vec3 coolTint = glass * (1. - coolInk.a) + coolInk.rgb;
    glass = mix(baseInk, vec3(warmTint.r, baseInk.g, coolTint.b), outer * .58);

    vec3 spill = texture2D(u_detail, uv - dispersion * 1.6, blur + 1.0).rgb;
    spill += texture2D(u_detail, uv + dispersion * 2.3, blur + 1.35).rgb;
    glass += spill * stretch * (.48 + .35 * tint);
    float band = exp(-pow(abs(opticalY + .047) / .044, 2.));
    glass += mix(tint, vec3(.61), .29) * band * outer * .12;

    float bevel = exp(min(distance, 0.) * 104.);
    vec3 rim = mix(vec3(.52), tint * .78, outer);
    glass = mix(glass, rim, bevel * (.14 + .29 * outer));
    vec3 edge = tint * mix(.52, .18, smoothstep(0., .032, outside));
    float edgeAlpha = halo * .65;
    float alpha = (coverage + edgeAlpha) * u_optics.w;
    gl_FragColor = vec4((glass * coverage + edge * edgeAlpha) * u_optics.w, alpha);
  }
`;
