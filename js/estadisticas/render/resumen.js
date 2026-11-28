// renderizarResumen / EstadisticasGenerales

// ── Render: resumen ───────────────────────────────────────────────────────────

function renderizarResumen(categoria, porcentajeSinDNF) {
    const totalInscriptos = calcularTotalInscriptos(categoria, datosPilotos, window.inscriptosData || []);
    const largaron        = calcularInscriptos(categoria, datosPilotos, datosTramos);
    const dnfs            = calcularDNFs(categoria, datosPilotos, datosTramos);

    const colorPorcentaje = !porcentajeSinDNF          ? '#16a34a'
        : porcentajeSinDNF.porcentaje < 30              ? '#dc2626'
        : porcentajeSinDNF.porcentaje <= 70              ? '#ea580c'
        :                                                  '#16a34a';

    const htmlPorcentaje = porcentajeSinDNF
        ? `<div class="tarjeta-resumen tarjeta-sin-dnf">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="tarjeta-valor" style="color:${colorPorcentaje};">${porcentajeSinDNF.porcentaje}%</div>
               <div class="tarjeta-label">${porcentajeSinDNF.sinDNF} de ${porcentajeSinDNF.total} vehículos completaron todos los PE</div>
           </div>`
        : `<div class="tarjeta-resumen">
               <div class="seccion-titulo">Finalizaron sin DNF</div>
               <div class="no-data">Sin información</div>
           </div>`;

    return `
        <div class="resumen-grid">
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Inscriptos</div>
                <div class="tarjeta-valor">${totalInscriptos}</div>
                <div class="tarjeta-label">anotados</div>
            </div>
            <div class="tarjeta-resumen">
                <div class="seccion-titulo">Largaron</div>
                <div class="tarjeta-valor">${largaron}</div>
                <div class="tarjeta-label">pilotos</div>
            </div>
            <div class="tarjeta-resumen tarjeta-dnf">
                <div class="seccion-titulo">Abandonos</div>
                <div class="tarjeta-valor">${dnfs}</div>
                <div class="tarjeta-label">abandonos registrados</div>
            </div>
            ${htmlPorcentaje}
        </div>`;
}