# Research playbook

Objetivo: salir de la investigación con **un hueco identificado**, no con "más o menos ya sé
de qué se trata". Si al terminar no podés decir en una frase qué tiene tu artículo que ninguno
de los 10 primeros tiene, seguí investigando.

## 1 · Leer la SERP como si fuera un documento

Para la keyword principal, mirá los 10 resultados y anotá:

| Qué mirar | Por qué importa |
|---|---|
| **Formato dominante** | Si 8 de 10 son listas numeradas, Google quiere una lista. Si son guías largas, quiere una guía. |
| **Quién publica** | OTAs (Booking, Civitatis), medios grandes, blogs personales, la prefeitura. Cada uno tiene un techo: las OTAs no dan experiencia, los blogs chicos no tienen datos. |
| **Fechas** | Contenido de 2019 posicionando en un tema con precios = oportunidad de frescura. |
| **Extensión** | Abrí 3 y contá palabras con `research.mjs`. Es el piso a superar, no la meta. |
| **Título y meta** | Qué ángulo prometen. Si todos prometen "las 10 mejores", prometé otra cosa. |
| **Features** | ¿Hay AI Overview? ¿Panel de lugares? ¿Preguntas frecuentes? Si hay FAQ en el SERP, el FAQPage schema tuyo compite ahí. |

## 2 · Encontrar el lenguaje real del usuario

Las guías escriben "actividades náuticas"; el viajero busca "paseo en barco en Búzios precio".
Fuentes de lenguaje auténtico:

- **WebSearch** con `site:reddit.com`, `site:tripadvisor.com`, `site:quora.com`.
- Comentarios de Google Maps de los lugares que mencionás (WebFetch de la ficha).
- Reseñas de Booking del hospedaje: miedo, fricción, sorpresa.
- Grupos de Facebook de "Búzios" / "Búzios RJ" (públicos).

De ahí salen los H2 verdaderos: "¿se puede ir sin auto?", "¿cuánto cuesta el paseo en barco?",
"¿qué playa no tiene olas?".

## 3 · Triangulación de datos

Nunca confíes en un solo sitio para un dato que el lector va a usar para decidir.

| Dato | Fuentes mínimas | Fuente preferida |
|---|---|---|
| Precio de excursión / entrada | 2 | Site oficial del operador + una agencia |
| Horario de un lugar | 2 | Google Maps + sitio/Instagram del local |
| Distancia / tiempo de viaje | 1 + mapa | Google Maps |
| Clima, viento, marea | 1 | INMET / tablas de marea de la Marinha |
| Historia, topónimos | 2 | Prefeitura, IBGE, Wikipedia (para orientarte, no para citar) |
| Evento o fecha | 2 | Prefeitura / organizador / prensa local |

Si dos fuentes se contradicen: date cuenta, elegí la más cercana a la fuente primaria, y si
importa para el lector, escribí la horquilla ("entre R$ 80 y R$ 120 según temporada").

**Los precios envejecen.** Siempre con año ("en 2026") o como rango.

## 4 · Analizar competidores con el script

```powershell
node .agents/skills/aura-seo-blog/scripts/research.mjs `
  --slug que-hacer-en-buzios-3-dias `
  --keyword "qué hacer en búzios" `
  --url https://competidor-1/... `
  --url https://competidor-2/... `
  --topic "Armação dos Búzios"
```

Qué devuelve y cómo leerlo:

- **Tabla SERP**: extensión, H2, FAQ, tablas, schema de cada competidor. Un competidor con
  66 H2 no tiene mejor contenido: tiene menú de navegación contado como headings. Nunca
  copies su número de H2.
- **Huecos**: heurísticas sobre lo que nadie cubre (presupuesto real, mejor época, errores
  típicos, tabla comparativa, FAQ schema). No son órdenes; si un hueco no aplica al tema,
  descartalo con criterio.
- **Conceptos repetidos**: lo que la SERP asume que el lector ya sabe. Si todos lo repiten,
  mencionalo en una línea y gastá el espacio en lo demás.

## 5 · Cerrar la investigación

Antes de escribir, tené:

- [ ] Keyword principal + 3–6 secundarias (en `keyword` y repartidas en H2).
- [ ] Intención confirmada (informational / commercial / transactional / navigational).
- [ ] Los H2 que va a tener el artículo (los del brief + el hueco propio).
- [ ] 3+ fuentes con URL y fecha de consulta.
- [ ] La frase que resume el diferencial: "este artículo sí dice ___".

## 6 · Cuando no hay hueco

Si después de esto el tema está saturado y no tenés ni datos propios ni experiencia local
que aportar, **decilo**. Mejor un tema nuevo que un artículo 11.º.

Alternativas: bajar a una long tail más específica ("playa de Geribá con niños"), cubrir otra
intención (comercial: "dónde dormir en Búzios por barrio"), o actualizar uno existente con
datos frescos en lugar de crear otro que compita con él.
