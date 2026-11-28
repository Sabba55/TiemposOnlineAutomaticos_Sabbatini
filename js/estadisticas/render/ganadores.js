// ── Render: ganadores por tramo ───────────────────────────────────────────────
// Usa _tiempoTabla() y _kmsTabla() de render/comparacion/tabla.js

function renderizarGanadores(categoria, ganadoresPE, mayorGanador, marcaMasGanadora) {
    const titulo = '<div class="seccion-titulo">Ganadores por tramo</div>';

    if (ganadoresPE.length === 0) {
        return `
            <div class="gan-seccion">
                ${titulo}
                <div class="gan-tabla"><div class="no-data">Sin tiempos registrados</div></div>
            </div>`;
    }

    // Pilotos cuyos tramos se marcan en naranja (ninguno si cada PE tiene un ganador distinto)
    const lideres = mayorGanador && !mayorGanador.todosDistintos
        ? mayorGanador.lideres.map(l => l.nombre)
        : [];

    // Las tarjetas acompañan la altura de la tabla, entre un mínimo y un máximo
    const compacta = ganadoresPE.length > 8;
    const altoTabla = ganadoresPE.length * (compacta ? 74 : 92) + 4;
    const altoTarjetas = Math.min(Math.max(altoTabla, 372), 480);

    return `
        <div class="gan-seccion">
            ${titulo}
            <div class="gan-layout">
                <div class="gan-tabla${compacta ? ' gan-compacta' : ''}">
                    ${ganadoresPE.map(g => _renderFilaGanador(g, lideres.includes(g.ganador))).join('')}
                </div>
                <div class="gan-tarjetas" style="min-height:${altoTarjetas}px;">
                    ${_renderTarjetaMayorGanador(mayorGanador, ganadoresPE)}
                    ${_renderTarjetaMarcaGanadora(marcaMasGanadora, ganadoresPE.length)}
                </div>
            </div>
        </div>`;
}

function _logoGanador(vehiculo, marca) {
    const ruta = obtenerRutaLogoMarca(vehiculo);
    return ruta
        ? `<img src="${ruta}" alt="${marca}" onerror="this.style.display='none'">`
        : '';
}

function _renderFilaGanador({ pe, kms, ganador, vehiculo, tiempoSegundos, ventaja }, esLider) {
    const marca = vehiculo.trim().split(' ')[0];

    let htmlVentaja;
    if (ventaja === null) {
        htmlVentaja = '<span class="gan-ventaja gan-neutra">Único tiempo registrado</span>';
    } else if (ventaja < 0.0005) {
        htmlVentaja = '<span class="gan-ventaja gan-neutra">Mismo tiempo que el 2°</span>';
    } else {
        htmlVentaja = `<span class="gan-ventaja">+${ventaja.toFixed(3)} s sobre el 2°</span>`;
    }

    return `
        <div class="gan-fila${esLider ? ' gan-lider' : ''}">
            <div class="gan-pe">
                <b>PE ${pe}</b>
                ${kms !== null ? `<span>${_kmsTabla(kms)} km</span>` : ''}
            </div>
            <div class="gan-quien">
                <div class="gan-logo">${_logoGanador(vehiculo, marca)}</div>
                <div class="gan-datos">
                    <strong>${ganador}</strong>
                    <span>${vehiculo || '—'}</span>
                </div>
            </div>
            <div class="gan-tiempo">
                <b>${_tiempoTabla(tiempoSegundos)}</b>
                ${htmlVentaja}
            </div>
        </div>`;
}

// ── Tarjetas ──────────────────────────────────────────────────────────────────

function _renderTarjetaTodosDistintos(etiqueta, mensaje) {
    return `
        <div class="gan-tarjeta">
            <div class="gan-etiqueta">${etiqueta}</div>
            <div class="gan-centro gan-centro-completo">
                <div class="gan-distintos">${mensaje}</div>
            </div>
        </div>`;
}

function _textoVictorias(victorias, total, empate, cadaCual) {
    const palabra = victorias === 1 ? 'victoria' : 'victorias';
    const reparto = empate ? ` ${cadaCual}` : '';
    return `${palabra}${reparto} de ${total} ${total === 1 ? 'tramo' : 'tramos'}`;
}

function _renderTarjetaMayorGanador(mayorGanador, ganadoresPE) {
    if (!mayorGanador) return '';

    if (mayorGanador.todosDistintos) {
        return _renderTarjetaTodosDistintos(
            'Mayor ganador de tramos',
            'Cada tramo fue ganado por un piloto diferente'
        );
    }

    const { lideres } = mayorGanador;
    const empate = lideres.length > 1;
    const { victorias } = lideres[0];

    const chipsDe = nombre => ganadoresPE
        .filter(g => g.ganador === nombre)
        .map(g => `<b>PE ${g.pe}</b>`)
        .join('');

    const pie = lideres.map(({ nombre }) => `
        ${empate ? `<span class="gan-pie-nombre">${nombre}</span>` : ''}
        <div class="gan-chips">${chipsDe(nombre)}</div>`).join('');

    return `
        <div class="gan-tarjeta">
            <div class="gan-etiqueta">${empate ? 'Mayores ganadores de tramos' : 'Mayor ganador de tramos'}</div>
            <div class="gan-centro${empate ? ' gan-empate' : ''}">
                ${lideres.map(l => `<div class="gan-nombre">${l.nombre}</div>`).join('')}
                <div class="gan-numero">${victorias}</div>
                <div class="gan-de">${_textoVictorias(victorias, ganadoresPE.length, empate, 'cada uno')}</div>
            </div>
            <div class="gan-pie">
                <small>${empate ? 'Ganaron en' : 'Ganó en'}</small>
                ${pie}
            </div>
        </div>`;
}

function _renderTarjetaMarcaGanadora(marcaMasGanadora, totalTramos) {
    if (!marcaMasGanadora) return '';

    if (marcaMasGanadora.todosDistintos) {
        return _renderTarjetaTodosDistintos(
            'Marca más ganadora de tramos',
            'Cada tramo fue ganado por una marca diferente'
        );
    }

    const { marcasLideres, reparto } = marcaMasGanadora;
    const empate = marcasLideres.length > 1;
    const { victorias } = marcasLideres[0];
    const lideres = marcasLideres.map(m => m.marca);

    const marcas = marcasLideres.map(({ marca }) => `
        <div class="gan-marca">
            ${_logoGanador(marca + ' x', marca)}
            <div class="gan-nombre">${marca}</div>
        </div>`).join('');

    const barras = reparto.map(({ marca, victorias: cantidad }) => `
        <div class="gan-barra-fila${lideres.includes(marca) ? ' gan-barra-lider' : ''}">
            <span>${marca}</span>
            <div class="gan-barra"><i style="width:${(cantidad / totalTramos) * 100}%"></i></div>
            <b>${cantidad}</b>
        </div>`).join('');

    return `
        <div class="gan-tarjeta">
            <div class="gan-etiqueta">${empate ? 'Marcas más ganadoras' : 'Marca más ganadora de tramos'}</div>
            <div class="gan-centro gan-centro-marca${empate ? ' gan-empate' : ''}">
                ${marcas}
                <div class="gan-numero">${victorias}</div>
                <div class="gan-de">${_textoVictorias(victorias, totalTramos, empate, 'cada una')}</div>
            </div>
            <div class="gan-pie">
                <small>Victorias por marca</small>
                ${barras}
            </div>
        </div>`;
}