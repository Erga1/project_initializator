import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Button } from '../src/shared/components/Button';
import { Screen } from '../src/shared/components/Screen';

describe('shared UI primitives', () => {
  it('renders a screen with its title, subtitle, and children', () => {
    render(
      <Screen title="Dashboard" subtitle="Overview" scroll>
        <Text>Child content</Text>
      </Screen>,
    );

    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Overview')).toBeTruthy();
    expect(screen.getByText('Child content')).toBeTruthy();
  });

  it('calls onPress when the button is enabled', () => {
    const onPress = jest.fn();
    render(<Button label="Continue" onPress={onPress} />);

    fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders secondary and disabled buttons', () => {
    render(<Button label="Sign out" variant="secondary" disabled />);

    const button = screen.getByRole('button', { name: 'Sign out' });
    expect(button).toBeTruthy();
    expect(button.props.accessibilityState).toEqual({ disabled: true });
  });
});
