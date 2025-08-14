import API from './context/root';

import React, {useCallback, useEffect, useState} from 'react';
import {
  Dimensions,
  ImageBackground,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import NavigationBar from './screens/components/navigationBar/navigationBar';
import Screens from './screens/screens';

const App = () => {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <View style={styles.app}>
        <StatusBar hidden />
        <API>
          <ImageBackground
            style={styles.background}
            source={require('./screens/background.jpg')}>
            <Screens />
            <NavigationBar />
          </ImageBackground>
        </API>
      </View>
    </GestureHandlerRootView>
  );
};
const styles = StyleSheet.create({
  app: {
    height: Dimensions.get('window').height,
  },
  background: {
    flex: 1,
  },
});
export default App;
