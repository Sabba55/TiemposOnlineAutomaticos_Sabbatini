// ── Render: gráfico de diferencia acumulada ─────────────────────────────────

// Escala "redonda" para el eje vertical
function _escalaComparacion(maximo) {
    const pasos = [0.5, 1, 2, 5, 10, 20, 30, 60, 120, 300, 600];
    const paso = pasos.find(p => p * 4 >= maximo) || Math.ceil(maximo / 4);
    const tope = Math.max(paso, Math.ceil(maximo / paso) * paso);
    return { paso, tope };
}

function _renderGraficoComparacion(datos) {
    const { acumulado, nombreA, nombreB } = datos;

    if (acumulado.length === 0) {
        return `
            <div class="seccion-titulo">Diferencia acumulada tramo por tramo</div>
            <div class="comp-tarjeta"><div class="no-data">Sin tramos para graficar</div></div>`;
    }

    const ancho = 1180, alto = 340;
    const izquierda = 70, derecha = 30, arriba = 28, abajo = 44;
    const { paso, tope } = _escalaComparacion(Math.max(...acumulado.map(p => Math.abs(p.diferencia))));

    const x = i => izquierda + i * (ancho - izquierda - derecha) / acumulado.length;
    const y = v => arriba + (tope - v) / (2 * tope) * (alto - arriba - abajo);
    const lado = v => v > 0 ? 'serie-a' : v < 0 ? 'serie-b' : 'serie-neutro';

    let grilla = '';
    for (let v = -tope; v <= tope + 0.001; v += paso) {
        const esCero = Math.abs(v) < 0.001;
        grilla += `
            <line x1="${izquierda}" x2="${ancho - derecha}" y1="${y(v)}" y2="${y(v)}" class="${esCero ? 'comp-cero' : 'comp-grilla'}"/>
            <text x="${izquierda - 12}" y="${y(v) + 4}" text-anchor="end">${esCero ? '0' : `${Math.abs(v)}s`}</text>`;
    }

    const puntos = [`${x(0)},${y(0)}`, ...acumulado.map((p, i) => `${x(i + 1)},${y(p.diferencia)}`)];
    const linea = puntos.join(' ');
    const area = `${linea} ${x(acumulado.length)},${y(0)}`;

    // La misma línea se dibuja dos veces, recortada arriba y abajo del cero
    const tramosColor = ['a', 'b'].map(serie => `
        <polygon points="${area}" class="comp-area serie-${serie}" clip-path="url(#compRecorte-${serie})"/>
        <polyline points="${linea}" class="comp-linea serie-${serie}" clip-path="url(#compRecorte-${serie})"/>`
    ).join('');

    const marcas = acumulado.map((p, i) => {
        const px = x(i + 1);
        const py = y(p.diferencia);
        const hayDNF = p.dnfA || p.dnfB;
        const detalle = p.diferencia === 0
            ? 'Igualados'
            : `${p.diferencia > 0 ? nombreA : nombreB} adelante por ${Math.abs(p.diferencia).toFixed(2)}s`;
        const quienDNF = [p.dnfA ? nombreA : '', p.dnfB ? nombreB : ''].filter(Boolean).join(' y ');

        return `
            <g>
                <title>PE${p.pe}: ${detalle}${hayDNF ? ` (DNF de ${quienDNF})` : ''}</title>
                <circle cx="${px}" cy="${py}" r="6" class="comp-punto ${lado(p.diferencia)}${hayDNF ? ' comp-punto-dnf' : ''}"/>
                <text x="${px}" y="${p.diferencia >= 0 ? py - 13 : py + 23}" text-anchor="middle" class="comp-valor">
                    ${Math.abs(p.diferencia).toFixed(1)}${hayDNF ? ' DNF' : ''}
                </text>
            </g>
            <text x="${px}" y="${alto - 12}" text-anchor="middle">PE${p.pe}</text>`;
    }).join('');

    return `
        <div class="seccion-titulo">Diferencia acumulada tramo por tramo</div>
        <div class="comp-tarjeta">
            <div class="comp-leyenda comp-leyenda-derecha">
                ${_referenciaPiloto('a', `▲ Adelante ${nombreA}`)}
                ${_referenciaPiloto('b', `▼ Adelante ${nombreB}`)}
            </div>
            <svg class="comp-grafico" viewBox="0 0 ${ancho} ${alto}" xmlns="http://www.w3.org/2000/svg">
                <clipPath id="compRecorte-a"><rect x="0" y="0" width="${ancho}" height="${y(0)}"/></clipPath>
                <clipPath id="compRecorte-b"><rect x="0" y="${y(0)}" width="${ancho}" height="${alto - y(0)}"/></clipPath>
                ${grilla}
                <text x="${x(0)}" y="${alto - 12}" text-anchor="middle">Largada</text>
                ${tramosColor}
                ${marcas}
            </svg>
            <div class="comp-nota">Sin penalizaciones. Un DNF suma el peor tiempo de la categoría en ese tramo + 60 s.</div>
        </div>`;
}