import React, { memo, ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type Props = {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

function FadeInComponent({ children, delay = 0, style }: Props) {
  return (
    <Animated.View entering={FadeInDown.duration(220).delay(delay)} style={style}>
      {children}
    </Animated.View>
  );
}

export const FadeIn = memo(FadeInComponent);
