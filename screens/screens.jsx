import React, {useContext, useEffect} from 'react';
import {Dimensions, StyleSheet, Text, View} from 'react-native';
import {root} from '../context/root';

import DownloadScreen from './download/download';
import VideoScreen from './video/video';
import MusicScreen from './music/music';
import HomeScreen from './home/home';
import PopupScreen from './popup';
import MusicController from './music/screens/music_controller';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

const Screens = () => {
  const {pageLeft, CurrentSection, CurrentTab, Popup} = useContext(root);

  let {width, height} = Dimensions.get('window');

  let controllerLeft = useSharedValue(0);
  let controllerMargin = useSharedValue(0);
  let controllerOpacity = useSharedValue(1);
  let controllerHeight = useSharedValue((height * 7) / 100);

  useEffect(() => {
    let x = width * CurrentSection;
    pageLeft.value = withTiming(-x, 100);

    if (
      CurrentSection === 0 ||
      (CurrentSection === 1 && CurrentTab !== 'player')
    ) {
      controllerHeight.value = withTiming((height * 7) / 100, 100);
      controllerLeft.value = withTiming(0, 100);
      controllerMargin.value = withTiming(0, 100);
      controllerOpacity.value = withTiming(1, 100);
    } else {
      controllerLeft.value = withTiming(-width, 100);
      controllerMargin.value = withTiming(50, 100);
      controllerOpacity.value = withTiming(0, 100);
      controllerHeight.value = withTiming(0, 100);
      controllerMargin.value = withTiming(0, 1);
    }
  }, [CurrentSection]);

  const pageLeftAnimation = useAnimatedStyle(() => {
    return {
      left: pageLeft.value,
    };
  });

  const controllerLeftAnimation = useAnimatedStyle(() => {
    return {
      left: controllerLeft.value,
    };
  });

  const controllerAnimation = useAnimatedStyle(() => {
    return {
      height: controllerHeight.value,
      marginTop: controllerMargin.value,
      opacity: controllerOpacity.value,
    };
  });

  return (
    <View style={styles.screen}>
      {Popup > 0 && <PopupScreen />}
      <Animated.View style={[styles.pages, pageLeftAnimation]}>
        <HomeScreen />
        <MusicScreen />
        <VideoScreen />
        <DownloadScreen />
      </Animated.View>

      {CurrentTab !== 'player' ? (
        <Animated.View
          style={[
            styles.controller,
            controllerLeftAnimation,
            controllerAnimation,
          ]}>
          <MusicController />
        </Animated.View>
      ) : (
        ''
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  pages: {
    position: 'relative',
    flexDirection: 'row',
    flex: 1,
    width: Dimensions.get('window').width * 4,
    overflow: 'hidden',
  },
  controller: {
    width: '95%',
    alignSelf: 'center',
  },
});

export default Screens;
