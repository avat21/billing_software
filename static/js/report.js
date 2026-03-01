const now = new Date();
const options = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
};

const formattedTime = now.toLocaleString(undefined, options);
const dateTimeInput = document.getElementById("currentTime");
dateTimeInput.innerHTML = formattedTime;