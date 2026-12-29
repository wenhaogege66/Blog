// Programs own no persistent shader handles. Returning null lets the host
// keep the lighter pass (or the 2D canvas) on a limited driver.
export function linkProgram(gl:WebGL2RenderingContext, vertex:string, fragment:string) {
  const program=gl.createProgram();
  if (!program) return null;
  for (const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(kind);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      if (process.env.NODE_ENV==="development") console.warn(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    if (process.env.NODE_ENV==="development") console.warn(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}
