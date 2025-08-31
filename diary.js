import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://jnpumpyqozcgzlebklky.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpucHVtcHlxb3pjZ3psZWJrbGt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYwODE3NjcsImV4cCI6MjA3MTY1Nzc2N30.SnGhOyowJ5nkchP72cgYHRxaq48wC18tSXMCxwYrT_I'; 
// ← セキュリティ上、環境変数化を推奨
const supabase = createClient(supabaseUrl, supabaseKey);

let currentDate = new Date();
let selectedDate = null;
let holidayMap = {};

function toLocalISO(date) {
  const offsetMs = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() - offsetMs);
  return localDate.toISOString().split('T')[0];
}

async function fetchHolidays(year) {
  const res = await fetch(`https://holidays-jp.github.io/api/v1/${year}/date.json`);
  holidayMap = res.ok ? await res.json() : {};
}

async function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  await fetchHolidays(year);

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const calendar = document.getElementById('calendar');
  calendar.innerHTML = '';

  const header = document.createElement('h2');
  header.textContent = `${year}年 ${month + 1}月`;
  calendar.appendChild(header);

  const table = document.createElement('table');
  table.innerHTML = `
    <tr>
      <th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th>
    </tr>
  `;

  let row = document.createElement('tr');
  for (let i = 0; i < firstDay.getDay(); i++) {
    row.innerHTML += '<td></td>';
  }

  const today = toLocalISO(new Date());

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const iso = toLocalISO(date);
    const cell = document.createElement('td');
    cell.textContent = d;
    cell.onclick = () => selectDate(date);

    if (date.getDay() === 0 || holidayMap[iso]) cell.style.color = 'red';
    if (date.getDay() === 6) cell.style.color = 'blue';
    if (iso === today) cell.style.backgroundColor = '#eee';
    if (iso === selectedDate) {
      cell.style.backgroundColor = '#ffd';
      cell.style.border = '2px solid orange';
    }

    row.appendChild(cell);
    if (date.getDay() === 6) {
      table.appendChild(row);
      row = document.createElement('tr');
    }
  }
  table.appendChild(row);
  calendar.appendChild(table);

  loadMonthlyEntries(year, month + 1);
}

function selectDate(date) {
  selectedDate = toLocalISO(date);
  document.getElementById('entry-date').value = selectedDate;
  loadEntries(selectedDate);
  renderCalendar();
}

document.getElementById('prev-month').onclick = () => {　
  currentDate.setDate(1);//日付けを1日に戻す　月末にすると31の場合２ヶ月飛ぶのを防ぐ dateはなくDateです
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
};

document.getElementById('next-month').onclick = () => {
  currentDate.setDate(1);//日付けを1日に戻す　月末にすると31の場合２ヶ月飛ぶのを防ぐ　大文字小文字気を付ける
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
};

document.getElementById('today').onclick = () => {
  currentDate = new Date();
  renderCalendar();
};

async function saveEntry() {
  const date = document.getElementById('entry-date').value;
  const content = document.getElementById('entry-content').value;
  if (!date || !content) {
    alert('日付と本文を入力してください');
    return;
  }
  const { error } = await supabase.from('test').insert([{ date, content }]);
  if (error) {
    alert('保存失敗: ' + error.message);
  } else {
    document.getElementById('entry-content').value = '';
    loadEntries(date);
    loadMonthlyEntries(currentDate.getFullYear(), currentDate.getMonth() + 1);
  }
}

async function loadEntries(date) {
  const { data, error } = await supabase
    .from('test')
    .select('*')
    .eq('date', date)
    .order('date', { ascending: true });

  const list = document.getElementById('entry-list');
  list.innerHTML = '';
  if (error) {
    list.innerText = '表示失敗: ' + error.message;
    return;
  }
  //data.forEach(entry => {
   
   data.forEach(entry => {
  const item = document.createElement('div');
  item.className = 'entry-row'; // 横並び用のCSSクラス

  const dateLabel = document.createElement('strong');
  dateLabel.textContent = entry.date;

  const contentBox = document.createElement('textarea');
  contentBox.rows = 2;
  contentBox.value = entry.content.slice(0, 100); // 100文字制限
  contentBox.title = entry.content; // hoverで全文表示
  contentBox.style.flex = '1';

  const updateBtn = document.createElement('button');
  updateBtn.textContent = '訂正';
  updateBtn.onclick = () => updateEntry(entry.id, contentBox.value);

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '削除';
  deleteBtn.onclick = () => deleteEntry(entry.id);

  item.appendChild(dateLabel);
  item.appendChild(contentBox);
  item.appendChild(updateBtn);
  item.appendChild(deleteBtn);

  monthlyList.appendChild(item);
});
  
      
  //  const item = document.createElement('div');
  //  item.className = 'entry';
  //  item.innerHTML = `
  //    <strong>${entry.date}</strong><br>
  //    <textarea rows="3">${entry.content}</textarea><br>
  //    <button onclick="updateEntry('${entry.id}', this.previousElementSibling.value)">訂正</button>
  //    <button onclick="deleteEntry('${entry.id}')">削除</button>
  //    <hr>
  //  `;
  //  list.appendChild(item);
  //});
}

async function deleteEntry(id) {
  const confirmDelete = confirm('この日記を削除しますか？');
  if (!confirmDelete) return;
  const { error } = await supabase.from('test').delete().eq('id', id);
  if (error) {
    alert('削除失敗: ' + error.message);
  } else {
    alert('削除しました');
    if (selectedDate) loadEntries(selectedDate);
    loadMonthlyEntries(currentDate.getFullYear(), currentDate.getMonth() + 1);
  }
}
async function updateEntry(id, newContent) {
  const { error } = await supabase
    .from('test')
    .update({ content: newContent })
    .eq('id', id);

  if (error) {
    alert('訂正失敗: ' + error.message);
  } else {
    alert('訂正しました');
    if (selectedDate) {
      loadEntries(selectedDate);
    }
    loadMonthlyEntries(currentDate.getFullYear(), currentDate.getMonth() + 1);
  }
}

async function loadMonthlyEntries(year, month) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${endDate}`;

  const { data, error } = await supabase
    .from('test')
    .select('*')
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: true });

  const monthlyList = document.getElementById('monthly-list');
  monthlyList.innerHTML = '<h3>この月の日記一覧</h3>';

  if (error) {
    monthlyList.innerText += '表示失敗: ' + error.message;
    return;
  }

  data.forEach(entry => {
    const item = document.createElement('div');
    item.className = 'entry-row';

    const dateLabel = document.createElement('strong');
    dateLabel.textContent = entry.date;

    const contentBox = document.createElement('textarea');
    contentBox.rows = 2;
    contentBox.value = entry.content.slice(0, 100);
    contentBox.title = entry.content;
    contentBox.style.flex = '1';

    const updateBtn = document.createElement('button');
    updateBtn.textContent = '訂正';
    updateBtn.onclick = () => updateEntry(entry.id, contentBox.value);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '削除';
    deleteBtn.onclick = () => deleteEntry(entry.id);

    item.appendChild(dateLabel);
    item.appendChild(contentBox);
    item.appendChild(updateBtn);
    item.appendChild(deleteBtn);

    monthlyList.appendChild(item);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderCalendar();
  window.saveEntry = saveEntry;
  window.deleteEntry = deleteEntry;
  window.updateEntry = updateEntry;
});