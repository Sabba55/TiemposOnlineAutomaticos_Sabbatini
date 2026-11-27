const { esDNF, tiempoASegundos, segundosATiempo } = window.UtilidadesTiempo;
const { obtenerRutaLogoMarca } = window.UtilidadesIconos;

const {
    obtenerCategoriasConTiempos,
    calcularPosicionesAcumuladas,
    calcularTotalInscriptos,
    calcularInscriptos,
    calcularDNFs,
    calcularPorcentajeSinDNF,
    calcularGanadoresPorTramo,
    calcularMayorGanador,
    calcularMarcaMasGanadora,
    calcularVelocidadMaxima,
    calcularTramoMasDisputado,
    calcularPilotoMasConsistente,
    calcularRemontadaPorTiempo,
    calcularRemontadaPorPosicion,
    calcularPilotoMasPosicionesPerdidas,
    calcularEvolucionTop5,
    calcularDatosHeatmap,
    pilotosDeCat,
    pilotosParaSelector,
    ultimoPEConDatos,
    hayTiemposRegistrados,
    calcularKmsTotales,
    calcularResumenGeneral,
    calcularTramoMasRapidoGeneral,
    calcularTramoMasDisputadoGeneral,
    calcularPilotoMayoresSanciones,
    calcularPilotoMasConsistenteGeneral,
    calcularTablasMarcas,
    calcularTramoConMasDNFs,
    calcularVelocidadMaximaDePiloto,
    calcularConsistenciaDePiloto,
    calcularTramoMasDisputadoDePiloto,
    calcularRemontadaPorTiempoDePiloto,
    calcularRemontadaPorPosicionDePiloto,
    calcularPosicionesPerdidasDePiloto,
    calcularTelemetriaPiloto,
    calcularAtaquePiloto,
    calcularRitmoRelativoPiloto,
    calcularCaraACara,
} = window.UtilidadesCalculos;

const {
    getCategoriaActiva,
    setCategoriaActiva,
    getCategoriaGuardada,
    getPilotoFiltro,
    setPilotoFiltro,
    getPilotoComparar,
    setPilotoComparar,
    getHeatmapFilas,
    setHeatmapFilas,
    getEstadoHeatmap,
    setEstadoHeatmap,
    deleteEstadoHeatmap,
} = window.UtilidadesEstado;

let datosPilotos = [];
let datosTramos  = [];

// ── Botones de categoría ──────────────────────────────────────────────────────

function renderizarBotonesCategorias(categorias) {
    const nav = document.getElementById('categoriasNav');
    if (!nav) return;

    const hayTiempos = hayTiemposRegistrados(datosPilotos, datosTramos);

    const btnGeneral = hayTiempos
        ? `<button
                class="btn-categoria${getCategoriaActiva() === 'General' ? ' activo' : ''}"
                onclick="seleccionarCategoria('General')"
            >General</button>`
        : '';

    nav.innerHTML = btnGeneral + categorias
        .map(cat => {
            const esActiva = cat === getCategoriaActiva();
            return `<button
                class="btn-categoria${esActiva ? ' activo' : ''}"
                onclick="seleccionarCategoria('${cat}')"
            >${cat}</button>`;
        })
        .join('');
}

function seleccionarCategoria(categoria) {
    if (categoria !== getCategoriaActiva()) {
        setPilotoFiltro(null);
        setPilotoComparar(null);
    }
    setCategoriaActiva(categoria);

    document.querySelectorAll('.btn-categoria').forEach(btn => {
        btn.classList.toggle('activo', btn.textContent === categoria);
    });

    if (categoria === 'General') {
        renderizarEstadisticasGenerales();
    } else {
        renderizarEstadisticasCategoria(categoria);
    }
}

// ── Render principal ──────────────────────────────────────────────────────────

function renderizarEstadisticasCategoria(categoria) {
    const contenedor = document.getElementById('content');

    const ganadoresPE      = calcularGanadoresPorTramo(categoria, datosPilotos, datosTramos);
    const mayorGanador     = calcularMayorGanador(ganadoresPE);
    const marcaMasGanadora = calcularMarcaMasGanadora(ganadoresPE, categoria, datosPilotos, datosTramos);
    const porcentajeSinDNF = calcularPorcentajeSinDNF(categoria, datosPilotos, datosTramos);
    const pilotoFiltro     = getPilotoFiltro();

    contenedor.innerHTML = [
        renderizarResumen(categoria, porcentajeSinDNF),
        renderizarGanadores(categoria, ganadoresPE, mayorGanador, marcaMasGanadora),
        renderizarEvolucionTop5(categoria),
        renderizarHeatmapRendimiento(categoria),
        renderizarFiltroPiloto(categoria, pilotoFiltro, getPilotoComparar()),
        `<div id="zonaPilotoContainer">${_renderizarZonaPilotoHTML(categoria)}</div>`,
    ].join('');
}

function renderizarEstadisticasGenerales() {
    const contenedor = document.getElementById('content');

    const kms                = calcularKmsTotales(datosTramos);
    const resumen            = calcularResumenGeneral(datosPilotos, datosTramos, window.inscriptosData || []);
    const tramoRapido        = calcularTramoMasRapidoGeneral(datosPilotos, datosTramos);
    const tramoDisputado     = calcularTramoMasDisputadoGeneral(datosPilotos, datosTramos);
    const mayorSancion       = calcularPilotoMayoresSanciones(datosPilotos, datosTramos);
    const consistenteGeneral = calcularPilotoMasConsistenteGeneral(datosPilotos, datosTramos);
    const tablaMarcas        = calcularTablasMarcas(datosPilotos, datosTramos);
    const tramoMasDNFs       = calcularTramoConMasDNFs(datosPilotos, datosTramos);

    const colorPorcentaje = resumen.porcentaje === null ? '#16a34a'
        : resumen.porcentaje < 30  ? '#dc2626'
        : resumen.porcentaje <= 70 ? '#ea580c'
        :                            '#16a34a';

    const htmlPorcentaje = resumen.porcentaje !== null
        ? `<div class="tarjeta-resumen">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="tarjeta-valor" style="color:${colorPorcentaje};">${resumen.porcentaje}%</div>
               <div class="tarjeta-label">${resumen.sinDNF} de ${resumen.largaron} vehículos completaron todos los PE</div>
           </div>`
        : `<div class="tarjeta-resumen">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="no-data">Sin información</div>
           </div>`;

    const htmlKms = kms
        ? `<div class="tarjeta-resumen" style="text-align:center;">
            <div class="seccion-titulo">Kilómetros totales</div>
            <div class="tarjeta-valor" style="font-size:42px;">${kms} <span style="font-size:22px;font-weight:700;color:var(--color-texto-suave);">km</span></div>
            <div class="tarjeta-label">cronometrados en ${datosTramos.length} PE${datosTramos.length !== 1 ? 's' : ''}</div>
        </div>`
        : '';

    const htmlMayorSancion = mayorSancion
        ? `<div class="tarjeta-velocidad" style="--accent:#dc2626;">
               <div class="seccion-titulo">Piloto mas sancionado</div>
               <div class="velocidad-piloto">${mayorSancion.nombre}</div>
               <div style="text-align:center;font-size:13px;color:var(--color-texto-suave);margin-bottom:10px;">${mayorSancion.categoria}</div>
               <div class="velocidad-numero-row">
                   <span class="velocidad-numero" style="color:#dc2626;font-size:32px;">${mayorSancion.penDisplay}</span>
               </div>
               <div class="velocidad-detalle">
                   <span>Total de penalizaciones acumuladas</span>
               </div>
           </div>`
        : '';

    const colsFila = mayorSancion ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)';

    contenedor.innerHTML = `

        <div class="resumen-grid">
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Inscriptos</div>
                <div class="tarjeta-valor">${resumen.totalInscriptos}</div>
                <div class="tarjeta-label">anotados</div>
            </div>
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Largaron</div>
                <div class="tarjeta-valor">${resumen.largaron}</div>
                <div class="tarjeta-label">pilotos</div>
            </div>
            <div class="tarjeta-resumen tarjeta-dnf">
                <div class="seccion-titulo">Abandonos</div>
                <div class="tarjeta-valor">${resumen.dnfs}</div>
                <div class="tarjeta-label">abandonos registrados</div>
            </div>
            ${htmlPorcentaje}
        </div>

        <div style="display:grid;grid-template-columns:1fr 340px;gap:20px;margin-bottom:30px;align-items:center;">
            <div>
                ${_renderTablaMarcas(tablaMarcas)}
            </div>
            <div style="display:flex;flex-direction:column;gap:20px;">
                ${htmlKms}
                ${_renderTramoConMasDNFs(tramoMasDNFs)}
            </div>
        </div>

        <div class="fila-inferior" style="grid-template-columns:${colsFila};">
            ${_renderVelocidad(tramoRapido)}
            ${_renderTramoDisputado(tramoDisputado)}
            ${_renderConsistenteGeneral(consistenteGeneral)}
            ${htmlMayorSancion}
        </div>
    `;
}

// ── Carga de datos ────────────────────────────────────────────────────────────

function actualizarUltimaActualizacion() {
    document.getElementById('lastUpdate').textContent =
        `Última actualización: ${new Date().toLocaleTimeString('es-AR')}`;
}

async function cargarDatos() {
    try {
        const datos = await window.UtilidadesDatos.descargarDatos();
        datosPilotos = datos.pilotos;
        datosTramos  = datos.tramos;
        window.inscriptosData = datos.inscriptos;

        const categorias = obtenerCategoriasConTiempos(datosPilotos, datosTramos);
        renderizarBotonesCategorias(categorias);

        const guardada = getCategoriaGuardada();
        const activa   = getCategoriaActiva();

        if (!activa && guardada && (guardada === 'General' || categorias.includes(guardada))) {
            seleccionarCategoria(guardada);
        } else if (!activa && categorias.length > 0) {
            seleccionarCategoria(categorias[0]);
        } else if (activa) {
            seleccionarCategoria(activa);
        } else {
            document.getElementById('content').innerHTML =
                '<div class="no-data">No hay tiempos cargados todavía.</div>';
        }

        actualizarUltimaActualizacion();
    } catch (error) {
        const hayDatos = datosPilotos.length > 0 || datosTramos.length > 0;
        if (!hayDatos) {
            window.UtilidadesError.mostrarError(
                document.getElementById('content'),
                'Error al cargar las estadísticas.',
                cargarDatos
            );    
                
        }
        console.error('Error al recargar:', error);
    }
}

cargarDatos();
window.AutoActualizacion.iniciar(cargarDatos);

