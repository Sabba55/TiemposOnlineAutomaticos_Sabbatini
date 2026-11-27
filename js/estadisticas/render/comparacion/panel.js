// ── Render: panel del cara a cara ───────────────────────────────────────────

function _referenciaPiloto(lado, nombre) {
    return `<span class="comp-referencia"><i class="comp-color serie-${lado}"></i>${nombre}</span>`;
}

function _renderRadarComparacion(datos) {
    const ejes = [
        ['ritmo', 'Ritmo'],
        ['consistencia', 'Consistencia'],
        ['eficiencia', 'Eficiencia'],
        ['remontada', 'Remontada'],
        ['ataque', 'Ataque'],
    ];

    const celda = (propio, otro) => {
        if (propio === null) return '<td class="comp-sin-dato">Sin datos</td>';
        const esMejor = otro !== null && propio > otro;
        return `<td class="${esMejor ? 'comp-mejor' : ''}">${propio}</td>`;
    };

    const filas = ejes.map(([clave, etiqueta]) => `
        <tr>
            <td>${etiqueta}</td>
            ${celda(datos.radarA[clave], datos.radarB[clave])}
            ${celda(datos.radarB[clave], datos.radarA[clave])}
        </tr>`).join('');

    return `
        <div class="seccion-titulo">Radar comparativo</div>
        <div class="comp-tarjeta comp-radar-grid">
            <div>${_generarRadarTelemetria(datos.radarA, datos.radarB)}</div>
            <div>
                <div class="comp-leyenda">
                    ${_referenciaPiloto('a', datos.nombreA)}
                    ${_referenciaPiloto('b', datos.nombreB)}
                </div>
                <table class="comp-tabla">
                    <thead>
                        <tr><th></th><th>${datos.nombreA}</th><th>${datos.nombreB}</th></tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
                <div class="comp-nota">Línea llena: ${datos.nombreA}. Línea punteada: ${datos.nombreB}.</div>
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