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

const ICONO_X = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>`;

const ICONO_CANDADO = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

// Botón rojo con X; si está bloqueado queda gris y con candado
function _botonQuitar(accion, ayuda, bloqueado) {
    return `
        <button type="button" class="btn-quitar-piloto" onclick="${accion}"
            title="${ayuda}" aria-label="${ayuda}"${bloqueado ? ' disabled' : ''}>
            ${bloqueado ? ICONO_CANDADO : ICONO_X}
        </button>`;
}

function renderizarFiltroPiloto(categoria, pilotoFiltro, pilotoComparar) {
    const pilotos = pilotosParaSelector(categoria, datosPilotos, datosTramos)
        .map(p => p.Nombre || p.NOMBRE || '')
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

    // El piloto principal no se puede quitar mientras haya una comparación
    const ayudaPiloto = pilotoComparar ? 'Primero quitá la comparación'
        : pilotoFiltro ? 'Quitar piloto'
        : 'No hay piloto elegido';

    return `
        <div class="filtro-piloto-row">
            <div class="filtro-piloto-campo">
                <label for="filtroPilotoSelect" class="filtro-piloto-label">Ver datos de:</label>
                <div class="filtro-piloto-control">
                    <select id="filtroPilotoSelect" class="select-filtro-piloto${pilotoFiltro ? ' activo' : ''}" onchange="aplicarFiltroPiloto(this.value)">
                        <option value=""${pilotoFiltro ? '' : ' selected'}>Todos los pilotos</option>
                        ${_opcionesPilotos(pilotos, pilotoFiltro)}
                    </select>
                    ${_botonQuitar('limpiarFiltroPiloto()', ayudaPiloto, !pilotoFiltro || Boolean(pilotoComparar))}
                </div>
            </div>
            <div class="filtro-piloto-vs">VS</div>
            <div class="filtro-piloto-campo">
                <label for="compararPilotoSelect" class="filtro-piloto-label">Comparar con:</label>
                <div class="filtro-piloto-control">
                    <select id="compararPilotoSelect" class="select-filtro-piloto${pilotoComparar ? ' activo' : ''}" onchange="aplicarComparacion(this.value)"${pilotoFiltro ? '' : ' disabled'}>
                        <option value=""${pilotoComparar ? '' : ' selected'}>Sin comparar</option>
                        ${pilotoFiltro ? _opcionesPilotos(rivales, pilotoComparar) : ''}
                    </select>
                    ${_botonQuitar("aplicarComparacion('')", pilotoComparar ? 'Quitar comparación' : 'No hay comparación', !pilotoComparar)}
                </div>
            </div>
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

// ── Render: telemetría del piloto ───────────────────────────────────────────
// Usa _tiempoTabla() y _kmsTabla() de render/comparacion/tabla.js
// y EJES_TELEMETRIA de render/radar.js

// Puntajes del radar; un aspecto sin datos queda en null (igual que en el cara a cara)
function _puntajesTelemetria(telemetria, nombrePiloto, categoria, ritmo, ataque) {
    const puntajes = { ...telemetria };

    if (!ritmo) puntajes.ritmo = null;
    if (!calcularConsistenciaDePiloto(nombrePiloto, categoria, datosPilotos, datosTramos)) puntajes.consistencia = null;
    if (!ataque) puntajes.ataque = null;
    if (ultimoPEConDatos(categoria, datosPilotos, datosTramos) < 2) puntajes.remontada = null;

    return puntajes;
}

const EJES_SIN_PUNTO_FUERTE = ['eficiencia'];

function _renderDestacadosTelemetria(puntajes) {
    const validos = EJES_TELEMETRIA
        .filter(e => puntajes[e.clave] !== null && puntajes[e.clave] !== undefined)
        .map(e => ({ clave: e.clave, titulo: e.titulo, valor: puntajes[e.clave] }));

    const candidatosFuerte = validos.filter(v => !EJES_SIN_PUNTO_FUERTE.includes(v.clave));
    if (validos.length < 2 || candidatosFuerte.length === 0) return '';

    const mejor = candidatosFuerte.reduce((a, b) => (b.valor > a.valor ? b : a));
    const peor  = validos.reduce((a, b) => (b.valor < a.valor ? b : a));
    if (mejor.valor === peor.valor) return '';

    return `
        <div class="tel-destacados">
            <span class="tel-pildora tel-pildora-fuerte">Punto fuerte <b>${mejor.titulo} · ${mejor.valor}</b></span>
            <span class="tel-pildora">A mejorar <b>${peor.titulo} · ${peor.valor}</b></span>
        </div>`;
}

function _renderBarrasTelemetria(puntajes) {
    return EJES_TELEMETRIA.map(e => {
        const valor = puntajes[e.clave];
        const hayDato = valor !== null && valor !== undefined;

        return `
            <div class="tel-fila">
                <div class="tel-fila-titulo">
                    <strong>${e.titulo}</strong>
                    <span>${e.detalle}</span>
                </div>
                <div class="tel-fila-valores">
                    <div class="tel-barra"><i style="width:${hayDato ? valor : 0}%"></i></div>
                    <div class="tel-numero${hayDato ? '' : ' tel-sin-dato'}">${hayDato ? valor : 'Sin datos'}</div>
                </div>
            </div>`;
    }).join('');
}

function _renderRitmoTelemetria(ritmo) {
    const titulo = '<div class="seccion-titulo">Ritmo respecto al ganador</div>';

    const mensaje = (texto, nota) => `
        ${titulo}
        <div class="comp-tarjeta tel-ritmo">
            <div class="tel-ritmo-principal">
                <div class="tel-ritmo-mensaje">${texto}</div>
                <div class="tel-nota">${nota}</div>
            </div>
        </div>`;

    if (!ritmo) {
        return `${titulo}<div class="comp-tarjeta"><div class="no-data">Sin tramos válidos para calcular el ritmo</div></div>`;
    }

    if (ritmo.esElGanador) {
        return mensaje(
            'Ganador de la clasificación general',
            'Es el piloto de referencia contra el que se compara el resto de la categoría'
        );
    }

    const kms = _kmsTabla(parseFloat(ritmo.totalKmsAnalizados));

    const fueParejo = ritmo.desglosePorPE.length > 0 && ritmo.desglosePorPE.every(p => p.esLiderPE);
    if (fueParejo) {
        const cant = ritmo.desglosePorPE.length;
        return mensaje(
            `Sin diferencia con ${ritmo.nombreGanador} en los ${cant} tramo${cant !== 1 ? 's' : ''} analizados`,
            `Analizado sobre <strong>${kms} km</strong> cronometrados`
        );
    }

    const segPorKm = Number(ritmo.ritmoGlobalSegKm);
    const comparacion = segPorKm > 0 ? 'más lento que'
        : segPorKm < 0 ? 'más rápido que'
        : 'al mismo ritmo que';

    const signo = valor => (valor > 0 ? '+' : '');

    return `
        ${titulo}
        <div class="comp-tarjeta tel-ritmo">
            <div class="tel-ritmo-principal">
                <div class="tel-ritmo-numero-row">
                    <span class="tel-ritmo-numero">${signo(ritmo.ritmoGlobalSegKm)}${ritmo.ritmoGlobalSegKm}</span>
                    <span class="tel-ritmo-unidad">s/km</span>
                </div>
                <div class="tel-ritmo-frase">
                    ${comparacion} que <strong>${ritmo.nombreGanador}</strong>,
                    <span>ganador de la clasificación general</span>
                </div>
            </div>
            <div class="tel-ritmo-pie">
                <div><b>${signo(ritmo.totalSegDiferencia)}${ritmo.totalSegDiferencia} s</b><span>diferencia acumulada</span></div>
                <div><b>${kms} km</b><span>analizados</span></div>
            </div>
        </div>`;
}

function _renderAtaqueTelemetria(ataque) {
    const titulo = '<div class="seccion-titulo">Evolución en tramos repetidos</div>';

    if (!ataque || ataque.comparaciones.length === 0) {
        return `${titulo}<div class="comp-tarjeta"><div class="no-data">Sin tramos repetidos disputados por este piloto</div></div>`;
    }

    const pasada = (pe, segundos, esMejor) => `
        <div class="tel-pasada${esMejor ? ' tel-pasada-mejor' : ''}">
            <span class="tel-pasada-pe">PE${pe}</span>
            <b>${_tiempoTabla(segundos)}</b>
        </div>`;

    const items = ataque.comparaciones.map(c => {
        // difSegundos > 0: la última pasada fue más rápida (recortó). Misma convención que el heatmap
        const clase = _clasificarDelta(-c.difSegundos, 'Mismo ritmo');
        const palabra = clase.label.match(/^(Recortó|Perdió)/)?.[0];
        const texto = palabra ? `${palabra} ${Math.abs(c.difSegundos).toFixed(3)} s` : clase.label;

        return `
            <div class="tel-ataque-item">
                <div class="tel-ataque-cabecera">
                    <div class="tel-ataque-tramo">${c.nombreBucle}</div>
                    <div class="tel-ataque-badge" style="background:${clase.bg};color:${clase.text};">${texto}</div>
                </div>
                <div class="tel-pasadas">
                    ${pasada(c.peInicial, c.segInicial, c.segInicial < c.segFinal)}
                    <span class="tel-flecha">→</span>
                    ${pasada(c.peFinal, c.segFinal, c.segFinal < c.segInicial)}
                </div>
            </div>`;
    }).join('');

    return `${titulo}<div class="comp-tarjeta tel-ataque">${items}</div>`;
}

const ICONO_MEJOR_TRAMO = '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
const ICONO_PEOR_TRAMO = '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18h.01"/>';

function _renderMejorPeorTramo(datos, nombrePiloto) {
    const titulo = `<div class="seccion-titulo">Mejor y peor tramo de ${_escaparTarjeta(nombrePiloto)}</div>`;
    if (!datos) return '';

    const { detalle, mejor, peor } = datos;
    const mayorPct = Math.max(...detalle.map(d => d.difPct));
    const fmtDif = seg => `+${_fmtValorGrafico(seg)}`;
    const fmtPct = pct => `+${pct.toFixed(1)}%`;
    const fmtKms = kms => (kms ? `${_kmsTabla(kms)} km` : '—');

    const tarjeta = (clase, icono, etiqueta, t, descripcion) => `
        <div class="mp-tarjeta ${clase}">
            <div class="mp-cabecera">
                <span class="mp-icono"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icono}</svg></span>
                <span class="mp-etiqueta-tarjeta">${etiqueta}</span>
                <span class="mp-insignia">${t.posicion}° de ${t.totalPilotos}</span>
            </div>
            <div class="mp-tramo">
                <span class="mp-pe">PE ${t.pe}</span>
                <span class="mp-tramo-nombre">${_escaparTarjeta(t.nombre)}</span>
            </div>
            <div class="mp-numero">${fmtDif(t.difSegundos)}</div>
            <div class="mp-descripcion">${descripcion}</div>
            <div class="mp-datos">
                <div><span>Su tiempo</span><b>${_tiempoTabla(t.segPropio)}</b></div>
                <div><span>Más rápido</span><b>${_tiempoTabla(t.segMejor)}</b></div>
                <div><span>Distancia</span><b>${fmtKms(t.kms)}</b></div>
            </div>
        </div>`;

    const descMejor = mejor.difSegundos === 0
        ? 'Fue el más rápido de la categoría'
        : `Se acercó al más rápido (${fmtPct(mejor.difPct)})`;
    const descPeor = `Más lento que el más rápido (${fmtPct(peor.difPct)})`;

    const filas = detalle.map(d => {
        const esMejor = d === mejor;
        const esPeor = d === peor;
        const color = esMejor ? '#16a34a' : esPeor ? '#dc2626' : '#94a3b8';
        const ancho = Math.max(2, (d.difPct / mayorPct) * 100);
        const textoDif = d.difSegundos === 0 ? 'Más rápido del tramo' : fmtDif(d.difSegundos);

        return `
            <div class="mp-fila${esMejor ? ' mp-fila-mejor' : ''}${esPeor ? ' mp-fila-peor' : ''}">
                <div class="mp-fila-pe"><b>PE ${d.pe}</b><span>${fmtKms(d.kms)}</span></div>
                <div class="mp-fila-nombre">${_escaparTarjeta(d.nombre)}</div>
                <div class="mp-barra"><i style="width:${ancho}%;background:${color}"></i></div>
                <div class="mp-dif">
                    <b style="color:${esMejor || esPeor ? color : 'inherit'}">${textoDif}</b>
                    ${d.difSegundos === 0 ? '' : `<small>${fmtPct(d.difPct)}</small>`}
                </div>
                <div class="mp-pos"><i class="${d.posicion === 1 ? 'mp-pos-1' : ''}">${d.posicion}°</i></div>
                <div class="mp-marca">${esMejor ? '<span class="mp-tag mp-tag-mejor">MEJOR</span>' : esPeor ? '<span class="mp-tag mp-tag-peor">PEOR</span>' : ''}</div>
            </div>`;
    }).join('');

    return `
        <div class="mp-seccion">
            ${titulo}
            <div class="comp-tarjeta mp-panel">
                <div class="mp-tarjetas">
                    ${tarjeta('mp-mejor', ICONO_MEJOR_TRAMO, 'Mejor tramo', mejor, descMejor)}
                    ${tarjeta('mp-peor', ICONO_PEOR_TRAMO, 'Peor tramo', peor, descPeor)}
                </div>
                <div class="mp-subtitulo">
                    <span>Diferencia con el más rápido de la categoría, por tramo</span>
                    <i>La barra muestra el % más lento que el mejor del tramo</i>
                </div>
                <div class="mp-filas">${filas}</div>
            </div>
        </div>`;
}

function renderizarTelemetriaPiloto(categoria, nombrePiloto) {
    if (!nombrePiloto) return '';

    const telemetria = calcularTelemetriaPiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    if (!telemetria) return '';

    const ritmo  = calcularRitmoRelativoPiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    const ataque = calcularAtaquePiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    const mejorPeor = calcularMejorPeorTramoPiloto(nombrePiloto, categoria, datosPilotos, datosTramos);
    const puntajes = _puntajesTelemetria(telemetria, nombrePiloto, categoria, ritmo, ataque);

    return `
        <div class="telemetria-panel">
            <div class="seccion-titulo">Telemetría de ${nombrePiloto}</div>
            <div class="comp-tarjeta tel-principal">
                <div class="tel-cabecera">
                    <div class="tel-piloto">${nombrePiloto}</div>
                    ${_renderDestacadosTelemetria(puntajes)}
                </div>
                <div class="tel-radar-grid">
                    <div>${_generarRadarTelemetria(puntajes)}</div>
                    <div>${_renderBarrasTelemetria(puntajes)}</div>
                </div>
            </div>
            <div class="tel-fila-inferior">
                <div class="tel-columna">${_renderRitmoTelemetria(ritmo)}</div>
                <div class="tel-columna">${_renderAtaqueTelemetria(ataque)}</div>
            </div>
            ${_renderMejorPeorTramo(mejorPeor, nombrePiloto)}
        </div>`;
}