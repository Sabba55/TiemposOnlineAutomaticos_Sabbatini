// ── Aspectos de la telemetría (radar, barras y cara a cara) ─────────────────
const EJES_TELEMETRIA = [
    { clave: 'ritmo', titulo: 'Ritmo', detalle: 'Qué tan cerca estuvo del más rápido' },
    { clave: 'consistencia', titulo: 'Consistencia', detalle: 'Regularidad en los tramos repetidos' },
    { clave: 'eficiencia', titulo: 'Eficiencia', detalle: 'Tramos completados y penalizaciones' },
    { clave: 'remontada', titulo: 'Remontada', detalle: 'Posiciones y tiempo recuperados' },
    { clave: 'ataque', titulo: 'Ataque', detalle: 'Cercanía al más rápido en la última pasada y mejora' },
];

// ── Render: radar de telemetría (uno o dos pilotos) ─────────────────────────

function _generarRadarTelemetria(puntajes, puntajesComparado = null) {
    const ejes = [
        { key: 'ritmo', label: 'Ritmo' },
        { key: 'consistencia', label: 'Consistencia' },
        { key: 'eficiencia', label: 'Eficiencia' },
        { key: 'remontada', label: 'Remontada' },
        { key: 'ataque', label: 'Ataque' },
    ];
    const cx = 160, cy = 158, maxR = 104;
    const n = ejes.length;
    const esComparacion = true;

    function punto(i, r) {
        const angulo = (-90 + i * (360 / n)) * (Math.PI / 180);
        return [cx + r * Math.cos(angulo), cy + r * Math.sin(angulo)];
    }

    // De afuera hacia adentro, para que el relleno del anillo exterior no tape a los demás
    const anillos = [1, 0.75, 0.5, 0.25].map(frac => {
        const pts = ejes.map((_, i) => punto(i, maxR * frac).join(',')).join(' ');
        const relleno = esComparacion && frac === 1 ? '#f4f6f8' : 'none';
        return `<polygon points="${pts}" fill="${relleno}" stroke="#d7dde5" stroke-width="1"/>`;
    }).join('');

    // Referencias de la escala, solo en la comparación
    const escala = !esComparacion ? '' : [25, 50, 75].map(valor =>
        `<text x="${cx + 3}" y="${cy - maxR * valor / 100 + 9}" font-size="7" fill="#8a94a3">${valor}</text>`
    ).join('');

    const lineasEjes = ejes.map((_, i) => {
        const [x, y] = punto(i, maxR);
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d7dde5" stroke-width="1"/>`;
    }).join('');

    // Con dos pilotos los valores van en la tabla de al lado, no en las etiquetas
    const etiquetas = ejes.map((eje, i) => {
        const [x, y] = punto(i, maxR + 28);
        const valor = esComparacion ? '' : `
            <text x="${x}" y="${y + 10}" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="13" font-weight="800" fill="#e09000">${puntajes[eje.key] ?? 0}</text>`;
        return `
            <text x="${x}" y="${esComparacion ? y + 4 : y - 6}" text-anchor="middle" font-family="'Orbitron',serif"
                font-size="11" font-weight="700" fill="#161c25">${eje.label}</text>${valor}`;
    }).join('');

    // clase vacía = estilo del radar individual
    function serie(datos, clase) {
        const puntos = ejes
            .map((eje, i) => {
                const valor = datos[eje.key];
                if (esComparacion && (valor === null || valor === undefined)) return null;
                return punto(i, (Math.max(0, Math.min(100, valor ?? 0)) / 100) * maxR);
            })
            .filter(Boolean);

        const estiloArea = clase
            ? `class="radar-area ${clase}"`
            : `fill="rgba(255,171,26,0.28)" stroke="#e09000" stroke-width="2.5"`;
        const estiloVertice = clase
            ? `class="radar-vertice ${clase}"`
            : `fill="#ffab1a" stroke="#161c25" stroke-width="1.5"`;

        return `
            <polygon points="${puntos.map(p => p.join(',')).join(' ')}" ${estiloArea} stroke-linejoin="round"/>
            ${puntos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" ${estiloVertice}/>`).join('')}`;
    }

    const series = puntajesComparado
        ? serie(puntajes, 'serie-a') + serie(puntajesComparado, 'serie-b')
        : serie(puntajes, 'serie-a');

    return `
        <svg viewBox="-40 0 400 320" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:${esComparacion ? 560 : 420}px;height:auto;display:block;margin:0 auto;">            ${anillos}
            ${lineasEjes}
            ${escala}
            ${series}
            ${etiquetas}
        </svg>`;
}