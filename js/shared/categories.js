window.UtilidadesCategorias = (function () {
    function normalizarCategoria(categoria) {
        return String(categoria || '').trim().toUpperCase();
    }

    function obtenerPrioridadCategoria(categoria) {
        const cat = normalizarCategoria(categoria);

        if (cat === 'RC1' || cat === 'RALLY1') return 0;
        if (cat === 'RC2' || cat === 'RALLY2') return 1;
        if (cat === 'RCMR') return 2;
        if (cat === 'RC4') return 3;
        if (cat === 'RC3' || cat === 'JUNIOR') return 4;
        if (cat === 'RC5') return 5;

        return 6;
    }

    function ordenarCategorias(categorias) {
        return [...(categorias || [])].sort((a, b) => {
            const prioridadA = obtenerPrioridadCategoria(a);
            const prioridadB = obtenerPrioridadCategoria(b);

            if (prioridadA !== prioridadB) {
                return prioridadA - prioridadB;
            }

            return String(a || '').localeCompare(String(b || ''), 'es', { sensitivity: 'base' });
        });
    }

    // Mismos colores que usa inscriptos para cada categoría
    function obtenerColorCategoria(categoria) {
        const cat = normalizarCategoria(categoria);

        if (cat === 'RC1' || cat === 'RALLY1') return '#ffb366';
        if (cat === 'RC2' || cat === 'RALLY2') return '#fd5959';
        if (cat === 'RCMR') return '#f7f33a';
        if (cat === 'RC4') return '#7fb4ff';
        if (cat === 'RC3' || cat === 'JUNIOR') return '#ff70d4';
        if (cat === 'RC5') return '#7ef4fa';
        if (cat === 'A1' || cat === 'A' || cat === 'Gr.A') return '#d8d8d8';
        if (cat === 'N1') return '#63a7aa';
        if (cat === 'RC6') return '#75eaf0';

        // Categorías sin color propio: mismo criterio que inscriptos (verde o lila)
        const alternativos = ['#d1fdb3', '#ceb0fc'];
        const codigo = cat.split('').reduce((acumulado, letra) => acumulado + letra.charCodeAt(0), 0);
        return alternativos[codigo % alternativos.length];
    }

    return {
        normalizarCategoria,
        obtenerPrioridadCategoria,
        ordenarCategorias,
        obtenerColorCategoria,
    };
})();
