import React, {useContext} from 'react';
import {View, StyleSheet, Text, ScrollView} from 'react-native';
import {root} from '../../context/root';

const PopupScreen = () => {
  const {Popup, popupCodes} = useContext(root);
  return (
    <View
      style={[
        styles.main,
        {
          backgroundColor: Popup
            ? popupCodes[`${Popup}`].backgroundColor
            : 'rgba(0,0,0,0)',
        },
      ]}>
      <View style={styles.alertImageBox}></View>
      <View
        style={[
          styles.box,
          {
            backgroundColor: Popup
              ? popupCodes[`${Popup}`].panelBackground
              : 'rgb(0,0,0)',
          },
        ]}>
        <Text
          style={[
            styles.title,
            {
              backgroundColor: popupCodes[`${Popup}`].titleBackground,
              color: popupCodes[`${Popup}`].titleColor,
            },
          ]}>
          {popupCodes[`${Popup}`].title}
        </Text>
        <ScrollView>
          <Text
            style={[
              styles.message,
              {
                color: Popup
                  ? popupCodes[`${Popup}`].messageColor
                  : 'rgb(0,0,0)',
              },
            ]}>
            {popupCodes[`${Popup}`].message}
          </Text>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  alertImageBox: {
    width: '100%',
    height: '70%',
  },
  box: {
    width: '96%',
    height: '26%',
    backgroundColor: '#fff',
    borderRadius: 5,
    padding: 6,
  },
  title: {
    fontSize: 25,
    textAlign: 'center',
    backgroundColor: 'rgb(255,255,255)',
    borderRadius: 5,
    paddingVertical: 3,
  },
  message: {
    fontSize: 18,
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 3,
  },
});

export default PopupScreen;
