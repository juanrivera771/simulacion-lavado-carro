"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from "recharts";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [caudalText, setCaudalText] = useState<string>("");

  function calcularCaudal(volumenL: number, duracionMin: number) {
    if (!volumenL || !duracionMin) return null;
    return volumenL / duracionMin;
  }

  function calcularCaudalText(volumenL: number, duracionMin: number) {
    if (!volumenL || !duracionMin) return "";
    const lpm = volumenL / duracionMin;
    const m3h = (volumenL * 60) / (1000 * duracionMin);
    return `${lpm.toFixed(2)} L/min — ${m3h.toFixed(3)} m³/h`;
  }

  async function simular(e: any) {
    e.preventDefault();
    const form = new FormData(e.target);

    const volumen = Number(form.get("volumen"));
    const duracion = Number(form.get("duracion"));
    const temperatura = Number(form.get("temperatura"));
    const ph = Number(form.get("ph"));
    const solidos = Number(form.get("solidos"));
    const grasas = Number(form.get("grasas"));
    const aceites = Number(form.get("aceites"));
    const turbidez = Number(form.get("turbidez"));
    const conductividad = Number(form.get("conductividad"));

    const caudal = calcularCaudal(volumen, duracion);
    setCaudalText(calcularCaudalText(volumen, duracion));

    const body = {
      volumen,
      temperatura,
      ph,
      solidos,
      grasas,
      aceites,
      turbidez,
      conductividad,
      caudal: caudal ?? undefined,
    };

    const res = await fetch("/api/simular", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const result = await res.json();
    setData(result);
  }

  // ------------------ DATOS PARA GRAFICOS -------------------------

  const chartEntradaSalida =
    data?.entrada && data?.salida
      ? [
          { nombre: "pH", entrada: data.entrada.ph, salida: data.salida.ph },
          { nombre: "Sólidos", entrada: data.entrada.solidos, salida: data.salida.solidos },
          { nombre: "Grasas", entrada: data.entrada.grasas, salida: data.salida.grasas },
          { nombre: "Aceites", entrada: data.entrada.aceites, salida: data.salida.aceites },
          { nombre: "Turbidez", entrada: data.entrada.turbidez, salida: data.salida.turbidez },
        ]
      : [];

  const eficienciaChart = data?.eficiencia
    ? [
        { nombre: "Sólidos", eficiencia: data.eficiencia.solidos },
        { nombre: "Grasas", eficiencia: data.eficiencia.grasas },
        { nombre: "Aceites", eficiencia: data.eficiencia.aceites },
      ]
    : [];

  const variacionesChart =
    data?.entrada && data?.salida
      ? [
          {
            etapa: "Entrada",
            ph: data.entrada.ph,
            temperatura: data.entrada.temperatura,
          },
          {
            etapa: "Salida",
            ph: data.salida.ph,
            temperatura: data.salida.temperatura,
          },
        ]
      : [];

  const dqoChart = data?.dqo
    ? [
        { etapa: "Entrada", dqo: data.dqo.entrada },
        { etapa: "Salida", dqo: data.dqo.salida },
      ]
    : [];

  return (
    <div className="p-10 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Simulación Lavado de Carro</h1>

      {/* FORMULARIO */}
      <form
        onSubmit={simular}
        className="grid grid-cols-2 gap-4 mb-10 bg-white p-6 rounded-lg shadow"
      >
        <input className="border p-2 rounded" name="volumen" placeholder="Volumen (L)" required />
        <input className="border p-2 rounded" name="duracion" placeholder="Duración (min)" required />
        <input className="border p-2 rounded" name="temperatura" placeholder="Temperatura (°C)" required />
        <input className="border p-2 rounded" name="ph" placeholder="pH" required />
        <input className="border p-2 rounded" name="solidos" placeholder="Sólidos (mg/L)" required />
        <input className="border p-2 rounded" name="grasas" placeholder="Grasas (mg/L)" required />
        <input className="border p-2 rounded" name="aceites" placeholder="Aceites (mg/L)" required />
        <input className="border p-2 rounded" name="turbidez" placeholder="Turbidez (NTU)" required />
        <input
          className="border p-2 rounded col-span-2"
          name="conductividad"
          placeholder="Conductividad (µS/cm)"
          required
        />

        <div className="col-span-2 text-sm text-gray-600">
          Caudal: <strong>{caudalText || "— ingresa volumen y duración"}</strong>
        </div>

        <button className="col-span-2 bg-blue-600 text-white py-2 rounded font-semibold shadow">
          Ejecutar Simulación
        </button>
      </form>

      {/* RESULTADOS */}
      {data && (
        <div className="space-y-10">
          <h2 className="text-2xl font-semibold">Resultados del Proceso</h2>

          {/* TARJETAS EN GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* ENTRADA */}
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Entrada</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {Object.entries(data.entrada).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b py-1">
                    <span className="capitalize">{k}</span>
                    <span className="font-semibold">{Number(v as number).toFixed(2)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* TAMIZ */}
            <Card>
              <CardHeader>
                <CardTitle className="text-orange-600">Tamiz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {Object.entries(data.tamiz).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b py-1">
                    <span className="capitalize">{k}</span>
                    <span className="font-semibold">{Number(v as number).toFixed(2)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* SALIDA */}
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Salida</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {Object.entries(data.salida).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b py-1">
                    <span className="capitalize">{k}</span>
                    <span className="font-semibold">{Number(v as number).toFixed(2)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* DQO */}
            {data.dqo && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-purple-600">DQO</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between border-b py-1">
                    <span>Entrada</span>
                    <span className="font-semibold">{data.dqo.entrada.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-b py-1">
                    <span>Salida</span>
                    <span className="font-semibold">{data.dqo.salida.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* CAUDAL */}
            <Card>
              <CardHeader>
                <CardTitle className="text-cyan-600">Caudal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="flex justify-between border-b py-1">
                  <span>L/min</span>
                  <span className="font-semibold">{data.caudal.l_min.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-b py-1">
                  <span>m³/h</span>
                  <span className="font-semibold">{data.caudal.m3_h.toFixed(3)}</span>
                </div>
              </CardContent>
            </Card>

            {/* EFICIENCIAS */}
            <Card>
              <CardHeader>
                <CardTitle className="text-emerald-600">Eficiencias (%)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {Object.entries(data.eficiencia).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b py-1">
                    <span className="capitalize">{k}</span>
                    <span className="font-semibold">{(v as number).toFixed(2)}%</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* GRAFICOS */}
          <div>
            <h2 className="text-xl font-bold mb-3">Entrada vs Salida</h2>
            <BarChart width={600} height={300} data={chartEntradaSalida}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nombre" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="entrada" fill="#8884d8" />
              <Bar dataKey="salida" fill="#82ca9d" />
            </BarChart>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-3">Eficiencia (%)</h2>
            <BarChart width={600} height={300} data={eficienciaChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nombre" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="eficiencia" fill="#ff8042" />
            </BarChart>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-3">Variaciones pH / Temperatura</h2>
            <LineChart width={600} height={300} data={variacionesChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="etapa" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="ph" stroke="#8884d8" />
              <Line type="monotone" dataKey="temperatura" stroke="#ff0000" />
            </LineChart>
          </div>

          {data.dqo && (
            <div>
              <h2 className="text-xl font-bold mb-3">DQO Entrada vs Salida</h2>
              <BarChart width={600} height={300} data={dqoChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="etapa" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="dqo" fill="#0099ff" />
              </BarChart>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
