export const timeCalculation = total => {
  let sec = total % 60;
  let min = Math.floor(total / 60);
  let hour;
  if (min > 59) {
    hour = min / 60;
    min = min % 60;
  }

  if (sec < 10) {
    sec = `0${sec}`;
  }
  if (min < 10) {
    min = `0${min}`;
  }
  if (hour < 10) {
    hour = `0${hour}`;
  }

  if (hour) {
    return `${hour}:${min}:${sec}`;
  } else {
    return `${min}:${sec}`;
  }
};
