import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Card } from './Card';
import { Dialog } from './Dialog';
import { Dropdown } from './Dropdown';
import { Input } from './Input';
import { TimePicker } from './TimePicker';
import { Toast } from './Toast';

describe('UI primitives', () => {
  it('Button renders with accessible name and fires onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Card renders children', () => {
    render(<Card surface="raised">Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('Input enforces maxLength and exposes aria-invalid on error', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Input
        label="Course"
        maxLength={5}
        error="Too long"
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByLabelText('Course');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await user.type(input, 'CS321');
    expect(onValueChange).toHaveBeenLastCalledWith('CS321', null);
  });

  it('Toast renders role=alert for error and dismisses', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Toast kind="error" message="Failed to save" onDismiss={onDismiss} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to save');
    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('Dialog opens, traps content, and closes on Escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange} title="Edit Block" description="Update details">
        <button type="button">Confirm</button>
      </Dialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Edit Block' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('Dropdown renders trigger with label', () => {
    render(
      <Dropdown
        label="Schedule"
        value="s1"
        onValueChange={() => undefined}
        options={[
          { value: 's1', label: 'Fall 2026' },
          { value: 's2', label: 'Spring 2027' },
        ]}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Schedule' })).toHaveTextContent('Fall 2026');
  });

  it('TimePicker steps hour/minute via keyboard and commits wire value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="Start time" value="09:00" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /start time/i }));
    const hourSpin = screen.getByRole('spinbutton', { name: 'Hour' });
    hourSpin.focus();
    await user.keyboard('{ArrowUp}');
    await user.click(screen.getByRole('radio', { name: 'PM' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onChange).toHaveBeenCalledWith('22:00');
  });
});
