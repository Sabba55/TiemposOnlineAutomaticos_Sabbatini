// ── Render: tramo por tramo ─────────────────────────────────────────────────

// Formato MM:SS:DDD (ej: 07:18:610)
function _tiempoTabla(segundos) {
    const totalMilesimas = Math.round(segundos * 1000);
    const minutos = Math.floor(totalMilesimas / 60000);
    const segs = Math.floor((totalMilesimas % 60000) / 1000);
    const milesimas = totalMilesimas % 1000;

    return `${String(minutos).padStart(2, '0')}:${String(segs).padStart(2, '0')}:${String(milesimas).padStart(3, '0')}`;
}

// Formato KK,M (ej: 10,0)
function _kmsTabla(kms) {
    return kms.toFixed(1).replace('.', ',');
}

function _renderTablaComparacion(datos) {
    const { filas, marcador, nombreA, nombreB } = datos;

    // La barra más larga corresponde a la mayor diferencia entre los dos
    const mayorDiferencia = Math.max(0, ...filas.filter(f => f.comparable).map(f => Math.abs(f.diferencia)));
    const ladoGanador = diferencia => diferencia > 0 ? 'a' : diferencia < 0 ? 'b' : null;

    const encabezadoPiloto = (lado, nombre, victorias) => `
        <div class="comp-pe-piloto serie-${lado}">
            ${nombre}
            <span>Ganó ${victorias} ${victorias === 1 ? 'tramo' : 'tramos'}</span>
        </div>`;

    const celdaTiempo = (lado, tiempo, gana) => {
        if (tiempo.estado === 'dnf') return '<div class="comp-pe-tiempo comp-dnf">DNF</div>';
        if (tiempo.estado === 'sin') return '<div class="comp-pe-tiempo">—</div>';
        return `<div class="comp-pe-tiempo${gana ? ` comp-gana serie-${lado}` : ''}">${_tiempoTabla(tiempo.segundos)}</div>`;
    };

    const centro = f => {
        const lado = ladoGanador(f.diferencia);
        const largo = lado ? Math.max(2, Math.abs(f.diferencia) / mayorDiferencia * 100) : 0;
        const barra = ladoBarra => `
            <div class="comp-duelo-barra comp-lado-${ladoBarra}">
                ${ladoBarra === lado ? `<i class="serie-${lado}" style="width:${largo}%"></i>` : ''}
            </div>`;

        let detalle;
        if (!f.comparable) {
            detalle = '<div class="comp-pe-dif comp-pe-dif-centro"><small>Sin comparación</small></div>';
        } else if (!lado) {
            detalle = '<div class="comp-pe-dif comp-pe-dif-centro"><em class="serie-neutro">Empate</em></div>';
        } else {
            const valor = `+${Math.abs(f.diferencia).toFixed(3)} s`;
            detalle = `
                <div class="comp-pe-dif comp-pe-dif-${lado}">
                    <div>
                        <em class="serie-${lado}">${lado === 'a' ? `◀ ${valor}` : `${valor} ▶`}</em>
                        ${f.segPorKm !== null ? `<small>${Math.abs(f.segPorKm).toFixed(3)} s/km</small>` : ''}
                    </div>
                </div>`;
        }

        return `
            <div>
                <div class="comp-pe-barras">${barra('a')}${barra('b')}</div>
                ${detalle}
            </div>`;
    };

    const cuerpo = filas.map(f => `
        <div class="comp-pe-grid comp-pe-fila">
            <div class="comp-pe-datos">
                <b>PE${f.pe}</b>
                <span>${f.kms ? `${_kmsTabla(f.kms)} km` : '—'}</span>
            </div>
            ${celdaTiempo('a', f.a, f.diferencia > 0)}
            ${centro(f)}
            ${celdaTiempo('b', f.b, f.diferencia < 0)}
        </div>`).join('');

    let total = '';
    if (marcador.tramosComparados > 0) {
        const lado = ladoGanador(marcador.diferencia);
        const nombreAdelante = lado === 'a' ? nombreA : nombreB;
        const segPorKm = marcador.segPorKm !== null ? ` · ${Math.abs(marcador.segPorKm).toFixed(3)} s/km` : '';
        const tiempoTotal = (ladoTotal, segundos) => `
            <div class="comp-pe-tiempo${lado === ladoTotal ? ` comp-gana serie-${ladoTotal}` : ''}">${_tiempoTabla(segundos)}</div>`;

        total = `
            <div class="comp-pe-grid comp-pe-total">
                <div>
                    <strong>Total</strong>
                    <span>${marcador.tramosComparados} PE · ${_kmsTabla(marcador.kms)} km</span>
                </div>
                ${tiempoTotal('a', marcador.totalA)}
                <div class="comp-pe-resultado">
                    <b>${lado ? `+${Math.abs(marcador.diferencia).toFixed(3)} s` : 'Empate'}</b>
                    <span>${lado ? `a favor de ${nombreAdelante}${segPorKm}` : 'sin diferencia'}</span>
                </div>
                ${tiempoTotal('b', marcador.totalB)}
            </div>`;
    }

    return `
        <div class="seccion-titulo">Tramo por tramo</div>
        <div class="comp-tarjeta comp-pe">
            <div class="comp-pe-grid comp-pe-cabecera">
                <div class="comp-pe-rotulo">Prueba</div>
                ${encabezadoPiloto('a', nombreA, marcador.victoriasA)}
                <div class="comp-pe-rotulo">Diferencia por tramo</div>
                ${encabezadoPiloto('b', nombreB, marcador.victoriasB)}
            </div>
            ${cuerpo}
            ${total}
        </div>`;
}