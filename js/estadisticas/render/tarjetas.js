// velocidad, consistente, remontadas, disputado, perdidas


function _renderVelocidad(velocidadMax) {
    if (!velocidadMax) {
        return `
            <div class="tarjeta-velocidad">
                <div class="seccion-titulo">Velocidad promedio más alta</div>
                <div class="no-data">Sin datos de distancia</div>
            </div>`;
    }
    return `
        <div class="tarjeta-velocidad">
            <div class="seccion-titulo">Velocidad promedio más alta</div>
            <div class="velocidad-piloto">${velocidadMax.piloto}</div>
            <div class="velocidad-numero-row">
                <span class="velocidad-numero">${velocidadMax.velocidad}</span>
                <span class="velocidad-unidad">km/h</span>
            </div>
            <div class="velocidad-detalle">
                <span>Tiempo: ${velocidadMax.tiempo} | ${velocidadMax.pe}${velocidadMax.kms ? `  ${velocidadMax.kms} km` : ''}</span>
            </div>
        </div>`;
}

function _renderConsistenteGeneral(consistente) {
    if (!consistente) {
        return `
            <div class="tarjeta-consistencia">
                <div class="seccion-titulo">Piloto más consistente</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    return `
        <div class="tarjeta-consistencia">
            <div class="seccion-titulo">Piloto más consistente</div>
            <div class="consistencia-piloto">${consistente.nombre}</div>
            <div style="text-align:center;font-size:13px;color:var(--color-texto-suave);margin-bottom:10px;">${consistente.categoria}</div>
            <div class="consistencia-desvio">${consistente.desvio}%</div>
            <div class="consistencia-desvio-label">variación promedio</div>
            <div class="consistencia-explicacion">
                Cuanto más bajo, más regular es el piloto.
            </div>
        </div>`;
}

function _fmtDif(seg) {
    const ms = Math.round(Math.abs(seg) * 1000);
    const m = Math.floor(ms / 60000);
    const s = ((ms % 60000) / 1000).toFixed(3);
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function _fmtDifFinal(seg) {
    if (seg <= 0) return '<span style="color:#16a34a;font-weight:800;">Líder</span>';
    return `+${_fmtDif(seg)}`;
}

function _renderTramoDisputado(tramoDisputado) {
    const fmtDifDisputado = seg => {
        const total = Math.abs(seg);
        const m   = Math.floor(total / 60);
        const s   = Math.floor(total % 60);
        const dec = String(Math.round((total % 1) * 1000)).padStart(3, '0');
        const sStr = `${s}.${dec}s`;
        return m > 0 ? `${m}m ${sStr}` : sStr;
    };

    if (!tramoDisputado) {
        return `
            <div class="tarjeta-disputado">
                <div class="seccion-titulo">Tramo más disputado</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    return `
        <div class="tarjeta-disputado">
            <div class="seccion-titulo">Tramo más disputado</div>
            <div class="disputado-header">
                <span class="disputado-pe" style="font-size:12px">PE ${tramoDisputado.pe}</span>
                <span class="disputado-nombre">| ${tramoDisputado.nombre}</span>
            </div>
            <div class="disputado-dif">${fmtDifDisputado(tramoDisputado.difSegundos)}</div>
            <div class="disputado-dif-label">de diferencia entre 1° y 2°</div>
            <div class="disputado-tiempos">
                <span>
                    <span class="disputado-badge disputado-badge-1">1</span>
                    <span style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;">
                        <span style="font-size:11px;font-weight:600;color:#334155;">${tramoDisputado.piloto1}</span>
                        <span>${tramoDisputado.tiempo1}</span>
                    </span>
                </span>
                <span>
                    <span class="disputado-badge disputado-badge-2">2</span>
                    <span style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;">
                        <span style="font-size:11px;font-weight:600;color:#334155;">${tramoDisputado.piloto2}</span>
                        <span>${tramoDisputado.tiempo2}</span>
                    </span>
                </span>
            </div>
        </div>`;
}

function _renderTramoDisputadoPiloto(tramoDisputado) {
    const fmtDifDisputado = seg => {
        const total = Math.abs(seg);
        const m   = Math.floor(total / 60);
        const s   = Math.floor(total % 60);
        const dec = String(Math.round((total % 1) * 1000)).padStart(3, '0');
        const sStr = `${s}.${dec}s`;
        return m > 0 ? `${m}m ${sStr}` : sStr;
    };

    if (!tramoDisputado) {
        return `
            <div class="tarjeta-disputado">
                <div class="seccion-titulo">Tramo más disputado</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    return `
        <div class="tarjeta-disputado">
            <div class="seccion-titulo">Tramo más disputado</div>
            <div class="disputado-header">
                <span class="disputado-pe" style="font-size:12px">PE ${tramoDisputado.pe}</span>
                <span class="disputado-nombre">| ${tramoDisputado.nombre}</span>
            </div>
            <div class="disputado-dif">${fmtDifDisputado(tramoDisputado.difSegundos)}</div>
            <div class="disputado-dif-label">de diferencia con el ganador del tramo</div>
            <div class="disputado-tiempos">
                <span>
                    <span class="disputado-badge disputado-badge-1">1</span>
                    <span style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;">
                        <span style="font-size:11px;font-weight:600;color:#334155;">${tramoDisputado.piloto1}</span>
                        <span>${tramoDisputado.tiempo1}</span>
                    </span>
                </span>
                <span>
                    <span class="disputado-badge disputado-badge-2">${tramoDisputado.posicionPropio}</span>
                    <span style="display:flex;flex-direction:column;align-items:flex-start;gap:1px;">
                        <span style="font-size:11px;font-weight:600;color:#334155;">${tramoDisputado.piloto2}</span>
                        <span>${tramoDisputado.tiempo2}</span>
                    </span>
                </span>
            </div>
        </div>`;
}

// ── Tarjetas de datos destacados (consistente, remontadas, posiciones perdidas) ──
// Estructura común: encabezado con icono + etiqueta, piloto, número grande,
// visual chica (escala, barra o pista de posiciones) y fila de datos abajo.

const ICONOS_TARJETA = {
    pulso:   '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    subida:  '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    flecha:  '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    bajada:  '<path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/>',
    escudo:  '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'
};

function _escaparTarjeta(texto) {
    return String(texto ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Diferencia grande: menos de 60 s → 17.288 s · 60 s o más → 1:05.288
function _fmtGrande(seg) {
    const ms = Math.round(Math.abs(seg) * 1000);
    const m = Math.floor(ms / 60000);
    const resto = ms % 60000;
    const s = Math.floor(resto / 1000);
    const dec = String(resto % 1000).padStart(3, '0');
    return m > 0
        ? { valor: `${m}:${String(s).padStart(2, '0')}.${dec}`, unidad: '' }
        : { valor: `${s}.${dec}`, unidad: 's' };
}

function _tarjetaDato({ clase, color, icono, titulo, insignia, nombre, numero, unidad, descripcion, visual = '', datos = [] }) {
    const filaDatos = datos.length
        ? `<div class="td-datos">${datos.map(([etiqueta, valor]) => `
                <div><span>${etiqueta}</span><b>${valor}</b></div>`).join('')}
           </div>`
        : '';

    return `
        <div class="tarjeta-dato ${clase}" style="--td-color:${color}">
            <div class="td-encabezado">
                <span class="td-icono"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icono}</svg></span>
                <span class="td-titulo">${titulo}</span>
                ${insignia ? `<span class="td-insignia">${insignia}</span>` : ''}
            </div>
            <div class="td-piloto">${_escaparTarjeta(nombre)}</div>
            <div class="td-numero">${numero}${unidad ? `<small>${unidad}</small>` : ''}</div>
            <div class="td-descripcion">${descripcion}</div>
            <div class="td-visual">${visual}</div>
            ${filaDatos}
        </div>`;
}

function _tarjetaDatoVacia(clase, titulo) {
    return `
        <div class="tarjeta-dato ${clase}">
            <div class="td-encabezado"><span class="td-titulo">${titulo}</span></div>
            <div class="no-data">Sin información</div>
        </div>`;
}

// Escala horizontal con marcador (0% = muy regular · 5% o más = irregular)
function _visualConsistencia(cv) {
    const pos = Math.max(0, Math.min(100, (cv / 5) * 100));
    return `
        <div class="td-escala"><div class="td-escala-barra"></div><i style="left:${pos}%"></i></div>
        <div class="td-escala-etiquetas"><span>0% muy regular</span><span>5%+ irregular</span></div>`;
}

function _nivelRegularidad(cv) {
    if (cv <= 1) return 'Muy alta';
    if (cv <= 2) return 'Alta';
    if (cv <= 3.5) return 'Media';
    return 'Baja';
}

// Barra de cuánto de la diferencia se recortó (peor momento → actual)
function _visualRecorte(porcentaje, peorTexto, actualTexto) {
    return `
        <div class="td-escala"><div class="td-barra-recorte" style="width:${porcentaje}%"></div></div>
        <div class="td-escala-etiquetas"><span>${peorTexto} peor momento</span><span>${actualTexto} actual</span></div>`;
}

// Pista de posiciones: hueco = punto de partida, lleno = posición actual.
// Con 8 puestos o menos se marcan todos; con más, solo los dos extremos y el recorrido.
function _visualPosiciones(inicio, fin, colorInicio, colorFin, colorTramo) {
    const total = Math.max(6, inicio, fin) + (Math.max(inicio, fin) >= 6 ? 1 : 0);
    const pct = p => ((p - 1) / (total - 1)) * 100;
    const pocos = total <= 8;

    let marcas = '';
    if (pocos) {
        for (let p = 1; p <= total; p++) {
            marcas += `<span class="td-pista-punto" style="left:${pct(p)}%"></span>
                       <span class="td-pista-numero" style="left:${pct(p)}%">${p}°</span>`;
        }
    } else {
        marcas += `<span class="td-pista-numero td-pista-borde" style="left:0%">1°</span>
                   <span class="td-pista-numero td-pista-borde" style="left:100%">${total}°</span>`;
    }

    const distinto = inicio !== fin;
    const desde = Math.min(inicio, fin);
    const hasta = Math.max(inicio, fin);

    const tramo = distinto
        ? `<span class="td-pista-tramo" style="left:${pct(desde)}%;width:${pct(hasta) - pct(desde)}%;background:${colorTramo}"></span>`
        : '';
    const puntoInicio = distinto
        ? `<span class="td-pista-marca td-pista-hueco" style="left:${pct(inicio)}%;border-color:${colorInicio}"></span>`
        : '';
    const puntoFin = `<span class="td-pista-marca" style="left:${pct(fin)}%;background:${colorFin};border-color:${colorFin}"></span>`;

    // En pistas largas los números de los puntos van arriba (partida) y abajo (llegada)
    const rotulos = pocos ? '' : `
        ${distinto ? `<span class="td-pista-numero td-pista-arriba" style="left:${pct(inicio)}%;color:${colorInicio}">${inicio}°</span>` : ''}
        <span class="td-pista-numero td-pista-abajo" style="left:${pct(fin)}%;color:${colorFin}">${fin}°</span>`;

    return `<div class="td-pista${pocos ? '' : ' td-pista-larga'}">${marcas}${tramo}${puntoInicio}${puntoFin}${rotulos}</div>`;
}

function _renderConsistente(consistente, categoria) {
    const clase = 'td-consistente';
    const titulo = 'Piloto más consistente';
    if (!consistente) return _tarjetaDatoVacia(clase, titulo);

    const ultimoPE = ultimoPEConDatos(categoria, datosPilotos, datosTramos);
    const posFin = ultimoPE > 0
        ? calcularPosicionesAcumuladas(categoria, ultimoPE, datosPilotos, datosTramos)[consistente.nombre] ?? null
        : null;
    const cv = parseFloat(consistente.desvio);

    return _tarjetaDato({
        clase, color: '#7c3aed', icono: ICONOS_TARJETA.pulso, titulo,
        insignia: posFin !== null ? `Finalizó ${posFin}°` : '',
        nombre: consistente.nombre,
        numero: `${consistente.desvio}%`,
        descripcion: 'variación promedio entre pasadas',
        visual: _visualConsistencia(cv),
        datos: [['Regularidad', _nivelRegularidad(cv)]]
    });
}

function _crearTarjetaRemontadaTiempo(remontadaTiempo, titulo) {
    const clase = 'td-remontada-tiempo';
    if (!remontadaTiempo) return _tarjetaDatoVacia(clase, titulo);

    const recorte = remontadaTiempo.recorteSegundos;
    const sinMejora = recorte <= 0;
    const peor = remontadaTiempo.peorDifSegundos;
    const porcentaje = peor > 0 ? Math.max(0, Math.min(100, Math.round((recorte / peor) * 100))) : 0;
    const grande = _fmtGrande(sinMejora ? 0 : recorte);
    const actualHTML = _fmtDifFinal(remontadaTiempo.difFinalSegundos);
    const actualTexto = remontadaTiempo.difFinalSegundos <= 0 ? 'Líder' : `+${_fmtDif(remontadaTiempo.difFinalSegundos)}`;

    return _tarjetaDato({
        clase, color: sinMejora ? '#64748b' : '#ea580c', icono: ICONOS_TARJETA.subida, titulo,
        insignia: `Tras PE ${remontadaTiempo.desdePE}`,
        nombre: remontadaTiempo.nombre,
        numero: `${sinMejora ? '' : '−'}${grande.valor}`,
        unidad: grande.unidad,
        descripcion: sinMejora
            ? 'no logró recortar diferencia con el líder'
            : 'recortados al líder desde su peor momento',
        visual: _visualRecorte(porcentaje, `+${_fmtDif(peor)}`, actualTexto),
        datos: [['Peor momento', `+${_fmtDif(peor)}`], ['Actual', actualHTML], ['Recortó', `${porcentaje}%`]]
    });
}

function _crearTarjetaRemontadaPos(remontadaPos, titulo) {
    const clase = 'td-remontada-pos';
    if (!remontadaPos) return _tarjetaDatoVacia(clase, titulo);

    const g = remontadaPos.ganancia;
    const sinMejora = g <= 0;
    const verde = '#16a34a', rojo = '#dc2626', gris = '#64748b';

    return _tarjetaDato({
        clase, color: sinMejora ? gris : verde, icono: ICONOS_TARJETA.flecha, titulo,
        insignia: `Tras PE ${remontadaPos.desdePE}`,
        nombre: remontadaPos.nombre,
        numero: sinMejora ? '0' : `+${g}`,
        unidad: (sinMejora ? 0 : g) === 1 ? 'puesto' : 'puestos',
        descripcion: sinMejora ? 'no mejoró respecto a su peor posición' : 'ganados desde su peor posición',
        visual: sinMejora
            ? _visualPosiciones(remontadaPos.posFin, remontadaPos.posFin, gris, gris, gris)
            : _visualPosiciones(remontadaPos.posInicio, remontadaPos.posFin, rojo, verde, verde),
        datos: [
            ['Peor posición', `${remontadaPos.posInicio}° | PE ${remontadaPos.desdePE}`],
            ['Actual', `${remontadaPos.posFin}°`],
            ['Ganó', sinMejora ? '0' : `+${g}`]
        ]
    });
}

function _crearTarjetaPerdidas(posicionesPerdidas, titulo) {
    const clase = 'td-perdidas';
    if (!posicionesPerdidas) return _tarjetaDatoVacia(clase, titulo);

    const p = posicionesPerdidas.perdida;
    const sinPerdida = p <= 0;
    const verde = '#16a34a', rojo = '#dc2626';

    return _tarjetaDato({
        clase, color: sinPerdida ? verde : rojo,
        icono: sinPerdida ? ICONOS_TARJETA.escudo : ICONOS_TARJETA.bajada, titulo,
        insignia: sinPerdida ? 'Sin caídas' : `Tras PE ${posicionesPerdidas.desdePE}`,
        nombre: posicionesPerdidas.nombre,
        numero: sinPerdida ? '0' : `−${p}`,
        unidad: (sinPerdida ? 0 : p) === 1 ? 'puesto' : 'puestos',
        descripcion: sinPerdida ? 'se mantuvo en su mejor posición' : 'caídos desde su mejor posición',
        visual: sinPerdida
            ? _visualPosiciones(posicionesPerdidas.posFin, posicionesPerdidas.posFin, verde, verde, verde)
            : _visualPosiciones(posicionesPerdidas.posMejor, posicionesPerdidas.posFin, verde, rojo, rojo),
        datos: [
            ['Mejor posición', `${posicionesPerdidas.posMejor}° | PE ${posicionesPerdidas.desdePE}`],
            ['Actual', `${posicionesPerdidas.posFin}°`],
            ['Perdió', sinPerdida ? '0' : p]
        ]
    });
}

function _renderRemontadaTiempo(remontadaTiempo) {
    return _crearTarjetaRemontadaTiempo(remontadaTiempo, 'Mejor remontada (tiempo)');
}

function _renderRemontadaTiempoPiloto(remontadaTiempo) {
    return _crearTarjetaRemontadaTiempo(remontadaTiempo, 'Remontada (tiempo)');
}

function _renderRemontadaPos(remontadaPos) {
    if (!remontadaPos || remontadaPos.ganancia <= 0) return _tarjetaDatoVacia('td-remontada-pos', 'Mejor remontada (posición)');
    return _crearTarjetaRemontadaPos(remontadaPos, 'Mejor remontada (posición)');
}

function _renderRemontadaPosPiloto(remontadaPos) {
    return _crearTarjetaRemontadaPos(remontadaPos, 'Remontada (posición)');
}

function _renderPosicionesPerdidas(posicionesPerdidas) {
    if (!posicionesPerdidas || posicionesPerdidas.perdida <= 0) return _tarjetaDatoVacia('td-perdidas', 'Más posiciones perdidas');
    return _crearTarjetaPerdidas(posicionesPerdidas, 'Más posiciones perdidas');
}

function _renderPosicionesPerdidasPiloto(posicionesPerdidas) {
    return _crearTarjetaPerdidas(posicionesPerdidas, 'Posiciones perdidas');
}