import {exists, unlink} from 'react-native-fs';
import {removeFromDownloadList} from '../dataBase/removeFromDownloadList';

export const removeFileFromStorage = async (
  filepath,
  id,
  removeFromList,
  coverPath,
) => {
  let valid = await exists(filepath);
  if (valid) {
    await unlink(filepath);
    if (removeFromList) {
      await removeFromDownloadList(id);
      await unlink(coverPath);
    }
    return true;
  } else {
    if (removeFromList) {
      await removeFromDownloadList(id);
      await unlink(coverPath);
      return true;
    }
    return false;
  }
};
