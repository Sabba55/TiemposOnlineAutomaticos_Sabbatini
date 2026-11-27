// ganadores por tramo, mayor ganador, marcas

window.CalculosGanadores = (function () {

    const { esDNF, tiempoASegundos, segundosATiempo } = window.UtilidadesTiempo;
    const { pilotosDeCat } = window.CalculosBase;

    // ── Ganadores por tramo ───────────────────────────────────────────────────

    function calcularGanadoresPorTramo(categoria, pilotos, tramos) {
        return tramos
            .map(tramo => {
                const pe = tramo.PE;
                const col = `SS${pe}`;
                const distancia = tramo.KMS ? parseFloat(tramo.KMS) : null;

                const ordenados = pilotosDeCat(categoria, pilotos, tramos)
                    .filter(p => p[col] && p[col].trim() !== '')
                    .map(p => ({
                        nombre: p.Nombre || p.NOMBRE || '',
                        tiempoSegundos: tiempoASegundos(p[col]),
                        esDNF: esDNF(p[col])
                    }))
                    .filter(p => !p.esDNF && p.tiempoSegundos < 999999)
                    .sort((a, b) => a.tiempoSegundos - b.tiempoSegundos);

                if (ordenados.length === 0) return null;

                const ganador = ordenados[0];
                const velocidad = distancia && !isNaN(distancia) && distancia > 0
                    ? (distancia / (ganador.tiempoSegundos / 3600)).toFixed(0)
                    : '-';

                return {
                    pe,
                    nombre: tramo.Desde && tramo.Hasta
                        ? `${tramo.Desde} - ${tramo.Hasta}`
                        : `PE ${pe}`,
                    ganador: ganador.nombre,
                    tiempo: segundosATiempo(ganador.tiempoSegundos, 2),
                    velocidad
                };
            })
            .filter(Boolean);
    }

    function calcularMayorGanador(ganadoresPorTramo) {
        const conteo = {};
        ganadoresPorTramo.forEach(({ ganador }) => {
            conteo[ganador] = (conteo[ganador] || 0) + 1;
        });

        const ordenados = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
        if (ordenados.length === 0) return null;

        const maxVictorias = ordenados[0][1];
        const todosDistintos = maxVictorias === 1 && ordenados.length > 1;
        const lideres = ordenados
            .filter(([, v]) => v === maxVictorias)
            .map(([nombre, victorias]) => ({ nombre, victorias }));

        return { lideres, todosDistintos };
    }

    function calcularMarcaMasGanadora(ganadoresPorTramo, categoria, pilotos, tramos) {
        const conteo = {};
        ganadoresPorTramo.forEach(({ ganador }) => {
            const piloto = pilotosDeCat(categoria, pilotos, tramos)
                .find(p => (p.Nombre || p.NOMBRE) === ganador);
            if (!piloto) return;

            const vehiculo = piloto.Vehiculo || piloto.VEHICULO || piloto.vehiculo || '';
            const marca = vehiculo.trim().split(' ')[0];
            if (!marca) return;

            conteo[marca] = (conteo[marca] || 0) + 1;
        });

        const ordenados = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
        if (ordenados.length === 0) return null;

        const maxVictorias = ordenados[0][1];
        const marcasLideres = ordenados
            .filter(([, v]) => v === maxVictorias)
            .map(([marca, victorias]) => ({ marca, victorias }));

        return { marcasLideres, todosDistintos: maxVictorias === 1 && ordenados.length > 1 };
    }

    return {
        calcularGanadoresPorTramo,
        calcularMayorGanador,
        calcularMarcaMasGanadora,
    };

})();