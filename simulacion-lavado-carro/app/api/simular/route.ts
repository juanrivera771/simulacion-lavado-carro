// /app/api/simular/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const datos = await req.json();

    const {
      volumen,
      duracion,
      temperatura,
      ph,
      solidos,
      grasas,
      aceites,
      turbidez,
      conductividad,
    } = datos;

    // ------------------------------
    // 1) Calcular caudal real L/min y m³/h
    // ------------------------------
    const caudalLmin = volumen && duracion ? volumen / duracion : 0;
    const caudal_m3h = volumen && duracion ? (volumen * 60) / (1000 * duracion) : 0;

    // ------------------------------
    // ETAPA 1: TAMIZ
    // ------------------------------
    const tamiz = {
      solidos: solidos * 0.60,     // 40% remoción
      grasas: grasas * 0.90,       // 10% remoción
      aceites: aceites * 0.95,     // 5% remoción
      turbidez: turbidez * 0.82,   // 18% remoción
      ph,
      temperatura,
      conductividad
    };

    // ------------------------------
    // ETAPA 2: SEPARADOR DE GRASAS
    // ------------------------------
    const salida = {
      solidos: tamiz.solidos * 0.30,    // remueve 70%
      grasas: tamiz.grasas * 0.28,      // remueve 72%
      aceites: tamiz.aceites * 0.40,    // remueve 60%
      turbidez: tamiz.turbidez * 0.50,  // remueve 50%
      ph: ph + 0.3,
      temperatura: temperatura - 2,
      conductividad: conductividad * 0.97
    };

    // ------------------------------
    // DQO
    // ------------------------------
    const dqoEntrada = solidos * 1.5 + grasas * 10 + aceites * 12;
    const dqoTamiz = tamiz.solidos * 1.5 + tamiz.grasas * 10 + tamiz.aceites * 12;
    const dqoSalida = salida.solidos * 1.5 + salida.grasas * 10 + salida.aceites * 12;

    // ------------------------------
    // Eficiencias
    // ------------------------------
    const eficiencia = {
      solidos: (1 - salida.solidos / solidos) * 100,
      grasas: (1 - salida.grasas / grasas) * 100,
      aceites: (1 - salida.aceites / aceites) * 100,
      turbidez: (1 - salida.turbidez / turbidez) * 100,
      dqo: (1 - dqoSalida / dqoEntrada) * 100
    };

    // ------------------------------
    // Respuesta final consistente con tu frontend
    // ------------------------------
    return NextResponse.json({
      entrada: {
        ph,
        temperatura,
        solidos,
        grasas,
        aceites,
        turbidez,
        conductividad,
      },
      tamiz,
      salida,
      dqo: {
        entrada: dqoEntrada,
        tamiz: dqoTamiz,
        salida: dqoSalida,
      },
      caudal: {
        l_min: caudalLmin,
        m3_h: caudal_m3h
      },
      eficiencia
    });

  } catch (error) {
    return NextResponse.json(
      { error: "Error en el cálculo", detalle: String(error) },
      { status: 500 }
    );
  }
}
