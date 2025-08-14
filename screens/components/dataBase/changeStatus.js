import {storage} from '../.././../context/root';

export const changeStatus = async (id, status, path) => {
  const DownloadList = storage.getString('DownloadList');
  let list = JSON.parse(DownloadList);

  list.items.find(({Id}, index) => {
    if (Id === id) {
      list.items[index].Status = status;
      list.items[index].uri = path;
    }
  });
  storage.set('DownloadList', JSON.stringify(list));
};
