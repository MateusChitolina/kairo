// Caminho interno da lib, apontado pelo vitest.config.mts só para os testes.
declare module 'android-widget-internals/widgets/FlexWidget.js' {
  export { FlexWidget } from 'react-native-android-widget';
}
declare module 'android-widget-internals/widgets/TextWidget.js' {
  export { TextWidget } from 'react-native-android-widget';
}
declare module 'android-widget-internals/api/build-widget-tree.js' {
  export function buildWidgetTree(element: unknown): unknown;
}
