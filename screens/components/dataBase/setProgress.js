import {storage} from '../.././../context/root';

export const setProgress = async (id, progress) => {
  const DownloadList = storage.getString('DownloadList');
  let list = JSON.parse(DownloadList);

  list.items.find(({Id}, index) => {
    if (Id === id) {
      list.items[index].Progress = progress;
    }
  });
  storage.set('DownloadList', JSON.stringify(list));
};
