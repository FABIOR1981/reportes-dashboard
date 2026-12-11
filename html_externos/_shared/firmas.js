const FIRMANTES = [
  { id: 'firmaRita', nombre: 'Rita Morales', etiqueta: 'Lic. Psic. Rita Morales',
    detalle: ['Licenciada en Psicología - Especializada en Selección de Personal', 'Cel. 099140274'],
    imagen: '../_shared/firmas/rita_morales.png', porDefecto: true },
  { id: 'firmaShalon', nombre: 'Shalon Morales', etiqueta: 'Lic. en Ciencias de la Comunicación Shalon Morales',
    detalle: [],
    imagen: '../_shared/firmas/shalon_morales.png' }
];

const Firmas = (function () {
  let campo;
  let textoAuto = '';

  const elegidos = () => FIRMANTES.filter(f => document.getElementById(f.id).checked);
  const textoElegidos = () => elegidos().map(f => f.etiqueta).join('\n');
  const escapar = texto => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // Solo pisa el campo de nombres si está vacío o nadie lo editó a mano
  function completar() {
    if (!campo) return;
    const texto = textoElegidos();
    if (!campo.value.trim() || campo.value === textoAuto) campo.value = texto;
    textoAuto = texto;
  }

  function marcarPorDefecto() {
    FIRMANTES.forEach(f => { document.getElementById(f.id).checked = !!f.porDefecto; });
  }

  function init({ contenedor, campoNombres, alCambiar }) {
    campo = campoNombres;
    contenedor.innerHTML = FIRMANTES.map(f =>
      `<label><input type="checkbox" id="${f.id}"> ${f.nombre}</label>`).join('');
    marcarPorDefecto();
    contenedor.addEventListener('change', () => { completar(); alCambiar(); });

    if (!campo) return;
    textoAuto = textoElegidos();
    campo.value = textoAuto;
    campo.addEventListener('change', () => {
      if (!campo.value.trim()) { completar(); alCambiar(); }
    });
  }

  function reiniciar() {
    marcarPorDefecto();
    if (campo) campo.value = '';
    completar();
  }

  function alCargar(datos) {
    // Los JSON anteriores no traen firmantes
    if (!FIRMANTES.some(f => f.id in datos)) marcarPorDefecto();
    textoAuto = textoElegidos();
  }

  // lineasDe: renglones que van debajo de la etiqueta, propios de cada informe
  function html(lineasDe) {
    return elegidos().map(f => `
      <div class="firmante">
        <img src="${f.imagen}" alt="">
        <div class="firmante-etiqueta">${f.etiqueta}</div>
        ${lineasDe(f).map(l => `<div class="firmante-detalle">${escapar(l)}</div>`).join('')}
      </div>`).join('');
  }

  async function tablaWord(lineasDe, color) {
    const firmantes = elegidos();
    if (!firmantes.length) return null;

    const { Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType } = window.docx;
    const nada = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const centrado = (opciones) => new Paragraph({ alignment: AlignmentType.CENTER, ...opciones });
    const texto = (text, opciones) => new TextRun({ text, font: 'Calibri', ...opciones });

    const celdas = await Promise.all(firmantes.map(async f => {
      const blob = await (await fetch(f.imagen)).blob();
      const bmp = await createImageBitmap(blob);
      const ancho = 130;
      const alto = Math.round(ancho * bmp.height / bmp.width);
      bmp.close();
      return new TableCell({
        width: { size: Math.floor(100 / firmantes.length), type: WidthType.PERCENTAGE },
        borders: { top: nada, bottom: nada, left: nada, right: nada },
        children: [
          centrado({ spacing: { before: 200 }, children: [
            new ImageRun({ data: await blob.arrayBuffer(), transformation: { width: ancho, height: alto } })
          ] }),
          centrado({
            indent: { left: 200, right: 200 },
            border: { top: { style: BorderStyle.SINGLE, size: 6, color: '7F8C8D', space: 4 } },
            children: [texto(f.etiqueta, { bold: true, color, size: 20 })]
          }),
          ...lineasDe(f).map(l => centrado({ children: [texto(l, { color: '5D6D7E', size: 17 })] }))
        ]
      });
    }));

    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [new TableRow({ children: celdas })]
    });
  }

  return { ids: FIRMANTES.map(f => f.id), init, elegidos, reiniciar, alCargar, html, tablaWord };
})();
