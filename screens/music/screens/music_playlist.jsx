import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import {useMMKVString} from 'react-native-mmkv';
import PlayListItem from '../../components/music/PlayListItem';
import ListItem from '../../components/music/ListItem';
import {FlashList} from '@shopify/flash-list';
import {root} from '../../../context/root';

const MusicPlaylist = () => {
  const {AudioList} = useContext(root);

  const [Panel, setPanel] = useState(false);
  const [PlayList, setPlayList] = useMMKVString('PlayList');
  const [SelectedPlaylist, setSelectedPlaylist] = useState();

  const [Name, setName] = useState('');

  const addPlaylist = () => {
    if (JSON.parse(PlayList).lists.find(List => List.Name === Name)) {
      console.log('this playlist already exist');
    } else {
      let pre = JSON.parse(PlayList);
      pre.lists.push({Name, Items: []});
      setPlayList(JSON.stringify(pre));
    }
  };

  useEffect(() => {
    if (SelectedPlaylist) {
      setSelectedPlaylist(
        JSON.parse(PlayList).lists.find(
          List => List.Name === SelectedPlaylist.Name,
        ),
      );
    }
  }, [PlayList]);

  return (
    <KeyboardAvoidingView behavior={'height'} style={styles.playList}>
      {SelectedPlaylist ? (
        <>
          <View style={styles.playlistBox}>
            {SelectedPlaylist.Items.length > 0 ? (
              <FlashList
                data={SelectedPlaylist.Items}
                extraData={PlayList}
                // refreshing={refreshing}
                // onRefresh={async () => await getAudio()}
                renderItem={({item}) => {
                  //! get the real index
                  let index;
                  AudioList.map((e, i) => {
                    if (e.Name && e.Name === item.Name) {
                      index = i;
                    } else if (e.filename && e.filename === item.filename) {
                      index = i;
                    }
                  });

                  return (
                    <ListItem
                      item={item}
                      index={index}
                      playList={SelectedPlaylist}
                    />
                  );
                }}
                estimatedItemSize={200}
              />
            ) : (
              <Text>this playlist is empty</Text>
            )}
          </View>
          <View
            // onPress={() => {
            //   addPlaylist();
            //   setPanel(false);
            // }}
            style={styles.playlistBtn}>
            <TouchableOpacity>
              <Text style={styles.playlistBtnText}>play</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.playlistBtnText}>remove</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.playlistBtnText}>change</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelectedPlaylist()}>
              <Text style={styles.playlistBtnText}>back</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : Panel ? (
        <>
          <View style={styles.addListPanel}>
            <TextInput
              style={styles.nameInput}
              onChangeText={text => setName(text)}
              // onSubmitEditing={() => addPlaylist()}
              value={Name}
              placeholder="playlist name"
              placeholderTextColor="#ccc"
            />
          </View>
          <TouchableOpacity
            onPress={() => {
              addPlaylist();
              setPanel(false);
            }}
            style={styles.addListBtn}>
            <Text style={styles.addListBtnText}>add playlist</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <ScrollView style={styles.listBox}>
            <View style={styles.list}>
              {JSON.parse(PlayList).lists.map(i => {
                return (
                  <PlayListItem
                    setSelectedPlaylist={setSelectedPlaylist}
                    item={i}
                  />
                );
              })}
            </View>
          </ScrollView>

          <TouchableOpacity
            onPress={() => {
              setPanel(true);
            }}
            style={styles.addListBtn}>
            <Text style={styles.addListBtnText}>new playlist</Text>
          </TouchableOpacity>
        </>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  playList: {
    width: '100%',
    height: '100%',
    paddingBottom: 5,
  },
  playlistBox: {
    width: '95%',
    flex: 1,
    alignSelf: 'center',
  },
  playlistBtn: {
    width: '93%',
    height: '6%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    alignSelf: 'center',
    backgroundColor: 'green',
    marginTop: 5,
    borderRadius: 5,
  },

  playlistBtnText: {
    fontSize: 20,
    color: '#fff',
  },

  addListPanel: {
    width: '95%',
    flex: 1,
    alignSelf: 'center',
    borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  nameInput: {
    width: '90%',
    borderWidth: 1,
    borderRadius: 5,
    color: '#fff',
    borderColor: '#fff',
  },

  listBox: {
    width: '95%',
    height: '90%',
    alignSelf: 'center',
  },

  list: {
    width: '100%',
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  addListBtn: {
    width: '93%',
    height: '6%',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: 'green',
    marginTop: 5,
    borderRadius: 5,
  },

  addListBtnText: {
    fontSize: 20,
    color: '#fff',
  },
});

export default MusicPlaylist;
