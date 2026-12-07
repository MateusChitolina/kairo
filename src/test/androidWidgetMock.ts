// Só as primitivas de desenho da lib, que não dependem do React Native: o teste monta
// a árvore que o Android receberia.
export { FlexWidget } from 'android-widget-internals/widgets/FlexWidget.js';
export { TextWidget } from 'android-widget-internals/widgets/TextWidget.js';
export { buildWidgetTree } from 'android-widget-internals/api/build-widget-tree.js';
