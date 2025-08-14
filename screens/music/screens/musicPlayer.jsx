import Slider from '@react-native-community/slider';
import React, {useEffect, useContext, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import Sound from 'react-native-sound';
import {timeCalculation} from '../../components/timeCalculation';
import {root} from '../../../context/root';
import PlayListItem from '../../components/music/PlayListItem';
import {useMMKVString} from 'react-native-mmkv';
import PlayerPlayListItem from '../../components/music/PlayerPlayListItem';

Sound.setCategory('Playback');

const MusicPlayer = () => {
  const [PlayList, setPlayList] = useMMKVString('PlayList');
  const {
    AudioList,
    CurrentFileIndex,
    Current,
    nextSong,
    previousSong,
    Playing,
    SETPlaying,
    playAndPause,
    Play,
    Pause,
    SETCurrentTime,
    CurrentTime,
    PlaylistPopup,
    SETPlaylistPopup,
  } = useContext(root);

  const [Switch, setSwitch] = useState(false);
  const [Fake, setFake] = useState(0);

  const [SelectedPlaylist, setSelectedPlaylist] = useState([]);

  //* get current time
  useEffect(() => {
    let timer = setInterval(async () => {
      await Current.getCurrentTime(res => SETCurrentTime(res));
    }, 1000);

    return function cleanup() {
      clearInterval(timer);
    };
  });

  const selectPlaylist = Name => {
    if (!SelectedPlaylist.includes(Name)) {
      setSelectedPlaylist([...SelectedPlaylist, Name]);
    }
  };

  const removeFromPlaylist = index => {
    if (SelectedPlaylist.includes(index)) {
      let selected = SelectedPlaylist.filter(f => f !== index);
      setPlayList(selected);

      let temp = JSON.parse(PlayList);
      temp.lists[i].Items.push(AudioList[CurrentFileIndex]);

      setSelectedPlaylist([...SelectedPlaylist, index]);
    }
  };

  const addToPlaylist = () => {
    let temp = JSON.parse(PlayList);
    SelectedPlaylist.map(Name => {
      console.log('Name', Name);
      let index = temp.lists.findIndex(i => i.Name === Name);
      temp.lists[index].Items.push(AudioList[CurrentFileIndex]);
    });
    setPlayList(JSON.stringify(temp));
    setSelectedPlaylist([]);

    setTimeout(() => {
      console.log(PlayList);
    }, 500);
  };

  return (
    <View style={styles.MusicPlayer}>
      <View style={styles.coverBox}>
        <Image
          style={styles.cover}
          source={
            AudioList[CurrentFileIndex].ImageLocation
              ? {uri: 'file:///' + AudioList[CurrentFileIndex].ImageLocation}
              : require('../../icon.png')
          }
        />
        <Text style={styles.title}>
          {AudioList[CurrentFileIndex].filename
            ? AudioList[CurrentFileIndex].filename
            : AudioList[CurrentFileIndex].Name}
        </Text>
      </View>
      <View style={styles.sliderBox}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={Math.floor(Current._duration)}
          step={1}
          minimumTrackTintColor="#A58463"
          maximumTrackTintColor="#fff"
          thumbTintColor="#A58463"
          value={Switch ? Fake : Math.floor(CurrentTime)}
          onValueChange={value => {
            setFake(value);
          }}
          onTouchStart={() => {
            console.log('touch');
            setSwitch(true);
            Pause();
          }}
          onSlidingComplete={value => {
            SETCurrentTime(value);
            console.log('value2 : ' + value);
            Current.setCurrentTime(value);
            SETCurrentTime(value);

            Play();
            setSwitch(false);
          }}
        />

        <View style={styles.sliderData}>
          <Text style={styles.sliderDataText}>
            {Switch
              ? timeCalculation(Math.floor(Fake))
              : timeCalculation(Math.floor(CurrentTime))}
          </Text>
          <Text style={styles.sliderDataText}>
            {timeCalculation(Math.floor(Current._duration))}
          </Text>
        </View>
      </View>

      <View style={styles.controllerBox}>
        <View style={styles.controller}>
          <TouchableOpacity
            onPress={() => {
              previousSong();
              SETCurrentTime(0);
            }}>
            <Image source={require('../../L.png')} />
          </TouchableOpacity>
          <TouchableOpacity onPress={playAndPause}>
            {Current && (
              <Image
                source={
                  !Playing
                    ? require('../../play.png')
                    : require('../../pause.png')
                }
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              nextSong();
              SETCurrentTime(0);
            }}>
            <Image source={require('../../R.png')} />
          </TouchableOpacity>
        </View>
      </View>

      {PlaylistPopup && (
        <View style={styles.playlist}>
          <View style={styles.playlistHeader}>
            <Text style={styles.playlistHeaderText}>select playlist</Text>
          </View>

          <ScrollView style={styles.listBox}>
            {JSON.parse(PlayList).lists.map(i => {
              return (
                <PlayerPlayListItem
                  SelectedPlaylist={SelectedPlaylist}
                  selectPlaylist={selectPlaylist}
                  item={i}
                  file={AudioList[CurrentFileIndex]}
                />
              );
            })}
          </ScrollView>

          <View style={styles.playlistBtnBox}>
            <TouchableOpacity
              style={styles.playlistBtnBoxCancel}
              onPress={() => SETPlaylistPopup(false)}>
              <Text style={styles.playlistBtnBoxText}>cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => addToPlaylist()}
              style={styles.playlistBtnBoxDone}>
              <Text style={styles.playlistBtnBoxText}>done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  MusicPlayer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  coverBox: {
    position: 'relative',
    width: '95%',
    height: '77%',
    marginTop: '1%',
    borderRadius: 5,
    marginBottom: '3%',
    overflow: 'hidden',
  },

  cover: {
    width: '100%',
    height: '100%',
  },

  title: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    paddingVertical: '1.5%',
    paddingHorizontal: '2%',
    backgroundColor: 'rgba(0,0,0,.6)',
    color: '#fff',
  },

  sliderBox: {
    width: '97%',
    height: '5%',
  },

  sliderData: {
    width: '93%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'center',
  },

  sliderDataText: {
    color: 'rgba(255,255,255,.5)',
  },

  slider: {
    width: '100%',
  },

  controllerBox: {
    width: '100%',
    height: '15%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  controller: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },

  playlist: {
    position: 'absolute',
    bottom: 0,
    width: '95%',
    height: '25%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    borderRadius: 3,
  },

  playlistHeader: {
    flex: 0.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistHeaderText: {
    color: '#333',
    fontSize: 17,
  },

  listBox: {
    width: '95%',
    flex: 1,
  },

  playlistBtnBox: {
    flex: 0.4,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 5,
  },

  playlistBtnBoxCancel: {
    backgroundColor: 'red',
    width: '40%',
    height: '80%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  playlistBtnBoxDone: {
    backgroundColor: 'green',
    width: '40%',
    height: '85%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },

  playlistBtnBoxText: {
    color: '#fff',
    fontSize: 17,
  },
});

export default MusicPlayer;
