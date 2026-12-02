// ── Render: marcador del cara a cara ────────────────────────────────────────
function _fmtDiferenciaComparacion(segundos) {
    const ms = Math.round(Math.abs(segundos) * 1000);
    const minutos = Math.floor(ms / 60000);
    const resto = ms % 60000;
    const seg = Math.floor(resto / 1000);
    const milis = String(resto % 1000).padStart(3, '0');

    return minutos > 0
        ? `${minutos}:${String(seg).padStart(2, '0')}.${milis}`
        : `${seg}.${milis}s`;
}

function _renderMarcadorComparacion(datos) {
    const { marcador, filas, nombreA, nombreB } = datos;

    const nombreAdelante = marcador.diferencia > 0 ? nombreA : nombreB;
    const hayDiferencia = marcador.diferencia !== 0;

    const bloquePiloto = (lado, nombre, penalizacion) => `
        <div class="comp-piloto">
            <i class="comp-barra serie-${lado}"></i>
            <div class="comp-piloto-nombre">${nombre}</div>
            <div class="comp-penalizacion">
                ${penalizacion > 0
                    ? `Penalización: +${window.UtilidadesTiempo.segundosATiempo(penalizacion, 2)}`
                    : 'Sin penalizaciones'}
            </div>
        </div>`;

    const dato = (valor, etiqueta) => `
        <div>
            <div class="comp-dato-valor">${valor}</div>
            <div class="comp-dato-etiqueta">${etiqueta}</div>
        </div>`;

    const resumen = marcador.tramosComparados === 0
        ? '<div class="no-data">No hay tramos terminados por los dos pilotos</div>'
        : `<div class="comp-datos">
               ${dato(_fmtDiferenciaComparacion(marcador.diferencia),                    hayDiferencia ? `ventaja de ${nombreAdelante}` : 'sin diferencia')}
               ${marcador.segPorKm !== null
                    ? dato(`${Math.abs(marcador.segPorKm).toFixed(3)} s/km`,
                        hayDiferencia ? `a favor de ${nombreAdelante}` : 'mismo ritmo')
                    : ''}
               ${dato(`${marcador.kms.toFixed(2)} km`, 'comparados')}
           </div>`;

    const casilleros = filas.map(f => {
        let lado = 'neutro';
        let texto = '—';

        if (f.comparable) {
            if (f.diferencia > 0) lado = 'a';
            if (f.diferencia < 0) lado = 'b';
            texto = f.diferencia === 0 ? 'Empate' : _fmtDiferenciaComparacion(f.diferencia);        } else if (f.a.estado === 'dnf' || f.b.estado === 'dnf') {
            texto = 'DNF';
        }

        const ganador = lado === 'a' ? nombreA : lado === 'b' ? nombreB : '';

        return `
            <div class="comp-casillero" title="${ganador}">
                <span>PE${f.pe}</span>
                <b class="serie-${lado}">${texto}</b>
            </div>`;
    }).join('');

    return `
        <div class="comp-tarjeta">
            <div class="comp-marcador">
                ${bloquePiloto('a', nombreA, datos.penalizacionA)}
                <div>
                    <div class="comp-resultado">${marcador.victoriasA} – ${marcador.victoriasB}</div>
                    <div class="comp-dato-etiqueta">
                        tramos ganados${marcador.empates > 0 ? ` · empates: ${marcador.empates}` : ''}
                    </div>
                </div>
                ${bloquePiloto('b', nombreB, datos.penalizacionB)}
            </div>
            ${resumen}
            <div class="comp-casilleros">${casilleros}</div>
            <div class="comp-nota">Solo cuentan los tramos que terminaron los dos. Las penalizaciones se muestran aparte.</div>
        </div>`;
}