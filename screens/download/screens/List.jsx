import {FlashList} from '@shopify/flash-list';
import React, {useEffect, useState} from 'react';
import {View, StyleSheet, Text, Image, TouchableOpacity} from 'react-native';
import {useMMKVString} from 'react-native-mmkv';
import ListItem from './ListItem';

const List = ({CurrentTab}) => {
  const [DownloadList, setDownloadList] = useMMKVString('DownloadList');
  const [Data, setData] = useState();

  useEffect(() => {
    let temp;
    switch (CurrentTab) {
      case 'all':
        setData(JSON.parse(DownloadList).items.reverse());
        break;
      case 'running':
        temp = JSON.parse(DownloadList)
          .items.filter(e => e.Status === 'downloading')
          .reverse();
        setData(temp);
        break;
      case 'done':
        temp = JSON.parse(DownloadList)
          .items.filter(e => e.Status === 'done')
          .reverse();
        setData(temp);
        break;
      case 'paused':
        temp = JSON.parse(DownloadList)
          .items.filter(e => e.Status === 'waiting' || e.Status === 'paused')
          .reverse();
        setData(temp);
        break;

      default:
        break;
    }
  }, [CurrentTab]);

  return (
    <View style={styles.list}>
      {DownloadList && (
        <FlashList
          data={Data ? Data : JSON.parse(DownloadList).items.reverse()}
          renderItem={({item, index}) => {
            return <ListItem item={item} index={index} />;
          }}
          estimatedItemSize={200}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    //width: '100%',
    flex: 1,
    display: 'flex',
  },
});

export default List;
