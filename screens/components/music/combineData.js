export const combine = async (mediaData, savedDate, type) => {
  let list = [];
  let items = JSON.parse(savedDate).items;

  mediaData.map((e) => {
    let r = 0;
    let temp = e;

    switch (type) {
      case "video":
        if (e.filename.includes(".mp4")) {
          temp.filename = e.filename.split(".mp4")[0];
        } else if (e.filename.includes(".webm")) {
          temp.filename = e.filename.split(".webm")[0];
        }
        break;
      case "audio":
        if (e.filename.includes(".mp3")) {
          temp.filename = e.filename.split(".mp3")[0];
        }
        break;

      default:
        break;
    }

    items.map((f) => {
      if (f.Name === temp.filename) {
        r++;
      }
    });

    if (r === 0) {
      list.push(temp);
    }
  });

  let finished = items.filter((i) => i.Status === "done" && i.Type === type);
  list = list.concat(finished);

  return list;
};
