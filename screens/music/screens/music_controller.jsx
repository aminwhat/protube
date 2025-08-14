import React, {useContext, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {root} from '../../../context/root';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const MusicController = () => {
  const {
    AudioList,
    CurrentFileIndex,
    Current,
    SETCurrentTab,
    CurrentSection,
    SETCurrentSection,
    Playing,
    playAndPause,
  } = useContext(root);

  const innerFillWidth = useSharedValue(0);

  const innerFillWidthAnimation = useAnimatedStyle(() => {
    return {
      width: withTiming(innerFillWidth.value, {duration: 250}),
    };
  });

  //* get current time
  useEffect(() => {
    let timer = setInterval(async () => {
      Current &&
        (await Current.getCurrentTime(
          res =>
            (innerFillWidth.value =
              ((res / Current._duration) *
                Dimensions.get('window').width *
                97) /
              100),
        ));
    }, 300);

    return function cleanup() {
      clearInterval(timer);
    };
  });

  const goToPlayer = () => {
    if (Current) {
      if (CurrentSection === 0) {
        SETCurrentSection(1);
      }
      SETCurrentTab('player');
    }
  };

  return (
    <TouchableOpacity onPress={goToPlayer} style={styles.controller}>
      <Image
        style={styles.cover}
        source={
          CurrentFileIndex && AudioList[CurrentFileIndex].ImageLocation
            ? {uri: 'file:///' + AudioList[CurrentFileIndex].ImageLocation}
            : require('../../icon.png')
        }
      />

      <View style={styles.info}>
        <TouchableOpacity style={styles.BTN} onPress={playAndPause}>
          {Current ? (
            <Image
              style={styles.BTNImage}
              source={
                !Playing
                  ? require('../../play.png')
                  : require('../../pause.png')
              }
            />
          ) : (
            <Text>?</Text>
          )}
        </TouchableOpacity>
        {Current ? (
          <Text numberOfLines={1} style={styles.title}>
            {AudioList[CurrentFileIndex].filename
              ? AudioList[CurrentFileIndex].filename
              : AudioList[CurrentFileIndex].Name}
          </Text>
        ) : (
          <Text style={styles.title}>play random</Text>
        )}
      </View>

      <View style={styles.fill}>
        <Animated.View style={[styles.innerFill, innerFillWidthAnimation]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  controller: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
  },
  cover: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 5,
    alignSelf: 'center',
    marginLeft: 5,
  },
  info: {
    flex: 7.5,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 8,
  },
  fill: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(72,72,72,.3)',
    zIndex: -1,
    elevation: -1,
    borderRadius: 10,
    borderColor: 'rgb(85,85,85)',
    borderWidth: 2,
    overflow: 'hidden',
  },
  innerFill: {
    height: '100%',
    backgroundColor: '#A58463',
  },
  BTN: {
    width: '10%',
    aspectRatio: 1,
    borderRadius: 500,
    position: 'absolute',
    right: '2%',
    backgroundColor: 'rgb(72,72,72)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    elevation: 50,
    borderWidth: 1,
    borderColor: 'rgb(100,100,100)',
  },
  BTNImage: {
    width: '55%',
    height: '55%',
  },
});

export default MusicController;
