import React, {useContext} from 'react';
import {View, StyleSheet, Image} from 'react-native';
import {TouchableOpacity} from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import {root} from '../../../../context/root';

const NavbarPlayer = () => {
  const {Loop, SETLoop, SETPlaylistPopup} = useContext(root);

  return (
    <Animated.View style={styles.navbar}>
      <View style={styles.navbarBox}>
        <TouchableOpacity style={styles.navbarImageBox} onPress={() => {}}>
          <Image
            style={styles.navbarImage}
            source={require('../../../assets/shuffle.png')}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.navbarBox}>
        <TouchableOpacity style={styles.navbarImageBox} onPress={() => {}}>
          <Image
            style={styles.navbarImage}
            source={require('../../../assets/playlist.png')}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.navbarBox}>
        <TouchableOpacity style={styles.navbarImageBox} onPress={() => {}}>
          <Image
            style={styles.navbarImage}
            source={require('../../../assets/like.png')}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.navbarBox}>
        <TouchableOpacity
          style={styles.navbarImageBox}
          onPress={() => {
            SETPlaylistPopup(true);
          }}>
          <Image
            style={styles.navbarImage}
            source={require('../../../assets/addToPlaylist.png')}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.navbarBox}>
        <TouchableOpacity
          style={styles.navbarImageBox}
          onPress={() => {
            SETLoop();
          }}>
          <Image
            style={styles.navbarImage}
            source={
              Loop === 0
                ? require('../../../assets/loopOff.png')
                : Loop === 1
                ? require('../../../assets/loopAll.png')
                : require('../../../assets/loopOnce.png')
            }
          />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
    flexDirection: 'row',
  },

  navbarBox: {
    height: '90%',
    aspectRatio: 1,
    borderRadius: 500,
    overflow: 'hidden',
  },

  navbarImageBox: {
    height: '100%',
    aspectRatio: 1,
    borderRadius: 500,
  },

  navbarImage: {
    height: '100%',
    aspectRatio: 1,
  },
});

export default NavbarPlayer;
