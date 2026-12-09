// Casilla de verificación como imagen para los .docx.
// Los caracteres ✓ ☐ ☑ dependen de la fuente instalada en cada equipo y a veces salen mal.
window.CheckWord = {
  async crear(marcado, color) {
    const lado = 96;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = lado;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeRect(8, 8, lado - 16, lado - 16);
    if (marcado) {
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(25, 50);
      ctx.lineTo(42, 68);
      ctx.lineTo(72, 28);
      ctx.stroke();
    }
    return (await fetch(canvas.toDataURL('image/png'))).arrayBuffer();
  },

  run(buffer) {
    return new window.docx.ImageRun({ data: buffer, transformation: { width: 18, height: 18 } });
  }
};
