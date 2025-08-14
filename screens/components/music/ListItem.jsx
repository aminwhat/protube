import React, {useContext, useEffect, useState} from 'react';
import {View, StyleSheet, Image, Text, Dimensions} from 'react-native';
import {
  Gesture,
  GestureDetector,
  TouchableOpacity,
} from 'react-native-gesture-handler';
import {timeCalculation} from '../timeCalculation';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {root} from '../../../context/root';
import {removeFileFromStorage} from '../fileSystem/removeFileFromStorage';

const ListItem = ({item, index, playList}) => {
  const {
    SETCurrentFileIndex,
    CurrentFileIndex,
    changeTrack,
    SETCurrentTab,
    SETPlaying,
    removeFromPlaylist,
    SETUsingPlaylist,
  } = useContext(root);

  const [Width, setWidth] = useState(330);
  const [More, setMore] = useState(false);

  useEffect(() => {
    setWidth((Dimensions.get('window').width / 100) * 95);
  }, []);

  const xPosition = useSharedValue(0);

  const itemXPositionAnimation = useAnimatedStyle(() => {
    return {
      left: xPosition.value,
    };
  });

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

  const ITEM = (item, index) => {
    const remove = async () => {
      if (playList) {
        removeFromPlaylist(playList.Name, item.Id);
      } else {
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
      }
    };

    return (
      <GestureDetector gesture={gesture}>
        <View style={styles.body}>
          <View
            style={
              index === CurrentFileIndex ? styles.borderActive : styles.border
            }>
            <Animated.View style={[styles.firstLayer, itemXPositionAnimation]}>
              <TouchableOpacity
                style={styles.Item}
                onPress={() => {
                  if (playList) {
                    SETUsingPlaylist(playList);
                  } else {
                    SETUsingPlaylist();
                  }

                  if (index === CurrentFileIndex) {
                    SETCurrentTab('player');
                    SETPlaying(true);
                  } else {
                    changeTrack(index);
                    SETCurrentFileIndex(index);
                    SETCurrentTab('player');
                    SETPlaying(true);
                  }
                }}>
                <Image
                  style={styles.image}
                  source={
                    item.ImageLocation
                      ? {uri: 'file:///' + item.ImageLocation}
                      : require('../../icon.png')
                  }
                />
                <View style={styles.info}>
                  <Text style={styles.title}>
                    {item.Name ? item.Name : item.filename}
                  </Text>
                  <View style={styles.detail}>
                    <Text style={styles.detailText}>
                      {item.duration
                        ? timeCalculation(Math.floor(item.duration))
                        : '- : -'}
                    </Text>
                    <Text style={styles.detailText}>miss hentai</Text>
                  </View>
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
                <TouchableOpacity onPress={remove} style={styles.item}>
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

  return ITEM(item, index);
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

  borderActive: {
    borderWidth: 5,
    borderColor: 'rgba(216, 169, 53, 0.2)',
    borderRadius: 10,
    overflow: 'hidden',
    height: '100%',
    width: '100%',
    flexDirection: 'row',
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
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    color: '#fff',
    flexShrink: 1,
    height: 25,
  },
  image: {
    height: 53,
    width: 53,
    borderRadius: 6,
  },
  detailText: {
    fontSize: 10,
    color: '#fff',
    marginLeft: 5,
  },
});

export default ListItem;
