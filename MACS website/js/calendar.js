// Read the static agenda as the source of dates; it also works without JavaScript.
const calendar = document.querySelector('.event-calendar');
if (calendar) {
  const entries = [...calendar.querySelectorAll('.calendar-session')].map((item) => ({
    date: item.querySelector('time').dateTime,
    title: item.querySelector('h4').textContent,
    id: item.id,
  }));
  const months = [...new Set(entries.map((entry) => entry.date.slice(0, 7)))].sort();
  const monthPanel = calendar.querySelector('.calendar-month');
  const title = calendar.querySelector('#calendar-month-title');
  const body = calendar.querySelector('.calendar-grid tbody');
  const previous = calendar.querySelector('[data-calendar-previous]');
  const next = calendar.querySelector('[data-calendar-next]');
  const longMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const todayParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (type) => todayParts.find((item) => item.type === type).value;
  const today = `${part('year')}-${part('month')}-${part('day')}`;
  // Start at the next event's month; after the series ends keep its last month visible.
  const upcoming = entries.map((entry) => entry.date).sort().find((date) => date >= today);
  let index = upcoming ? months.indexOf(upcoming.slice(0, 7)) : months.length - 1;
  const render = () => {
    const [year, month] = months[index].split('-').map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1));
    const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    title.textContent = longMonth.format(first);
    previous.disabled = index === 0;
    next.disabled = index === months.length - 1;
    previous.setAttribute('aria-label', index > 0 ? `Show ${longMonth.format(new Date(`${months[index - 1]}-01T00:00:00Z`))}` : 'No earlier workshop month');
    next.setAttribute('aria-label', index < months.length - 1 ? `Show ${longMonth.format(new Date(`${months[index + 1]}-01T00:00:00Z`))}` : 'No later workshop month');
    body.replaceChildren();
    const cells = Math.ceil((first.getUTCDay() + days) / 7) * 7;
    let row;
    for (let cell = 0; cell < cells; cell++) {
      if (cell % 7 === 0) { row = document.createElement('tr'); body.append(row); }
      const td = document.createElement('td');
      row.append(td);
      const day = cell - first.getUTCDay() + 1;
      if (day < 1 || day > days) continue;
      const date = `${months[index]}-${String(day).padStart(2, '0')}`;
      const entry = entries.find((item) => item.date === date);
      const content = document.createElement(entry ? 'a' : 'span');
      content.textContent = String(day);
      if (entry) {
        content.href = `#${entry.id}`;
        content.setAttribute('aria-label', `${longDate.format(new Date(`${date}T00:00:00Z`))}: ${entry.title}, time and location TBA`);
      }
      if (date === today) content.setAttribute('aria-current', 'date');
      td.append(content);
    }
  };
  previous.addEventListener('click', () => { if (index > 0) { index--; render(); } });
  next.addEventListener('click', () => { if (index < months.length - 1) { index++; render(); } });
  if (months.length) { render(); monthPanel.hidden = false; }
}
