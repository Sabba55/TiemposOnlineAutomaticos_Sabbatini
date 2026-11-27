// filtro por piloto + radar + telemetría

// ── Render: fila inferior ─────────────────────────────────────────────────────

function _calcularDatosFilaInferior(categoria, nombrePiloto) {
    if (!nombrePiloto) {
        return {
            filtradoPorPiloto: false,
            velocidadMax: calcularVelocidadMaxima(categoria, datosPilotos, datosTramos),
            consistente: calcularPilotoMasConsistente(categoria, datosPilotos, datosTramos),
            tramoDisputado: calcularTramoMasDisputado(categoria, datosPilotos, datosTramos),
            remontadaTiempo: calcularRemontadaPorTiempo(categoria, datosPilotos, datosTramos),
            remontadaPos: calcularRemontadaPorPosicion(categoria, datosPilotos, datosTramos),
            posicionesPerdidas: calcularPilotoMasPosicionesPerdidas(categoria, datosPilotos, datosTramos),
        };
    }

    return {
        filtradoPorPiloto: true,
        velocidadMax: calcularVelocidadMaximaDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
        consistente: calcularConsistenciaDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
        tramoDisputado: calcularTramoMasDisputadoDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
        remontadaTiempo: calcularRemontadaPorTiempoDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
        remontadaPos: calcularRemontadaPorPosicionDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
        posicionesPerdidas: calcularPosicionesPerdidasDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos),
    };
}

function _renderizarFilaInferiorHTML(categoria, nombrePiloto) {
    const d = _calcularDatosFilaInferior(categoria, nombrePiloto);

    return `
        <div class="fila-inferior">
            ${_renderVelocidad(d.velocidadMax)}
            ${_renderConsistente(d.consistente, categoria)}
            ${d.filtradoPorPiloto ? _renderTramoDisputadoPiloto(d.tramoDisputado) : _renderTramoDisputado(d.tramoDisputado)}
            ${d.filtradoPorPiloto ? _renderRemontadaTiempoPiloto(d.remontadaTiempo) : _renderRemontadaTiempo(d.remontadaTiempo)}
            ${d.filtradoPorPiloto ? _renderRemontadaPosPiloto(d.remontadaPos) : _renderRemontadaPos(d.remontadaPos)}
            ${d.filtradoPorPiloto ? _renderPosicionesPerdidasPiloto(d.posicionesPerdidas) : _renderPosicionesPerdidas(d.posicionesPerdidas)}
        </div>`;
}

// ── Render: filtro de piloto y comparación ──────────────────────────────────

function _opcionesPilotos(nombres, seleccionado) {
    return nombres
        .map(nombre => `<option value="${nombre}"${nombre === seleccionado ? ' selected' : ''}>${nombre}</option>`)
        .join('');
}

function renderizarFiltroPiloto(categoria, pilotoFiltro, pilotoComparar) {
    const pilotos = pilotosParaSelector(categoria, datosPilotos, datosTramos)        .map(p => p.Nombre || p.NOMBRE || '')
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, 'es'));

    // Si un piloto elegido ya no está en la lista, se borra la selección
    if (pilotoFiltro && !pilotos.includes(pilotoFiltro)) {
        setPilotoFiltro(null);
        setPilotoComparar(null);
        pilotoFiltro = pilotoComparar = null;
    } else if (pilotoComparar && !pilotos.includes(pilotoComparar)) {
        setPilotoComparar(null);
        pilotoComparar = null;
    }
    
    // No se puede comparar un piloto consigo mismo
    const rivales = pilotos.filter(nombre => nombre !== pilotoFiltro);

    return `
        <div class="filtro-piloto-row">
            <label for="filtroPilotoSelect" class="filtro-piloto-label">Ver datos de:</label>
            <select id="filtroPilotoSelect" class="select-filtro-piloto" onchange="aplicarFiltroPiloto(this.value)">
                <option value=""${pilotoFiltro ? '' : ' selected'}>Todos los pilotos</option>
                ${_opcionesPilotos(pilotos, pilotoFiltro)}
            </select>
            <label for="compararPilotoSelect" class="filtro-piloto-label">Comparar con:</label>
            <select id="compararPilotoSelect" class="select-filtro-piloto" onchange="aplicarComparacion(this.value)"${pilotoFiltro ? '' : ' disabled'}>
                <option value=""${pilotoComparar ? '' : ' selected'}>Sin comparar</option>
                ${pilotoFiltro ? _opcionesPilotos(rivales, pilotoComparar) : ''}
            </select>
            <button class="btn-limpiar-filtro" onclick="limpiarFiltroPiloto()">Borrar filtro</button>
        </div>`;
}

// Con dos pilotos muestra el cara a cara; si no, los datos de siempre
function _renderizarZonaPilotoHTML(categoria) {
    const piloto = getPilotoFiltro();
    const comparado = getPilotoComparar();

    if (piloto && comparado) {
        const caraACara = renderizarCaraACara(categoria, piloto, comparado);
        if (caraACara) return caraACara;
    }

    return `
        <div id="filaInferiorContainer">${_renderizarFilaInferiorHTML(categoria, piloto)}</div>
        <div id="telemetriaPilotoContainer">${renderizarTelemetriaPiloto(categoria, piloto)}</div>`;
}

function _actualizarZonaPiloto() {
    const categoria = getCategoriaActiva();

    const filtro = document.querySelector('.filtro-piloto-row');
    if (filtro) {
        filtro.outerHTML = renderizarFiltroPiloto(categoria, getPilotoFiltro(), getPilotoComparar());
    }

    const zona = document.getElementById('zonaPilotoContainer');
    if (zona) {
        zona.innerHTML = _renderizarZonaPilotoHTML(categoria);
    }
}

function aplicarFiltroPiloto(nombre) {
    setPilotoFiltro(nombre || null);

    // Sin piloto principal, o si se eligió al que se estaba comparando, se borra la comparación
    if (!getPilotoFiltro() || getPilotoFiltro() === getPilotoComparar()) {
        setPilotoComparar(null);
    }

    _actualizarZonaPiloto();
}

function aplicarComparacion(nombre) {
    setPilotoComparar(nombre || null);
    _actualizarZonaPiloto();
}

function limpiarFiltroPiloto() {
    aplicarFiltroPiloto('');
}

// ── Render: telemetría del piloto (radar + ritmo + ataque) ─────────────────

function renderizarTelemetriaPiloto(categoria, nombrePiloto) {
    if (!nombrePiloto) return '';

    const telemetria = calcularTelemetriaPiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    if (!telemetria) return '';

    const ritmo   = calcularRitmoRelativoPiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    const ataque  = calcularAtaquePiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    const radarSVG = _generarRadarTelemetria(telemetria);

    const fueParejoConGanador = ritmo
        && !ritmo.esElGanador
        && ritmo.desglosePorPE.length > 0
        && ritmo.desglosePorPE.every(p => p.esLiderPE);

    let htmlRitmo;
    if (!ritmo) {
        htmlRitmo = `
            <div class="tarjeta-ritmo">
                <div class="seccion-titulo">Ritmo respecto al ganador</div>
                <div class="no-data">Sin tramos válidos para calcular el ritmo</div>
            </div>`;
    } else if (ritmo.esElGanador) {
        htmlRitmo = `
            <div class="tarjeta-ritmo">
                <div class="seccion-titulo">Ritmo respecto al ganador</div>
                <div class="ritmo-lider-mensaje">Ganador de la clasificación general</div>
                <div class="ritmo-detalle">
                    <span>Es el piloto de referencia contra el que se compara el resto de la categoría</span>
                </div>
            </div>`;
    } else if (fueParejoConGanador) {
        const cantPEs = ritmo.desglosePorPE.length;
        htmlRitmo = `
            <div class="tarjeta-ritmo">
                <div class="seccion-titulo">Ritmo respecto al ganador</div>
                <div class="ritmo-lider-mensaje">Sin diferencia con ${ritmo.nombreGanador} en los ${cantPEs} tramo${cantPEs !== 1 ? 's' : ''} analizados</div>
                <div class="ritmo-detalle">
                    <span>Analizado sobre <strong>${ritmo.totalKmsAnalizados} km</strong> cronometrados</span>
                </div>
            </div>`;
    } else {
        htmlRitmo = `
            <div class="tarjeta-ritmo">
                <div class="seccion-titulo">Ritmo respecto al ganador</div>
                <div class="ritmo-numero-row">
                    <span class="ritmo-numero">${ritmo.ritmoGlobalSegKm > 0 ? '+' : ''}${ritmo.ritmoGlobalSegKm}</span>
                    <span class="ritmo-unidad">seg/km</span>
                </div>
                <div class="ritmo-detalle">
                    <span>Analizado sobre <strong>${ritmo.totalKmsAnalizados} km</strong> cronometrados</span>
                    <span>Diferencia total acumulada: <strong>${ritmo.totalSegDiferencia > 0 ? '+' : ''}${ritmo.totalSegDiferencia}s</strong></span>
                    <span class="ritmo-nota">Comparado contra ${ritmo.nombreGanador}, ganador de la clasificación general</span>
                </div>
            </div>`;
    }

    let htmlAtaque;
    if (ataque && ataque.comparaciones.length > 0) {
        const items = ataque.comparaciones.map(c => {
            // cambioSeg: negativo = recortó tiempo (mejoró), positivo = perdió tiempo (empeoró)
            // misma convención de signo que el heatmap "Diferencias al Líder por Tramo"
            const cambioSeg = -c.difSegundos;
            const clase = _clasificarDelta(cambioSeg, 'Mismo ritmo');
            const palabra = clase.label.match(/^(Recortó|Perdió)/)?.[0] || clase.label;

            const signoSeg = c.difSegundos > 0 ? '-' : '+';

            return `
                <div class="ataque-item">
                    <div class="ataque-item-tramo">${c.nombreBucle}</div>
                    <div class="ataque-item-tiempos">
                        <span>PE${c.peInicial}: ${c.tiempoInicial}</span>
                        <span class="ataque-item-flecha">→</span>
                        <span>PE${c.peFinal}: ${c.tiempoFinal}</span>
                    </div>
                    <div class="ataque-badge" style="background:${clase.bg};color:${clase.text};">
                        ${palabra} ${signoSeg}${Math.abs(c.difSegundos).toFixed(2)}s
                    </div>
                </div>`;
        }).join('');

        htmlAtaque = `
            <div class="tarjeta-ataque">
                <div class="seccion-titulo">Evolución en tramos repetidos</div>
                ${items}
            </div>`;
    } else {
        htmlAtaque = `
            <div class="tarjeta-ataque">
                <div class="seccion-titulo">Evolución en tramos repetidos</div>
                <div class="no-data">Sin tramos repetidos disputados por este piloto</div>
            </div>`;
    }

    return `
        <div class="telemetria-panel">
            <div class="telemetria-header">
                <div class="seccion-titulo">Telemetría de ${nombrePiloto}</div>
            </div>
            <div class="telemetria-grid">
                <div class="tarjeta-radar">
                    ${radarSVG}
                </div>
                <div class="telemetria-columna-derecha">
                    ${htmlRitmo}
                    ${htmlAtaque}
                </div>
            </div>
        </div>`;
}