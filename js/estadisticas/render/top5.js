// ── Render: evolución top 5 ───────────────────────────────────────────────────
// Posiciones acumuladas PE a PE. Los pilotos que terminan en el top 5 llevan
// color; los que salieron quedan en gris. Quien está fuera del top 5 en un PE
// se dibuja en la franja inferior.
// Usa calcularEvolucionTop5() de calculos/evolucion.js

const TOP5_COLORES = ['#ffab1a', '#3b82f6', '#22c55e', '#ef4444', '#a855f7'];
const TOP5_GRIS    = '#94a3b8';
const TOP5_FUENTE  = "'Segoe UI',Tahoma,Geneva,Verdana,sans-serif";

function _top5Esc(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// Nombres muy largos: primer nombre + apellido
function _top5NombreCorto(nombre) {
    if (nombre.length <= 21) return nombre;
    const partes = nombre.split(' ').filter(Boolean);
    return partes.length > 2 ? `${partes[0]} ${partes[partes.length - 1]}` : nombre;
}

// Curva suave entre dos puntos: sale y llega en horizontal, así los cruces se siguen mejor
function _top5Curva(x1, y1, x2, y2) {
    const xm = (x1 + x2) / 2;
    return `M${x1},${y1} C${xm},${y1} ${xm},${y2} ${x2},${y2}`;
}

function _top5Triangulo(cx, cy, arriba, color) {
    const puntos = arriba
        ? `${cx - 5},${cy + 4} ${cx + 5},${cy + 4} ${cx},${cy - 5}`
        : `${cx - 5},${cy - 4} ${cx + 5},${cy - 4} ${cx},${cy + 5}`;
    return `<polygon points="${puntos}" fill="${color}"/>`;
}

// Cambio respecto al PE anterior: ▲ sube, ▼ baja, = igual, "nuevo" sin posición previa
function _top5Chip(cx, cy, delta) {
    const base = (fondo, contenido) => `
        <rect x="${cx - 23}" y="${cy - 11}" width="46" height="22" rx="11" fill="${fondo}"/>
        ${contenido}`;

    if (delta === 'nuevo') {
        return base('#e5e8ee', `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="${TOP5_FUENTE}"
            font-size="11" font-weight="700" fill="#64748b">nuevo</text>`);
    }
    if (delta === 0) {
        return base('#e5e8ee', `<text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="${TOP5_FUENTE}"
            font-size="14" font-weight="700" fill="#64748b">=</text>`);
    }

    const sube  = delta > 0;
    const color = sube ? '#15803d' : '#b91c1c';
    return base(sube ? '#dcfce7' : '#fee2e2', `
        ${_top5Triangulo(cx - 9, cy, sube, color)}
        <text x="${cx + 1}" y="${cy + 5}" font-family="${TOP5_FUENTE}"
            font-size="14" font-weight="800" fill="${color}">${Math.abs(delta)}</text>`);
}

function renderizarEvolucionTop5(categoria) {
    const data = calcularEvolucionTop5(categoria, datosPilotos, datosTramos);
    if (!data || data.series.length === 0 || data.totalPEs < 2) return '';

    const { series, totalPEs } = data;

    // ── Medidas ──────────────────────────────────────────────────────────────
    const W = 1190;
    const BANDA_X0 = 41, BANDA_X1 = 1173;
    const X_IZQ = 145, X_DER = 976;
    const Y_BANDAS = 103, ALTO_FILA = 55;
    const SEPARACION_FUERA = 22;

    const paso = (X_DER - X_IZQ) / (totalPEs - 1);
    const xPE  = i => X_IZQ + paso * i;
    const yPos = pos => Y_BANDAS + ALTO_FILA * (pos - 0.5);
    const finBandas = Y_BANDAS + ALTO_FILA * 5;

    const enTop = pos => pos !== null && pos <= 5;

    // Color por piloto: los que terminan en el top 5 siguen el orden final; el resto, gris
    const colorDe = (serie, idx) => serie.enTopFinal ? TOP5_COLORES[idx % TOP5_COLORES.length] : TOP5_GRIS;

    // ── Franja "fuera del top 5": cada piloto conserva su renglón mientras sigue afuera ──
    const renglon = series.map(() => Array(totalPEs).fill(null));   // renglon[serie][pe]
    let renglonesPrevios = new Map();                                // nombre → renglón en el PE anterior
    let totalRenglones = 0;

    for (let pe = 0; pe < totalPEs; pe++) {
        const afuera = series
            .map((serie, i) => ({ serie, i }))
            .filter(({ serie }) => !enTop(serie.posiciones[pe]));

        const actuales = new Map();
        const usados = new Set();

        afuera.forEach(({ serie }) => {
            if (renglonesPrevios.has(serie.nombre)) {
                const r = renglonesPrevios.get(serie.nombre);
                actuales.set(serie.nombre, r);
                usados.add(r);
            }
        });
        afuera.forEach(({ serie }) => {
            if (actuales.has(serie.nombre)) return;
            let r = 0;
            while (usados.has(r)) r++;
            actuales.set(serie.nombre, r);
            usados.add(r);
        });

        afuera.forEach(({ serie, i }) => {
            renglon[i][pe] = actuales.get(serie.nombre);
            totalRenglones = Math.max(totalRenglones, actuales.get(serie.nombre) + 1);
        });
        renglonesPrevios = actuales;
    }

    const hayFuera = totalRenglones > 0;
    const yPanel = finBandas + 16;
    const altoPanel = hayFuera ? 23 + (totalRenglones - 1) * SEPARACION_FUERA + 25 : 0;
    const yFuera = r => yPanel + 23 + r * SEPARACION_FUERA;
    const H = (hayFuera ? yPanel + altoPanel : finBandas) + 26;

    // Con muchos PE no hay lugar para el nombre en las columnas del medio
    const nombresEnMedio = paso >= 130;

    // ── Fondo: filas, franja inferior y guías de cada PE ───────────────────
    const FONDOS_FILA = ['#faf0de', '#eef1f5', '#f6f8fb', '#eef1f5', '#f6f8fb'];
    const COLORES_RANGO = [
        { fondo: '#f9b928', texto: '#4a3000' },
        { fondo: '#c9d0da', texto: '#2b3340' },
        { fondo: '#cd8b5a', texto: '#3d2410' },
        { fondo: '#e2e8f0', texto: '#5a6472' },
        { fondo: '#e2e8f0', texto: '#5a6472' },
    ];

    let svg = '';

    for (let pos = 1; pos <= 5; pos++) {
        const y0 = Y_BANDAS + ALTO_FILA * (pos - 1);
        svg += `<rect x="${BANDA_X0}" y="${y0}" width="${BANDA_X1 - BANDA_X0}" height="${ALTO_FILA}" fill="${FONDOS_FILA[pos - 1]}"/>`;
        svg += `<line x1="${BANDA_X0}" y1="${y0 + ALTO_FILA}" x2="${BANDA_X1}" y2="${y0 + ALTO_FILA}" stroke="#e2e8f0" stroke-width="1"/>`;
    }

    if (hayFuera) {
        svg += `<rect x="${BANDA_X0}" y="${yPanel}" width="${BANDA_X1 - BANDA_X0}" height="${altoPanel}" rx="14" fill="#e8ebf0"/>`;
        const yc = yPanel + altoPanel / 2;
        svg += `<text font-family="'Orbitron',serif" font-size="10" font-weight="700" letter-spacing="0.6" fill="#5a6472">
            <tspan x="52" y="${yc - 3}">FUERA</tspan><tspan x="52" y="${yc + 11}">DEL TOP 5</tspan></text>`;
    }

    for (let pe = 0; pe < totalPEs; pe++) {
        const x = xPE(pe);
        svg += `<line x1="${x}" y1="89" x2="${x}" y2="${hayFuera ? yPanel + altoPanel : finBandas}" stroke="#d7dde5" stroke-width="1"/>`;
    }

    // ── Líneas: primero los grises, al final los que terminan en el top 5 ────
    const orden = series.map((serie, idx) => ({ serie, idx }))
        .sort((a, b) => Number(a.serie.enTopFinal) - Number(b.serie.enTopFinal));

    orden.forEach(({ serie, idx }) => {
        const color = colorDe(serie, idx);
        const grosor = serie.enTopFinal ? 5 : 3.5;
        const i = series.indexOf(serie);

        for (let pe = 0; pe < totalPEs - 1; pe++) {
            const a = serie.posiciones[pe];
            const b = serie.posiciones[pe + 1];
            const x1 = xPE(pe), x2 = xPE(pe + 1);

            if (enTop(a) && enTop(b)) {
                const y1 = yPos(a), y2 = yPos(b);
                const trazo = _top5Curva(x1, y1, x2, y2);
                svg += `<path d="${trazo}" fill="none" stroke="#ffffff" stroke-width="${grosor + 4}" stroke-linecap="round"/>`;
                svg += `<path d="${trazo}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round"/>`;
            } else if (enTop(a) !== enTop(b)) {
                // Entra o sale del top 5: línea punteada hacia la franja de abajo
                const y1 = enTop(a) ? yPos(a) : yFuera(renglon[i][pe]);
                const y2 = enTop(b) ? yPos(b) : yFuera(renglon[i][pe + 1]);
                svg += `<path d="${_top5Curva(x1, y1, x2, y2)}" fill="none" stroke="${color}" stroke-width="3"
                    stroke-dasharray="8 6" stroke-linecap="round" opacity="0.8"/>`;
            } else {
                // Sigue afuera: punteado fino y horizontal
                const y1 = yFuera(renglon[i][pe]);
                const y2 = yFuera(renglon[i][pe + 1]);
                svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c3cad4" stroke-width="2"
                    stroke-dasharray="4 6" stroke-linecap="round"/>`;
            }
        }
    });

    // ── Puntos ───────────────────────────────────────────────────────────────
    orden.forEach(({ serie, idx }) => {
        const color = colorDe(serie, idx);
        const i = series.indexOf(serie);
        const nombre = _top5Esc(serie.nombre);

        for (let pe = 0; pe < totalPEs; pe++) {
            const pos = serie.posiciones[pe];
            const x = xPE(pe);
            const esUltimo = pe === totalPEs - 1;

            if (enTop(pos)) {
                const y = yPos(pos);
                if (esUltimo) {
                    svg += `<g>
                        <title>${nombre} · PE ${pe + 1} · ${pos}°</title>
                        <circle cx="${x}" cy="${y}" r="17" fill="#ffffff"/>
                        <circle cx="${x}" cy="${y}" r="14" fill="${color}"/>
                        <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="'Orbitron',serif"
                            font-size="14" font-weight="800" fill="#ffffff">${pos}</text>
                    </g>`;
                } else if (serie.enTopFinal) {
                    svg += `<circle cx="${x}" cy="${y}" r="7" fill="${color}" stroke="#ffffff" stroke-width="2.5"><title>${nombre} · PE ${pe + 1} · ${pos}°</title></circle>`;
                } else {
                    svg += `<circle cx="${x}" cy="${y}" r="5" fill="${color}" stroke="#ffffff" stroke-width="2"><title>${nombre} · PE ${pe + 1} · ${pos}°</title></circle>`;
                }
            } else {
                const r = renglon[i][pe];
                const y = yFuera(r);
                const detalle = pos !== null ? `${pos}°` : 'sin posición';
                svg += `<circle cx="${x}" cy="${y}" r="6" fill="#e8ebf0" stroke="${color}" stroke-width="2.5"><title>${nombre} · PE ${pe + 1} · ${detalle} (fuera del top 5)</title></circle>`;

                // Nombre: primera columna, última, o el PE donde cae afuera
                const yaEstabaAfuera = pe > 0 && !enTop(serie.posiciones[pe - 1]);
                const mostrarNombre = pe === 0 || esUltimo || (!yaEstabaAfuera && nombresEnMedio);
                if (mostrarNombre) {
                    svg += `<text x="${x + 15}" y="${y + 4.5}" font-family="${TOP5_FUENTE}" font-size="13" font-weight="500"
                        fill="#4b5563" stroke="#e8ebf0" stroke-width="3" paint-order="stroke">${nombre}</text>`;
                }
            }
        }
    });

    // ── Insignias de posición (izquierda) ────────────────────────────────────
    for (let pos = 1; pos <= 5; pos++) {
        const { fondo, texto } = COLORES_RANGO[pos - 1];
        svg += `<circle cx="59" cy="${yPos(pos)}" r="14" fill="${fondo}"/>
            <text x="59" y="${yPos(pos) + 4.5}" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="12" font-weight="800" fill="${texto}">${pos}°</text>`;
    }

    // ── Cabeceras de PE ──────────────────────────────────────────────────────
    for (let pe = 0; pe < totalPEs; pe++) {
        const x = xPE(pe);
        svg += `<rect x="${x - 33.5}" y="61" width="67" height="28" rx="14" fill="#0f172a"/>
            <text x="${x}" y="79.5" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="13" font-weight="700" fill="#e8edf3">PE ${pe + 1}</text>`;
    }

    // ── Nombre y cambio de cada piloto en la última columna ──────────────────
    series.filter(s => enTop(s.posiciones[totalPEs - 1])).forEach(serie => {
        const pos = serie.posiciones[totalPEs - 1];
        const previa = serie.posiciones[totalPEs - 2];
        const delta = previa === null ? 'nuevo' : previa - pos;
        const nombre = _top5NombreCorto(serie.nombre);
        const tamano = Math.max(11.5, Math.min(16, 205 / nombre.length));

        svg += `<text x="${xPE(totalPEs - 1) + 26}" y="${yPos(pos) + 5.5}" font-family="${TOP5_FUENTE}"
            font-size="${tamano.toFixed(1)}" font-weight="700" fill="#161c25">${_top5Esc(nombre)}</text>`;
        svg += _top5Chip(1150, yPos(pos), delta);
    });

    // ── Leyenda ──────────────────────────────────────────────────────────────
    svg += `
        <rect x="821" y="24" width="38" height="22" rx="11" fill="#dcfce7"/>
        ${_top5Triangulo(831, 35, true, '#15803d')}
        <text x="838" y="40" font-family="${TOP5_FUENTE}" font-size="14" font-weight="800" fill="#15803d">2</text>
        <text x="867" y="40" font-family="${TOP5_FUENTE}" font-size="13" fill="#5a6472">Cambio respecto al PE anterior</text>
        <circle cx="1071" cy="35" r="6" fill="none" stroke="#94a3b8" stroke-width="2.5"/>
        <text x="1084" y="40" font-family="${TOP5_FUENTE}" font-size="13" fill="#5a6472">Fuera del top 5</text>`;

    return `
        <div style="margin-bottom:30px;">
            <div class="seccion-titulo">Evolución Top 5</div>
            <div style="background:#f8fafc;border:1.5px solid #d7dde5;border-top:6px solid #d98200;border-radius:16px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,0.07);">
                <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img"
                    aria-label="Evolución de las posiciones del top 5 a lo largo de los PE" style="width:100%;height:auto;display:block;">
                    ${svg}
                </svg>
            </div>
        </div>`;
}