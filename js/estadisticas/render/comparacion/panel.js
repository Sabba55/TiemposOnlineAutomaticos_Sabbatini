// ── Render: panel del cara a cara ───────────────────────────────────────────

function _referenciaPiloto(lado, nombre) {
    return `<span class="comp-referencia"><i class="comp-color serie-${lado}"></i>${nombre}</span>`;
}

function _renderRadarComparacion(datos) {
    const ejes = [
        { clave: 'ritmo', titulo: 'Ritmo', detalle: 'Qué tan cerca estuvo del más rápido' },
        { clave: 'consistencia', titulo: 'Consistencia', detalle: 'Regularidad en los tramos repetidos' },
        { clave: 'eficiencia', titulo: 'Eficiencia', detalle: 'Tramos completados y penalizaciones' },
        { clave: 'remontada', titulo: 'Remontada', detalle: 'Posiciones y tiempo recuperados' },
        { clave: 'ataque', titulo: 'Ataque', detalle: 'Cercanía al más rápido en la última pasada y mejora' },
    ];

    // Solo se comparan los aspectos con datos de los dos pilotos
    const comparables = ejes
        .map(e => ({ a: datos.radarA[e.clave], b: datos.radarB[e.clave] }))
        .filter(v => v.a !== null && v.b !== null);
    const mejoresA = comparables.filter(v => v.a > v.b).length;
    const mejoresB = comparables.filter(v => v.b > v.a).length;
    const empates = comparables.length - mejoresA - mejoresB;

    const encabezadoPiloto = (lado, nombre, mejores) => `
        <div class="comp-duelo-piloto serie-${lado}">
            <div class="comp-duelo-nombre">
                <svg class="comp-duelo-trazo" viewBox="0 0 34 8"><line x1="0" y1="4" x2="34" y2="4"/></svg>
                ${nombre}
            </div>
            <div class="comp-dato-etiqueta">Mejor en ${mejores} de ${comparables.length} estadisticas</div>
        </div>`;

    // Un lado de la fila: número, ventaja (si gana) y barra
    const mitad = (lado, propio, otro) => {
        const hayDato = propio !== null;
        const gana = hayDato && otro !== null && propio > otro;
        const ventaja = gana ? `<em class="comp-ventaja serie-${lado}">+${propio - otro}</em>` : '';
        const valor = `<span>${hayDato ? propio : 'Sin datos'}</span>`;
        const numero = `
            <div class="comp-duelo-numero comp-lado-${lado}${gana ? ' comp-gana' : ''}${hayDato ? '' : ' comp-sin-dato'}">
                ${lado === 'a' ? ventaja + valor : valor + ventaja}
            </div>`;
        const barra = `
            <div class="comp-duelo-barra comp-lado-${lado}">
                <i class="serie-${lado}" style="width:${hayDato ? propio : 0}%"></i>
            </div>`;

        return lado === 'a' ? numero + barra : barra + numero;
    };

    const filas = ejes.map(e => {
        const a = datos.radarA[e.clave];
        const b = datos.radarB[e.clave];

        return `
            <div class="comp-duelo-fila">
                <div class="comp-duelo-titulo">
                    <strong>${e.titulo}</strong>
                    <span>${e.detalle}</span>
                </div>
                <div class="comp-duelo-valores">
                    ${mitad('a', a, b)}
                    ${mitad('b', b, a)}
                </div>
            </div>`;
    }).join('');

    return `
        <div class="seccion-titulo">Radar comparativo</div>
        <div class="comp-tarjeta comp-duelo">
            <div class="comp-duelo-cabecera">
                ${encabezadoPiloto('a', datos.nombreA, mejoresA)}
                <div class="comp-duelo-marcador">
                    <b>${mejoresA} – ${mejoresB}</b>
                    <span>${empates === 1 ? '1 empate' : `${empates} empates`}</span>
                </div>
                ${encabezadoPiloto('b', datos.nombreB, mejoresB)}
            </div>
            <div class="comp-radar-grid">
                <div>${_generarRadarTelemetria(datos.radarA, datos.radarB)}</div>
                <div>${filas}</div>
            </div>
        </div>`;
}

function renderizarCaraACara(categoria, nombreA, nombreB) {
    const datos = calcularCaraACara(nombreA, nombreB, categoria, datosPilotos, datosTramos);
    if (!datos) return null;

    return `
        <div class="comp-panel">
            <div class="seccion-titulo">Cara a cara</div>
            ${_renderMarcadorComparacion(datos)}
            ${_renderGraficoComparacion(datos)}
            ${_renderTablaComparacion(datos)}
            ${_renderRadarComparacion(datos)}
        </div>`;
}