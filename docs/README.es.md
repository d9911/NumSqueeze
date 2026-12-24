# NumSqueeze

<img src="../src/img/icon-192x192.png" alt="NumSqueeze" width="96">

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Math BigInt](https://img.shields.io/badge/Math-BigInt-FF991C)
![Graphics Canvas](https://img.shields.io/badge/Graphics-Canvas-0F5C40)
[![Check](https://github.com/d9911/NumSqueeze/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/NumSqueeze/actions/workflows/check.yml)

**¿Qué tan cortos pueden ser mil números?** NumSqueeze guarda hasta 1000 números enteros del 1 al 300 en una cadena de 156 caracteres como máximo y los devuelve todos. 🍊

**Sitio:** [numsqueeze.d9911.org](https://numsqueeze.d9911.org/)

![Un montón de frutas con números se convierte en una botella y vuelve en orden](demo.gif)

## Funciones

- Comprime de 5 a 1000 números del 1 al 300; se permiten repeticiones.
- Recupera los números de la cadena. El orden no se guarda: vuelven en orden ascendente.
- Muestra cada número como una fruta: el montón se convierte en una botella con la cadena en la etiqueta.
- Ordena el montón con seis métodos a elegir y hace una carrera de los seis con los mismos números.
- Explica el método con un estante de 20 frascos que se puede tocar.
- Se comprueba con diez tipos de conjuntos en el propio navegador.
- Indica la palabra que no sirve y rechaza una cadena dañada.
- Funciona sin servidor, en español, inglés y ruso.

## Capturas

| Un montón de 300 números | Exprimido |
| --- | --- |
| ![Un montón de 300 números](heap.png) | ![Exprimido](bottle.png) |

| De vuelta, en orden | Teléfono |
| --- | --- |
| ![De vuelta, en orden](sorted.png) | <img src="phone.png" alt="Teléfono" width="220"> |

## Cómo funciona

1. Los números se ordenan: importa el conjunto, no el orden.
2. Imaginemos un estante con todos los conjuntos posibles en orden y busquemos el lugar del nuestro. Los anteriores se cuentan con coeficientes binomiales, sin enumerarlos.
3. Se suma la cantidad de todos los conjuntos más cortos, así el lugar también indica cuántos números hay.
4. El lugar se escribe con 89 caracteres imprimibles en vez de diez cifras.

Para 1000 números existen C(1299, 1000) ≈ 5,92 × 10^302 conjuntos, un número de 303 cifras. Por eso la cadena nunca pasa de 156 caracteres.

## Ordenaciones

![La carrera](race.png)

| Método | Cómo funciona | 60 números | 1000 números |
| --- | --- | ---: | ---: |
| Mezcla | divide por la mitad una y otra vez y une las mitades | 282 | 8 709 |
| Shell | inserción con pasos grandes que se reducen | 400 | 14 365 |
| Rápida | menores a la izquierda, mayores a la derecha | 451 | 12 354 |
| Montículo | una pirámide que entrega su cima | 524 | 16 852 |
| Inserción | coloca cada número entre los ya ordenados | 966 | 248 514 |
| Burbuja | intercambia vecinos | 1 690 | 496 213 |

Las cifras son comparaciones, la media de 20 conjuntos de números al azar. La burbuja no divide nada y necesita hasta `n × (n − 1) / 2` comparaciones. La mezcla y la rápida trabajan con partes cada vez más pequeñas, por eso con mil números son decenas de veces más rápidas. La cadena no depende del orden y es la misma después de cualquier ordenación.

## Resultados

| Conjunto | Caracteres antes | Después | Veces más corto |
| --- | ---: | ---: | ---: |
| 1000 números al azar | 3633 | 156 | 23,29 |
| 900 números de tres cifras | 3599 | 150 | 23,99 |
| Cada número 3 veces | 3275 | 150 | 21,83 |
| 1000 veces el número 300 | 3999 | 156 | 25,63 |
| Cinco nueves | 9 | 5 | 1,80 |

La primera fila es una ejecución con números al azar, por eso cambia un poco cada vez. Los conjuntos pequeños de una cifra son el caso difícil: de cinco a diez nueves se acortan menos de 2 veces.

## Ejecutar en local

Es un sitio estático con módulos ES, por eso necesita un servidor HTTP. Con Node.js 22 o posterior:

```bash
npm run dev     # Wrangler con las cabeceras de producción
npm run check   # sintaxis y referencias a archivos
npm test        # pruebas del método y de la ordenación
```

Sin Node.js, ejecuta `python3 -m http.server 8000` y abre [http://localhost:8000](http://localhost:8000).

## Estructura

```text
src/
  app/                     punto de entrada que conecta las funciones, estilos globales
  features/codec/          el método: combinaciones, cadena, entrada
  features/press/          montón, botella y su movimiento
  features/sorting/        seis métodos, ordenación del montón, carrera
  features/workbench/      números, cadena, camino de vuelta
  features/shelf/          modelo del método
  features/benchmark/      diez pruebas
  features/language/       traducciones: ruso, inglés, español
  features/design-prompt/  descripción del diseño
  shared/                  memoria del navegador
  fonts/                   fuentes (SIL OFL 1.1)
  img/                     iconos
```

Las carpetas `domain` no usan APIs del navegador y tienen pruebas. Las funciones no se importan entre sí; las conecta `src/app/main.js`.

## Autor

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2026.

## Licencia

Código: [GPL-3.0-or-later](../LICENSE). Fuentes: SIL Open Font License 1.1, textos en [src/fonts](../src/fonts).
