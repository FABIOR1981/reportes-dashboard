// ============================================================
//  SM CONSULTORES (con gráfico) – script_Grafico.js
//  Orquestador: arranque inicial + listeners del formulario + Botonera.init()
//  Contrato del proyecto: define window.downloadPDF y window.downloadWord
//  (definidas en exportPdf_Grafico.js y exportWord_Grafico.js, cargados
//  antes que este archivo)
//  Depende de: utils.js, grafico_Grafico.js, tipoGrafico.js,
//  vistaPrevia_Grafico.js, exportPdf_Grafico.js, exportWord_Grafico.js
// ============================================================

function init() {
  Firmas.init({
    contenedor: document.getElementById('firmantes'),
    campoElaborado: document.getElementById('elaboradoPor'),
    alCambiar: renderPreview
  });

  // ---------- Carga inicial de competencias por defecto ----------
  defaultComps.forEach(addCompBlock);
  renderPreview();
  document.getElementById('addCompBtn').addEventListener('click', () => { addCompBlock(); renderPreview(); });
  initTipoGrafico(); // botón "Tipo de gráfico" (modal de estilos)

  // ---------- Listeners del formulario ----------
  document.querySelectorAll('#panel input, #panel textarea').forEach(el => {
    el.addEventListener('input', renderPreview);
    el.addEventListener('change', renderPreview);
  });
  document.querySelectorAll('input[name=clasif]').forEach(el => el.addEventListener('change', renderPreview));

  const cabezalFieldIds = ['consultoria', 'elaboradoPor', 'logoNombre', 'logoLeyenda'];
  document.getElementById('editCabezal').addEventListener('change', (e) => {
    const unlocked = e.target.checked;
    cabezalFieldIds.forEach(id => {
      document.getElementById(id).readOnly = !unlocked;
    });
  });

  // ---------- Inicializar botonera compartida ----------
  Botonera.init({
    camposGuardables: ['fechaInforme','elaboradoPor','consultoria','logoNombre','logoLeyenda',
      'nombre','cargoPostulacion','fechaNac','edad','ci','contacto',
      'fechaEval','horaEval','solicitante',
      'enfoqueTexto','conclusionTexto','oportunidadTexto','mostrarGrafico', ...Firmas.ids],
    camposNoLimpiar: ['logoNombre','logoLeyenda'],
    camposOrtografia: [
      {id:'enfoqueTexto', label:'Enfoque / Objetivo'},
      {id:'conclusionTexto', label:'Conclusión'},
      {id:'oportunidadTexto', label:'Oportunidad de mejora'}
    ],
    nombreArchivoBase: 'Informe_Psicolaboral_Grafico',
    nombreArchivo: function() {
      const v = id => document.getElementById(id).value.trim();
      const partes = [v('solicitante'), v('nombre'), v('cargoPostulacion')];
      if (partes.some(p => !p)) return '';
      return [Botonera.fechaHoy(), ...partes].join('_');
    },
    onResetExtra: function() {
      document.getElementById('compContainer').innerHTML = '';
      Firmas.reiniciar();
      renderPreview();
    },
    onLoadExtra: function(data) {
      Firmas.alCargar(data);
      // Si el JSON trae competencias guardadas (formato nuevo), reconstruir
      // los bloques desde cero. Si no las trae (JSON viejo), dejamos los
      // bloques actuales tal cual están en pantalla.
      if (Array.isArray(data.competencias)) {
        document.getElementById('compContainer').innerHTML = '';
        data.competencias.forEach(addCompBlock);
      }
      // Estilo de gráfico guardado (JSON viejo sin este dato: se deja el actual)
      aplicarTipoGraficoGuardado(data.tipoGrafico);
      renderPreview();
    },
    onSaveExtra: function(data) {
      data.tipoGrafico = tipoGraficoActual;
      const bloques = document.querySelectorAll('#compContainer .comp-block');
      data.competencias = Array.from(bloques).map(function(block) {
        return {
          nombre: block.querySelector('.c-nombre').value,
          puntaje: block.querySelector('.c-puntaje').value,
          maximo: block.querySelector('.c-maximo').value,
          desc: block.querySelector('.c-desc').value
        };
      });
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
