import { render, screen } from '@testing-library/react-native';
import App from './App';

test('the top screen shows the app name and the tagline', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'kotonoha' })).toBeTruthy();
  expect(screen.getByText('覚えたいフレーズを、そらで言えるまで。')).toBeTruthy();
});
