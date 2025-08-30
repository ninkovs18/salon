document.addEventListener("DOMContentLoaded", function () {
  const calendarEl = document.getElementById("calendar");

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "timeGridWeek",
    locale: "sr",
    allDaySlot: false,
    slotMinTime: "08:00:00",
    slotMaxTime: "20:00:00",
    headerToolbar: {
      left: "prev,next",
      center: "title",
      right: "today",
    },
    events: [
      {
        title: "Conduct a consultation",
        start: "2025-08-11T15:00:00",
        classNames: ["event-work"],
        extendedProps: { tag: "Work" },
      },
      {
        title: "Go to the gym",
        start: "2025-08-11T18:00:00",
        classNames: ["event-selfdev"],
        extendedProps: { tag: "Self-development" },
      },
      {
        title: "Help with delivery",
        start: "2025-08-12T18:00:00",
        classNames: ["event-home"],
        extendedProps: { tag: "Home" },
      },
    ],
    eventContent: function (arg) {
      let tag = arg.event.extendedProps.tag
        ? `<div class="event-tag">${arg.event.extendedProps.tag}</div>`
        : "";
      return {
        html: `<div>${arg.event.title}</div>${tag}`,
      };
    },
  });

  calendar.render();
});
