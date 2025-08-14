import React, {useContext, useState} from 'react';
import {Dimensions, StyleSheet, Text, View} from 'react-native';
import MusicAll from './screens/music_all';
import MusicPlaylist from './screens/music_playlist';
import MusicFilter from './screens/music_filter';
import MusicPlayer from './screens/musicPlayer';
import {root} from '../../context/root';

const MusicScreen = () => {
  const {CurrentTab} = useContext(root);

  return (
    <View style={styles.music}>
      {CurrentTab === 'tracks' ? (
        <MusicAll />
      ) : CurrentTab === 'playlist' ? (
        <MusicPlaylist />
      ) : CurrentTab === 'filter' ? (
        <MusicFilter />
      ) : CurrentTab === 'player' ? (
        <MusicPlayer />
      ) : (
        <MusicAll />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  music: {
    flex: 1,
    paddingTop: '.5%',
    width: Dimensions.get('window').width,
    justifyContent: 'space-between',
  },
});

export default MusicScreen;
