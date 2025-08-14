import React, {useContext, useEffect, useState} from 'react';
import {View, StyleSheet} from 'react-native';
import {root} from '../../../context/root';
import {FlashList} from '@shopify/flash-list';
import ListItem from '../../components/video/ListItem';

const VideoAll = () => {
  const {VideoList, getVideo} = useContext(root);

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    console.log('VideoList');
    console.log(VideoList);
  }, []);

  return (
    <View style={styles.all}>
      <FlashList
        data={VideoList._j}
        refreshing={refreshing}
        onRefresh={async () => await getVideo()}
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

export default VideoAll;
