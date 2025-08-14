import React, {useContext, useEffect} from 'react';
import {View, StyleSheet, Text, Dimensions} from 'react-native';
import {root} from '../../context/root';
import VideoAll from './screens/video_all';
import VideoAuthor from './screens/video_author';
import VideoGroup from './screens/video_group';

const VideoScreen = () => {
  const {CurrentTab} = useContext(root);

  return (
    <View style={styles.video}>
      {CurrentTab === 'videos' ? (
        <VideoAll />
      ) : CurrentTab === 'author' ? (
        <VideoAuthor />
      ) : CurrentTab === 'group' ? (
        <VideoGroup />
      ) : (
        <VideoAll />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  video: {
    flex: 1,
    paddingTop: '.4%',
    width: Dimensions.get('window').width,
    justifyContent: 'space-between',
  },
});

export default VideoScreen;
