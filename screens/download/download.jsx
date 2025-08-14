import React, {useContext, useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Image,
  Dimensions,
} from 'react-native';

import NavigationBar from '../components/navigationBar/navigationBar';
import New from './screens/New';
import List from './screens/List';
import {root} from '../../context/root';

//! we dont need different routs or tabs we just filter data every time we get data

const DownloadScreen = () => {
  const {CurrentTab} = useContext(root);

  return (
    <View style={styles.download}>
      <View style={styles.list}>
        {CurrentTab === 'new' ? <New /> : <List CurrentTab={CurrentTab} />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  download: {
    flex: 1,
    paddingTop: '.3%',
    width: Dimensions.get('window').width,
  },
  list: {
    flex: 1,
  },
});

export default DownloadScreen;
