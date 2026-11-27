window.UtilidadesEstado = (function () {

    // ── Categoría activa ──────────────────────────────────────────────────────
    let _categoriaActiva = null;

    function getCategoriaActiva() {
        return _categoriaActiva;
    }

    function setCategoriaActiva(categoria) {
        _categoriaActiva = categoria;
        sessionStorage.setItem('categoriaActiva', categoria);
    }

    function getCategoriaGuardada() {
        return sessionStorage.getItem('categoriaActiva');
    }

    // ── Filtro de piloto (fila inferior de estadísticas) ────────────────────────
    let _pilotoFiltro = null;

    function getPilotoFiltro() {
        return _pilotoFiltro;
    }

    function setPilotoFiltro(nombre) {
        _pilotoFiltro = nombre || null;
    }

    // ── Piloto con el que se compara (cara a cara) ──────────────────────────────
    let _pilotoComparar = null;

    function getPilotoComparar() {
        return _pilotoComparar;
    }

    function setPilotoComparar(nombre) {
        _pilotoComparar = nombre || null;
    }

    // ── Heatmap ───────────────────────────────────────────────────────────────
    const _heatmapFilas = {};   // { tbodyId: string[] }
    const _estadoHeatmap = {};  // { tbodyId: { visible: number } }

    function getHeatmapFilas(tbodyId) {
        return _heatmapFilas[tbodyId] ?? null;
    }

    function setHeatmapFilas(tbodyId, filas) {
        _heatmapFilas[tbodyId] = filas;
    }

    function getEstadoHeatmap(tbodyId) {
        return _estadoHeatmap[tbodyId] ?? null;
    }

    function setEstadoHeatmap(tbodyId, estado) {
        _estadoHeatmap[tbodyId] = estado;
    }

    function deleteEstadoHeatmap(tbodyId) {
        delete _estadoHeatmap[tbodyId];
    }

    return {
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
    };

})();