// velocidad, consistencia, tramo más disputado/rápido

window.CalculosRendimiento = (function () {

    const { esDNF, tiempoASegundos, segundosATiempo } = window.UtilidadesTiempo;
    const { pilotosDeCat } = window.CalculosBase;

    // ── Velocidad máxima ──────────────────────────────────────────────────────

    function calcularVelocidadMaxima(categoria, pilotos, tramos) {
        let maxVelocidad = 0;
        let resultado = null;

        tramos.forEach(tramo => {
            const pe = tramo.PE;
            const col = `SS${pe}`;
            const distancia = tramo.KMS ? parseFloat(tramo.KMS) : null;
            if (!distancia || isNaN(distancia) || distancia <= 0) return;

            pilotosDeCat(categoria, pilotos, tramos)
                .filter(p => p[col] && !esDNF(p[col]))
                .forEach(piloto => {
                    const seg = tiempoASegundos(piloto[col]);
                    if (seg >= 999999) return;

                    const velocidad = distancia / (seg / 3600);
                    if (velocidad > maxVelocidad) {
                        maxVelocidad = velocidad;
                        resultado = {
                            velocidad: velocidad.toFixed(0),
                            piloto: piloto.Nombre || piloto.NOMBRE || '',
                            pe: `PE ${pe}`,
                            kms: tramo.KMS,
                            tiempo: segundosATiempo(seg, 2)
                        };
                    }
                });
        });

        return resultado;
    }

    // ── Variantes filtradas por piloto ────────────────────────────────────────
    // Reutilizan las funciones de campo completo pasándoles un pool de un solo
    // piloto: como esas funciones ya buscan "el mejor dentro del pool", con un
    // pool de 1 devuelven directamente los datos propios de ese piloto.

    function _soloPiloto(nombrePiloto, pilotos) {
        return pilotos.filter(p => (p.Nombre || p.NOMBRE) === nombrePiloto);
    }

    function calcularVelocidadMaximaDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        return calcularVelocidadMaxima(categoria, _soloPiloto(nombrePiloto, pilotos), tramos);
    }

    function calcularConsistenciaDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        return calcularPilotoMasConsistente(categoria, _soloPiloto(nombrePiloto, pilotos), tramos, false);
    }

    // ── Tramo más disputado ───────────────────────────────────────────────────

    function calcularTramoMasDisputado(categoria, pilotos, tramos) {
        let menorDif = Infinity;
        let resultado = null;

        tramos.forEach(tramo => {
            const pe = tramo.PE;
            const col = `SS${pe}`;

            const ordenados = pilotosDeCat(categoria, pilotos, tramos)
                .filter(p => p[col] && p[col].trim() !== '' && !esDNF(p[col]))
                .map(p => ({
                    nombre: p.Nombre || p.NOMBRE || '',
                    seg: tiempoASegundos(p[col])
                }))
                .filter(p => p.seg < 999999)
                .sort((a, b) => a.seg - b.seg);

            if (ordenados.length < 2) return;

            const dif = ordenados[1].seg - ordenados[0].seg;
            if (dif < menorDif) {
                menorDif = dif;
                resultado = {
                    pe,
                    kms: tramo.KMS || null,
                    nombre: tramo.Desde && tramo.Hasta
                        ? `${tramo.Desde} - ${tramo.Hasta}`
                        : `PE ${pe}`,
                    difSegundos: dif,
                    tiempo1: segundosATiempo(ordenados[0].seg, 3),
                    tiempo2: segundosATiempo(ordenados[1].seg, 3),
                    piloto1: ordenados[0].nombre,
                    piloto2: ordenados[1].nombre
                };
            }
        });

        return resultado;
    }

    function calcularTramoMasDisputadoDePiloto(nombrePiloto, categoria, pilotos, tramos) {
        let menorDif = Infinity;
        let resultado = null;

        tramos.forEach(tramo => {
            const pe = tramo.PE;
            const col = `SS${pe}`;

            const ordenados = pilotosDeCat(categoria, pilotos, tramos)
                .filter(p => p[col] && p[col].trim() !== '' && !esDNF(p[col]))
                .map(p => ({
                    nombre: p.Nombre || p.NOMBRE || '',
                    seg: tiempoASegundos(p[col])
                }))
                .filter(p => p.seg < 999999)
                .sort((a, b) => a.seg - b.seg);

            if (ordenados.length < 2) return;

            const idxPropio = ordenados.findIndex(p => p.nombre === nombrePiloto);
            if (idxPropio <= 0) return; // no participó en el tramo, o fue el ganador (dif. 0 no aporta)

            const ganador = ordenados[0];
            const propio = ordenados[idxPropio];
            const dif = propio.seg - ganador.seg;

            if (dif < menorDif) {
                menorDif = dif;
                resultado = {
                    pe,
                    kms: tramo.KMS || null,
                    nombre: tramo.Desde && tramo.Hasta
                        ? `${tramo.Desde} - ${tramo.Hasta}`
                        : `PE ${pe}`,
                    difSegundos: dif,
                    tiempo1: segundosATiempo(ganador.seg, 3),
                    tiempo2: segundosATiempo(propio.seg, 3),
                    piloto1: ganador.nombre,
                    piloto2: propio.nombre,
                    posicionPropio: idxPropio + 1
                };
            }
        });

        return resultado;
    }

    // ── Piloto más consistente ────────────────────────────────────────────────

    // Un piloto con uno o más DNF en cualquier tramo queda fuera del ranking
    // de "más consistente" (un abandono deja menos datos y lo favorecería).
    function _tieneDNF(piloto, tramos) {
        return tramos.some(t => {
            const tiempo = piloto[`SS${t.PE}`];
            return tiempo && tiempo.trim() !== '' && esDNF(tiempo);
        });
    }

    function calcularPilotoMasConsistente(categoria, pilotos, tramos, ignorarDNF = true) {
        const gruposPorNombre = {};
        tramos.forEach(tramo => {
            const desde = (tramo.Desde || '').trim();
            const hasta  = (tramo.Hasta  || '').trim();
            if (!desde || !hasta) return;
            const clave = `${desde} - ${hasta}`;
            if (!gruposPorNombre[clave]) gruposPorNombre[clave] = [];
            gruposPorNombre[clave].push(tramo.PE);
        });

        const gruposRepetidos = Object.entries(gruposPorNombre)
            .filter(([, pes]) => pes.length >= 2);

        if (gruposRepetidos.length === 0) return null;

        const candidatos = pilotosDeCat(categoria, pilotos, tramos)
            .filter(piloto => !ignorarDNF || !_tieneDNF(piloto, tramos))
            .map(piloto => {
                const cvsPorGrupo = [];

                gruposRepetidos.forEach(([, pes]) => {
                    const tiemposDelGrupo = pes
                        .map(pe => {
                            const tiempo = piloto[`SS${pe}`];
                            if (!tiempo || tiempo.trim() === '' || esDNF(tiempo)) return null;
                            const seg = tiempoASegundos(tiempo);
                            return seg < 999999 ? seg : null;
                        })
                        .filter(Boolean);

                    if (tiemposDelGrupo.length < 2) return;

                    const promedio = tiemposDelGrupo.reduce((a, b) => a + b, 0) / tiemposDelGrupo.length;
                    const varianza = tiemposDelGrupo.reduce((s, t) => s + Math.pow(t - promedio, 2), 0) / tiemposDelGrupo.length;
                    const cv = promedio > 0 ? (Math.sqrt(varianza) / promedio) * 100 : 0;
                    cvsPorGrupo.push(cv);
                });

                if (cvsPorGrupo.length === 0) return null;

                return {
                    nombre: piloto.Nombre || piloto.NOMBRE || '',
                    cv: cvsPorGrupo.reduce((a, b) => a + b, 0) / cvsPorGrupo.length
                };
            })
            .filter(Boolean)
            .sort((a, b) => a.cv - b.cv);

        if (candidatos.length === 0) return null;

        return {
            nombre: candidatos[0].nombre,
            desvio: candidatos[0].cv.toFixed(2)
        };
    }

    return {
        calcularVelocidadMaxima,
        calcularVelocidadMaximaDePiloto,
        calcularConsistenciaDePiloto,
        calcularTramoMasDisputado,
        calcularTramoMasDisputadoDePiloto,
        calcularPilotoMasConsistente,
        _tieneDNF,
    };

})();