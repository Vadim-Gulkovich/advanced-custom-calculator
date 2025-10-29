// ====== state ======
let operatoryVH = ['+', '-', '*', '/'];
let operatoryAllVH = ['**', '%', '&&', '||', '&', '|', '^', '==', '===', '>', '<'];
let historiaVH = [];

// ====== util: сохранение/загрузка истории ======
function saveHistoryToStorage() {
  try {
    localStorage.setItem('historiaVH', JSON.stringify(historiaVH));
  } catch (e) {
    console.warn('Не удалось сохранить историю:', e);
  }
}

function loadHistoryFromStorage() {
  try {
    const raw = localStorage.getItem('historiaVH');
    if (raw) historiaVH = JSON.parse(raw);
  } catch (e) {
    console.warn('Ошибка чтения истории:', e);
    historiaVH = [];
  }
}

// ====== безопасное вычисление (без eval) ======
const operatorHandlers = {
  '+': (a,b) => a + b,
  '-': (a,b) => a - b,
  '*': (a,b) => a * b,
  '/': (a,b) => (b === 0 ? 'Ошибка: деление на 0' : a / b),
  '%': (a,b) => (b === 0 ? 'Ошибка: деление на 0' : a % b),
  '**': (a,b) => Math.pow(a,b),
  '&': (a,b) => (a | 0) & (b | 0),
  '|': (a,b) => (a | 0) | (b | 0),
  '^': (a,b) => (a | 0) ^ (b | 0),
  '>': (a,b) => a > b,
  '<': (a,b) => a < b,
  '==': (a,b) => a == b,
  '===': (a,b) => a === b,
  '&&': (a,b) => !!a && !!b,
  '||': (a,b) => !!a || !!b
};

function computeSafe(aRaw, op, bRaw) {
  const a = Number(aRaw);
  const b = Number(bRaw);
  if (!Object.prototype.hasOwnProperty.call(operatorHandlers, op)) {
    return 'Неподдерживаемый оператор';
  }
  // Для булевых операторов/сравнений — возвращаем строку/boolean; для числа — число
  try {
    const res = operatorHandlers[op](a, b);
    return res;
  } catch (e) {
    console.error('Ошибка вычисления:', e);
    return 'Ошибка';
  }
}

// ====== инициализация ======
function startKalkulatorVH() {
  loadHistoryFromStorage();
  workingOperatorsVH();
  allOperatorsVH();
  aktualizujListeOperatorowVH();
  aktualizujSelectDoUsuwaniaVH();
  pokazHistorieVH();
  // Вставляем select в калькулятор по умолчанию
  moveSelectTo('calcVH');
  // По умолчанию показать калькулятор, остальные скрыть
  pokazSekcjeVH('calcVH');
}

// ====== переключение секций и перемещение select ======
function pokazSekcjeVH(sekcjaId) {
  const sections = ['calcVH', 'operatorsVH', 'historyVH'];
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === sekcjaId) el.classList.remove('hiddenVH');
    else el.classList.add('hiddenVH');
  });
}

function moveSelectTo(sectionId) {
  const select = document.getElementById('selectOperatorVH');
  if (!select) return;

  // Если вставляем в калькулятор — ставим перед input liczba2VH
  if (sectionId === 'calcVH') {
    const liczba2 = document.getElementById('liczba2VH');
    if (liczba2 && liczba2.parentNode) {
      liczba2.parentNode.insertBefore(select, liczba2);
      return;
    }
  }

  // Если вставляем в operatorsVH — положим в первый div этой секции (до ul)
  if (sectionId === 'operatorsVH') {
    const targetDiv = document.querySelector('#operatorsVH > div');
    if (targetDiv) {
      targetDiv.appendChild(select);
      return;
    }
  }

  // Если не нашли место — оставим там, где был
}

// Навигация
function doKalkulatoraVH() {
  pokazSekcjeVH('calcVH');
  moveSelectTo('calcVH');
}

function doOperatorowVH() {
  pokazSekcjeVH('operatorsVH');
  moveSelectTo('operatorsVH');
}

function zobaczHistorieVH() {
  pokazSekcjeVH('historyVH');
  pokazHistorieVH();
}

// ====== обновления UI списков/селектов ======
function workingOperatorsVH() {
  const select = document.getElementById('selectOperatorVH');
  select.innerHTML = '';
  operatoryVH.forEach(op => {
    const opt = document.createElement('option');
    opt.value = op;
    opt.textContent = op;
    select.appendChild(opt);
  });
}

function allOperatorsVH() {
  const selectAll = document.getElementById('selectAllVH');
  selectAll.innerHTML = '';
  operatoryAllVH.forEach(op => {
    // не показываем те, что уже есть в operatoryVH
    if (operatoryVH.includes(op)) return;
    const opt = document.createElement('option');
    opt.value = op;
    opt.textContent = op;
    selectAll.appendChild(opt);
  });
}

function aktualizujListeOperatorowVH() {
  const lista = document.getElementById('listaOperatorowVH');
  lista.innerHTML = '';
  operatoryVH.forEach(op => {
    const li = document.createElement('li');
    li.textContent = op;
    lista.appendChild(li);
  });
}

function aktualizujSelectDoUsuwaniaVH() {
  const selectRemove = document.getElementById('selectRemoveVH');
  selectRemove.innerHTML = '';
  operatoryVH.forEach(op => {
    const opt = document.createElement('option');
    opt.value = op;
    opt.textContent = op;
    selectRemove.appendChild(opt);
  });
}

// ====== изменения операторов ======
function dodajOperatorVH() {
  const selectAll = document.getElementById('selectAllVH');
  const op = selectAll.value;
  if (!op) { alert('Выберите оператор для добавления'); return; }

  if (!operatoryVH.includes(op)) {
    operatoryVH.push(op);
    // обновляем доступные списки
    workingOperatorsVH();
    aktualizujListeOperatorowVH();
    aktualizujSelectDoUsuwaniaVH();
    allOperatorsVH();
    alert('Оператор добавлен');
  } else {
    alert('Operator już istnieje!');
  }
}

function usunOperatorVH() {
  const selectRemove = document.getElementById('selectRemoveVH');
  const op = selectRemove.value;
  if (!op) { alert('Выберите оператор для удаления'); return; }

  if (operatoryVH.includes(op)) {
    operatoryVH = operatoryVH.filter(o => o !== op);
    workingOperatorsVH();
    aktualizujListeOperatorowVH();
    aktualizujSelectDoUsuwaniaVH();
    allOperatorsVH();
    alert('Оператор удалён');
  } else {
    alert('Operator не jest w kalkulatorze!');
  }
}

// ====== вычисление и история ======
function obliczVH() {
  const l1 = document.getElementById('liczba1VH').value;
  const l2 = document.getElementById('liczba2VH').value;
  const op = document.getElementById('selectOperatorVH').value;

  if (l1 === '' || l2 === '') {
    alert('Wprowadź liczby!');
    return;
  }

  const wynik = computeSafe(l1, op, l2);
  document.getElementById('wynikVH').value = wynik;

  // Сохраняем запись истории
  const entry = {
    l1: l1,
    op: op,
    l2: l2,
    wynik: (typeof wynik === 'boolean' ? String(wynik) : wynik)
  };
  historiaVH.push(entry);
  saveHistoryToStorage();
  pokazHistorieVH();
}

function pokazHistorieVH() {
  const tbody = document.querySelector('#memoryObliczeniaVH tbody');
  tbody.innerHTML = '';
  if (!Array.isArray(historiaVH)) historiaVH = [];

  historiaVH.forEach((rek, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${rek.l1}</td>
      <td>${rek.op}</td>
      <td>${rek.l2}</td>
      <td>${rek.wynik}</td>
      <td><button data-index="${i}" class="deleteRowBtn">Usuń</button></td>
    `;
    tbody.appendChild(tr);
  });

  // повесим обработчики на кнопки удаления
  document.querySelectorAll('.deleteRowBtn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = Number(e.currentTarget.getAttribute('data-index'));
      usunRekordVH(idx);
    });
  });
}

function usunRekordVH(index) {
  if (index < 0 || index >= historiaVH.length) return;
  historiaVH.splice(index, 1);
  saveHistoryToStorage();
  pokazHistorieVH();
}

function wyczyscHistorieVH() {
  if (!confirm('Na pewno wyczyścić historię?')) return;
  historiaVH = [];
  saveHistoryToStorage();
  pokazHistorieVH();
}
