import {FFmpegKit, ReturnCode} from 'ffmpeg-kit-react-native';
import {removeFileFromStorage} from '../fileSystem/removeFileFromStorage';
import {changeStatus} from '../dataBase/changeStatus';
import {DownloadDirectoryPath} from 'react-native-fs';

export const convertToMp3 = async (path, Name, removeTheSource, Id) => {
  try {
    FFmpegKit.execute(
      `-i '${path}' -y -q:a 0 -map a '${DownloadDirectoryPath}/${Name}.mp3'`,
    ).then(async session => {
      const returnCode = await session.getReturnCode();

      if (ReturnCode.isSuccess(returnCode)) {
        console.log('SUCCESS');
        if (removeTheSource) {
          setTimeout(async () => {
            await removeFileFromStorage(path);
          }, 100);
        }
        await changeStatus(Id, 'done', `${DownloadDirectoryPath}/${Name}.mp3`);
        return true;
      } else if (ReturnCode.isCancel(returnCode)) {
        console.log('CANCEL');
        return false;
      } else {
        console.log('ERROR');
        return false;
      }
    });
  } catch (error) {
    console.log(error);
    return false;
  }
};
