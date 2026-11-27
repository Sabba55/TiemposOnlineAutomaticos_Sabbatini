// renderizarResumen / EstadisticasGenerales

// ── Render: resumen ───────────────────────────────────────────────────────────

function renderizarResumen(categoria, porcentajeSinDNF) {
    const totalInscriptos = calcularTotalInscriptos(categoria, datosPilotos, window.inscriptosData || []);
    const largaron        = calcularInscriptos(categoria, datosPilotos, datosTramos);
    const dnfs            = calcularDNFs(categoria, datosPilotos, datosTramos);

    const colorPorcentaje = !porcentajeSinDNF          ? '#16a34a'
        : porcentajeSinDNF.porcentaje < 30              ? '#dc2626'
        : porcentajeSinDNF.porcentaje <= 70              ? '#ea580c'
        :                                                  '#16a34a';

    const htmlPorcentaje = porcentajeSinDNF
        ? `<div class="tarjeta-resumen tarjeta-sin-dnf">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="tarjeta-valor" style="color:${colorPorcentaje};">${porcentajeSinDNF.porcentaje}%</div>
               <div class="tarjeta-label">${porcentajeSinDNF.sinDNF} de ${porcentajeSinDNF.total} vehículos completaron todos los PE</div>
           </div>`
        : `<div class="tarjeta-resumen">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="no-data">Sin información</div>
           </div>`;

    return `
        <div class="resumen-grid">
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Inscriptos</div>
                <div class="tarjeta-valor">${totalInscriptos}</div>
                <div class="tarjeta-label">anotados</div>
            </div>
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Largaron</div>
                <div class="tarjeta-valor">${largaron}</div>
                <div class="tarjeta-label">pilotos</div>
            </div>
            <div class="tarjeta-resumen tarjeta-dnf">
                <div class="seccion-titulo">Abandonos</div>
                <div class="tarjeta-valor">${dnfs}</div>
                <div class="tarjeta-label">abandonos registrados</div>
            </div>
            ${htmlPorcentaje}
        </div>`;
}

// ── Render: ganadores por tramo ───────────────────────────────────────────────

function renderizarGanadores(categoria, ganadoresPE, mayorGanador, marcaMasGanadora) {
    let htmlFilas = '';

    if (ganadoresPE.length === 0) {
        htmlFilas = `<tr><td colspan="4" class="no-data">Sin tiempos registrados</td></tr>`;
    } else {
        ganadoresPE.forEach(({ pe, ganador, tiempo }) => {
            const pilotoData = pilotosDeCat(categoria, datosPilotos, datosTramos)
                .find(p => (p.Nombre || p.NOMBRE) === ganador);
            const vehiculo = pilotoData
                ? (pilotoData.Vehiculo || pilotoData.VEHICULO || pilotoData.vehiculo || '—')
                : '—';
            const rutaLogo = obtenerRutaLogoMarca(vehiculo);
            const marca = vehiculo.trim().split(' ')[0];

            htmlFilas += `
                <tr>
                    <td class="col-pos"><div class="pe-cell"><span class="pe-badge">PE ${pe}</span></div></td>
                    <td class="col-ganador"><div class="piloto-cell">${ganador}</div></td>
                    <td class="col-vehicle">
                        <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;justify-content:center;">
                            ${rutaLogo ? `<img src="${rutaLogo}" alt="${marca}" style="height:18px;object-fit:contain;" onerror="this.style.display='none'">` : ''}
                            <span style="font-size:13px;font-weight:600;color:var(--color-texto);">${vehiculo}</span>
                        </div>
                    </td>
                    <td class="col-tiempo tiempo-cell"><span class="tiempo-val">${tiempo}</span></td>
                </tr>`;
        });
    }

    const htmlMayorGanador = _renderTarjetaMayorGanador(mayorGanador);
    const htmlMarcaMasGanadora = _renderTarjetaMarcaGanadora(marcaMasGanadora);

    return `
        <div class="ganadores-layout">
            <div>
                <div class="seccion-titulo">Ganadores por tramo</div>
                <div class="tbl-ganadores-outer">
                    <table>
                        <thead>
                            <tr>
                                <th class="center">PE</th>
                                <th class="center">Ganador</th>
                                <th class="center">Vehículo</th>
                                <th class="center">Tiempo</th>
                            </tr>
                        </thead>
                        <tbody>${htmlFilas}</tbody>
                    </table>
                </div>
            </div>
            <div class="ganadores-derecha">
                ${htmlMayorGanador}
                ${htmlMarcaMasGanadora}
            </div>
        </div>`;
}

function _renderTarjetaMayorGanador(mayorGanador) {
    if (!mayorGanador) return '';

    if (mayorGanador.todosDistintos) {
        return `
            <div class="tarjeta-mayor-ganador">
                <div class="mayor-ganador-label">Mayor ganador de tramos</div>
                <div class="mayor-ganador-todos-distintos">Cada tramo fue ganado por un piloto diferente</div>
            </div>`;
    }

    const etiqueta = mayorGanador.lideres.length > 1 ? 'Mayor ganadores de tramos' : 'Mayor ganador de tramos';
    const nombresHTML = mayorGanador.lideres.map(l => `<div class="mayor-ganador-nombre">${l.nombre}</div>`).join('');

    return `
        <div class="tarjeta-mayor-ganador">
            <div class="mayor-ganador-label">${etiqueta}</div>
            ${nombresHTML}
            <div class="mayor-ganador-victorias">${mayorGanador.lideres[0].victorias}</div>
            <div class="mayor-ganador-victorias-label">victoria${mayorGanador.lideres[0].victorias !== 1 ? 's' : ''}</div>
        </div>`;
}

function _renderTarjetaMarcaGanadora(marcaMasGanadora) {
    if (!marcaMasGanadora) return '';

    if (marcaMasGanadora.todosDistintos) {
        return `
            <div class="tarjeta-mayor-ganador tarjeta-marca-ganadora">
                <div class="mayor-ganador-label">Marca más ganadora de tramos</div>
                <div class="mayor-ganador-todos-distintos">Cada tramo fue ganado por una marca diferente</div>
            </div>`;
    }

    const marcasHTML = marcaMasGanadora.marcasLideres.map(({ marca }) => {
        const logo = obtenerRutaLogoMarca(marca + ' x');
        const esToyota = marca.trim().toLowerCase() === 'toyota';
        const logoStyle = esToyota ? 'style="filter:brightness(0) invert(1);"' : '';
        return `
            <div class="marca-ganadora-fila">
                ${logo ? `<img src="${logo}" alt="${marca}" class="marca-ganadora-logo" ${logoStyle} onerror="this.style.display='none'">` : ''}
                <span class="mayor-ganador-nombre" style="margin:0;">${marca}</span>
            </div>`;
    }).join('');

    const etiqueta = marcaMasGanadora.marcasLideres.length > 1 ? 'Marcas más ganadoras' : 'Marca más ganadora de tramos';

    return `
        <div class="tarjeta-mayor-ganador tarjeta-marca-ganadora">
            <div class="mayor-ganador-label">${etiqueta}</div>
            ${marcasHTML}
            <div class="mayor-ganador-victorias">${marcaMasGanadora.marcasLideres[0].victorias}</div>
            <div class="mayor-ganador-victorias-label">victoria${marcaMasGanadora.marcasLideres[0].victorias !== 1 ? 's' : ''}</div>
        </div>`;
}
