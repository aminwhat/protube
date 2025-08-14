import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Image,
  TextInput,
  Text,
  Alert,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import {useMMKVString} from 'react-native-mmkv';
import {downloadCover} from '../../components/download/downloadCover';
import {getInfo} from '../../components/download/getVideoInfo';
import {root} from '../../../context/root';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Clipboard from '@react-native-clipboard/clipboard';
import {FlashList} from '@shopify/flash-list';
import NewListItem from './NewListItem';

const New = () => {
  const {SETCurrentTab, ShareFile, activatePopup} = useContext(root);

  const [AnalyzingLink, setAnalyzingLink] = useState(false);
  const [DownloadingCover, setDownloadingCover] = useState(false);

  const [ImageLoading, setImageLoading] = useState(false);
  const [ImageLoadingProgress, setImageLoadingProgress] = useState(0);

  const [DownloadList, setDownloadList] = useMMKVString('DownloadList');

  const [Name, setName] = useState('');
  const [ImageLink, setImageLink] = useState('');
  const [LowImageLink, setLowImageLink] = useState('');
  const [AudioLink, setAudioLink] = useState();
  const [VideoLink, setVideoLink] = useState();
  const [Author, setAuthor] = useState('');
  const [Views, setViews] = useState();
  const [Description, setDescription] = useState('');
  const [Category, setCategory] = useState('');

  const [SelectedVideos, setSelectedVideos] = useState([]);
  const [SelectedAudio, setSelectedAudio] = useState(false);

  const [CurrentStep, setCurrentStep] = useState(1);
  const [Link, setLink] = useState('');
  const [Mood, setMood] = useState('read');

  const panelOpacity = useSharedValue(1);

  const recommendationHeight = useSharedValue('69.5%');
  const panelHeight = useSharedValue('29.5%');
  const stepOneOpacity = useSharedValue(1);
  const stepOneDisplay = useSharedValue('flex');
  const stepTwoOpacity = useSharedValue(0);
  const stepTwoDisplay = useSharedValue('none');
  const checkButtonsWidth = useSharedValue(70);
  const ButtonsWidth = useSharedValue(70);

  useEffect(() => {
    if (ShareFile) {
      if (ShareFile.length > 0 && CurrentStep === 1) {
        setSelectedVideos([]);
        setSelectedAudio(false);

        setLink(ShareFile[0].weblink);
        check(ShareFile[0].weblink);
      } else {
        activatePopup(100);
      }
    }
  }, [ShareFile]);

  const download = async status => {
    setDownloadingCover(true);
    let ImageLocation = await downloadCover(ImageLink, Name);
    setDownloadingCover(false);
    let list;
    let newId;
    if (DownloadList && JSON.parse(DownloadList).items.length > 0) {
      list = JSON.parse(DownloadList);
      newId = list.items[list.items.length - 1].Id + 1;
    } else {
      list = {items: []};
      newId = 1;
    }

    SelectedVideos.map((I, index) => {
      list.items.push({
        Id: newId + index,
        Name,
        Source: Link,
        URL: {video: I.url, audio: AudioLink},
        Author,
        Queue: 'default',
        Status: status === 'later' ? 'waiting' : 'start',
        ImageLink,
        ImageLocation,
        Type: 'video',
        Category,
        Container: I.container,
        QualityLabel: I.qualityLabel,
      });
    });

    if (SelectedAudio) {
      if (DownloadList && JSON.parse(DownloadList).items.length > 0) {
        newId = list.items[list.items.length - 1].Id + 1;
      } else {
        newId = 1;
      }

      list.items.push({
        Id: newId,
        Name,
        Source: Link,
        URL: AudioLink,
        Author,
        Queue: 'default',
        Status: status === 'later' ? 'waiting' : 'start',
        ImageLink,
        ImageLocation,
        Type: 'audio',
        Category,
        Container: 'mp3',
        QualityLabel: null,
      });
    }

    setDownloadList(JSON.stringify(list));
    SETCurrentTab('All');
  };

  const check = async link => {
    setSelectedVideos([]);
    setSelectedAudio(false);
    try {
      let info = await getInfo(link ? link : Link);
      setName(
        info.Name.replaceAll('/', '-')
          .replaceAll('|', '')
          .replaceAll('?', '')
          .replace(/['"]+/g, ''),
      );

      setImageLink(info.ImageLink);
      setAudioLink(info.AudioLink);

      info.VideoLinks.sort((a, b) => {
        const containerA = a.container.toUpperCase(); // ignore upper and lowercase
        const containerB = b.container.toUpperCase(); // ignore upper and lowercase
        if (containerA < containerB) {
          return -1;
        }
        if (containerA > containerB) {
          return 1;
        }
        return 0;
      });
      let lastLink = '';
      let Links = [];
      info.VideoLinks.map(L => {
        if (lastLink !== `${L.container}_${L.qualityLabel}`) {
          Links.push(L);
          lastLink = `${L.container}_${L.qualityLabel}`;
        }
      });

      setVideoLink(Links);
      setLowImageLink(info.LowImageLink);
      setAuthor(info.Author);
      setViews(info.Views);
      setDescription(info.Description);
      setCategory(info.Category);

      setAnalyzingLink(false);
      panelOpacity.value = 1;
      ChangeStep();
    } catch (error) {
      setAnalyzingLink(false);
      panelOpacity.value = 1;
      Alert.alert('not a youtube page ahmad =P');
      console.log(error);
    }
  };

  const paste = async () => {
    let text = await Clipboard.getString();
    setLink(text);
  };

  const addVideo = item => {
    if (SelectedVideos.includes(item)) {
      setSelectedVideos(SelectedVideos.filter(e => e !== item));
    } else {
      setSelectedVideos([...SelectedVideos, item]);
    }
  };

  const panelOpacityAnimation = useAnimatedStyle(() => {
    return {
      opacity: withTiming(panelOpacity.value, {duration: 100}),
    };
  });

  const recommendationAnimation = useAnimatedStyle(() => {
    return {
      height: withTiming(recommendationHeight.value, {duration: 750}),
    };
  });

  const panelAnimation = useAnimatedStyle(() => {
    return {
      height: withTiming(panelHeight.value, {duration: 750}),
    };
  });

  const step1OpacityAnimation = useAnimatedStyle(() => {
    return {
      opacity: withTiming(stepOneOpacity.value, {duration: 750}),
    };
  });

  const step1DisplayAnimation = useAnimatedStyle(() => {
    return {
      display: stepOneDisplay.value,
    };
  });

  const step2OpacityAnimation = useAnimatedStyle(() => {
    return {
      opacity: withTiming(stepTwoOpacity.value, {duration: 750}),
    };
  });

  const step2DisplayAnimation = useAnimatedStyle(() => {
    return {
      display: stepTwoDisplay.value,
    };
  });

  const checkButtonsWidthAnimation = useAnimatedStyle(() => {
    return {
      width: withTiming(checkButtonsWidth.value, {duration: 750}),
    };
  });

  const ButtonsWidthAnimation = useAnimatedStyle(() => {
    return {
      width: withTiming(ButtonsWidth.value, {duration: 750}),
    };
  });

  function ChangeStep() {
    let step = CurrentStep === 1 ? 2 : CurrentStep === 2 ? 1 : 3;
    switch (step) {
      case 1:
        setCurrentStep(1);
        stepTwoOpacity.value = 0;
        stepTwoDisplay.value = 'none';
        stepOneDisplay.value = 'flex';
        stepOneOpacity.value = 1;
        panelHeight.value = '29.5%';
        recommendationHeight.value = '69.5%';
        ButtonsWidth.value = 70;
        checkButtonsWidth.value = 70;
        break;
      case 2:
        setCurrentStep(2);
        recommendationHeight.value = '0%';
        panelHeight.value = '100%';
        stepOneOpacity.value = 0;
        ButtonsWidth.value = (Dimensions.get('window').width * 92) / 100;
        checkButtonsWidth.value = 40;
        setTimeout(() => {
          stepOneDisplay.value = 'none';
          stepTwoDisplay.value = 'flex';
          stepTwoOpacity.value = 1;
        }, 750);
        break;
      case 3:
        break;

      default:
        break;
    }
  }

  return (
    <Animated.View style={[styles.new]}>
      {Mood === 'write' && (
        <View style={styles.URLPopup}>
          <TextInput
            style={styles.URLPopupInput}
            onChangeText={text => setLink(text)}
            onSubmitEditing={() => setMood('read')}
            value={Link}
            placeholder="Insert your text!"
          />
          <Text onPress={() => setMood('read')} style={styles.URLPopupSubmit}>
            submit
          </Text>
        </View>
      )}

      <View style={styles.box}>
        <Animated.View
          style={[
            styles.recommendation,
            recommendationAnimation,
            step1OpacityAnimation,
            step1DisplayAnimation,
          ]}></Animated.View>

        {DownloadingCover ? (
          <View style={styles.downloadingCoverImageBox}>
            <View style={styles.downloadingCoverImage}>
              <Text style={styles.downloadingCoverImageText}>
                downloading cover image
              </Text>
            </View>
          </View>
        ) : (
          ''
        )}

        <Animated.View style={[styles.panel, panelAnimation]}>
          <Animated.View
            style={[
              styles.inputBox,
              step1OpacityAnimation,
              step1DisplayAnimation,
              panelOpacityAnimation,
            ]}>
            <Animated.Text>place the link of the video here</Animated.Text>
            <Animated.View style={[styles.input]}>
              <TouchableOpacity
                style={styles.URLBox}
                onPress={() => !AnalyzingLink && setMood('write')}>
                <Text style={styles.URLBoxText} numberOfLines={1}>
                  {Link ? Link : 'Insert your URL'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pasteBTN}>
                <Text
                  onPress={() => !AnalyzingLink && paste()}
                  style={styles.pasteBTNText}>
                  paste
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          <Animated.View
            style={[styles.info, step2OpacityAnimation, step2DisplayAnimation]}>
            <Image
              style={styles.imagePreview}
              source={{
                uri: ImageLink,
              }}
              onLoadStart={() => setImageLoading(true)}
              onLoad={() => () => setImageLoading(true)}
            />
            <View style={styles.author}>
              <Image
                style={styles.authorImage}
                source={{
                  uri: Author.thumbnail,
                }}
                // onLoadStart={() => setImageLoading(true)}
                // onLoad={() => () => setImageLoading(true)}
                // onProgress={e => console.log(e)}
                //setImageLoadingProgress
              />

              <Text numberOfLines={1} style={styles.authorName}>
                {Author.name}
              </Text>
            </View>
            <Text style={styles.Name} numberOfLines={1}>
              {Name}
            </Text>
            <Text style={styles.Description} numberOfLines={3}>
              {Description}
            </Text>
            <View style={styles.List}>
              <TouchableOpacity
                onPress={() =>
                  SelectedAudio
                    ? setSelectedAudio(false)
                    : setSelectedAudio(true)
                }
                style={styles.ListAudio}>
                <View
                  style={SelectedAudio ? styles.ItemLightOn : styles.ItemLight}
                />
                <Text>mp3</Text>
                <Text>audio</Text>
              </TouchableOpacity>
              <View style={styles.ListVideo}>
                {VideoLink && (
                  <FlashList
                    data={VideoLink}
                    extraData={SelectedVideos}
                    horizontal={true}
                    renderItem={({item, index}) => {
                      // return Item(item, index);
                      return <NewListItem addVideo={addVideo} item={item} />;
                    }}
                    estimatedItemSize={15}
                  />
                )}
              </View>
            </View>
          </Animated.View>

          <Animated.View style={[styles.buttons, ButtonsWidthAnimation]}>
            <Animated.View
              style={[styles.checkButtonsBox, checkButtonsWidthAnimation]}>
              <TouchableOpacity
                style={[styles.checkButtons]}
                onPress={() => {
                  if (CurrentStep === 1) {
                    panelOpacity.value = 0.5;
                    setAnalyzingLink(true);
                    check();
                  } else {
                    ChangeStep();
                  }
                }}>
                <Animated.Text
                  numberOfLines={1}
                  style={styles.checkButtonsText}>
                  {AnalyzingLink
                    ? 'Analyzing Link'
                    : CurrentStep === 1
                    ? 'Check'
                    : 'Back'}
                </Animated.Text>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              style={[
                styles.buttonsGroup,
                step2OpacityAnimation,
                step2DisplayAnimation,
              ]}>
              <Animated.View style={[styles.laterButtonsBox]}>
                <TouchableOpacity
                  onPress={() => !DownloadingCover && download('later')}
                  style={[styles.laterButtons]}>
                  <Text>later</Text>
                </TouchableOpacity>
              </Animated.View>
              <Animated.View style={[styles.downloadButtonsBox]}>
                <TouchableOpacity
                  onPress={() => !DownloadingCover && download('start')}
                  style={[styles.downloadButtons]}>
                  <Text>download</Text>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  new: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  URLPopup: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    backgroundColor: 'rgba(255,255,255,.6)',
  },
  URLPopupInput: {
    width: '90%',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  URLPopupSubmit: {
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 7,
    backgroundColor: 'green',
    borderRadius: 5,
    color: '#fff',
  },
  box: {
    display: 'flex',
    width: '98.5%',
    height: '97%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recommendation: {
    width: '98%',
    backgroundColor: 'rgba(230,230,230,.3)',
    borderRadius: 5,
  },
  panel: {
    width: '98%',
    backgroundColor: 'rgba(230,230,230,.3)',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderRadius: 5,
    paddingTop: 7,
  },
  inputBox: {
    width: '95%',
    height: '63%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  input: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  URLBox: {
    width: '83.5%',
    backgroundColor: '#fff',
    padding: 5,
    display: 'flex',
    justifyContent: 'center',
    borderRadius: 5,
    zIndex: 0,
  },
  URLBoxText: {
    color: '#000',
    zIndex: 50,
  },
  pasteBTN: {
    width: 50,
    height: 50,
    backgroundColor: 'rgb(50,50,50)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  pasteBTNText: {
    color: 'rgb(200,200,200)',
  },
  info: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  imagePreview: {
    width: '100%',
    height: '35%',
    alignSelf: 'center',
    borderRadius: 6,
    marginBottom: 10,
  },
  author: {
    width: '100%',
    height: '7%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 5,
  },
  authorImage: {
    height: '100%',
    aspectRatio: 1,
    borderRadius: 500,
  },
  authorName: {
    paddingLeft: 10,
  },
  Name: {
    marginTop: 5,
    marginBottom: 5,
  },

  List: {
    width: '100%',
    height: '10%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 100,
    position: 'absolute',
    bottom: 70,
    alignSelf: 'center',
  },
  ListAudio: {
    height: '100%',
    aspectRatio: 1,
    borderWidth: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    borderRadius: 5,
  },
  ItemLight: {
    width: 10,
    aspectRatio: 1,
    borderRadius: 500,
    borderWidth: 1,
  },
  ItemLightOn: {
    width: 10,
    aspectRatio: 1,
    borderRadius: 500,
    borderWidth: 1,
    backgroundColor: 'green',
  },
  ListVideo: {
    width: '80%',
    height: '100%',
    justifyContent: 'center',
  },

  buttons: {
    position: 'absolute',
    height: 50,
    alignItems: 'center',
    bottom: 5,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonsGroup: {
    width: '60%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  checkButtonsBox: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButtons: {
    backgroundColor: 'red',
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  checkButtonsText: {
    color: 'rgba(255,255,255,.9)',
  },
  downloadButtonsBox: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  laterButtonsBox: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButtons: {
    backgroundColor: '#4DB4FF',
    color: '#fff',
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    paddingHorizontal: 5,
  },
  laterButtons: {
    backgroundColor: '#4DFFB4',
    color: '#fff',
    height: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    paddingHorizontal: 5,
  },
  downloadingCoverImageBox: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,.0)',
    position: 'absolute',
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadingCoverImage: {
    width: '90%',
    height: '20%',
    backgroundColor: 'rgb(235,235,235)',
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderRadius: 5,
  },
  downloadingCoverImageText: {
    fontSize: 20,
  },
});

export default New;
