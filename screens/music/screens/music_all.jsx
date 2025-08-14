import React, {useContext, useEffect, useState} from 'react';
import {View, StyleSheet} from 'react-native';

import {root} from '../../../context/root';
import ListItem from '../../components/music/ListItem';
import {FlashList} from '@shopify/flash-list';

const MusicAll = () => {
  const {AudioList, getAudio} = useContext(root);

  const [refreshing, setRefreshing] = useState(false);

  return (
    <View style={styles.all}>
      <FlashList
        data={AudioList}
        refreshing={refreshing}
        onRefresh={async () => await getAudio()}
        renderItem={({item, index}) => {
          return <ListItem item={item} index={index} />;
        }}
        estimatedItemSize={200}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  all: {
    width: '100%',
    flex: 1,
    justifyContent: 'center',
    marginBottom: '4%',
  },
});

export default MusicAll;
