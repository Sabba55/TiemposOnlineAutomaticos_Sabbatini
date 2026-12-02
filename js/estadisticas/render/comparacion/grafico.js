// ── Render: gráfico de diferencia acumulada ─────────────────────────────────

// Escala vertical: cada lado crece según sus datos, con lugar para las etiquetas
function _escalaComparacion(valores) {
    const maximoA = Math.max(0, ...valores);
    const maximoB = Math.max(0, ...valores.map(v => -v));
    const mayor = Math.max(maximoA, maximoB);

    const pasos = [0.5, 1, 2, 5, 10, 20, 30, 60, 120, 300, 600];
    const paso = pasos.find(p => p * 4 >= mayor) || Math.ceil(mayor / 4 / 600) * 600;
    const tope = maximo => Math.max(2, Math.ceil(maximo / paso) + 1) * paso;

    return { paso, arriba: tope(maximoA), abajo: -tope(maximoB) };
}

function _fmtValorGrafico(segundos) {
    return _fmtDiferenciaComparacion(segundos).replace(/s$/, ' s');
}

function _fmtEjeGrafico(segundos) {
    const v = Math.abs(segundos);
    if (v < 120) return `${v} s`;
    if (v % 60 === 0) return `${v / 60} min`;
    const total = Math.round(v);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function _renderGraficoComparacion(datos) {
    const { acumulado, nombreA, nombreB } = datos;
    const titulo = '<div class="seccion-titulo">Diferencia acumulada tramo por tramo</div>';

    if (acumulado.length === 0) {
        return `${titulo}<div class="comp-tarjeta"><div class="no-data">Sin tramos para graficar</div></div>`;
    }

    // Con muchos tramos se aprovecha más el ancho y se achican las etiquetas
    const cantidad = acumulado.length;
    const muchos = cantidad > 7;

    const ancho = 1236, alto = 450;
    const izquierda = muchos ? 80 : 230;
    const derecha = muchos ? 70 : 130;
    const margenArriba = 30, margenAbajo = 40;

    const { paso, arriba, abajo } = _escalaComparacion(acumulado.map(p => p.diferencia));
    const x = i => izquierda + i * (ancho - izquierda - derecha) / cantidad;
    const y = v => margenArriba + (arriba - v) / (arriba - abajo) * (alto - margenArriba - margenAbajo);
    const lado = v => v > 0 ? 'serie-a' : v < 0 ? 'serie-b' : 'serie-neutro';
    const anchoPlano = ancho - izquierda - derecha;

    // Zonas de color de cada piloto
    const zonas = `
        <rect x="${izquierda}" y="${y(arriba)}" width="${anchoPlano}" height="${y(0) - y(arriba)}" class="comp-g-zona serie-a"/>
        <rect x="${izquierda}" y="${y(0)}" width="${anchoPlano}" height="${y(abajo) - y(0)}" class="comp-g-zona serie-b"/>`;

    let grilla = '';
    for (let v = abajo; v <= arriba + 0.001; v += paso) {
        const esCero = Math.abs(v) < 0.001;
        grilla += `
            <line x1="${izquierda}" x2="${ancho - derecha}" y1="${y(v)}" y2="${y(v)}" class="${esCero ? 'comp-cero' : 'comp-grilla'}"/>
            <text x="${izquierda - 14}" y="${y(v) + 4}" text-anchor="end">${esCero ? '0' : _fmtEjeGrafico(v)}</text>`;
    }

    const guias = acumulado.map((p, i) => `
        <line x1="${x(i + 1)}" x2="${x(i + 1)}" y1="${y(arriba)}" y2="${y(abajo)}" class="comp-g-guia"/>
        <text x="${x(i + 1)}" y="${alto - 12}" text-anchor="middle">PE${p.pe}</text>`).join('');

    const puntos = [
        [x(0), y(0)],
        ...acumulado.map((p, i) => [x(i + 1), y(p.diferencia)])
    ];
    const area = `${puntos.map(p => p.join(',')).join(' ')} ${x(cantidad)},${y(0)}`;

    // Área y línea se dibujan dos veces, recortadas arriba y abajo del cero.
    // La línea es punteada en los tramos donde hubo un DNF.
    const trazos = ['a', 'b'].map(serie => {
        const segmentos = acumulado.map((p, i) => {
            const [x1, y1] = puntos[i];
            const [x2, y2] = puntos[i + 1];
            const punteada = p.dnfA || p.dnfB ? ' comp-linea-dnf' : '';
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="comp-linea serie-${serie}${punteada}"/>`;
        }).join('');

        return `
            <g clip-path="url(#compRecorte-${serie})">
                <polygon points="${area}" class="comp-area serie-${serie}"/>
                ${segmentos}
            </g>`;
    }).join('');

    const anchoEtiqueta = Math.min(112, anchoPlano / cantidad - 6);

    const marcas = acumulado.map((p, i) => {
        const px = x(i + 1);
        const py = y(p.diferencia);
        const esUltimo = i === cantidad - 1;
        const detalle = p.diferencia === 0
            ? 'Igualados'
            : `${p.diferencia > 0 ? nombreA : nombreB} adelante por ${_fmtValorGrafico(p.diferencia)}`;
        const quienDNF = [p.dnfA ? nombreA : '', p.dnfB ? nombreB : ''].filter(Boolean).join(' y ');

        // Si no entran todas las etiquetas queda la última; el resto se ve al pasar el mouse
        let etiqueta = '';
        if (anchoEtiqueta >= 78 || esUltimo) {
            const texto = _fmtValorGrafico(p.diferencia);
            const w0 = Math.max(anchoEtiqueta, 90);
            const w = Math.max(w0, texto.length * (w0 < 100 ? 8.5 : 11) + 16);
            const ex = Math.min(px - w / 2, ancho - w - 4);
            const ey = p.diferencia >= 0 || esUltimo ? py - 46 : py + 16;

            etiqueta = `
                <rect x="${ex}" y="${ey}" width="${w}" height="30" rx="8" class="comp-g-etiqueta ${lado(p.diferencia)}${esUltimo ? ' comp-g-final' : ''}"/>
                <text x="${ex + w / 2}" y="${ey + 20}" text-anchor="middle" class="comp-g-valor${esUltimo ? ' comp-g-valor-final' : ''}${w0 < 100 ? ' comp-g-valor-chico' : ''}">${texto}</text>`;
        }

        return `
            <g>
                <title>PE${p.pe}: ${detalle}${quienDNF ? ` (DNF de ${quienDNF})` : ''}</title>
                <circle cx="${px}" cy="${py}" r="${esUltimo ? 10 : 8}" class="comp-punto ${lado(p.diferencia)}"/>
                ${etiqueta}
            </g>`;
    }).join('');

    // En el encabezado se resalta el nombre del que va adelante
    const diferenciaFinal = acumulado[cantidad - 1].diferencia;
    const encabezado = (serie, nombre, vaAtras) => `
        <div class="comp-g-piloto serie-${serie}${vaAtras ? ' comp-g-atras' : ''}">${nombre}</div>`;

    return `
        ${titulo}
        <div class="comp-tarjeta comp-g">
            <div class="comp-g-cabecera">
                ${encabezado('a', nombreA, diferenciaFinal < 0)}
                <div></div>
                ${encabezado('b', nombreB, diferenciaFinal > 0)}
            </div>
            <svg class="comp-grafico" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg">
                <clipPath id="compRecorte-a"><rect x="0" y="0" width="${ancho}" height="${y(0)}"/></clipPath>
                <clipPath id="compRecorte-b"><rect x="0" y="${y(0)}" width="${ancho}" height="${alto - y(0)}"/></clipPath>
                ${zonas}
                ${grilla}
                ${guias}
                <text x="${izquierda + 14}" y="${y(arriba) + 22}" class="comp-g-rotulo">▲ ADELANTE ${nombreA.toUpperCase()}</text>
                <text x="${izquierda + 14}" y="${y(abajo) - 12}" class="comp-g-rotulo">▼ ADELANTE ${nombreB.toUpperCase()}</text>
                ${trazos}
                <circle cx="${x(0)}" cy="${y(0)}" r="6" class="comp-g-largada"/>
                ${marcas}
            </svg>
        </div>`;
}