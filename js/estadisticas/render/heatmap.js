
// ── Escala de color compartida (heatmap + evolución en tramos repetidos) ───

function _clasificarDelta(delta, labelNeutral = 'Líder') {
    if (delta < -0.001) {
        if (delta < -20) return { bg: '#0ea5e9', text: '#ffffff', label: 'Recortó +20s' };
        if (delta < -8)  return { bg: '#38bdf8', text: '#0c4a6e', label: 'Recortó 8–20s' };
        if (delta < -3)  return { bg: '#7dd3fc', text: '#0c4a6e', label: 'Recortó 3–8s' };
        return { bg: '#bae6fd', text: '#0369a1', label: 'Recortó ≤3s' };
    }
    if (delta > 0.001) {
        if (delta > 20) return { bg: '#f4694b', text: '#5a0d00', label: 'Perdió +20s' };
        if (delta > 8)  return { bg: '#ffb347', text: '#6b2500', label: 'Perdió 8–20s' };
        if (delta > 3)  return { bg: '#ffe066', text: '#6b4700', label: 'Perdió 3–8s' };
        return { bg: '#c8e87a', text: '#2d4a00', label: 'Perdió ≤3s' };
    }
    return { bg: '#a3d977', text: '#1a3a00', label: labelNeutral };
}

function _leyendaDeltaHTML(compacta = false) {
    const items = [
        { color: '#0ea5e9', text: 'Recortó +20s' }, { color: '#38bdf8', text: 'Recortó 8–20s' },
        { color: '#7dd3fc', text: 'Recortó 3–8s' }, { color: '#bae6fd', text: 'Recortó ≤3s' },
        { color: '#a3d977', text: 'Lider' },         { color: '#c8e87a', text: 'Perdió ≤3s' },
        { color: '#ffe066', text: 'Perdió 3–8s' },  { color: '#ffb347', text: 'Perdió 8–20s' },
        { color: '#f4694b', text: 'Perdió +20s' },  { color: '#f87171', text: 'DNF' },
    ];
    const fontSize = compacta ? 11 : 12;
    const swatchW = compacta ? 18 : 20;
    const swatchH = compacta ? 13 : 14;
    return items.map(({ color, text }) => `
        <div style="display:flex;align-items:center;gap:6px;font-size:${fontSize}px;font-weight:600;color:#334155;">
            <div style="width:${swatchW}px;height:${swatchH}px;background:${color};border-radius:3px;flex-shrink:0;"></div>
            <span>${text}</span>
        </div>`).join('');
}

// ── Render: heatmap ───────────────────────────────────────────────────────────

function renderizarHeatmapRendimiento(categoria) {
    const datos = calcularDatosHeatmap(categoria, datosPilotos, datosTramos);
    if (!datos) return '';

    const { pilotosOrdenados, ganadorFinal, posicionesFinales, ultimoPE } = datos;

    function obtenerColor(delta, esDNFVal, sinDato, esGanador = false) {
        if (sinDato)   return { bg: '#e2e8f0', text: '#94a3b8' };
        if (esDNFVal)  return { bg: '#f87171', text: '#7f1d1d' };
        if (esGanador) return { bg: '#a3d977', text: '#1a3a00' };
        return _clasificarDelta(delta);
    }

    function formatearDelta(seg) {
        if (Math.abs(seg) < 0.001) return '0.000';
        const abs = Math.abs(seg);
        const m = Math.floor(abs / 60);
        const s = (abs % 60).toFixed(3).padStart(6, '0');
        const base = m > 0 ? `${m}:${s}` : `${parseFloat(s).toFixed(3)}`;
        return seg < 0 ? `-${base}` : `+${base}`;
    }

    function kmsDelPE(pe) {
        const tramo = datosTramos.find(t => String(t.PE) === String(pe));
        return tramo?.KMS ? `${parseFloat(tramo.KMS).toFixed(2)} km` : '';
    }

    const ganadorNombre = ganadorFinal.Nombre || ganadorFinal.NOMBRE || '';
    const COLORES_POS = ['#f5b800','#6c9de8','#3db87a','#e84a4a','#9b6be8',
                         '#06b6d4','#f97316','#ec4899','#84cc16','#14b8a6',
                         '#8b5cf6','#f59e0b','#64748b'];

    const thPEs = Array.from({ length: ultimoPE }, (_, i) => {
        const pe = i + 1;
        const kms = kmsDelPE(pe);
        return `<th style="background:#0f172a;color:#e8edf3;padding:12px 10px 10px;text-align:center;
            font-family:'Orbitron',serif;font-size:13px;font-weight:700;min-width:100px;
            border-left:1px solid #1e293b;">
            PE${pe}
            ${kms ? `<div style="font-size:10px;font-weight:500;color:#94a3b8;margin-top:3px;font-family:'Segoe UI',sans-serif;">${kms}</div>` : ''}
        </th>`;
    }).join('');

    const todasLasFilas = pilotosOrdenados.map((piloto, idx) => {
        const nombre = piloto.Nombre || piloto.NOMBRE || '';
        const pos = posicionesFinales[nombre] ?? (idx + 1);
        const colorPos = COLORES_POS[idx % COLORES_POS.length];
        const esGanadorFinal = nombre === ganadorNombre;

        const penRaw = piloto.PENALIZACION || piloto.Penalizacion || '';
        const penSeg = tiempoASegundos(penRaw);
        const tienePen = penSeg > 0 && penSeg < 999999;
        const penDisplay = tienePen ? segundosATiempo(penSeg, 2) : null;

        const celdas = Array.from({ length: ultimoPE }, (_, i) => {
            const pe  = i + 1;
            const col = `PE${pe}`;

            if (esGanadorFinal) {
                const t = piloto[col];
                const colorInfo = obtenerColor(0, false, false, true);
                let displayVal = '—';
                if (t && t.trim() !== '') {
                    displayVal = esDNF(t) ? 'DNF' : (() => {
                        const seg = tiempoASegundos(t);
                        return seg < 999999 ? segundosATiempo(seg, 3) : '—';
                    })();
                }
                return `<td style="background:${colorInfo.bg};color:${colorInfo.text};text-align:center;
                    padding:16px 8px;font-size:14px;font-weight:700;
                    border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">${displayVal}</td>`;
            }

            const tPiloto  = piloto[col];
            const tGanador = ganadorFinal[col];

            if (!tPiloto || tPiloto.trim() === '') {
                const c = obtenerColor(0, false, true);
                return `<td style="background:${c.bg};color:${c.text};text-align:center;padding:16px 8px;
                    font-size:14px;font-weight:700;border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">—</td>`;
            }
            if (esDNF(tPiloto)) {
                const c = obtenerColor(0, true, false);
                return `<td style="background:${c.bg};color:${c.text};text-align:center;padding:16px 8px;
                    font-size:14px;font-weight:700;border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">DNF</td>`;
            }
            if (!tGanador || esDNF(tGanador)) {
                const c = obtenerColor(0, false, true);
                return `<td style="background:${c.bg};color:${c.text};text-align:center;padding:16px 8px;
                    font-size:14px;font-weight:700;border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">—</td>`;
            }

            const segPiloto  = tiempoASegundos(tPiloto);
            const segGanador = tiempoASegundos(tGanador);

            if (segPiloto >= 999999 || segGanador >= 999999) {
                const c = obtenerColor(0, false, true);
                return `<td style="background:${c.bg};color:${c.text};text-align:center;padding:16px 8px;
                    font-size:14px;font-weight:700;border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">—</td>`;
            }

            const delta = segPiloto - segGanador;
            const c = obtenerColor(delta, false, false);
            return `<td style="background:${c.bg};color:${c.text};text-align:center;padding:16px 8px;
                font-size:14px;font-weight:700;border-left:1px solid rgba(255,255,255,0.3);white-space:nowrap;">
                ${formatearDelta(delta)}</td>`;
        }).join('');

        const bgFila = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        return `
            <tr style="background:${bgFila};">
                <td style="padding:0;width:52px;border-right:1px solid #e2e8f0;">
                    <div style="display:flex;align-items:center;height:100%;min-height:56px;">
                        <div style="width:5px;background:${colorPos};align-self:stretch;flex-shrink:0;"></div>
                        <div style="flex:1;text-align:center;font-family:'Orbitron',serif;
                            font-size:18px;font-weight:800;color:#0f172a;padding:16px 8px;">${pos}</div>
                    </div>
                </td>
                <td style="padding:16px;font-size:13px;font-weight:700;color:#0f172a;
                    border-right:1px solid #e2e8f0;white-space:nowrap;min-width:140px;">
                    ${nombre}
                    ${penDisplay ? `<div style="font-size:11px;font-weight:600;color:#dc2626;margin-top:3px;">+${penDisplay}</div>` : ''}
                </td>
                ${celdas}
            </tr>`;
    });

    const PAGINA = 5;
    const heatmapId = `heatmap-tbody-${categoria.replace(/\s+/g, '')}`;
    const btnId = `heatmap-btn-${categoria.replace(/\s+/g, '')}`;
    const hayMas = pilotosOrdenados.length > PAGINA;

    setHeatmapFilas(heatmapId, todasLasFilas);

    const estadoPrevio = getEstadoHeatmap(heatmapId);
    if (estadoPrevio && estadoPrevio.visible > PAGINA) {
        setTimeout(() => _restaurarEstadoHeatmap(heatmapId, btnId, PAGINA, pilotosOrdenados.length), 0);
    }

    const leyendaHTML = _leyendaDeltaHTML();

    return `
        <div style="margin-bottom:30px;">
            <div class="seccion-titulo">Diferencias al Líder por Tramo</div>
            <div style="background:#f8fafc;border:1.5px solid #d7dde5;border-radius:12px;
                padding:18px;box-shadow:0 4px 14px rgba(15,23,42,0.07);overflow-x:auto;">
                <table style="width:100%;border-collapse:collapse;border-radius:10px;
                    overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.12);">
                    <thead>
                        <tr>
                            <th style="background:#0f172a;color:#e8edf3;padding:12px 10px;text-align:center;
                                font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;width:52px;">POS</th>
                            <th style="background:#0f172a;color:#e8edf3;padding:12px 16px;text-align:center;
                                font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;
                                border-left:1px solid #1e293b;">PILOTO</th>
                            ${thPEs}
                        </tr>
                    </thead>
                    <tbody id="${heatmapId}">${todasLasFilas.slice(0, PAGINA).join('')}</tbody>
                </table>
                ${hayMas ? `
                    <div id="${btnId}-container" style="display:flex;justify-content:center;gap:10px;margin-top:14px;">
                        <button
                            data-visible="${PAGINA}"
                            data-total="${pilotosOrdenados.length}"
                            data-heatmap="${heatmapId}"
                            onclick="expandirHeatmap(this)"
                            style="background:linear-gradient(135deg,#0f172a 0%,#232830 100%);
                                color:#e8edf3;border:none;border-radius:8px;padding:10px 28px;
                                font-family:'Orbitron',serif;font-size:13px;font-weight:600;
                                cursor:pointer;letter-spacing:0.5px;
                                box-shadow:0 4px 12px rgba(15,23,42,0.25);transition:all 0.2s ease;"
                            onmouseover="this.style.transform='translateY(-2px)'"
                            onmouseout="this.style.transform='translateY(0)'">
                            ▼ Ver más
                        </button>
                    </div>` : ''}
                <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;
                    padding-top:12px;border-top:1px solid #e2e8f0;justify-content:center;">
                    ${leyendaHTML}
                </div>
            </div>
        </div>`;
}

function _estilosBtnHeatmap() {
    return `background:linear-gradient(135deg,#374151 0%,#4b5563 100%);
        color:#e8edf3;border:none;border-radius:8px;padding:10px 28px;
        font-family:'Orbitron',serif;font-size:13px;font-weight:600;
        cursor:pointer;letter-spacing:0.5px;
        box-shadow:0 4px 12px rgba(15,23,42,0.25);transition:all 0.2s ease;`;
}

function _crearBotonOcultar(tbodyId, btnVisible, PAGINA) {
    const btn = document.createElement('button');
    btn.dataset.ocultar = 'true';
    btn.dataset.heatmap = tbodyId;
    btn.textContent = '▲ Ocultar';
    btn.style.cssText = _estilosBtnHeatmap();
    btn.onmouseover = () => btn.style.transform = 'translateY(-2px)';
    btn.onmouseout  = () => btn.style.transform = 'translateY(0)';
    btn.onclick = () => {
        const tbody = document.getElementById(tbodyId);
        const filas = Array.from(tbody.querySelectorAll('tr'));
        filas.slice(PAGINA).forEach(f => f.classList.add('heatmap-ocultando'));
        setTimeout(() => {
            tbody.classList.remove('heatmap-tbody-animado');
            tbody.innerHTML = (getHeatmapFilas(tbodyId) || []).slice(0, PAGINA).join('');
            if (btnVisible) { btnVisible.dataset.visible = PAGINA; btnVisible.style.display = ''; }
            deleteEstadoHeatmap(tbodyId);
            btn.remove();
        }, 260);
    };
    return btn;
}

function _restaurarEstadoHeatmap(heatmapId, btnId, PAGINA, total) {
    const estadoPrevio = getEstadoHeatmap(heatmapId);
    if (!estadoPrevio) return;

    const tbody = document.getElementById(heatmapId);
    const container = document.getElementById(`${btnId}-container`);
    if (!tbody || !container) return;

    tbody.innerHTML = (getHeatmapFilas(heatmapId) || []).slice(0, estadoPrevio.visible).join('');

    const btnExpandir = container.querySelector('button:not([data-ocultar])');
    if (btnExpandir) {
        btnExpandir.dataset.visible = estadoPrevio.visible;
        if (estadoPrevio.visible >= total) btnExpandir.style.display = 'none';
    }

    if (!container.querySelector('[data-ocultar]')) {
        container.appendChild(_crearBotonOcultar(heatmapId, btnExpandir, PAGINA));
    }
}

function expandirHeatmap(btn) {
    const PAGINA = 5;
    const tbodyId = btn.dataset.heatmap;
    const total = parseInt(btn.dataset.total);
    let visible = parseInt(btn.dataset.visible);
    const containerId = tbodyId.replace('heatmap-tbody-', 'heatmap-btn-') + '-container';
    const container = document.getElementById(containerId);
    const tbody = document.getElementById(tbodyId);
    const filas = getHeatmapFilas(tbodyId);

    if (!tbody || !filas) return;

    visible = Math.min(visible + PAGINA, total);
    btn.dataset.visible = visible;
    setEstadoHeatmap(tbodyId, { visible });

    tbody.classList.remove('heatmap-tbody-animado');
    void tbody.offsetWidth;
    tbody.innerHTML = filas.slice(0, visible).join('');
    tbody.classList.add('heatmap-tbody-animado');

    if (visible >= total) btn.style.display = 'none';

    if (!container.querySelector('[data-ocultar]')) {
        container.appendChild(_crearBotonOcultar(tbodyId, btn, PAGINA));
    }
}
