// tabla de marcas + PE con más abandonos

function _renderTablaMarcas(marcas) {
    if (!marcas || marcas.length === 0) {
        return `
            <div style="margin-bottom:0;">
                <div class="seccion-titulo">Marcas</div>
                <div class="no-data">Sin información</div>
            </div>`;
    }

    const filas = marcas.map((m, idx) => {
        const rutaLogo = obtenerRutaLogoMarca(m.marca + ' x');
        const porcentaje = m.largaron > 0
            ? Math.round((m.finalizaron / m.largaron) * 100)
            : 0;
        const colorPct = porcentaje < 30 ? '#dc2626'
            : porcentaje <= 70           ? '#ea580c'
            :                              '#16a34a';
        const bgFila = idx % 2 === 0 ? '#f0f3f6' : '#ffffff';

        const badgesCategorias = m.victoriasPE > 0
            ? Object.entries(m.victoriasPorCategoria)
                .map(([cat, count]) => `
                    <span style="background:var(--color-azul-principal);color:var(--color-texto-claro);
                        border-radius:5px;padding:2px 7px;font-size:10px;font-weight:700;
                        letter-spacing:0.5px;white-space:nowrap;">
                        ${cat} ${count}
                    </span>`)
                .join('')
            : '';

        return `
            <tr style="background:${bgFila};">
                <td style="padding:12px 16px;text-align:center;">
                    <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
                        ${rutaLogo
                            ? `<img src="${rutaLogo}" alt="${m.marca}"
                                style="height:22px;object-fit:contain;"
                                onerror="this.style.display='none'">`
                            : ''}
                        <span style="font-size:14px;font-weight:700;color:var(--color-texto);">${m.marca}</span>
                    </div>
                </td>
                <td style="text-align:center;padding:12px 16px;">
                    <span style="font-family:'Orbitron',serif;font-size:17px;font-weight:600;color:var(--color-texto);">${m.largaron}</span>
                </td>
                <td style="text-align:center;padding:12px 16px;">
                    <span style="font-family:'Orbitron',serif;font-size:18px;font-weight:800;color:${colorPct};">
                        ${porcentaje}%
                    </span>
                    <div style="font-size:11px;color:var(--color-texto-suave);margin-top:2px;">
                        ${m.finalizaron} de ${m.largaron}
                    </div>
                </td>
                <td style="text-align:center;padding:12px 16px;">
                    <span style="font-family:'Orbitron',serif;font-size:18px;font-weight:800;color:var(--color-azul-principal);">
                        ${m.victoriasPE > 0 ? m.victoriasPE : '—'}
                    </span>
                </td>
                <td style="text-align:center;padding:12px 16px;">
                    ${m.victoriasPE > 0
                        ? `<div style="display:grid;grid-template-rows:repeat(2, auto);grid-auto-flow:column;gap:4px;justify-content:center;">
                            ${Object.entries(m.victoriasPorCategoria)
                                .map(([cat, count]) => `
                                    <span style="background:var(--color-azul-principal);color:var(--color-texto-claro);
                                        border-radius:5px;padding:2px 7px;font-size:10px;font-weight:700;
                                        letter-spacing:0.5px;white-space:nowrap;">
                                        ${count} en ${cat}
                                    </span>`)
                                .join('')}
                        </div>`
                        : '<span style="color:var(--color-texto-suave);">—</span>'}
                </td>
            </tr>`;
    }).join('');

    return `
        <div style="margin-bottom:0;">
            <div class="seccion-titulo">Marcas</div>
            <div style="background:#f8fafc;border:1.5px solid #d7dde5;border-radius:12px;
                overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,0.07);">
                <table style="width:100%;border-collapse:collapse;">
                    <thead>
                        <tr>
                            <th style="text-align:center;padding:12px 16px;">Marca</th>
                            <th style="text-align:center;padding:12px 16px;">Largaron</th>
                            <th style="text-align:center;padding:12px 16px;">Finalizaron sin DNF</th>
                            <th style="text-align:center;padding:12px 16px;">P.E Ganados</th>
                            <th style="text-align:center;padding:12px 16px;">En</th>
                        </tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
            </div>
        </div>`;
}

function _renderTramoConMasDNFs(tramo) {
    if (!tramo) {
        return `
            <div class="tarjeta-disputado">
                <div class="seccion-titulo">PE con más abandonos</div>
                <div class="no-data">Sin abandonos registrados</div>
            </div>`;
    }
    return `
        <div class="tarjeta-disputado">
            <div class="seccion-titulo">PE con más abandonos</div>
            <div class="disputado-header">
                <span class="disputado-pe" style="font-size:12px">PE ${tramo.pe}</span>
                <span class="disputado-nombre">| ${tramo.nombre}</span>
            </div>
            <div class="disputado-dif" style="color:#dc2626;">${tramo.dnfs}</div>
            <div class="disputado-dif-label">abandono${tramo.dnfs !== 1 ? 's' : ''} en este tramo</div>
            ${tramo.kms ? `
            <div class="disputado-tiempos" style="background:#fef2f2;color:#dc2626;">
                <span>${parseFloat(tramo.kms).toFixed(2)} km</span>
            </div>` : ''}
        </div>`;
}
