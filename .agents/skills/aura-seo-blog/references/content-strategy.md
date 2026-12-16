# Estrategia de contenidos

## La estructura: 4 clústeres y una página pilar por clúster

| Clúster | Pilar | Ejemplos de satélites |
|---|---|---|
| **Playas** | "Las mejores playas de Búzios" | Geribá, Ferradura, Ferradurinha, João Fernandes, Tartaruga, Azeda, playas para niños, playas sin olas, playas nudistas |
| **Paseos** | "Qué hacer en Búzios" | Paseo en barco, buggy, Arraial do Cabo, Cabo Frio, snorkel, atardecer en Porto da Barra |
| **Gastronomía** | "Dónde comer en Búzios" | Orla Bardot, Rua das Pedras, pescados, barato, con vista, desayuno, nightlife |
| **Planificación** | "Cómo planificar tu viaje a Búzios" | Cómo llegar, cuándo ir, cuántos días, presupuesto, con niños, sin auto, clima |

Reglas:

- Todo satélite enlaza al pilar y a un hermano. El pilar enlaza a todos los satélites.
- Un clúster crece hasta que el pilar esté maduro. No abras clúster nuevo antes.
- **Historias** (Brigitte Bardot, memoria del lugar) no son SEO puro: son marca y enlaces
  internos. 1 de cada 5 artículos.

## Cómo puntuar una oportunidad

Score = **demanda × intención × hueco × ajuste**

| Factor | 1 | 3 | 5 |
|---|---|---|---|
| Demanda | long tail sin volumen | tema estacional | "qué hacer en búzios" |
| Intención | navegacional | informacional | comercial/transaccional |
| Hueco | SERP saturada de OTAs con buen contenido | mixta | todos viejos o superficiales |
| Ajuste | forzado | tangencial | casa con hospedaje/paseos |

Prioridad 5 = demanda alta + hueco claro + ajuste directo al negocio. Guardalo en la cola
con `queue.mjs add ... --priority 5`.

## Calendario y estacionalidad de Búzios

| Cuándo publicar | Qué |
|---|---|
| **Abril–mayo** | Contenido de temporada baja y planeamiento ("Búzios en invierno", "cuándo ir") |
| **Junio–agosto** | Pre-temporada: "dónde dormir", "cuánto cuesta", reservas |
| **Septiembre–octubre** | Contenido de verano que debe estar indexado antes de diciembre |
| **Noviembre–enero** | Alto tráfico: no publiques temas nuevos grandes, mantené y actualizá |
| **Febrero–marzo** | Post-Carnaval: balances, "Búzios sin multitudes" |

Estacionalidad de la demanda en la región: picos en **diciembre–marzo** (verano y fiestas),
segundo pico en **julio** (vacaciones de invierno en Brasil y Argentina).

**Regla de oro**: indexá antes del pico. Un artículo publicado en diciembre compite con uno
con 8 meses de historial.

## Cadencia realista

- 1 artículo nuevo por semana con investigación completa > 3 superficiales.
- 1 actualización por semana de un post existente (mejor ROI que publicar).
- 1 auditoría (`audit.mjs`) por mes y una antes de cada temporada.

## Enlaces internos: el mapa

Cada vez que publiques:

1. El nuevo artículo enlaza a su pilar y a 1–2 satélites.
2. Editá el pilar (o el post más fuerte del clúster) para que enlace al nuevo. Sin esto, el
   artículo nace huérfano.
3. Revisá `audit.mjs`: "Sin enlaces internos" es la señal de que falta el paso 2.

## Qué NO hacer

- Abrir un clúster nuevo antes de tener el pilar.
- Dos artículos con la misma keyword ("mejores playas" y "playas imperdibles") — canibalizan.
- Publicar un listicle de 10 sin dato propio.
- Escribir sólo en español: el PT es donde están los brasileños que llegan sin agencia.
- Traducir el ES al PT con máquina: el PT-BR necesita su propio ángulo y keywords.

## Autonomía: cómo correr sin instrucciones

1. `queue.mjs next` → si hay tema, ese.
2. Si no hay cola: `audit.mjs` → el post con más problemas HIGH o el hueco de categoría más
   vacío define el próximo tema.
3. Investigá, escribí, validá, construí, y dejá el resumen con números.
4. Nunca publiques (`status: published` + build) sin que el humano lo apruebe; dejá el JSON
   listo con `status: draft` y el score del validador.
