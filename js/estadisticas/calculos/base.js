// helpers: pilotosDeCat, posiciones acumuladas, _soloPiloto...

window.CalculosBase = (function () {

    const { esDNF, tiempoASegundos } = window.UtilidadesTiempo;
    const { obtenerPeorTiempo, calcularTiempoDNF } = window.UtilidadesDNF;
    const { ordenarCategorias } = window.UtilidadesCategorias;

    // ── Helpers internos ──────────────────────────────────────────────────────
    function pilotoParticipo(piloto, tramos) {
        return tramos.some(t => {
            const tiempo = piloto[`SS${t.PE}`];
            return tiempo && tiempo.trim() !== '';
        });
    }

    function pilotosDeCat(categoria, pilotos, tramos) {
        return pilotos.filter(p =>
            (p.Categoria || p.CATEGORIA) === categoria && pilotoParticipo(p, tramos)
        );
    }

    function pilotosParaSelector(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        const disputados = tramos.filter(t => Number(t.PE) <= ultimoPE);

        return pilotosDeCat(categoria, pilotos, tramos)
            .filter(p => !disputados.every(t => esDNF(p[`SS${t.PE}`])));
    }

    function ultimoPEConDatos(categoria, pilotos, tramos) {
        for (let i = tramos.length; i >= 1; i--) {
            const col = `SS${i}`;
            const hay = pilotosDeCat(categoria, pilotos, tramos)
                .some(p => p[col] && p[col].trim() !== '');
            if (hay) return i;
        }
        return 0;
    }

    function calcularTotalAcumulado(piloto, hastaPE, categoria, pilotos, tramos) {
        let total = 0;
        for (let i = 1; i <= hastaPE; i++) {
            const col = `SS${i}`;
            const tiempo = piloto[col];
            if (!tiempo || tiempo.trim() === '') return null;

            if (esDNF(tiempo)) {
                const grupo = pilotosDeCat(categoria, pilotos, tramos)
                    .filter(p => p[col])
                    .map(p => ({ tiempoSegundos: tiempoASegundos(p[col]), tieneDNF: esDNF(p[col]) }));
                total += calcularTiempoDNF(obtenerPeorTiempo(grupo));
            } else {
                const seg = tiempoASegundos(tiempo);
                if (seg >= 999999) return null;
                total += seg;
            }
        }
        return total;
    }

    function obtenerCategoriasConTiempos(pilotos, tramos) {
        const cats = new Set();
        pilotos.forEach(piloto => {
            const categoria = piloto.Categoria || piloto.CATEGORIA;
            if (!categoria) return;
            if (tramos.some(t => {
                const tiempo = piloto[`SS${t.PE}`];
                return tiempo && tiempo.trim() !== '';
            })) {
                cats.add(categoria);
            }
        });
        return ordenarCategorias([...cats]);
    }

    function hayTiemposRegistrados(pilotos, tramos) {
        return pilotos.some(piloto =>
            tramos.some(t => {
                const tiempo = piloto[`SS${t.PE}`];
                return tiempo && tiempo.trim() !== '';
            })
        );
    }

    // ── Posiciones acumuladas ─────────────────────────────────────────────────

    function calcularPosicionesAcumuladas(categoria, hastaPE, pilotos, tramos) {
        const ordenados = pilotosDeCat(categoria, pilotos, tramos)
            .map(piloto => {
                const total = calcularTotalAcumulado(piloto, hastaPE, categoria, pilotos, tramos);
                if (total === null) return null;

                const pen = tiempoASegundos(piloto.PENALIZACION || piloto.Penalizacion || '');
                const penSeg = pen < 999999 ? pen : 0;

                return {
                    nombre: piloto.Nombre || piloto.NOMBRE || '',
                    total: total + penSeg
                };
            })
            .filter(Boolean)
            .sort((a, b) => a.total - b.total);

        const posiciones = {};
        ordenados.forEach((p, i) => { posiciones[p.nombre] = i + 1; });
        return posiciones;
    }

    // ── Resumen ───────────────────────────────────────────────────────────────

    function calcularTotalInscriptos(categoria, pilotos, inscriptos = []) {
        const fuente = Array.isArray(inscriptos) && inscriptos.length > 0 ? inscriptos : pilotos;
        return fuente.filter(p => (p.Categoria || p.CATEGORIA) === categoria).length;
    }

    function calcularInscriptos(categoria, pilotos, tramos) {
        return pilotosDeCat(categoria, pilotos, tramos).length;
    }

    function calcularDNFs(categoria, pilotos, tramos) {
        return pilotosDeCat(categoria, pilotos, tramos).filter(piloto =>
            tramos.some(t => {
                const tiempo = piloto[`SS${t.PE}`];
                return tiempo && esDNF(tiempo);
            })
        ).length;
    }

    function calcularPorcentajeSinDNF(categoria, pilotos, tramos) {
        const lista = pilotosDeCat(categoria, pilotos, tramos);
        if (lista.length === 0) return null;

        const sinDNF = lista.filter(piloto =>
            !tramos.some(t => {
                const tiempo = piloto[`SS${t.PE}`];
                return tiempo && esDNF(tiempo);
            })
        ).length;

        return {
            porcentaje: Math.round((sinDNF / lista.length) * 100),
            sinDNF,
            total: lista.length
        };
    }

    return {
        pilotosDeCat,
        pilotosDeCat,
        pilotosParaSelector,
        ultimoPEConDatos,
        obtenerCategoriasConTiempos,
        hayTiemposRegistrados,
        calcularTotalAcumulado,
        calcularPosicionesAcumuladas,
        calcularPosicionesAcumuladas,
        calcularTotalInscriptos,
        calcularInscriptos,
        calcularDNFs,
        calcularPorcentajeSinDNF,
    };

})();