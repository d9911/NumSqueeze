// Логика массового тестирования граничных случаев из ТЗ
function runAllTests() {
    const tbody = document.getElementById('testTableBody');
    tbody.innerHTML = '';

    // Формируем массивы для тестов строго по ТЗ
    const tests = [
        { name: "Простейшая короткая (5 чисел)", arr: [10, 20, 30, 40, 50] },
        { name: "Случайные 50 чисел", arr: Array.from({length: 50}, () => Math.floor(Math.random() * 300) + 1) },
        { name: "Случайные 100 чисел", arr: Array.from({length: 100}, () => Math.floor(Math.random() * 300) + 1) },
        { name: "Случайные 500 чисел", arr: Array.from({length: 500}, () => Math.floor(Math.random() * 300) + 1) },
        { name: "Случайные 1000 чисел", arr: Array.from({length: 1000}, () => Math.floor(Math.random() * 300) + 1) },
        { name: "Все числа 1 знака (50 шт)", arr: Array.from({length: 50}, () => Math.floor(Math.random() * 9) + 1) },
        { name: "Все числа 2-х знаков (100 шт)", arr: Array.from({length: 100}, () => Math.floor(Math.random() * 90) + 10) },
        { name: "Все числа 3-х знаков (900 шт)", arr: Array.from({length: 900}, () => Math.floor(Math.random() * 201) + 100) },
        { name: "Каждого числа по 3 (всего 900)", arr: Array.from({length: 300}, (_, i) => [i+1, i+1, i+1]).flat() },
        { name: "Граничные: все 300 (1000 шт)", arr: Array(1000).fill(300) },
    ];

    tests.forEach(test => {
        const naive = test.arr.join(',');
        const compressed = serialize(test.arr);
        // Вычисляем профит
        const ratio = (naive.length / compressed.length).toFixed(2);
        // Проверка: можем ли мы восстановить массив без потери данных?
        const decoded = deserialize(compressed);
        const isValid = [...test.arr].sort((a,b) => a-b).join(',') === decoded.join(',');

        const validationMarkup = isValid
            ? `<span class="text-emerald-500 font-medium">✅ Успех</span>`
            : `<span class="text-red-500 font-medium">❌ Ошибка данных</span>`;
        const tr = document.createElement('tr');
        tr.className = 'border-b hover:bg-slate-50 transition-colors';
        tr.innerHTML = `
            <td class="p-3 font-medium text-slate-800">${test.name}</td>
            <td class="p-3 text-slate-600">${naive.length}</td>
            <td class="p-3 text-indigo-600 font-medium">${compressed.length}</td>
            <td class="p-3 text-emerald-600 font-bold">${ratio}x</td>
            <td class="p-3">${validationMarkup}</td>
        `;
        tbody.appendChild(tr);
    });
}