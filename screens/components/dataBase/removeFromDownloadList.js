import {storage} from '../../../context/root';

export const removeFromDownloadList = async id => {
  console.log('id', id);
  const DownloadList = storage.getString('DownloadList');
  let list = JSON.parse(DownloadList);
  list.items.map(({Id}, index) => {
    if (Id && Id === id) {
      list.items.splice(index, 1);
    }
  });
  storage.set('DownloadList', JSON.stringify(list));
};
