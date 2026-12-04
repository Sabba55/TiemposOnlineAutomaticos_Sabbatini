// radar, ataque, ritmo relativo

window.CalculosTelemetria = (function () {

    const { esDNF, tiempoASegundos, segundosATiempo } = window.UtilidadesTiempo;
    const { pilotosDeCat, ultimoPEConDatos, calcularPosicionesAcumuladas } = window.CalculosBase;
    const { calcularConsistenciaDePiloto } = window.CalculosRendimiento;
    const { calcularRemontadaPorPosicionDePiloto, calcularRemontadaPorTiempoDePiloto } = window.CalculosEvolucion;

    // ── Telemetría Visual (Radar Chart / Gráfico de Araña) ────────────────────
    function calcularTelemetriaPiloto(nombrePiloto, categoria, pilotos, tramos) {
        const poolCat = pilotosDeCat(categoria, pilotos, tramos);
        const piloto = poolCat.find(p => (p.Nombre || p.NOMBRE) === nombrePiloto);
        if (!piloto) return null;

        // 1. Ritmo de Carrera (Pace relativo al líder de categoría en cada PE sin DNF)
        let sumaRitmoRelativo = 0;
        let cantPEsRitmo = 0;
        tramos.forEach(t => {
            const col = `SS${t.PE}`;
            if (!piloto[col] || esDNF(piloto[col])) return;
            
            const segPropio = tiempoASegundos(piloto[col]);
            if (segPropio >= 999999) return;

            const tiemposPecat = poolCat
                .filter(p => p[col] && !esDNF(p[col]))
                .map(p => tiempoASegundos(p[col]))
                .filter(s => s < 999999);

            if (tiemposPecat.length === 0) return;
            const mejorSeg = Math.min(...tiemposPecat);

            // % de diferencia con el más rápido (0% = líder, a más % más lento)
            const difPct = mejorSeg > 0 ? ((segPropio - mejorSeg) / mejorSeg) * 100 : 0;
            sumaRitmoRelativo += difPct;
            cantPEsRitmo++;
        });

        // Mapeo: 0% de diferencia = 100 ptos; >=15% de diferencia = 0 ptos
        const ritmoPromedioPct = cantPEsRitmo > 0 ? (sumaRitmoRelativo / cantPEsRitmo) : 15;
        const ritmoPuntaje = Math.max(0, Math.min(100, Math.round(100 - (ritmoPromedioPct * 6.66))));

        // 2. Consistencia (basado en el Desvío Estándar / CV del piloto)
        const datosConsistencia = calcularConsistenciaDePiloto(nombrePiloto, categoria, pilotos, tramos);
        let consistenciaPuntaje = 50; // valor por defecto medio
        if (datosConsistencia && datosConsistencia.desvio) {
            const cv = parseFloat(datosConsistencia.desvio);
            // CV 0% = 100 ptos; CV >= 5% = 0 ptos
            consistenciaPuntaje = Math.max(0, Math.min(100, Math.round(100 - (cv * 20))));
        }

        // 3. Ataque (tramos repetidos): 70% cercanía al más rápido en la última pasada
        //    y 30% cuánto le recortó respecto de la primera
        const datosAtaque = calcularAtaquePiloto(nombrePiloto, categoria, pilotos, tramos);
        let ataquePuntaje = 50;
        if (datosAtaque) {
            const limitar = valor => Math.max(0, Math.min(100, valor));
            // Cercanía: a 0% = 100 ptos; a 15% o más = 0 ptos
            const cercania = limitar(100 - (datosAtaque.distanciaFinalPct * 6.66));
            // Recorte: sin cambios = 50 ptos; 3% o más = 100 ptos; -3% o menos = 0 ptos
            const recorte = limitar(50 + (datosAtaque.recortePct * 16.66));
            ataquePuntaje = Math.round(cercania * 0.7 + recorte * 0.3);
        }

        // 4. Eficiencia (Penalizaciones y % de DNFs)
        const penRaw = piloto.PENALIZACION || piloto.Penalizacion || '';
        const penSeg = tiempoASegundos(penRaw);
        const tienePenalizacion = penSeg > 0 && penSeg < 999999;

        let peTotales = 0;
        let peCompletados = 0;
        tramos.forEach(t => {
            const col = `SS${t.PE}`;
            if (piloto[col] && piloto[col].trim() !== '') {
                peTotales++;
                if (!esDNF(piloto[col])) peCompletados++;
            }
        });

        const pctCompletado = peTotales > 0 ? (peCompletados / peTotales) : 1;
        let eficienciaPuntaje = Math.round(pctCompletado * 100);
        if (tienePenalizacion) eficienciaPuntaje = Math.max(0, eficienciaPuntaje - 20);

        // 5. Capacidad de Remontada (Posiciones y tiempo recuperado)
        const remPos = calcularRemontadaPorPosicionDePiloto(nombrePiloto, categoria, pilotos, tramos);
        const remTie = calcularRemontadaPorTiempoDePiloto(nombrePiloto, categoria, pilotos, tramos);
        
        let gananciaPos = remPos ? remPos.ganancia : 0;
        let recorteSeg = remTie ? remTie.recorteSegundos : 0;

        // Base 50; +15 ptos por posición ganada y +5 ptos por cada 10s recortados
        let remontadaPuntaje = 50 + (gananciaPos * 15) + (recorteSeg / 2);
        remontadaPuntaje = Math.max(0, Math.min(100, Math.round(remontadaPuntaje)));

        return {
            ritmo: ritmoPuntaje,
            consistencia: consistenciaPuntaje,
            ataque: ataquePuntaje,
            eficiencia: eficienciaPuntaje,
            remontada: remontadaPuntaje
        };
    }

    // ── Métrica de "Ataque" (Evolución en Tramos Repetidos) ──────────────────

    function calcularAtaquePiloto(nombrePiloto, categoria, pilotos, tramos) {
        // Agrupar tramos repetidos por el mismo origen y destino (Desde -> Hasta)
        const gruposPorNombre = {};
        tramos.forEach(t => {
            const desde = (t.Desde || '').trim();
            const hasta = (t.Hasta || '').trim();
            if (!desde || !hasta) return;
            const clave = `${desde} - ${hasta}`;
            if (!gruposPorNombre[clave]) gruposPorNombre[clave] = [];
            gruposPorNombre[clave].push(t);
        });

        const poolCat = pilotosDeCat(categoria, pilotos, tramos);
        const piloto = poolCat.find(p => (p.Nombre || p.NOMBRE) === nombrePiloto);
        if (!piloto) return null;

        // % que le faltó para igualar al más rápido de la categoría en ese PE (0 = fue el más rápido)
        const distanciaAlMejor = (segundos, pe) => {
            const mejor = Math.min(...poolCat
                .map(p => p[`SS${pe}`])
                .filter(t => t && !esDNF(t))
                .map(t => tiempoASegundos(t))
                .filter(s => s < 999999));
            return ((segundos - mejor) / mejor) * 100;
        };

        const comparaciones = [];
        let sumaDistanciaFinal = 0;
        let sumaRecorte = 0;

        Object.entries(gruposPorNombre).forEach(([nombreBucle, pes]) => {
            if (pes.length < 2) return; // Se necesitan al menos 2 pasadas por el mismo tramo

            // Tomar la primera pasada y la última pasada del bucle
            const pe1 = pes[0];
            const pe2 = pes[pes.length - 1];

            const t1 = piloto[`SS${pe1.PE}`];
            const t2 = piloto[`SS${pe2.PE}`];

            if (!t1 || !t2 || esDNF(t1) || esDNF(t2)) return;

            const seg1 = tiempoASegundos(t1);
            const seg2 = tiempoASegundos(t2);

            if (seg1 >= 999999 || seg2 >= 999999) return;

            const difSeg = seg1 - seg2; // Si es > 0, mejoró (hizo menos tiempo en el 2° paso)
            const distanciaInicial = distanciaAlMejor(seg1, pe1.PE);
            const distanciaFinal = distanciaAlMejor(seg2, pe2.PE);

            sumaDistanciaFinal += distanciaFinal;
            sumaRecorte += distanciaInicial - distanciaFinal; // > 0: se acercó al más rápido

            comparaciones.push({
                nombreBucle,
                peInicial: pe1.PE,
                peFinal: pe2.PE,
                tiempoInicial: segundosATiempo(seg1, 2),
                tiempoFinal: segundosATiempo(seg2, 2),
                segInicial: seg1,
                segFinal: seg2,
                difSegundos: difSeg,
                mejoraPct: ((difSeg / seg1) * 100).toFixed(2),
                esMejora: difSeg > 0
            });
        });

        if (comparaciones.length === 0) return null;

        return {
            comparaciones,
            distanciaFinalPct: sumaDistanciaFinal / comparaciones.length,
            recortePct: sumaRecorte / comparaciones.length
        };
    }

    // ── Pace / Ritmo Relativo (seg/km vs. Líder) ─────────────────────────────

    function calcularRitmoRelativoPiloto(nombrePiloto, categoria, pilotos, tramos) {
        const poolCat = pilotosDeCat(categoria, pilotos, tramos);
        const piloto = poolCat.find(p => (p.Nombre || p.NOMBRE) === nombrePiloto);
        if (!piloto) return null;

        // Determinar el ganador de la clasificación general de la categoría
        // (posición 1 en el acumulado final, no el más rápido de cada PE individual)
        const ultimoPE = ultimoPEConDatos(categoria, pilotos, tramos);
        if (ultimoPE === 0) return null;

        const posicionesFinales = calcularPosicionesAcumuladas(categoria, ultimoPE, pilotos, tramos);
        const nombreGanador = Object.entries(posicionesFinales).find(([, pos]) => pos === 1)?.[0];
        const ganador = nombreGanador ? poolCat.find(p => (p.Nombre || p.NOMBRE) === nombreGanador) : null;
        if (!ganador) return null;

        const esElGanador = nombrePiloto === (ganador.Nombre || ganador.NOMBRE || '');

        let totalSegDiferencia = 0;
        let totalKmsAnalizados = 0;
        const desglosePorPE = [];

        tramos.forEach(t => {
            const pe = t.PE;
            const col = `SS${pe}`;
            const kms = t.KMS ? parseFloat(t.KMS) : null;
            const tPropio = piloto[col];
            const tGanador = ganador[col];

            if (!kms || isNaN(kms) || kms <= 0 || !tPropio || esDNF(tPropio) || !tGanador || esDNF(tGanador)) {
                return;
            }

            const segPropio = tiempoASegundos(tPropio);
            const segGanador = tiempoASegundos(tGanador);
            if (segPropio >= 999999 || segGanador >= 999999) return;

            const difSeg = segPropio - segGanador; // Diferencia en segundos respecto al ganador de la general
            const segPorKm = difSeg / kms;

            totalSegDiferencia += difSeg;
            totalKmsAnalizados += kms;

            desglosePorPE.push({
                pe,
                kms,
                tiempoPropio: segundosATiempo(segPropio, 2),
                tiempoLider: segundosATiempo(segGanador, 2),
                difSegundos: difSeg,
                segPorKm: segPorKm.toFixed(3),
                esLiderPE: difSeg === 0
            });
        });

        if (totalKmsAnalizados === 0) return null;

        const ritmoGlobalSegKm = totalSegDiferencia / totalKmsAnalizados;

        return {
            nombreGanador: ganador.Nombre || ganador.NOMBRE || '',
            esElGanador,
            ritmoGlobalSegKm: ritmoGlobalSegKm.toFixed(3),
            totalKmsAnalizados: totalKmsAnalizados.toFixed(2),
            totalSegDiferencia: totalSegDiferencia.toFixed(3),
            desglosePorPE
        };
    }

    // ── Mejor y peor tramo del piloto ─────────────────────────────────────────
    // Compara su tiempo en cada tramo con el más rápido de la categoría en ese mismo tramo.
    // Mejor y peor se eligen por porcentaje, así tramos cortos y largos se comparan parejo.
    function calcularMejorPeorTramoPiloto(nombrePiloto, categoria, pilotos, tramos) {
        const poolCat = pilotosDeCat(categoria, pilotos, tramos);
        const piloto = poolCat.find(p => (p.Nombre || p.NOMBRE) === nombrePiloto);
        if (!piloto) return null;

        const detalle = [];

        tramos.forEach(t => {
            const col = `SS${t.PE}`;
            const tiempo = piloto[col];
            if (!tiempo || tiempo.trim() === '' || esDNF(tiempo)) return;

            const segPropio = tiempoASegundos(tiempo);
            if (segPropio >= 999999) return;

            const tiemposTramo = poolCat
                .map(p => p[col])
                .filter(x => x && x.trim() !== '' && !esDNF(x))
                .map(x => tiempoASegundos(x))
                .filter(s => s < 999999)
                .sort((a, b) => a - b);

            if (tiemposTramo.length === 0) return;

            const segMejor = tiemposTramo[0];
            const difSegundos = segPropio - segMejor;

            detalle.push({
                pe: t.PE,
                nombre: t.Desde && t.Hasta ? `${t.Desde} - ${t.Hasta}` : `PE ${t.PE}`,
                kms: t.KMS ? parseFloat(t.KMS) : null,
                segPropio,
                segMejor,
                difSegundos,
                difPct: segMejor > 0 ? (difSegundos / segMejor) * 100 : 0,
                posicion: tiemposTramo.filter(s => s < segPropio).length + 1,
                totalPilotos: tiemposTramo.length
            });
        });

        // Con menos de 2 tramos no hay mejor ni peor para comparar
        if (detalle.length < 2) return null;

        const mejor = detalle.reduce((a, b) => (b.difPct < a.difPct ? b : a));
        const peor  = detalle.reduce((a, b) => (b.difPct > a.difPct ? b : a));

        // Si fue igual de rápido en todos, no hay un peor tramo que mostrar
        if (mejor.difPct === peor.difPct) return null;

        return { detalle, mejor, peor };
    }

    return {
        calcularTelemetriaPiloto,
        calcularAtaquePiloto,
        calcularRitmoRelativoPiloto,
        calcularMejorPeorTramoPiloto,
    };

})();