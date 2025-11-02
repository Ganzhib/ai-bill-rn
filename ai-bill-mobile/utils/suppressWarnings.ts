// 抑制 react-native-web 在 SSR 时的 pointerEvents 弃用警告
// 这是一个已知的兼容性问题，不影响功能

if (typeof window === 'undefined') {
  // 仅在 SSR 环境中抑制警告
  const originalWarn = console.warn;
  console.warn = (...args: any[]) => {
    if (
      args[0] &&
      typeof args[0] === 'string' &&
      args[0].includes('props.pointerEvents is deprecated')
    ) {
      return; // 忽略这个特定警告
    }
    originalWarn.apply(console, args);
  };
}

