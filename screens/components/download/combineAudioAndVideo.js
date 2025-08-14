import {FFmpegKit, ReturnCode} from 'ffmpeg-kit-react-native';
import {DownloadDirectoryPath} from 'react-native-fs';
import {removeFileFromStorage} from '../fileSystem/removeFileFromStorage';
import {changeStatus} from '../dataBase/changeStatus';

export const combineAudioAndVideo = async (
  videoPath,
  audioPath,
  finalDestination,
  removeTheSource,
  Id,
  Container,
) => {
  try {
    FFmpegKit.execute(
      `-i '${videoPath}' -i '${audioPath}' -map 0:v -map 1:a -c:v copy -y -shortest '${finalDestination}'`,
      //ffmpeg -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -shortest output.mp4
    ).then(async session => {
      const returnCode = await session.getReturnCode();

      if (ReturnCode.isSuccess(returnCode)) {
        if (removeTheSource) {
          setTimeout(async () => {
            await removeFileFromStorage(audioPath);
            await removeFileFromStorage(videoPath);
          }, 100);
        }
        await changeStatus(Id, 'done', `${finalDestination}`);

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
