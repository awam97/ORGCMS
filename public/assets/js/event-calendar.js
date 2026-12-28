document.addEventListener('DOMContentLoaded', function () {
  const { locale, events } = JSON.parse(document.getElementById('event-calendar-data').textContent);
  const arabic = locale === 'ar';

  new FullCalendar.Calendar(document.getElementById('calendar'), {
    initialView: 'dayGridMonth',
    locale: locale,
    direction: arabic ? 'rtl' : 'ltr',
    firstDay: 6, // The week starts on Saturday in Libya
    headerToolbar: {
      left: arabic ? 'next,prev today' : 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,listMonth',
    },
    buttonText: arabic
      ? { today: 'اليوم', month: 'شهر', week: 'أسبوع', day: 'يوم', list: 'أجندة' }
      : { today: 'Today', month: 'Month', week: 'Week', day: 'Day', list: 'List' },
    events: events.map((event) => ({ ...event, classNames: ['premium-event'] })),
  }).render();
});
