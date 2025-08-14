import React, {useContext} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
} from 'react-native';
import Animated from 'react-native-reanimated';
import {root} from '../../../../context/root';

const NavbarPopup = () => {
  const {Popup, popupCodes} = useContext(root);

  return (
    <Animated.View style={styles.navbar}>
      {popupCodes[`${Popup}`].options.map(e => {
        return (
          <TouchableOpacity
            style={styles.navbarText}
            onPress={() => {
              e.action();
            }}>
            <Text>{e.title}</Text>
          </TouchableOpacity>
        );
      })}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    position: 'absolute',
    width: Dimensions.get('window').width,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    flexDirection: 'row',
  },
});

export default NavbarPopup;
