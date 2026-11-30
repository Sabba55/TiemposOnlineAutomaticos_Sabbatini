// remontadas, posiciones perdidas, top 5, heatmap

window.CalculosEvolucion = (function () {

    const { esDNF, tiempoASegundos } = window.UtilidadesTiempo;
    const { obtenerPeorTiempo, calcularTiempoDNF } = window.UtilidadesDNF;
    const { pilotosDeCat, ultimoPEConDatos, calcularPosicionesAcumuladas } = window.CalculosBase;

    // ── Remontadas ────────────────────────────────────────────────────────────

    function _tiemposAcumuladosPorPE(hastaPE, categoria, pilotos, tramos) {
        const mapa = {};
        pilotosDeCat(categoria, pilotos, tramos).forEach(piloto => {
            let total = 0;
            for (let i = 1; i <= hastaPE; i++) {
                const col = `SS${i}`;
                const t = piloto[col];
                if (!t || t.trim() === '') return;
                if (esDNF(t)) {
                    const grupo = pilotosDeCat(categoria, pilotos, tramos)
                        .filter(p => p[col])
                        .map(p => ({ tiempoSegundos: tiempoASegundos(p[col]), tieneDNF: esDNF(p[col]) }));
                    total += calcularTiempoDNF(obtenerPeorTiempo(grupo));
                } else {
                    const seg = tiempoASegundos(t);
                    if (seg >= 999999) return;
                    total += seg;
                }
            }
            const pen = tiempoASegundos(piloto.PENALIZACION || piloto.Penalizacion || '');
            mapa[piloto.Nombre || piloto.NOMBRE || ''] = total + (pen < 999999 ? pen : 0);
        });
        return mapa;
    }

    function calcularRemontadaPorTiempo(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const tiemposPorPE = Array.from({ length: ultimoPE }, (_, i) =>
            _tiemposAcumuladosPorPE(i + 1, categoria, pilotos, tramos)
        );

        const tiemposFinal = tiemposPorPE[ultimoPE - 1];
        const liderFinal = Math.min(...Object.values(tiemposFinal));

        let mejorRemontada = null;
        let mejorRecorte = -Infinity;

        Object.entries(tiemposFinal).forEach(([nombre, tiempoFinal]) => {
            const difFinal = tiempoFinal - liderFinal;

            let peorDif = -Infinity;
            let peorPE = null;

            for (let pe = 1; pe < ultimoPE; pe++) {
                const mapa = tiemposPorPE[pe - 1];
                const propio = mapa[nombre];
                if (propio === undefined) continue;
                const lider = Math.min(...Object.values(mapa));
                const dif = propio - lider;
                if (dif > peorDif) { peorDif = dif; peorPE = pe; }
            }

            if (peorPE === null) return;
            const recorte = peorDif - difFinal;
            if (recorte > mejorRecorte) {
                mejorRecorte = recorte;
                mejorRemontada = { nombre, peorDifSegundos: peorDif, difFinalSegundos: difFinal, recorteSegundos: recorte, desdePE: peorPE };
            }
        });

        return mejorRemontada?.recorteSegundos > 0 ? mejorRemontada : null;
    }

    function calcularRemontadaPorTiempoDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const tiemposPorPE = Array.from({ length: ultimoPE }, (_, i) =>
            _tiemposAcumuladosPorPE(i + 1, categoria, pilotos, tramos)
        );

        const tiemposFinal = tiemposPorPE[ultimoPE - 1];
        if (tiemposFinal[nombrePiloto] === undefined) return null;

        const liderFinal = Math.min(...Object.values(tiemposFinal));
        const difFinal = tiemposFinal[nombrePiloto] - liderFinal;

        let peorDif = -Infinity;
        let peorPE = null;

        for (let pe = 1; pe < ultimoPE; pe++) {
            const mapa = tiemposPorPE[pe - 1];
            const propio = mapa[nombrePiloto];
            if (propio === undefined) continue;
            const lider = Math.min(...Object.values(mapa));
            const dif = propio - lider;
            if (dif > peorDif) { peorDif = dif; peorPE = pe; }
        }

        if (peorPE === null) return null;
        const recorte = peorDif - difFinal;

        return { nombre: nombrePiloto, peorDifSegundos: peorDif, difFinalSegundos: difFinal, recorteSegundos: recorte, desdePE: peorPE };
    }

    function calcularRemontadaPorPosicion(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const snapshots = Array.from({ length: ultimoPE }, (_, i) =>
            calcularPosicionesAcumuladas(categoria, i + 1, pilotos, tramos)
        );
        const posicionesFinal = snapshots[ultimoPE - 1];

        let mejorRemontada = null;
        let mejorGanancia = -Infinity;

        Object.keys(posicionesFinal).forEach(nombre => {
            const posFin = posicionesFinal[nombre];
            let peorPos = -Infinity;
            let peorPE = null;

            for (let pe = 1; pe < ultimoPE; pe++) {
                const pos = snapshots[pe - 1][nombre];
                if (!pos) continue;
                if (pos > peorPos) { peorPos = pos; peorPE = pe; }
            }

            if (peorPE === null || peorPos <= posFin) return;
            const ganancia = peorPos - posFin;
            if (ganancia > mejorGanancia) {
                mejorGanancia = ganancia;
                mejorRemontada = { nombre, posInicio: peorPos, posFin, ganancia, desdePE: peorPE };
            }
        });

        return mejorRemontada;
    }

    function calcularRemontadaPorPosicionDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const snapshots = Array.from({ length: ultimoPE }, (_, i) =>
            calcularPosicionesAcumuladas(categoria, i + 1, pilotos, tramos)
        );
        const posicionesFinal = snapshots[ultimoPE - 1];
        const posFin = posicionesFinal[nombrePiloto];
        if (!posFin) return null;

        let peorPos = -Infinity;
        let peorPE = null;

        for (let pe = 1; pe < ultimoPE; pe++) {
            const pos = snapshots[pe - 1][nombrePiloto];
            if (!pos) continue;
            if (pos > peorPos) { peorPos = pos; peorPE = pe; }
        }

        if (peorPE === null) return null;
        const ganancia = peorPos - posFin;

        return { nombre: nombrePiloto, posInicio: peorPos, posFin, ganancia, desdePE: peorPE };
    }

    function calcularPilotoMasPosicionesPerdidas(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const snapshots = Array.from({ length: ultimoPE }, (_, i) =>
            calcularPosicionesAcumuladas(categoria, i + 1, pilotos, tramos)
        );
        const posicionesFinal = snapshots[ultimoPE - 1];

        let peorCaso = null;
        let mayorPerdida = -Infinity;

        Object.keys(posicionesFinal).forEach(nombre => {
            const posFin = posicionesFinal[nombre];
            let mejorPos = Infinity;
            let mejorPE = null;

            for (let pe = 1; pe < ultimoPE; pe++) {
                const pos = snapshots[pe - 1][nombre];
                if (!pos) continue;
                if (pos < mejorPos) { mejorPos = pos; mejorPE = pe; }
            }

            if (mejorPE === null || mejorPos >= posFin) return;
            const perdida = posFin - mejorPos;
            if (perdida > mayorPerdida) {
                mayorPerdida = perdida;
                peorCaso = { nombre, posMejor: mejorPos, posFin, perdida, desdePE: mejorPE };
            }
        });

        return peorCaso;
    }

    function calcularPosicionesPerdidasDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE < 2) return null;

        const snapshots = Array.from({ length: ultimoPE }, (_, i) =>
            calcularPosicionesAcumuladas(categoria, i + 1, pilotos, tramos)
        );
        const posicionesFinal = snapshots[ultimoPE - 1];
        const posFin = posicionesFinal[nombrePiloto];
        if (!posFin) return null;

        let mejorPos = Infinity;
        let mejorPE = null;

        for (let pe = 1; pe < ultimoPE; pe++) {
            const pos = snapshots[pe - 1][nombrePiloto];
            if (!pos) continue;
            if (pos < mejorPos) { mejorPos = pos; mejorPE = pe; }
        }

        if (mejorPE === null) return null;
        const perdida = posFin - mejorPos;

        return { nombre: nombrePiloto, posMejor: mejorPos, posFin, perdida, desdePE: mejorPE };
    }

    // ── Evolución Top 5 ───────────────────────────────────────────────────────

    function calcularEvolucionTop5(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE === 0) return null;

        const snapshots = Array.from({ length: ultimoPE }, (_, i) =>
            calcularPosicionesAcumuladas(categoria, i + 1, pilotos, tramos)
        );

        const pilotosEnTop5 = new Set();
        snapshots.forEach(snap => {
            Object.entries(snap)
                .filter(([, pos]) => pos <= 5)
                .forEach(([nombre]) => pilotosEnTop5.add(nombre));
        });

        if (pilotosEnTop5.size === 0) return null;

        const series = [...pilotosEnTop5].map(nombre => {
            const puntos = [];
            for (let pe = 1; pe <= ultimoPE; pe++) {
                const pos = snapshots[pe - 1][nombre];
                if (pos !== undefined && pos <= 5) puntos.push({ pe, pos });
            }
            const posFinal = snapshots[ultimoPE - 1][nombre] ?? null;
            // Posición en cada PE (null = sin posición todavía), también fuera del top 5
            const posiciones = snapshots.map(snap => snap[nombre] ?? null);
            const enTopFinal = posFinal !== null && posFinal <= 5;
            return { nombre, puntos, posFinal, posiciones, enTopFinal };
        });

        series.sort((a, b) => (a.posFinal ?? 999) - (b.posFinal ?? 999));

        return { series, totalPEs: ultimoPE };
    }

    // ── Heatmap ───────────────────────────────────────────────────────────────

    function calcularDatosHeatmap(categoria, pilotos, tramos) {
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE === 0) return null;

        const listaPilotos = pilotosDeCat(categoria, pilotos, tramos);
        if (listaPilotos.length === 0) return null;

        const posicionesFinales = calcularPosicionesAcumuladas(categoria, ultimoPE, pilotos, tramos);

        const pilotosOrdenados = Object.entries(posicionesFinales)
            .sort((a, b) => a[1] - b[1])
            .map(([nombre]) => listaPilotos.find(p => (p.Nombre || p.NOMBRE) === nombre))
            .filter(Boolean);

        const ganadorFinal = pilotosOrdenados[0];
        if (!ganadorFinal) return null;

        return { pilotosOrdenados, ganadorFinal, posicionesFinales, ultimoPE };
    }

    return {
        calcularRemontadaPorTiempo,
        calcularRemontadaPorTiempoDePiloto,
        calcularRemontadaPorPosicion,
        calcularRemontadaPorPosicionDePiloto,
        calcularPilotoMasPosicionesPerdidas,
        calcularPosicionesPerdidasDePiloto,
        calcularEvolucionTop5,
        calcularDatosHeatmap,
    };

})();