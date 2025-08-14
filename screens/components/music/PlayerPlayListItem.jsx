import React from 'react';
import {StyleSheet, Text, TouchableOpacity, Image} from 'react-native';

const PlayerPlayListItem = ({item, selectPlaylist, SelectedPlaylist, file}) => {
  return (
    <TouchableOpacity
      onPress={() => {
        console.log(item.Items);
        if (
          item.Items.filter(e => e.Id && e.Id === file.Id).length === 0 ||
          item.Items.filter(e => e.filename && e.filename === file.filename)
            .length === 0
        ) {
          selectPlaylist(item.Name);
        }
      }}
      style={
        item.Items.filter(e => e.Id && e.Id === file.Id).length > 0
          ? [styles.playListItem, styles.playListItemActive2]
          : item.Items.filter(e => e.filename && e.filename === file.filename)
              .length > 0
          ? [styles.playListItem, styles.playListItemActive2]
          : SelectedPlaylist.includes(item.Name)
          ? [styles.playListItem, styles.playListItemActive]
          : styles.playListItem
      }>
      <Image style={styles.playListCover} source={require('../../icon.png')} />
      <Text style={styles.playListName}>{item.Name}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  playListItem: {
    width: '99%',
    backgroundColor: 'skyblue',
    marginVertical: '1%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderRadius: 5,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  playListItemActive: {
    backgroundColor: 'blue',
  },
  playListItemActive2: {
    backgroundColor: 'gold',
  },

  playListCover: {
    width: '15%',
    marginVertical: 5,
    marginHorizontal: 5,
    aspectRatio: 1,
    borderRadius: 5,
  },

  playListName: {
    color: '#000',
    fontSize: 17,
  },
});

export default PlayerPlayListItem;
