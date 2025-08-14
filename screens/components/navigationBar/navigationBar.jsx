import React, {useContext} from 'react';
import {View, StyleSheet, Text, Dimensions} from 'react-native';

import {root} from '../../../context/root';
import NavbarPlayer from './components/navbarPlayer';
import NavbarPopup from './components/navbarPopup';
import NavbarPages from './components/navbarPages';
import Animated from 'react-native-reanimated';

const NavigationBar = () => {
  const {CurrentSection, CurrentTab, Popup, popupCodes} = useContext(root);

  return (
    <Animated.View
      style={[
        styles.navbarBox,
        {
          backgroundColor: Popup
            ? popupCodes[`${Popup}`].backgroundColor
            : 'rgba(0,0,0,0)',
        },
      ]}>
      <Animated.View style={styles.navbar}>
        {CurrentSection === 1 && CurrentTab === 'player' ? (
          <NavbarPlayer />
        ) : Popup ? (
          <NavbarPopup />
        ) : (
          <NavbarPages />
        )}
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  navbarBox: {
    height: '6%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navbar: {
    height: '70%',
    width: '96.7%',
    backfaceVisibility: 'hidden',
    backgroundColor: '#A58463',
    borderRadius: 5,
    overflow: 'hidden',
  },
});

export default NavigationBar;
