import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
} from 'react-native';

import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  ScrollView,
} from 'react-native-gesture-handler';

import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {root} from '../../../../context/root';

const sectionsLinks = [
  ['slide to right'],
  ['tracks', 'playlist', 'filter'],
  ['videos', 'author', 'group'],
  ['all', 'running', 'new', 'done', 'paused'],
];

const NavbarPages = () => {
  const {pageLeft, CurrentSection, Share, SETCurrentSection, SETCurrentTab} =
    useContext(root);
  let {width} = Dimensions.get('window');

  useEffect(() => {
    console.log(Share);
    if (Share) {
      let x = width * 3;
      pageLeft.value = withTiming(-x, 400);
      lastLeft.value = -x;
    }
  }, [Share]);

  let lastLeft = useSharedValue(0);

  const pageLeftAnimation = useAnimatedStyle(() => {
    return {
      left: pageLeft.value,
    };
  });

  const gesture = Gesture.Pan()
    .onUpdate(e => {
      console.log('==> ', lastLeft.value, e.translationX);
      pageLeft.value = lastLeft.value + e.translationX;
    })
    .onEnd(e => {
      if (e.translationX < -50) {
        let x;
        let p;

        if (CurrentSection === 3) {
          x = width * CurrentSection;
          p = CurrentSection;
        } else {
          x = width * (CurrentSection + 1);
          p = CurrentSection + 1;
        }
        lastLeft.value = -x;
        pageLeft.value = withTiming(-x, 100);
        runOnJS(SETCurrentSection)(p);
      } else if (e.translationX > 50) {
        let x;
        let p;

        if (CurrentSection === 0) {
          x = width * CurrentSection;
          p = CurrentSection;
        } else {
          x = width * (CurrentSection - 1);
          p = CurrentSection - 1;
        }
        lastLeft.value = -x;
        pageLeft.value = withTiming(-x, 100);
        runOnJS(SETCurrentSection)(p);
      } else {
        let x = width * CurrentSection;
        lastLeft.value = -x;
        pageLeft.value = withTiming(-x, 100);
      }
    });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.navbar, pageLeftAnimation]}>
        {sectionsLinks.map((P, I) => {
          return (
            <Animated.View style={[styles.item, styles[`item${I}`]]}>
              {P.map(L => {
                return (
                  <TouchableOpacity
                    onPress={() => {
                      SETCurrentTab(L);
                    }}>
                    <Text>{L}</Text>
                  </TouchableOpacity>
                );
              })}
            </Animated.View>
          );
        })}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  navbar: {
    position: 'relative',
    flexDirection: 'row',
    height: '100%',
    width: Dimensions.get('window').width * 4,
    overflow: 'hidden',
  },

  item: {
    position: 'absolute',
    width: Dimensions.get('window').width,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    flexDirection: 'row',
  },
  item0: {
    left: 0,
  },
  item1: {
    left: Dimensions.get('window').width * 1,
  },
  item2: {
    left: Dimensions.get('window').width * 2,
  },
  item3: {
    left: Dimensions.get('window').width * 3,
  },
});

export default NavbarPages;
