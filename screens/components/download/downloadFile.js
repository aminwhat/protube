import {DownloadDirectoryPath, downloadFile} from 'react-native-fs';

export const downloadVideo = async (url, Name, SETProgress, format) => {
  try {
    const path = `${DownloadDirectoryPath}/${Name}.${format}`;
    const options = {
      fromUrl: url,
      toFile: path,
      progress: res => {
        let progressPercent = (res.bytesWritten / res.contentLength) * 100;
        SETProgress(progressPercent);
      },
    };
    const response = downloadFile(options);
    return await response.promise.then(async res => {
      if (res && res.statusCode === 200 && res.bytesWritten > 0) {
        return path;
      } else {
        console.log(res);
        return false;
      }
    });
  } catch (error) {
    console.log(error);
  }
};
