import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';

interface AddParticipantDialogProps {
  open: boolean;
  onClose: () => void;
  onAddParticipant: (name: string) => void;
}

export function AddParticipantDialog({ 
  open, 
  onClose, 
  onAddParticipant 
}: AddParticipantDialogProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Podaj imię uczestnika');
      return;
    }

    onAddParticipant(name.trim());
    setName('');
  };

  const handleCancel = () => {
    setName('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Dodaj uczestnika</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="participantName">Imię uczestnika</Label>
            <Input
              id="participantName"
              placeholder="np. Tomek"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white"
              autoFocus
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
            >
              Anuluj
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
            >
              Dodaj
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
