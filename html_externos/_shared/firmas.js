const FIRMANTES = [
  { id: 'firmaRita', nombre: 'Rita Morales', etiqueta: 'Lic. Psic. Rita Morales',
    imagen: '../_shared/firmas/rita_morales.png', porDefecto: true },
  { id: 'firmaShalon', nombre: 'Shalon Morales', etiqueta: 'Lic. en Ciencias de la Comunicación Shalon Morales',
    imagen: '../_shared/firmas/shalon_morales.png' }
];

const Firmas = (function () {
  let campo;
  let textoAuto = '';

  const elegidos = () => FIRMANTES.filter(f => document.getElementById(f.id).checked);
  const textoElegidos = () => elegidos().map(f => f.etiqueta).join('\n');

  // Solo pisa "Elaborado por" si está vacío o nadie lo editó a mano
  function completar() {
    const texto = textoElegidos();
    if (!campo.value.trim() || campo.value === textoAuto) campo.value = texto;
    textoAuto = texto;
  }

  function marcarPorDefecto() {
    FIRMANTES.forEach(f => { document.getElementById(f.id).checked = !!f.porDefecto; });
  }

  function init({ contenedor, campoElaborado, alCambiar }) {
    campo = campoElaborado;
    contenedor.innerHTML = FIRMANTES.map(f =>
      `<label><input type="checkbox" id="${f.id}"> ${f.nombre}</label>`).join('');
    marcarPorDefecto();
    textoAuto = textoElegidos();
    campo.value = textoAuto;

    contenedor.addEventListener('change', () => { completar(); alCambiar(); });
    campo.addEventListener('change', () => {
      if (!campo.value.trim()) { completar(); alCambiar(); }
    });
  }

  function reiniciar() {
    marcarPorDefecto();
    campo.value = '';
    completar();
  }

  function alCargar(datos) {
    // Los JSON anteriores no traen firmantes
    if (!FIRMANTES.some(f => f.id in datos)) marcarPorDefecto();
    textoAuto = textoElegidos();
  }

  return { ids: FIRMANTES.map(f => f.id), init, elegidos, reiniciar, alCargar };
})();
