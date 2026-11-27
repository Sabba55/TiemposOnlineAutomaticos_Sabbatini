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