// tabla de marcas + kilómetros totales y PE con más abandonos

// Color fijo por categoría para la barra de PE ganados
const COLORES_CATEGORIA = {
    RC1: '#0f172a', RALLY1: '#0f172a',
    RC2: '#1d4ed8', RALLY2: '#1d4ed8',
    RC3: '#0f766e', JUNIOR: '#0f766e',
    RC4: '#b45309',
    RC5: '#6d28d9',
    RCMR: '#be123c'
};

// Rangos de "Finalizaron sin DNF", de mayor a menor
const RANGOS_FINALIZACION = [
    { desde: 70, clase: 'tm-muy-alto', texto: '70% o más' },
    { desde: 55, clase: 'tm-alto',     texto: '55 a 69%' },
    { desde: 40, clase: 'tm-medio',    texto: '40 a 54%' },
    { desde: 20, clase: 'tm-bajo',     texto: '20 a 39%' },
    { desde: 0,  clase: 'tm-muy-bajo', texto: 'Menos de 20%' }
];

function _colorCategoria(categoria) {
    return COLORES_CATEGORIA[String(categoria).trim().toUpperCase()] || '#475569';
}

function _renderResumenTramos(kms, cantidadPE, tramo) {
    const htmlKms = kms
        ? `<div class="tm-dato">
               <div class="tm-dato-valor">${kms} <small>km</small></div>
               <div>
                   <div class="tm-dato-titulo">Kilómetros totales</div>
                   <div class="tm-dato-detalle">cronometrados en ${cantidadPE} PE</div>
               </div>
           </div>`
        : '';

    const htmlAbandonos = tramo
        ? `<div class="tm-dato">
               <div class="tm-dato-valor tm-dato-rojo">${tramo.dnfs}</div>
               <div>
                   <div class="tm-dato-titulo">PE con más abandonos</div>
                   <div class="tm-dato-detalle">PE ${tramo.pe} · ${tramo.nombre}${tramo.kms ? ` · ${parseFloat(tramo.kms).toFixed(2)} km` : ''}</div>
               </div>
           </div>`
        : `<div class="tm-dato">
               <div>
                   <div class="tm-dato-titulo">PE con más abandonos</div>
                   <div class="tm-dato-detalle">Sin abandonos registrados</div>
               </div>
           </div>`;

    return `<div class="tm-datos">${htmlKms}${htmlAbandonos}</div>`;
}

function _renderFilaMarca(m, maxGanados) {
    const rutaLogo = obtenerRutaLogoMarca(m.marca + ' x');
    const porcentaje = m.largaron > 0
        ? Math.round((m.finalizaron / m.largaron) * 100)
        : 0;
    const rango = RANGOS_FINALIZACION.find(r => porcentaje >= r.desde);
    const ganados = m.victoriasPE;
    const esLider = ganados > 0 && ganados === maxGanados;

    // La barra es más larga cuantos más PE ganó la marca
    const detalle = ganados > 0
        ? `<div class="tm-pila" style="width:${(ganados / maxGanados) * 100}%;">
               ${Object.entries(m.victoriasPorCategoria)
                   .sort((a, b) => b[1] - a[1])
                   .map(([categoria, cantidad]) => `
                       <span style="flex-grow:${cantidad};background:${_colorCategoria(categoria)};">
                           ${categoria} <b>${cantidad}</b>
                       </span>`)
                   .join('')}
           </div>`
        : '<span class="tm-sin-ganados">Sin PE ganados</span>';

    return `
        <div class="tm-grilla tm-fila${esLider ? ' tm-lider' : ''}">
            <div class="tm-marca">
                <span class="tm-logo">
                    ${rutaLogo
                        ? `<img src="${rutaLogo}" alt="${m.marca}" onerror="this.style.display='none'">`
                        : ''}
                </span>
                ${m.marca}
            </div>
            <div class="tm-largaron">${m.largaron}</div>
            <div class="tm-finalizaron ${rango.clase}">
                <span class="tm-porcentaje">${porcentaje}%</span>
                <div class="tm-avance">
                    <div class="tm-pista"><div style="width:${porcentaje}%;"></div></div>
                    <small>${m.finalizaron} de ${m.largaron}</small>
                </div>
            </div>
            <div class="tm-ganados${ganados > 0 ? '' : ' tm-cero'}">${ganados > 0 ? ganados : '—'}</div>
            <div class="tm-categorias">${detalle}</div>
        </div>`;
}

function _renderMarcas(marcas, kms, cantidadPE, tramoMasDNFs) {
    const hayMarcas = marcas && marcas.length > 0;
    const maxGanados = hayMarcas ? Math.max(...marcas.map(m => m.victoriasPE)) : 0;

    const cuerpo = hayMarcas
        ? `<div class="tm-grilla tm-encabezado">
               <div>Marca</div>
               <div class="tm-centrado">Largaron</div>
               <div class="tm-centrado">Finalizaron sin DNF</div>
               <div class="tm-centrado">PE ganados</div>
               <div class="tm-categorias">Ganados por categoría</div>
           </div>
           ${marcas.map(m => _renderFilaMarca(m, maxGanados)).join('')}
           <div class="tm-leyenda">
               <strong>Finalizaron sin DNF:</strong>
               ${[...RANGOS_FINALIZACION].reverse()
                   .map(r => `<span class="${r.clase}"><i></i>${r.texto}</span>`)
                   .join('')}
           </div>`
        : '<div class="no-data">Sin información</div>';

    return `
        <div class="tm-panel">
            <div class="tm-cabecera">
                <div class="tm-titulo">Marcas</div>
                ${_renderResumenTramos(kms, cantidadPE, tramoMasDNFs)}
            </div>
            ${cuerpo}
        </div>`;
}