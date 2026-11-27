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

// ── Render: filtro de piloto ────────────────────────────────────────────────

function renderizarFiltroPiloto(categoria, pilotoFiltro) {
    const pilotos = pilotosDeCat(categoria, datosPilotos, datosTramos)
        .map(p => p.Nombre || p.NOMBRE || '')
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, 'es'));

    const opciones = pilotos
        .map(nombre => `<option value="${nombre}"${nombre === pilotoFiltro ? ' selected' : ''}>${nombre}</option>`)
        .join('');

    return `
        <div class="filtro-piloto-row">
            <label for="filtroPilotoSelect" class="filtro-piloto-label">Ver datos de:</label>
            <select id="filtroPilotoSelect" class="select-filtro-piloto" onchange="aplicarFiltroPiloto(this.value)">
                <option value=""${pilotoFiltro ? '' : ' selected'}>Todos los pilotos</option>
                ${opciones}
            </select>
            <button class="btn-limpiar-filtro" onclick="limpiarFiltroPiloto()">Borrar filtro</button>
        </div>`;
}

function aplicarFiltroPiloto(nombre) {
    setPilotoFiltro(nombre || null);
    const categoria = getCategoriaActiva();
    const contenedorFila = document.getElementById('filaInferiorContainer');
    if (contenedorFila) {
        contenedorFila.innerHTML = _renderizarFilaInferiorHTML(categoria, getPilotoFiltro());
    }
    const contenedorTelemetria = document.getElementById('telemetriaPilotoContainer');
    if (contenedorTelemetria) {
        contenedorTelemetria.innerHTML = renderizarTelemetriaPiloto(categoria, getPilotoFiltro());
    }
}

function limpiarFiltroPiloto() {
    const select = document.getElementById('filtroPilotoSelect');
    if (select) select.value = '';
    aplicarFiltroPiloto('');
}

// ── Render: telemetría del piloto (radar + ritmo + ataque) ─────────────────

function _generarRadarTelemetria(puntajes) {
    const ejes = [
        { key: 'ritmo', label: 'Ritmo' },
        { key: 'consistencia', label: 'Consistencia' },
        { key: 'eficiencia', label: 'Eficiencia' },
        { key: 'remontada', label: 'Remontada' },
        { key: 'ataque', label: 'Ataque' },
    ];
    const cx = 160, cy = 158, maxR = 104;
    const n = ejes.length;

    function punto(i, r) {
        const angulo = (-90 + i * (360 / n)) * (Math.PI / 180);
        return [cx + r * Math.cos(angulo), cy + r * Math.sin(angulo)];
    }

    const anillos = [0.25, 0.5, 0.75, 1].map(frac => {
        const pts = ejes.map((_, i) => punto(i, maxR * frac).join(',')).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="#d7dde5" stroke-width="1"/>`;
    }).join('');

    const lineasEjes = ejes.map((_, i) => {
        const [x, y] = punto(i, maxR);
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d7dde5" stroke-width="1"/>`;
    }).join('');

    const etiquetas = ejes.map((eje, i) => {
        const [x, y] = punto(i, maxR + 28);
        const valor = puntajes[eje.key] ?? 0;
        return `
            <text x="${x}" y="${y - 6}" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="11" font-weight="700" fill="#161c25">${eje.label}</text>
            <text x="${x}" y="${y + 10}" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="13" font-weight="800" fill="#e09000">${valor}</text>`;
    }).join('');

    const puntosDatos = ejes.map((eje, i) => {
        const valor = Math.max(0, Math.min(100, puntajes[eje.key] ?? 0));
        return punto(i, (valor / 100) * maxR).join(',');
    }).join(' ');

    const vertices = ejes.map((eje, i) => {
        const valor = Math.max(0, Math.min(100, puntajes[eje.key] ?? 0));
        const [x, y] = punto(i, (valor / 100) * maxR);
        return `<circle cx="${x}" cy="${y}" r="4" fill="#ffab1a" stroke="#161c25" stroke-width="1.5"/>`;
    }).join('');

    return `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto;">
            ${anillos}
            ${lineasEjes}
            <polygon points="${puntosDatos}" fill="rgba(255,171,26,0.28)" stroke="#e09000" stroke-width="2.5" stroke-linejoin="round"/>
            ${vertices}
            ${etiquetas}
        </svg>`;
}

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