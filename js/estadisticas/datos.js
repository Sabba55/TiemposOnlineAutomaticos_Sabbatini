// analizarPilotosCSV, analizarTramosCSV, cargarDatos
// descarga, parsea y devuelve un objeto. Así datosPilotos y datosTramos siguen viviendo en estadisticas.js

window.UtilidadesDatos = (function () {

    const { URL_PILOTOS, URL_TRAMOS, URL_RALLY, URL_INSCRIPTOS } = window.ConfigEstadisticas;
    const { analizarCSV: analizarCSVBase, esValorSi, fusionarPilotosConInscriptos, normalizarFechasComparacion } = window.UtilidadesCSV;

    // ── Parseo ────────────────────────────────────────────────────────────────

    function analizarPilotosCSV(csv) {
        return analizarCSVBase(csv, {
            filtrarFila: fila => Boolean((fila.Nombre || fila.NOMBRE || fila.Piloto || fila.PILOTO) && esValorSi(fila.Online || fila.ONLINE))
        });
    }

    function analizarTramosCSV(csv) {
        return analizarCSVBase(csv, {
            filtrarFila: fila => {
                const pe = String(fila.PE || '').trim();
                const desde = String(fila.Desde || '').trim();
                const hasta = String(fila.Hasta || '').trim();
                const esShakedown = pe === '0' && /shakedown/i.test(desde) && (!hasta || /shakedown/i.test(hasta));

                return Boolean(pe && pe !== '' && !esShakedown);
            }
        });
    }

    // ── Descarga ──────────────────────────────────────────────────────────────

    async function descargarDatos() {
        const cacheBuster = `&t=${Date.now()}`;
        const [respRally, respPilotos, respTramos, respInscriptos] = await Promise.all([
            fetch(URL_RALLY + cacheBuster),
            fetch(URL_PILOTOS + cacheBuster),
            fetch(URL_TRAMOS  + cacheBuster),
            fetch(URL_INSCRIPTOS + cacheBuster)
        ]);

        const rallyData = analizarCSVBase(await respRally.text());
        const textoPilotos = await respPilotos.text();
        if (!textoPilotos.includes('RallyID')) throw new Error('Respuesta inválida del script de tiempos');
        const pilotosBase = analizarPilotosCSV(textoPilotos);
        const inscriptos = analizarCSVBase(await respInscriptos.text());
        const fechaRally = normalizarFechasComparacion(rallyData[0]?.Fecha || rallyData[0]?.FECHA || rallyData[0]?.fecha || '');

        return {
            pilotos: fusionarPilotosConInscriptos(pilotosBase, inscriptos, fechaRally),
            tramos: analizarTramosCSV(await respTramos.text()),
            inscriptos
        };
    }

    return { descargarDatos };

})();