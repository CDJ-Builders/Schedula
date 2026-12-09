import { useState } from 'react';
import { PublicLayout } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { TimePicker } from '../../components/ui/TimePicker';
import { Toast } from '../../components/ui/Toast';

export function UiKitPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dropdownVal, setDropdownVal] = useState('fall');
  const [timeVal, setTimeVal] = useState<string | null>('09:00');
  const [courseVal, setCourseVal] = useState('');
  const [courseErr, setCourseErr] = useState<string | null>(null);

  return (
    <PublicLayout>
      <h1>Schedula UI Kit</h1>
      <div style={{ display: 'grid', gap: '20px', maxWidth: '640px' }}>
        <Card surface="raised">
          <h2>Buttons</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button>Default</Button>
            <Button variant="primary">Primary</Button>
            <Button variant="success">Success</Button>
            <Button variant="danger">Danger</Button>
          </div>
        </Card>

        <Card>
          <h2>Form Controls</h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            <Input
              label="Course Name"
              maxLength={40}
              value={courseVal}
              error={courseErr}
              onValueChange={(val, err) => {
                setCourseVal(val);
                setCourseErr(err);
              }}
            />
            <Dropdown
              label="Term"
              value={dropdownVal}
              onValueChange={setDropdownVal}
              options={[
                { value: 'fall', label: 'Fall Semester' },
                { value: 'spring', label: 'Spring Semester' },
              ]}
            />
            <TimePicker label="Start Time" value={timeVal} onChange={setTimeVal} />
          </div>
        </Card>

        <Card>
          <h2>Feedback &amp; Dialog</h2>
          <div style={{ display: 'grid', gap: '12px' }}>
            <Toast kind="success" message="Schedule saved successfully." />
            <Button
              variant="primary"
              onClick={() => {
                setDialogOpen(true);
              }}
            >
              Open Dialog
            </Button>
          </div>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title="Sample Dialog"
            description="Accessible Radix modal dialog."
          >
            <Button
              size="sm"
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Close
            </Button>
          </Dialog>
        </Card>
      </div>
    </PublicLayout>
  );
}
