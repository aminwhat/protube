import React, {useContext} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import {root} from '../../context/root';

const HomeScreen = () => {
  const {activatePopup} = useContext(root);

  return (
    <View style={styles.home}>
      <View style={styles.panel}></View>
      <View style={styles.options}>
        <TouchableOpacity style={styles.optionItem}>
          <Image
            style={styles.optionItemImage}
            source={require('../assets/connectToPc.png')}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.optionItem}>
          <Image
            style={styles.optionItemImage}
            source={require('../assets/messages.png')}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.optionItem}>
          <Image
            style={styles.optionItemImage}
            source={require('../assets/shop.png')}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.optionItem}>
          <Image
            style={styles.optionItemImage}
            source={require('../assets/theme.png')}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.optionItem}>
          <Image
            style={styles.optionItemImage}
            source={require('../assets/settings.png')}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.discoverYoutube}>
        <Text
          onPress={() => activatePopup(100)}
          style={styles.discoverYoutubeText}>
          discover youtube
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  home: {
    flex: 1,
    width: Dimensions.get('window').width,
  },
  panel: {
    width: '96%',
    flex: 1,
    backgroundColor: 'rgba(72,72,72,.3)',
    alignSelf: 'center',
    borderRadius: 5,
    marginVertical: '2.5%',
  },
  options: {
    width: '96%',
    height: '8%',
    backgroundColor: 'rgba(72,72,72,.3)',
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: '2.5%',
    borderRadius: 5,
  },
  optionItem: {
    height: '55%',
    aspectRatio: 1,
    borderRadius: 50,
  },
  optionItemImage: {
    height: '100%',
    aspectRatio: 1,
  },
  discoverYoutube: {
    width: '96%',
    height: '9%',
    backgroundColor: 'red',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '4%',
    borderRadius: 5,
  },

  discoverYoutubeText: {
    color: '#fff',
    fontSize: 28,
  },
});

export default HomeScreen;
