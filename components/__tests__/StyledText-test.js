import * as React from 'react';
import renderer, { act } from 'react-test-renderer';

import { Text } from '../Themed';

it(`renders correctly`, async () => {
  let component;
  await act(async () => {
    component = renderer.create(<Text>Snapshot test!</Text>);
  });

  expect(component.toJSON()).toBeTruthy();
});
