import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './app/App';

export function renderLanding(): string {
  return renderToString(
    <StaticRouter location="/">
      <App />
    </StaticRouter>,
  );
}
