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

function _renderConsistente(consistente, categoria) {
    if (!consistente) {
        return `
            <div class="tarjeta-consistencia">
                <div class="seccion-titulo">Piloto más consistente</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }

    const ultimoPE = ultimoPEConDatos(categoria, datosPilotos, datosTramos);
    const posFin = ultimoPE > 0
        ? calcularPosicionesAcumuladas(categoria, ultimoPE, datosPilotos, datosTramos)[consistente.nombre] ?? null
        : null;

    return `
        <div class="tarjeta-consistencia">
            <div class="seccion-titulo">Piloto más consistente</div>
            <div class="consistencia-piloto">${consistente.nombre}</div>
            ${posFin !== null ? `<div class="consistencia-pos-final">Finalizó <strong>${posFin}°</strong></div>` : ''}
            <div class="consistencia-desvio">${consistente.desvio}%</div>
            <div class="consistencia-desvio-label">variación promedio</div>
            <div class="consistencia-explicacion">
                Menor variación porcentual de tiempos entre tramos repetidos.
                Cuanto más bajo, más regular es el piloto.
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
    const total = Math.abs(seg);
    const m  = Math.floor(total / 60);
    const s  = Math.floor(total % 60);
    const dec = Math.round((total % 1) * 10);
    const sStr = dec > 0 ? `${s}.${dec}s` : `${s}s`;
    return m > 0 ? `${m}m ${sStr}` : sStr;
}

function _fmtDifFinal(seg) {
    if (seg <= 0) return '<span style="color:#16a34a;font-weight:800;">Líder</span>';
    return `+${_fmtDif(seg)}`;
}

function _renderRemontadaTiempo(remontadaTiempo) {
    if (!remontadaTiempo) {
        return `
            <div class="tarjeta-remontada">
                <div class="seccion-titulo">Mejor remontada (tiempo)</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    return `
        <div class="tarjeta-remontada">
            <div class="seccion-titulo">Mejor remontada (tiempo)</div>
            <div class="remontada-piloto">${remontadaTiempo.nombre}</div>
            <span class="remontada-badge">−${_fmtDif(remontadaTiempo.recorteSegundos)} al líder</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero" style="font-size:20px;">+${_fmtDif(remontadaTiempo.peorDifSegundos)}</div>
                    <div class="remontada-pos-label">tras PE ${remontadaTiempo.desdePE}</div>
                </div>
                <div class="remontada-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero" style="font-size:20px;">${_fmtDifFinal(remontadaTiempo.difFinalSegundos)}</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia">
                Recortó <strong>${_fmtDif(remontadaTiempo.recorteSegundos)}</strong> al líder desde su peor momento (tras PE ${remontadaTiempo.desdePE})
            </div>
        </div>`;
}

function _renderRemontadaPos(remontadaPos) {
    if (!remontadaPos || remontadaPos.ganancia <= 0) {
        return `
            <div class="tarjeta-remontada">
                <div class="seccion-titulo">Mejor remontada (posición)</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    const g = remontadaPos.ganancia;
    return `
        <div class="tarjeta-remontada">
            <div class="seccion-titulo">Mejor remontada (posición)</div>
            <div class="remontada-piloto">${remontadaPos.nombre}</div>
            <span class="remontada-badge">+${g} posicion${g !== 1 ? 'es' : ''}</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero">${remontadaPos.posInicio}°</div>
                    <div class="remontada-pos-label">tras PE ${remontadaPos.desdePE}</div>
                </div>
                <div class="remontada-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero">${remontadaPos.posFin}°</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia">
                Ganó <strong>${g}</strong> lugar${g !== 1 ? 'es' : ''} desde su peor posición (tras PE ${remontadaPos.desdePE})
            </div>
        </div>`;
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

function _renderRemontadaTiempoPiloto(remontadaTiempo) {
    if (!remontadaTiempo) {
        return `
            <div class="tarjeta-remontada">
                <div class="seccion-titulo">Remontada (tiempo)</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }

    const sinMejora = remontadaTiempo.recorteSegundos <= 0;

    return `
        <div class="tarjeta-remontada">
            <div class="seccion-titulo">Remontada (tiempo)</div>
            <div class="remontada-piloto">${remontadaTiempo.nombre}</div>
            <span class="remontada-badge">${sinMejora ? 'Sin recorte al líder' : `−${_fmtDif(remontadaTiempo.recorteSegundos)} al líder`}</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero" style="font-size:20px;">+${_fmtDif(remontadaTiempo.peorDifSegundos)}</div>
                    <div class="remontada-pos-label">tras PE ${remontadaTiempo.desdePE}</div>
                </div>
                <div class="remontada-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero" style="font-size:20px;">${_fmtDifFinal(remontadaTiempo.difFinalSegundos)}</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia">
                ${sinMejora
                    ? `No logró recortar diferencia con el líder desde su peor momento (tras PE ${remontadaTiempo.desdePE})`
                    : `Recortó <strong>${_fmtDif(remontadaTiempo.recorteSegundos)}</strong> al líder desde su peor momento (tras PE ${remontadaTiempo.desdePE})`}
            </div>
        </div>`;
}

function _renderRemontadaPosPiloto(remontadaPos) {
    if (!remontadaPos) {
        return `
            <div class="tarjeta-remontada">
                <div class="seccion-titulo">Remontada (posición)</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }

    const g = remontadaPos.ganancia;
    const sinMejora = g <= 0;

    return `
        <div class="tarjeta-remontada">
            <div class="seccion-titulo">Remontada (posición)</div>
            <div class="remontada-piloto">${remontadaPos.nombre}</div>
            <span class="remontada-badge">${sinMejora ? 'Sin ganancia de posiciones' : `+${g} posicion${g !== 1 ? 'es' : ''}`}</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero">${remontadaPos.posInicio}°</div>
                    <div class="remontada-pos-label">tras PE ${remontadaPos.desdePE}</div>
                </div>
                <div class="remontada-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero">${remontadaPos.posFin}°</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia">
                ${sinMejora
                    ? `No mejoró respecto a su peor posición (tras PE ${remontadaPos.desdePE})`
                    : `Ganó <strong>${g}</strong> lugar${g !== 1 ? 'es' : ''} desde su peor posición (tras PE ${remontadaPos.desdePE})`}
            </div>
        </div>`;
}

function _renderPosicionesPerdidasPiloto(posicionesPerdidas) {
    if (!posicionesPerdidas) {
        return `
            <div class="tarjeta-remontada tarjeta-perdida">
                <div class="seccion-titulo">Posiciones perdidas</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }

    const p = posicionesPerdidas.perdida;
    const sinPerdida = p <= 0;

    return `
        <div class="tarjeta-remontada tarjeta-perdida">
            <div class="seccion-titulo">Posiciones perdidas</div>
            <div class="remontada-piloto">${posicionesPerdidas.nombre}</div>
            <span class="remontada-badge perdida-badge">${sinPerdida ? 'Sin caída de posiciones' : `−${p} posicion${p !== 1 ? 'es' : ''}`}</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero perdida-pos-mejor">${posicionesPerdidas.posMejor}°</div>
                    <div class="remontada-pos-label">tras PE ${posicionesPerdidas.desdePE}</div>
                </div>
                <div class="remontada-flecha perdida-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero perdida-pos-fin">${posicionesPerdidas.posFin}°</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia perdida-ganancia">
                ${sinPerdida
                    ? `Se mantuvo en su mejor posición o mejoró (tras PE ${posicionesPerdidas.desdePE})`
                    : `Cayó <strong>${p}</strong> lugar${p !== 1 ? 'es' : ''} desde su mejor posición (tras PE ${posicionesPerdidas.desdePE})`}
            </div>
        </div>`;
}

function _renderPosicionesPerdidas(posicionesPerdidas) {
    if (!posicionesPerdidas || posicionesPerdidas.perdida <= 0) {
        return `
            <div class="tarjeta-remontada tarjeta-perdida">
                <div class="seccion-titulo">Más posiciones perdidas</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }
    const p = posicionesPerdidas.perdida;
    return `
        <div class="tarjeta-remontada tarjeta-perdida">
            <div class="seccion-titulo">Más posiciones perdidas</div>
            <div class="remontada-piloto">${posicionesPerdidas.nombre}</div>
            <span class="remontada-badge perdida-badge">−${p} posicion${p !== 1 ? 'es' : ''}</span>
            <div class="remontada-posiciones">
                <div class="remontada-pos-inicio">
                    <div class="remontada-pos-numero perdida-pos-mejor">${posicionesPerdidas.posMejor}°</div>
                    <div class="remontada-pos-label">tras PE ${posicionesPerdidas.desdePE}</div>
                </div>
                <div class="remontada-flecha perdida-flecha">→</div>
                <div class="remontada-pos-fin">
                    <div class="remontada-pos-numero perdida-pos-fin">${posicionesPerdidas.posFin}°</div>
                    <div class="remontada-pos-label">Actual</div>
                </div>
            </div>
            <div class="remontada-ganancia perdida-ganancia">
                Cayó <strong>${p}</strong> lugar${p !== 1 ? 'es' : ''} desde su mejor posición (tras PE ${posicionesPerdidas.desdePE})
            </div>
        </div>`;
}
