import RNBackgroundDownloader from '@kesha-antonov/react-native-background-downloader';
import {PermissionsAndroid} from 'react-native';
import {DownloadDirectoryPath, downloadFile} from 'react-native-fs';

export const downloadCover = async (ImageLink, Name) => {
  return new Promise(async resolve => {
    //? setIsChecked('saving');
    try {
      if (ImageLink && Name) {
        let granted = await getPermissionsForImage();
        if (granted) {
          let format;
          //   format = format[format.length - 1];
          if (ImageLink.includes('.jpg')) {
            format = 'jpg';
          } else if (ImageLink.includes('.webp')) {
            format = 'webp';
          } else if (ImageLink.includes('.png')) {
            format = 'png';
          }

          const options = {
            fromUrl: ImageLink,
            // toFile: `${DownloadDirectoryPath}/${Name}.${format}`,
            toFile: `${RNBackgroundDownloader.directories.documents}/${Name}.${format}`,
          };
          const response = downloadFile(options);

          resolve(
            await response.promise.then(async res => {
              if (res && res.statusCode === 200 && res.bytesWritten > 0) {
                // return `${DownloadDirectoryPath}/${Name}.${format}`;
                return `${RNBackgroundDownloader.directories.documents}/${Name}.${format}`;
              } else {
                console.log(res);
              }
            }),
          );
        } else {
          console.log('permission not granted');
        }
      } else {
        console.log('file not founded');
      }
    } catch (error) {
      console.log(error);
    }
  });
};

export const getPermissionsForImage = async () => {
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    {
      title: 'Image',
      message: 'App needs access to your Files... ',
      buttonNeutral: 'Ask Me Later',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK',
    },
  );
  if (granted === PermissionsAndroid.RESULTS.GRANTED) {
    return true;
  } else {
    return false;
  }
};
