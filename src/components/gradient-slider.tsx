import { useEffect, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

const HEIGHT = 28;
const THUMB = 26;

interface GradientSliderProps {
  label: string;
  stops: string[];
  value: number;
  onChange: (value: number) => void;
}

// Estado do arraste fora do React: o PanResponder é criado uma vez só e precisa ler
// a largura e o onChange mais recentes.
class DragState {
  private startX = 0;
  private width = 0;

  constructor(private onChange: (value: number) => void) {}

  setOnChange(onChange: (value: number) => void) {
    this.onChange = onChange;
  }

  setWidth(width: number) {
    this.width = width;
  }

  start(x: number) {
    this.startX = x;
    this.emit(x);
  }

  move(dx: number) {
    this.emit(this.startX + dx);
  }

  private emit(x: number) {
    this.onChange(Math.min(1, Math.max(0, x / Math.max(1, this.width))));
  }
}

// Barra com gradiente que se arrasta ou toca para escolher um valor de 0 a 1.
export function GradientSlider({ label, stops, value, onChange }: GradientSliderProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const [drag] = useState(() => new DragState(onChange));
  useEffect(() => {
    drag.setOnChange(onChange);
  }, [drag, onChange]);

  const [responder] = useState(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        drag.start(event.nativeEvent.locationX);
      },
      onPanResponderMove: (_event, gesture) => {
        drag.move(gesture.dx);
      },
    });
  });

  const gradientId = `grad-${label.replace(/\W/g, '')}`;

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={styles.track}
      onLayout={(event) => {
        drag.setWidth(event.nativeEvent.layout.width);
        setWidth(event.nativeEvent.layout.width);
      }}
      {...responder.panHandlers}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height={HEIGHT}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              {stops.map((color, index) => (
                <Stop
                  key={`${color}-${index}`}
                  offset={stops.length === 1 ? 0 : index / (stops.length - 1)}
                  stopColor={color}
                />
              ))}
            </LinearGradient>
          </Defs>
          <Rect
            x="0"
            y="0"
            width="100%"
            height={HEIGHT}
            rx={HEIGHT / 2}
            fill={`url(#${gradientId})`}
          />
        </Svg>
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            left: Math.max(0, value * width - THUMB / 2),
            borderColor: theme.isDark ? '#FFFFFF' : '#16161A',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 3,
    backgroundColor: 'transparent',
  },
});
