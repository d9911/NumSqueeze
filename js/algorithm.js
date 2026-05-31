// Используем 90 безопасных печатных ASCII-символов
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-./:;<=>?@[]^_{|}~'
const BASE = BigInt(ALPHABET.length)

// Кэш для ускорения расчетов сочетаний
const memo = new Map()

// Функция вычисления числа сочетаний C(n, k)
function C(n, k) {
  n = BigInt(n)
  k = BigInt(k)
  if (k < 0n || k > n) return 0n
  if (k > n / 2n) k = n - k

  // Генерируем уникальный ключ (n и k никогда не превышают 1500)
  const key = Number(n) * 2000 + Number(k)
  if (memo.has(key)) return memo.get(key)

  let res = 1n
  let cur_n = n
  for (let i = 1n; i <= k; i++) {
    res = (res * cur_n) / i
    cur_n--
  }
  memo.set(key, res)
  return res
}

// Смещение индекса для разных длин массива (чтобы не хранить N отдельно)
function getOffset(N) {
  return C(N + 299, 300) - C(304, 300)
}

function encodeBase90(num) {
  if (num === 0n) return ALPHABET[0]
  let str = ''
  while (num > 0n) {
    str += ALPHABET[Number(num % BASE)]
    num /= BASE
  }
  return str
}

function decodeBase90(str) {
  let num = 0n
  let multiplier = 1n
  for (let i = 0; i < str.length; i++) {
    const digit = BigInt(ALPHABET.indexOf(str[i]))
    num += digit * multiplier
    multiplier *= BASE
  }
  return num
}

/**
 * Сериализует массив чисел в компактную ASCII-строку
 */
function serialize(arr) {
  const sorted = [...arr].sort((a, b) => a - b)
  const N = sorted.length
  let I = 0n
  let min_v = 1

  for (let i = 0; i < N; i++) {
    const target = sorted[i]
    for (let v = min_v; v < target; v++) {
      const stars = N - 1 - i
      I += C(300 - v + stars, stars)
    }
    min_v = target
  }

  // Прибавляем оффсет, чтобы декодер мог вычислить N на лету
  const global_I = I + getOffset(N)
  return encodeBase90(global_I)
}

/**
 * Восстанавливает массив из ASCII-строки
 */
function deserialize(str) {
  const global_I = decodeBase90(str)

  // 1. Узнаем длину исходного массива (N)
  let N = 5
  while (N <= 1000) {
    if (getOffset(N + 1) > global_I) break
    N++
  }

  let I = global_I - getOffset(N)
  const arr = []
  let min_v = 1

  // 2. Восстанавливаем числа по индексу
  for (let i = 0; i < N; i++) {
    let v = min_v
    const stars = N - 1 - i
    while (true) {
      const count = C(300 - v + stars, stars)
      if (I >= count) {
        I -= count
        v++
      } else {
        arr.push(v)
        min_v = v
        break
      }
    }
  }

  return arr
}
