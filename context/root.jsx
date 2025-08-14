import React, {useState, useEffect} from 'react';
import * as MediaLibrary from 'expo-media-library';
import RNBackgroundDownloader from '@kesha-antonov/react-native-background-downloader';
import {BackHandler} from 'react-native';
import Sound from 'react-native-sound';
import {combine} from '../screens/components/music/combineData';
import {combineAudioAndVideo} from '../screens/components/download/combineAudioAndVideo';
import {MMKV, useMMKVString} from 'react-native-mmkv';
import {changeStatus} from '../screens/components/dataBase/changeStatus';
import {setProgress} from '../screens/components/dataBase/setProgress';
import {FFmpegKit, ReturnCode} from 'ffmpeg-kit-react-native';
import {download} from '@kesha-antonov/react-native-background-downloader';
import {removeFileFromStorage} from '../screens/components/fileSystem/removeFileFromStorage';

import ReceiveSharingIntent from 'react-native-receive-sharing-intent';
import {convertToMp3} from '../screens/components/download/convertToMp3';
import {useSharedValue} from 'react-native-reanimated';

export const storage = new MMKV();

export const root = React.createContext();

export default function API({children}) {
  let pageLeft = useSharedValue(0);

  const [DownloadList, setDownloadList] = useMMKVString('DownloadList');
  const [PlayList, setPlayList] = useMMKVString('PlayList');

  const [Playing, setPlaying] = useState(false);
  const [VideoList, setVideoList] = useState([]);
  const [AudioList, setAudioList] = useState([]);
  const [CurrentFileIndex, setCurrentFileIndex] = useState(null);
  const [Current, setCurrent] = useState();
  const [Loop, setLoop] = useState(1);
  const [Popup, setPopup] = useState(0);
  const [PlaylistPopup, setPlaylistPopup] = useState(false);
  const [CurrentTime, setCurrentTime] = useState(0);

  const [CurrentSection, setCurrentSection] = useState(0);
  const [CurrentTab, setCurrentTab] = useState(0);

  const [ShareFile, setShareFile] = useState(null);
  const [Share, setShare] = useState(null);

  const [UsingPlaylist, setUsingPlaylist] = useState();

  const SETCurrentTime = i => {
    setCurrentTime(i);
  };
  const SETPlaylistPopup = i => {
    setPlaylistPopup(i);
  };
  const SETUsingPlaylist = i => {
    setUsingPlaylist(i);
  };

  const popupCodes = {
    404: {
      title: '404',
      message: 'could not find the video',
      backgroundColor: 'rgb(45,45,45)',
      titleColor: '',
      messageColor: '',
      panelBackground: '',
      options: [
        {
          title: 'wow',
          action: () => {},
        },
        {
          title: 'ok',
          action: () => {
            setPopup(0);
          },
        },
      ],
    },
    100: {
      title: 'Error',
      message:
        'Lorem Ipsum is simply dummy text of the printing and typesetting industry.Lorem Ipsum has been the industry standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.',
      backgroundColor: 'rgb(45,45,45)',
      panelBackground: '#f3f3f3',
      titleBackground: '#ff0033',
      titleColor: '#fff',
      messageColor: '#414141',
      options: [
        {
          title: 'wow',
          action: () => {},
        },
        {
          title: 'ok',
          action: () => {
            setPopup(0);
          },
        },
      ],
    },
    101: {
      title: 'warning',
      message:
        'Lorem Ipsum is simply dummy text of the printing and typesetting industry',
      backgroundColor: 'rgb(45,45,45)',
      panelBackground: '#f3f3f3',
      titleBackground: '#ffce2f',
      titleColor: '#1a1a1a',
      messageColor: '#383838',

      options: [
        {
          title: 'wow',
          action: () => {},
        },
        {
          title: 'ok',
          action: () => {
            setPopup(0);
          },
        },
      ],
    },
  };

  const activatePopup = i => {
    setPopup(i);
  };

  const SETLoop = () => {
    if (Loop === 0) {
      setLoop(1);
    } else if (Loop === 1) {
      setLoop(2);
    } else if (Loop === 2) {
      setLoop(0);
    }
  };

  const SETPlaying = i => {
    setPlaying(i);
  };

  const SETCurrentFileIndex = i => {
    setCurrentFileIndex(i);
  };

  const SETCurrentSection = i => {
    setCurrentSection(i);
  };
  const SETCurrentTab = i => {
    setCurrentTab(i);
  };

  const sleep = milliseconds => {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
  };

  useEffect(() => {
    getPermission();

    if (!DownloadList) {
      let base = {items: []};
      setDownloadList(JSON.stringify(base));
    }

    if (!PlayList) {
      let base = {
        lists: [{Name: 'loved', Items: []}],
      };
      setPlayList(JSON.stringify(base));
    }

    const catchup = async () => {
      let lostTasks = await RNBackgroundDownloader.checkForExistingDownloads();
      for (let task of lostTasks) {
        console.log(`Task ${task.id} was found!`);
        let progressChangeStatus = false;
        task
          .progress(percent => {
            if (!progressChangeStatus) {
              if (task.id.includes('v')) {
                changeStatus(parseInt(task.id), 'downloading video', '');
              } else if (task.id.includes('a')) {
                changeStatus(parseInt(task.id), 'downloading audio', '');
              }
              progressChangeStatus = true;
            }
            setProgress(parseInt(task.id), percent * 100);
          })
          .done(async () => {
            if (task.id.includes('v')) {
              let audioTask = download({
                id: parseInt(task.id).toString() + 'a',
                url: task.metadata.url.audio,
                destination: task.metadata.audioDestination,
                metadata: task.metadata,
              })
                .begin(({expectedBytes, headers}) => {
                  changeStatus(parseInt(task.id), 'downloading audio', '');
                })
                .progress(percent => {
                  setProgress(parseInt(task.id), percent * 100);
                })
                .done(async () => {
                  try {
                    changeStatus(parseInt(task.id), 'converting', '');
                    await sleep(2000);
                    FFmpegKit.execute(
                      `-i '${task.metadata.audioDestination}' -y -q:a 0 -map a '${task.metadata.finalAudioDestination}`,
                    ).then(async session => {
                      changeStatus(parseInt(task.id), 'combining', '');
                      const returnCode = await session.getReturnCode();
                      if (ReturnCode.isSuccess(returnCode)) {
                        await removeFileFromStorage(
                          task.metadata.audioDestination,
                        );

                        final = await combineAudioAndVideo(
                          task.metadata.videoDestination,
                          task.metadata.finalAudioDestination,
                          task.metadata.finalDestination,
                          true,
                          parseInt(task.id),
                          task.metadata.Container,
                        );
                      } else if (ReturnCode.isCancel(returnCode)) {
                        console.log('CANCEL');
                        return false;
                      } else {
                        console.log('ERROR');
                        changeStatus(parseInt(task.id), 'failed', '');
                        return false;
                      }
                    });
                  } catch (error) {
                    changeStatus(parseInt(task.id), 'failed', '');
                    console.log(error);
                    return false;
                  }

                  // FINISH DOWNLOAD JOB ON IOS
                  // if (Platform.OS === 'ios') completeHandler(jobId);
                })
                .error(error => {
                  changeStatus(parseInt(task.id), 'failed', '');
                  console.log('Download canceled due to error: ', error);
                });
            } else if (task.id.includes('a')) {
              let convert = async () => {
                try {
                  changeStatus(parseInt(task.id), 'converting', '');
                  await sleep(2000);
                  FFmpegKit.execute(
                    `-i '${task.metadata.audioDestination}' -y -q:a 0 -map a '${task.metadata.finalAudioDestination}`,
                  ).then(async session => {
                    changeStatus(parseInt(task.id), 'combining', '');
                    const returnCode = await session.getReturnCode();
                    if (ReturnCode.isSuccess(returnCode)) {
                      await removeFileFromStorage(audioDestination);

                      final = await combineAudioAndVideo(
                        task.metadata.videoDestination,
                        task.metadata.finalAudioDestination,
                        task.metadata.finalDestination,
                        true,
                        parseInt(task.id),
                        task.metadata.Container,
                      );
                    } else if (ReturnCode.isCancel(returnCode)) {
                      console.log('CANCEL');
                      return false;
                    } else {
                      changeStatus(parseInt(task.id), 'failed', '');
                      console.log('ERROR');
                      return false;
                    }
                  });
                } catch (error) {
                  changeStatus(parseInt(task.id), 'failed', '');
                  console.log(error);
                  return false;
                }
                await convert();
              };
            } else {
              changeStatus(task.id, 'converting', '');
              await convertToMp3(
                task.metadata.destination,
                task.metadata.Name,
                true,
                parseInt(task.id),
              );
              changeStatus(
                parseInt(task.id),
                'done',
                task.metadata.destination,
              );
            }
          })
          .error(error => {
            changeStatus(parseInt(task.id), 'failed', '');
            console.log('Download canceled due to error: ', error);
          });
      }
    };
    catchup();

    // share
    ReceiveSharingIntent.getReceivedFiles(
      files => {
        setShare(files);
        setShareFile(files);
        setCurrentSection(3);
        setCurrentTab('new');
        setTimeout(() => {
          // ReceiveSharingIntent.clearReceivedFiles();
          setShare(null);
        }, 1000);
      },

      error => {
        console.log(error);
      },
      'protube',
    );
  }, []);

  BackHandler.addEventListener('hardwareBackPress', function () {
    if (CurrentTab === 'player') {
      setCurrentTab('tracks');
      return true;
    } else {
      return false;
    }
  });

  permission = () => {
    Alert.alert('Permission Required', 'This app needs to read audio files!', [
      {
        text: 'I am ready',
        onPress: () => {
          getPermission();
        },
      },
      {
        text: 'cancel',
        onPress: () => {
          permission();
        },
      },
    ]);
  };

  getPermission = async () => {
    const permission = await MediaLibrary.getPermissionsAsync();
    if (permission.granted) {
      await getAudio();
      await getVideo();
    } else {
      console.log('wtf 2');
    }

    if (!permission.canAskAgain && !permission.granted) {
      console.log('wtf');
      permission();
    }

    if (!permission.granted && permission.canAskAgain) {
      const {status, canAskAgain} =
        await MediaLibrary.requestPermissionsAsync();
      if (status === 'denied' && canAskAgain) {
        permission();
      }

      if (status === 'granted') {
        await getAudio();
        await getVideo();
      }
      if (status === 'denied' && !canAskAgain) {
        permission();
      }
    }
  };

  const getAudio = async () => {
    let {totalCount} = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.audio,
    });

    let media = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.audio,
      first: totalCount,
    });

    setAudioList(await combine(media.assets, DownloadList, 'audio'));
  };

  const getVideo = async () => {
    let {totalCount} = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.video,
    });

    let media = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.video,
      first: totalCount,
    });

    setVideoList(combine(media.assets, DownloadList, 'video'));
  };

  const changeTrack = async index => {
    if (Current) {
      Current.stop(() => {
        Current.play();
      });
      Current.release();
    }

    let uri = AudioList[index].Id
      ? 'file:///' + AudioList[index].uri
      : AudioList[index].uri;

    console.log(uri);

    let c = new Sound(uri, Sound.MAIN_BUNDLE, error => {
      if (error) {
        console.log('failed to load the sound', error);
        return;
      }
    });
    setTimeout(() => {
      c.play();
    }, 100);
    setCurrent(c);
  };

  const Play = async () => {
    Current.play(async success => {
      console.log('play : ');
      console.log(success);
      if (success && Loop === 2) {
        await Pause();
        Current.setCurrentTime(0);
        await Play();
      } else if (success) {
        await nextSong();
      }
    });
    SETPlaying(true);
  };

  const Pause = async () => {
    Current.pause(success => {
      console.log('pause : ');
      console.log(success);
      success && SETPlaying(true);
    });
    SETPlaying(false);
  };

  const playAndPause = async () => {
    if (!Playing) {
      Play();
    } else {
      Pause();
    }
  };

  //* next and pre
  const nextSong = async () => {
    //stop the song
    Current.stop(() => {
      Current.play();
    });

    // release (remove it from player)
    Current.release();

    if (UsingPlaylist) {
      let name = AudioList[CurrentFileIndex].Id
        ? AudioList[CurrentFileIndex].Name
        : AudioList[CurrentFileIndex].filename;

      let index;

      UsingPlaylist.Items.map((e, i) => {
        if (e.Name && e.Name === name) {
          index = i;
          if (UsingPlaylist.Items[i + 1]) {
            name = UsingPlaylist.Items[i + 1].Id
              ? UsingPlaylist.Items[i + 1].Name
              : UsingPlaylist.Items[i + 1].filename;
          } else {
            name = UsingPlaylist.Items[0].Id
              ? UsingPlaylist.Items[0].Name
              : UsingPlaylist.Items[0].filename;
          }
        } else if (e.filename && e.filename === name) {
          index = i;
          if (UsingPlaylist.Items[i + 1]) {
            name = UsingPlaylist.Items[i + 1].Id
              ? UsingPlaylist.Items[i + 1].Name
              : UsingPlaylist.Items[i + 1].filename;
          } else {
            name = UsingPlaylist.Items[0].Id
              ? UsingPlaylist.Items[0].Name
              : UsingPlaylist.Items[0].filename;
          }
        }
      });

      AudioList.map((e, i) => {
        if (e.Name && e.Name === name) {
          index = i;
        } else if (e.filename && e.filename === name) {
          index = i;
        }
      });
      setCurrentFileIndex(index);
      await changeTrack(index);
      Current.setCurrentTime(0);
      setCurrentTime(0);
    } else {
      if (CurrentFileIndex < AudioList.length - 1) {
        setCurrentFileIndex(CurrentFileIndex + 1);
        await changeTrack(CurrentFileIndex + 1);
      } else {
        setCurrentFileIndex(0);
        await changeTrack(0);
      }
      Current.setCurrentTime(0);
      setCurrentTime(0);
    }
  };

  const previousSong = async () => {
    //stop the song
    Current.stop(() => {
      Current.play();
    });

    // release (remove it from player)
    Current.release();

    console.log('UsingPlaylist');
    console.log(UsingPlaylist);

    if (UsingPlaylist) {
      let name = AudioList[CurrentFileIndex].Id
        ? AudioList[CurrentFileIndex].Name
        : AudioList[CurrentFileIndex].filename;

      let index;

      UsingPlaylist.Items.map((e, i) => {
        if (e.Name && e.Name === name) {
          index = i;
          if (UsingPlaylist.Items[i - 1]) {
            name = UsingPlaylist.Items[i - 1].Id
              ? UsingPlaylist.Items[i - 1].Name
              : UsingPlaylist.Items[i - 1].filename;
          } else {
            name = UsingPlaylist.Items[UsingPlaylist.Items.length - 1].Id
              ? UsingPlaylist.Items[UsingPlaylist.Items.length - 1].Name
              : UsingPlaylist.Items[UsingPlaylist.Items.length - 1].filename;
          }
        } else if (e.filename && e.filename === name) {
          index = i;
          if (UsingPlaylist.Items[i - 1]) {
            name = UsingPlaylist.Items[i - 1].Id
              ? UsingPlaylist.Items[i - 1].Name
              : UsingPlaylist.Items[i - 1].filename;
          } else {
            name = UsingPlaylist.Items[UsingPlaylist.Items.length - 1].Id
              ? UsingPlaylist.Items[UsingPlaylist.Items.length - 1].Name
              : UsingPlaylist.Items[UsingPlaylist.Items.length - 1].filename;
          }
        }
      });

      AudioList.map((e, i) => {
        if (e.Name && e.Name === name) {
          index = i;
        } else if (e.filename && e.filename === name) {
          index = i;
        }
      });
      setCurrentFileIndex(index);
      await changeTrack(index);
      Current.setCurrentTime(0);
      setCurrentTime(0);
    } else {
      if (CurrentFileIndex > 0) {
        setCurrentFileIndex(CurrentFileIndex - 1);
        await changeTrack(CurrentFileIndex - 1);
      } else {
        setCurrentFileIndex(AudioList.length - 1);
        await changeTrack(AudioList.length - 1);
      }
      Current.setCurrentTime(0);
      setCurrentTime(0);
    }
  };

  const removeFromPlaylist = (playlistName, songId) => {
    console.log(playlistName, songId);
    let temp = JSON.parse(PlayList);
    let index;
    temp.lists.map((L, i) => {
      if (L.Name === playlistName) {
        index = i;
      }
    });
    temp.lists[index].Items = temp.lists[index].Items.filter(
      i => i.Id !== songId,
    );
    setPlayList(JSON.stringify(temp));
  };

  return (
    <root.Provider
      value={{
        AudioList,
        CurrentFileIndex,
        SETCurrentFileIndex,
        Current,
        nextSong,
        previousSong,
        changeTrack,
        CurrentSection,
        SETCurrentSection,
        CurrentTab,
        SETCurrentTab,
        Loop,
        SETLoop,
        getAudio,
        activatePopup,
        Popup,
        popupCodes,
        Playing,
        SETPlaying,
        playAndPause,
        Play,
        Pause,
        SETCurrentTime,
        CurrentTime,
        VideoList,
        getVideo,
        Share,
        ShareFile,
        pageLeft,
        PlaylistPopup,
        SETPlaylistPopup,
        removeFromPlaylist,
        UsingPlaylist,
        SETUsingPlaylist,
      }}>
      {children}
    </root.Provider>
  );
}
