// cara a cara: marcador, diferencia por PE, acumulado y radar de dos pilotos

window.CalculosComparacion = (function () {

    const { esDNF, tiempoASegundos } = window.UtilidadesTiempo;
    const { pilotosDeCat, ultimoPEConDatos, calcularTotalAcumulado } = window.CalculosBase;
    const { calcularConsistenciaDePiloto } = window.CalculosRendimiento;
    const { calcularTelemetriaPiloto, calcularAtaquePiloto } = window.CalculosTelemetria;

    // Evita restos de coma flotante (ej: 0.0000000001 en vez de 0)
    function _redondear(valor) {
        return Math.round(valor * 1000) / 1000;
    }

    // estado: 'ok' (terminó), 'dnf' (abandonó) o 'sin' (sin tiempo cargado)
    function _leerTiempo(piloto, pe) {
        const texto = (piloto[`SS${pe}`] || '').trim();
        if (!texto) return { estado: 'sin', segundos: null };
        if (esDNF(texto)) return { estado: 'dnf', segundos: null };

        const segundos = tiempoASegundos(texto);
        return segundos < 999999
            ? { estado: 'ok', segundos }
            : { estado: 'sin', segundos: null };
    }

    function _penalizacion(piloto) {
        const segundos = tiempoASegundos(piloto.PENALIZACION || piloto.Penalizacion || '');
        return segundos < 999999 ? segundos : 0;
    }

    // En toda la comparación: diferencia positiva = adelante A, negativa = adelante B
    function _calcularFilas(pilotoA, pilotoB, tramos, ultimoPE) {
        return tramos
            .filter(t => Number(t.PE) <= ultimoPE)
            .map(t => {
                const a = _leerTiempo(pilotoA, t.PE);
                const b = _leerTiempo(pilotoB, t.PE);
                const kms = parseFloat(t.KMS) > 0 ? parseFloat(t.KMS) : null;
                const comparable = a.estado === 'ok' && b.estado === 'ok';
                const diferencia = comparable ? _redondear(b.segundos - a.segundos) : null;

                return {
                    pe: t.PE,
                    nombre: t.Desde && t.Hasta ? `${t.Desde} - ${t.Hasta}` : `PE ${t.PE}`,
                    kms,
                    a,
                    b,
                    comparable,
                    diferencia,
                    segPorKm: comparable && kms ? diferencia / kms : null
                };
            });
    }

    // Solo cuentan los tramos que terminaron los dos
    function _calcularMarcador(filas) {
        const comparables = filas.filter(f => f.comparable);
        const conKms = comparables.filter(f => f.kms);
        const sumar = (lista, campo) => lista.reduce((total, f) => total + f[campo], 0);
        const kms = sumar(conKms, 'kms');

        return {
            victoriasA: comparables.filter(f => f.diferencia > 0).length,
            victoriasB: comparables.filter(f => f.diferencia < 0).length,
            empates: comparables.filter(f => f.diferencia === 0).length,
            tramosComparados: comparables.length,
            totalA: comparables.reduce((total, f) => total + f.a.segundos, 0),
            totalB: comparables.reduce((total, f) => total + f.b.segundos, 0),
            diferencia: _redondear(sumar(comparables, 'diferencia')),
            kms,
            segPorKm: kms > 0 ? sumar(conKms, 'diferencia') / kms : null
        };
    }

    // Diferencia acumulada sin penalizaciones. El DNF vale lo mismo que en la general.
    function _calcularAcumulado(pilotoA, pilotoB, categoria, pilotos, tramos, ultimoPE) {
        const puntos = [];

        for (let pe = 1; pe <= ultimoPE; pe++) {
            const totalA = calcularTotalAcumulado(pilotoA, pe, categoria, pilotos, tramos);
            const totalB = calcularTotalAcumulado(pilotoB, pe, categoria, pilotos, tramos);
            if (totalA === null || totalB === null) break;

            puntos.push({
                pe,
                diferencia: _redondear(totalB - totalA),
                dnfA: esDNF(pilotoA[`SS${pe}`]),
                dnfB: esDNF(pilotoB[`SS${pe}`])
            });
        }

        return puntos;
    }

    // Puntajes del radar. null = sin datos suficientes (no se usa el valor por defecto)
    function _calcularRadar(nombre, categoria, pilotos, tramos, filas, lado, ultimoPE) {
        const puntajes = calcularTelemetriaPiloto(nombre, categoria, pilotos, tramos);
        if (!puntajes) return null;

        if (!filas.some(f => f[lado].estado === 'ok')) puntajes.ritmo = null;
        if (!calcularConsistenciaDePiloto(nombre, categoria, pilotos, tramos)) puntajes.consistencia = null;
        if (!calcularAtaquePiloto(nombre, categoria, pilotos, tramos)) puntajes.ataque = null;
        if (ultimoPE < 2) puntajes.remontada = null;

        return puntajes;
    }

    function calcularCaraACara(nombreA, nombreB, categoria, pilotos, tramos) {
        const lista = pilotosDeCat(categoria, pilotos, tramos);
        const buscar = nombre => lista.find(p => (p.Nombre || p.NOMBRE) === nombre);
        const pilotoA = buscar(nombreA);
        const pilotoB = buscar(nombreB);
        if (!pilotoA || !pilotoB || nombreA === nombreB) return null;

        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        const filas = _calcularFilas(pilotoA, pilotoB, tramos, ultimoPE);

        return {
            nombreA,
            nombreB,
            filas,
            marcador: _calcularMarcador(filas),
            penalizacionA: _penalizacion(pilotoA),
            penalizacionB: _penalizacion(pilotoB),
            acumulado: _calcularAcumulado(pilotoA, pilotoB, categoria, pilotos, tramos, ultimoPE),
            radarA: _calcularRadar(nombreA, categoria, pilotos, tramos, filas, 'a', ultimoPE),
            radarB: _calcularRadar(nombreB, categoria, pilotos, tramos, filas, 'b', ultimoPE)
        };
    }

    return { calcularCaraACara };

})();