//Генерирует случайный массив и вставляет его в textarea

function generateRandom(count) {
  const arr = Array.from({ length: count }, () => Math.floor(Math.random() * 300) + 1)
  document.getElementById('inputArray').value = arr.join(',')
}

//Читает данные из инпута, сжимает и выводит результат

function runManualTest() {
  const input = document.getElementById('inputArray').value

  if (!input.trim()) {
    alert('Пожалуйста, введите числа или сгенерируйте случайные.')
    return
  }

  //  отсеиваем мусор
  const arr = input
    .split(',')
    .map((n) => parseInt(n.trim(), 10))
    .filter((n) => !isNaN(n))

  // Валидация по ТЗ
  if (arr.some((n) => n < 1 || n > 300)) {
    alert('Ошибка: Все числа должны быть в диапазоне от 1 до 300.')
    return
  }
  if (arr.length < 5 || arr.length > 1000) {
    alert('Ошибка: Количество чисел должно быть от 5 до 1000.')
    return
  }

  try {
    const naive = arr.join(',')

    // Вызываем функцию сжатия из algorithm.js
    const compressed = serialize(arr)

    // Считаем коэффициент
    const ratio = (naive.length / compressed.length).toFixed(2)

    // Проверяем, что десериализация работает корректно
    const decoded = deserialize(compressed)
    const isSuccess = [...arr].sort((a, b) => a - b).join(',') === decoded.join(',')

    // Обновляем UI
    document.getElementById('resNaive').innerText = naive.length
    document.getElementById('resCompressed').innerText = compressed.length

    const ratioEl = document.getElementById('resRatio')
    if (isSuccess) {
      ratioEl.innerText = ratio + 'x'
      ratioEl.className = 'text-2xl font-bold text-emerald-700'
    } else {
      ratioEl.innerText = 'ОШИБКА'
      ratioEl.className = 'text-2xl font-bold text-red-600'
    }

    // Показываем блок с результатами
    document.getElementById('manualResult').classList.remove('hidden')
  } catch (error) {
    alert('Произошла ошибка при вычислениях: ' + error.message)
    console.error(error)
  }
}
