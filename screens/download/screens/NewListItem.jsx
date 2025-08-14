import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity, Text} from 'react-native';

const NewListItem = ({item, addVideo}) => {
  const [Selected, setSelected] = useState(false);

  return (
    <TouchableOpacity
      style={styles.Item}
      onPress={() => {
        console.log(item);
        Selected ? setSelected(false) : setSelected(true);
        addVideo(item);
      }}>
      <View style={Selected ? styles.ItemLightOn : styles.ItemLight} />
      <Text>{item.container}</Text>
      <Text>{item.qualityLabel}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  Item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    height: '100%',
    paddingVertical: 5,
    aspectRatio: 1,
    borderWidth: 1,
    borderRadius: 5,
    marginHorizontal: 10,
  },
  ItemLight: {
    width: 10,
    aspectRatio: 1,
    borderRadius: 500,
    borderWidth: 1,
  },
  ItemLightOn: {
    width: 10,
    aspectRatio: 1,
    borderRadius: 500,
    borderWidth: 1,
    backgroundColor: 'green',
  },
});

export default NewListItem;
