import React, {useEffect, useState} from 'react';
import {View, StyleSheet, Image, Text, Dimensions} from 'react-native';
import {convertToMp3} from '../../components/download/convertToMp3';
import {changeStatus} from '../../components/dataBase/changeStatus';
import {combineAudioAndVideo} from '../../components/download/combineAudioAndVideo';
import {FFmpegKit, ReturnCode} from 'ffmpeg-kit-react-native';
import {DownloadDirectoryPath} from 'react-native-fs';
import {removeFileFromStorage} from '../../components/fileSystem/removeFileFromStorage';
import RNBackgroundDownloader from '@kesha-antonov/react-native-background-downloader';
import {download} from '@kesha-antonov/react-native-background-downloader';
import {setProgress} from '../../components/dataBase/setProgress';

import {
  Gesture,
  GestureDetector,
  TouchableOpacity,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const ListItem = ({item, index}) => {
  const [Width, setWidth] = useState(330);
  const [More, setMore] = useState(false);
  const [TotalSize, setTotalSize] = useState(0);
  const [Downloaded, setDownloaded] = useState(0);

  useEffect(() => {
    setWidth((Dimensions.get('window').width / 100) * 95);

    if (item.Status === 'start') {
      Download(item.Id, item.URL, item.Name, item.Type, item.Container);
    }
  }, []);

  const xPosition = useSharedValue(0);

  const itemXPositionAnimation = useAnimatedStyle(() => {
    return {
      left: xPosition.value,
    };
  });

  const sleep = milliseconds => {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
  };

  const Download = async (id, url, Name, type, Container, QualityLabel) => {
    if (type === 'video') {
      const random_number1 = Math.floor(Math.random() * 1000) + 1;
      const random_number2 = Math.floor(Math.random() * 1000) + 1;

      changeStatus(id, 'preparing', '');

      let videoDestination = `${RNBackgroundDownloader.directories.documents}/${random_number1}-${Name}.${Container}`;
      let audioDestination = `${RNBackgroundDownloader.directories.documents}/${random_number2}-${Name}.mp4`;
      let finalAudioDestination = `${RNBackgroundDownloader.directories.documents}/${random_number2}-${Name}.mp3`;
      let finalDestination = `${DownloadDirectoryPath}/${Name}_${QualityLabel}.${Container}`;

      let videoTask = download({
        id: id.toString() + 'v',
        url: url.video,
        destination: videoDestination,
        metadata: {
          url,
          random_number1,
          random_number2,
          videoDestination,
          audioDestination,
          finalAudioDestination,
          finalDestination,
          Container,
        },
      })
        .begin(({expectedBytes, headers}) => {
          changeStatus(id, 'downloading video', '');
        })
        .progress(percent => {
          setProgress(id, percent * 100);
        })
        .done(async () => {
          let audioTask = download({
            id: id.toString() + 'a',
            url: url.audio,
            destination: audioDestination,
            metadata: {
              url,
              random_number1,
              random_number2,
              videoDestination,
              audioDestination,
              finalAudioDestination,
              finalDestination,
              Container,
            },
          })
            .begin(({expectedBytes, headers}) => {
              changeStatus(id, 'downloading audio', '');
            })
            .progress(percent => {
              setProgress(id, percent * 100);
            })
            .done(async () => {
              try {
                changeStatus(id, 'converting', '');
                await sleep(2000);
                FFmpegKit.execute(
                  `-i '${audioDestination}' -y -q:a 0 -map a '${finalAudioDestination}`,
                ).then(async session => {
                  changeStatus(id, 'combining', '');
                  const returnCode = await session.getReturnCode();
                  if (ReturnCode.isSuccess(returnCode)) {
                    await removeFileFromStorage(audioDestination);

                    final = await combineAudioAndVideo(
                      videoDestination,
                      finalAudioDestination,
                      finalDestination,
                      true,
                      id,
                      Container,
                    );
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

              // FINISH DOWNLOAD JOB ON IOS
              // if (Platform.OS === 'ios') completeHandler(jobId);
            })
            .error(error => {
              changeStatus(id, 'failed', '');
              console.log('Download canceled due to error: ', error);
            });

          // FINISH DOWNLOAD JOB ON IOS
          // if (Platform.OS === 'ios') completeHandler(jobId);
        })
        .error(error => {
          changeStatus(id, 'failed', '');
          console.log('Download canceled due to error: ', error);
        });
    } else {
      const random_number = Math.floor(Math.random() * 1000) + 1;
      let format = 'mp4';
      let destination = `${RNBackgroundDownloader.directories.documents}/${random_number}-${Name}.${format}`;
      let res;
      changeStatus(id, 'preparing', '');
      let task = download({
        id: id.toString(),
        url,
        destination,
        metadata: {
          destination,
          Name,
        },
      })
        .begin(({expectedBytes, headers}) => {
          changeStatus(id, 'downloading audio', '');
        })
        .progress((percent, bytesWritten, totalBytes) => {
          setProgress(id, percent * 100);
          setDownloaded(bytesWritten);
          setTotalSize(totalBytes);
        })
        .done(async () => {
          changeStatus(id, 'converting', '');

          res = await convertToMp3(destination, Name, true, id);
        })
        .error(error => {
          changeStatus(id, 'failed', '');
          console.log('Download canceled due to error: ', error);
          //! activate popup
        });

      return task;
    }
  };

  const gesture = Gesture.Pan()
    .activeOffsetX(-20, 20)
    .onUpdate(e => {
      if (!More) {
        xPosition.value = e.translationX;
      }
    })
    .onEnd(e => {
      if (!More) {
        if (e.translationX < -50) {
          let x = Width * -1 + 10;
          xPosition.value = withTiming(x, 100);
          runOnJS(setMore)(true);
        } else {
          xPosition.value = withTiming(0, 100);
        }
      }
    })
    .onFinalize(() => {});

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.body}>
        <View style={styles.border}>
          <Animated.View style={[styles.firstLayer, itemXPositionAnimation]}>
            <TouchableOpacity
              style={styles.Item}
              onPress={async () => {
                item.Status === 'waiting' &&
                  (await Download(
                    item.Id,
                    item.URL,
                    item.Name,
                    item.Type,
                    item.Container,
                    item.QualityLabel,
                  ));
              }}>
              <Image
                style={styles.image}
                source={{uri: 'file:///' + item.ImageLocation}}
              />

              <View style={styles.info}>
                <Text numberOfLines={1} style={styles.title}>
                  {item.Name}
                </Text>

                {item.Status.includes('downloading') ? (
                  <View style={styles.downloadingBox}>
                    <Text style={styles.downloadingStatus}>
                      {(Downloaded / 1000000).toFixed(2)} MB /
                      {(TotalSize / 1000000).toFixed(2)} MB
                    </Text>
                    <View style={styles.progressBox}>
                      <View
                        style={[
                          styles.progress,
                          {width: `${item.Progress ? item.Progress : 0}%`},
                        ]}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.detail}>
                    <Text style={styles.detailText}>{item.Status}</Text>
                    <Text style={styles.detailText}>{item.Author.name}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          </Animated.View>
          <Animated.View style={[styles.secondLayer, itemXPositionAnimation]}>
            <View style={styles.itemBox}>
              <TouchableOpacity style={styles.item}>
                <Image
                  style={styles.itemImage}
                  source={require('../../assets/all.png')}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.itemBox}>
              <TouchableOpacity style={styles.item}>
                <Image
                  style={styles.itemImage}
                  source={require('../../assets/edit.png')}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.itemBox}>
              <TouchableOpacity
                onPress={async () => {
                  console.log(item.Id);
                  let remove = await removeFileFromStorage(
                    item.uri,
                    item.Id,
                    true,
                    item.ImageLocation,
                  );
                  if (remove) {
                    setMore(false);
                    xPosition.value = withTiming(0, 100);
                  }
                }}
                style={styles.item}>
                <Image
                  style={styles.itemImage}
                  source={require('../../assets/remove.png')}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.itemBox}>
              <TouchableOpacity style={styles.item}>
                <Image
                  style={styles.itemImage}
                  source={require('../../assets/share.png')}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.itemBox}>
              <TouchableOpacity
                onPress={() => {
                  setMore(false);
                  xPosition.value = withTiming(0, 100);
                }}
                style={styles.item}>
                <Image
                  style={styles.itemImage}
                  source={require('../../assets/cancel.png')}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  body: {
    width: '95%',
    height: (Dimensions.get('window').height / 100) * 8,
    alignSelf: 'center',
    marginVertical: '1.5%',
    backgroundColor: 'rgba(72,72,72,.3)',
    borderRadius: 10,
    overflow: 'hidden',
  },

  border: {
    borderWidth: 5,
    borderColor: 'rgba(0,0,0,0)',
    borderRadius: 10,
    overflow: 'hidden',
    height: '100%',
    width: '100%',
    flexDirection: 'row',
  },

  firstLayer: {
    position: 'relative',
    height: '100%',
    width: '100%',
  },

  secondLayer: {
    position: 'relative',
    height: '100%',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },

  Item: {
    width: '100%',
    height: '100%',
    alignSelf: 'center',
    backgroundColor: 'rgba(72,72,72,.3)',
    borderRadius: 6,
    flexDirection: 'row',
    display: 'flex',
    overflow: 'hidden',
  },

  itemBox: {
    height: '90%',
    aspectRatio: 1,
    borderRadius: 500,
    overflow: 'hidden',
    zIndex: 50,
  },

  item: {
    height: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemImage: {
    height: '55%',
    aspectRatio: 1,
  },

  detail: {
    flexDirection: 'row',
    display: 'flex',
  },

  info: {
    flex: 1,
    marginLeft: 7,
    justifyContent: 'space-around',
  },
  downloadingBox: {
    width: '100%',
  },

  downloadingStatus: {
    fontSize: 12,
    color: '#fff',
  },

  title: {
    fontSize: 18,
    color: '#fff',
    flexShrink: 1,
    height: 25,
  },

  image: {
    height: '100%',
    aspectRatio: 1,
    borderRadius: 6,
  },
  progressBox: {
    width: '100%',
    height: 2,
    backgroundColor: 'gray',
  },

  progress: {
    backgroundColor: 'green',
    height: 2,
    borderRadius: 10,
  },

  detailText: {
    fontSize: 10,
    color: '#fff',
    marginLeft: 5,
  },
});

export default ListItem;
