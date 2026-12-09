import { renderToString } from 'react-dom/server';
import { App } from './App';

export { routeMetadata } from './App';

export function renderRoute(path: string) {
  return renderToString(<App initialPath={path} />);
}
