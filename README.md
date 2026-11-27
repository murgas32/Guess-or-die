# Guess or Die

Juego de mesa por turnos de terror psicológico y supervivencia con trivia bilingüe, desarrollado en HTML5, CSS 3D puro y Vanilla JavaScript (sin librerías).

## Sinopsis
Los jugadores se encuentran en una misteriosa sala oscura iluminada únicamente por una lámpara sobre la mesa. Para escapar deben recorrer un tablero maldito de 50 casillas. Una sola respuesta incorrecta sin protección sobrenatural te devolverá al punto de partida.

## Características
- **Entorno 3D sin librerías externas:** habitación completa en CSS 3D con perspectiva, iluminación, chimenea, ventana con luz de luna y cámara en primera persona que levanta la mirada en cada encuentro.
- **Tablero en espiral de 50 casillas** con la distribución de casillas barajada en cada partida (28 de pregunta, 9 de beneficio y 9 de castigo, más la salida, la meta y dos casillas de LIMBO; los beneficios y castigos se reparten por igual en cada tercio del tablero), por lo que cada juego es distinto.
- **Dificultad progresiva:** el tablero se divide en tres tramos (casillas 1-16, 17-33 y 34-49). Cuanto más avanza el peón, más difíciles son las preguntas. Cada nivel tiene su propio mazo barajado, así que no se repite una pregunta hasta agotar ese nivel.
- **Sistema de 3 vidas y modo espectador:** cada jugador tiene 3 vidas (velas en el HUD). Al acumular 3 fallas muere, su peón desaparece y sigue en la partida como espectador. Si todos mueren, gana la oscuridad; en multijugador, el último superviviente gana.
- **LIMBO:** hay dos casillas de LIMBO fijas (casillas 25 y 41). Allí te espera una pregunta de nivel difícil de vida o muerte: un acierto te salva; un fallo o quedarte sin tiempo (sin protección) te mata al instante.
- **Screamer al fallar:** si respondes mal sin protección, un screamer visual azota la pantalla y el peón vuelve a la salida.
- **Flujo ágil:** al acertar, el turno pasa directamente al siguiente jugador sin pantallas intermedias.
- **Temporizador de vela:** cuenta regresiva de 15 s, 20 s, 30 s o sin límite. Si la vela se extingue antes de responder, cuenta como fallo.
- **1 a 4 jugadores** con nombres personalizados y un peón de color para cada uno.
- **Español / English:** el idioma de las preguntas y de la interfaz se puede cambiar, y un botón permite ver la traducción de cada pregunta en cualquier momento.
- **Banco de preguntas:** 149 preguntas bilingües en 4 categorías (Deportes, Historia, Matemáticas y Geografía) y 3 niveles de dificultad.
- **Modo de calidad (alta / baja):** optimizado para correr fluido en cualquier equipo mediante texture baking y un modo simplificado.

## Casillas especiales
- **Pregunta (?):** pregunta del mazo según tu tramo del tablero.
- **Beneficio (+):** se elige uno al azar.
  - *Escudo Espectral:* perdona tu siguiente error o tiempo agotado.
  - *Paso Veloz:* avanzas 2 casillas.
  - *Susurro Protector:* la siguiente casilla de pregunta que pises guarda silencio.
  - *Tirada Espectral:* lanzas el dado otra vez en el mismo turno.
  - *Susurro de Sabiduría:* en tu próxima pregunta se descartan dos opciones incorrectas.
  - *Ancla Espectral:* si fallas en tu próxima pregunta, solo retrocedes hasta esa casilla.
- **Castigo (†):** se elige uno al azar.
  - *Retroceso Espectral:* retrocedes 2 casillas.
  - *Parálisis del Miedo:* pierdes tu siguiente turno.
  - *Presión Temporal:* tu próxima pregunta tiene la mitad de tiempo.
  - *Maldición del Susurro:* anula tus escudos y te cuesta el siguiente turno, aciertes o falles.
- **LIMBO (☠):** prueba de vida o muerte descrita arriba.

## Cómo jugar
La forma más fiable es servir la carpeta con un servidor local, para que el navegador pueda cargar todos los sonidos:

```bash
python -m http.server 8000
```

y abrir `http://localhost:8000` en un navegador moderno (Chrome, Edge, Firefox, Safari).

También puedes abrir `index.html` directamente (`file://`), pero algunos navegadores bloquean la carga de audio en ese modo y el juego usará sonidos de respaldo.

## Estructura del proyecto
```
index.html          Pantallas del juego (menú, sala 3D, tarjetas, final)
style.css, piso.css, mesa.css, rendimiento.css    Estilos
questions.js        Banco de preguntas
js/
  nucleo.js         Constantes, utilidades y generación del tablero aleatorio
  audio.js          Sonido: música, dados, fichas, preguntas, screamer
  idiomas.js        Textos en español e inglés (I18N)
  tablero.js        Tablero en espiral, dado, peones, HUD y movimiento
  preguntas.js      Selección de preguntas con dificultad progresiva
  efectos.js        Beneficios, castigos, efectos visuales y screamer
  turnos.js         Preguntas, LIMBO, casillas y bucle de turnos
  final.js          Cinemática de victoria y pantallas de fin de partida
  inicio.js         Precarga y arranque de la partida
  menu.js           Menú, modales, reglas, créditos e inicialización
  camara.js         Pausa de animaciones mientras se mueve la cámara
  rendimiento.js    Capas y precalentamiento para el modo de calidad
assets/             Imágenes y sonidos
```

Los scripts son archivos clásicos (no módulos ES) y se cargan en el orden de `index.html`, así que el juego sigue funcionando sin servidor ni compilación.

## Añadir preguntas
Cada pregunta de `questions.js` tiene este formato:

```js
{
  "category": "Geography",        // Sports, History, Mathematics o Geography
  "difficulty": 2,                // 1 fácil, 2 media, 3 difícil
  "question_en": "...",
  "question_es": "...",
  "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "options_es": ["A) ...", "B) ...", "C) ...", "D) ..."],
  "answer": "B) ...",
  "answer_es": "B) ...",
  "correct_letter": "B"
}
```

Las opciones se barajan en cada partida, así que la letra correcta del archivo no influye en el juego. Procura mantener cada nivel con suficientes preguntas en las cuatro categorías, y evita datos que caduquen (récords, campeones recientes).
