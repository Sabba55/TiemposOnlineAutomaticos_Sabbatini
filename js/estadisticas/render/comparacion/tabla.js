// ── Render: tabla tramo por tramo ───────────────────────────────────────────

function _renderTablaComparacion(datos) {
    const { filas, marcador, nombreA, nombreB } = datos;
    const { segundosATiempo } = window.UtilidadesTiempo;

    const celdaTiempo = (tiempo, esMejor) => {
        if (tiempo.estado === 'dnf') return '<td class="comp-dnf">DNF</td>';
        if (tiempo.estado === 'sin') return '<td class="comp-sin-dato">—</td>';
        return `<td class="${esMejor ? 'comp-mejor' : ''}">${segundosATiempo(tiempo.segundos, 2)}</td>`;
    };

    const celdaDiferencia = diferencia => {
        if (diferencia === null) return '<td class="comp-sin-dato">—</td>';
        if (diferencia === 0) return '<td>Empate</td>';
        const lado = diferencia > 0 ? 'a' : 'b';
        const nombre = diferencia > 0 ? nombreA : nombreB;
        return `<td>${_referenciaPiloto(lado, `${nombre} por ${Math.abs(diferencia).toFixed(2)}s`)}</td>`;
    };

    const segPorKm = valor => valor === null ? '—' : Math.abs(valor).toFixed(3);

    const cuerpo = filas.map(f => `
        <tr>
            <td><strong>PE${f.pe}</strong> · ${f.nombre}</td>
            <td>${f.kms ? f.kms.toFixed(2) : '—'}</td>
            ${celdaTiempo(f.a, f.diferencia > 0)}
            ${celdaTiempo(f.b, f.diferencia < 0)}
            ${celdaDiferencia(f.diferencia)}
            <td>${segPorKm(f.segPorKm)}</td>
        </tr>`).join('');

    const total = marcador.tramosComparados === 0 ? '' : `
        <tfoot>
            <tr>
                <td>Total (${marcador.tramosComparados} PE comparados)</td>
                <td>${marcador.kms.toFixed(2)}</td>
                <td>${segundosATiempo(marcador.totalA, 2)}</td>
                <td>${segundosATiempo(marcador.totalB, 2)}</td>
                ${celdaDiferencia(marcador.diferencia)}
                <td>${segPorKm(marcador.segPorKm)}</td>
            </tr>
        </tfoot>`;

    return `
        <div class="seccion-titulo">Tramo por tramo</div>
        <div class="comp-tarjeta">
            <table class="comp-tabla">
                <thead>
                    <tr>
                        <th>Prueba especial</th>
                        <th>Km</th>
                        <th>${_referenciaPiloto('a', nombreA)}</th>
                        <th>${_referenciaPiloto('b', nombreB)}</th>
                        <th>Diferencia</th>
                        <th>s/km</th>
                    </tr>
                </thead>
                <tbody>${cuerpo}</tbody>
                ${total}
            </table>
        </div>`;
}