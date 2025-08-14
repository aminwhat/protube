import React from 'react';
import {View, StyleSheet, Text, TouchableOpacity, Image} from 'react-native';

const PlayListItem = ({item, setSelectedPlaylist}) => {
  return (
    <TouchableOpacity
      onPress={() => {
        setSelectedPlaylist(item);
      }}
      style={styles.playListItem}>
      <Image
        style={styles.playListCover}
        source={
          item.Items[0]
            ? {uri: 'file:///' + item.Items[0].ImageLocation}
            : require('../../icon.png')
        }
      />
      <View style={styles.blur} />
      <Text style={styles.name}>{item.Name}</Text>
      <View style={styles.countBox}>
        <Text style={styles.count}>{item.Items.length}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  playListItem: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: 'skyblue',
    borderRadius: 5,
    marginVertical: '1%',
    marginHorizontal: '1%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  playListCover: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: -5,
  },
  blur: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: -3,
    backgroundColor: 'rgba(150,150,150,.3)',
  },
  name: {
    fontSize: 20,
    color: 'black',
  },
  countBox: {
    position: 'absolute',
    width: '12%',
    height: '12%',
    right: 0,
    bottom: 0,
    backgroundColor: 'black',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 8,
  },
  count: {
    fontSize: 16,
    color: '#fff',
    lineHeight: 21,
  },
});

export default PlayListItem;
