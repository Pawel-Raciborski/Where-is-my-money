import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Switch } from './ui/switch';
import { toast } from 'sonner@2.0.3';
import type { Participant, Expense } from '../App';

interface AddExpenseDialogProps {
  open: boolean;
  onClose: () => void;
  participants: Participant[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'date' | 'addedBy'>) => void;
}

export function AddExpenseDialog({ 
  open, 
  onClose, 
  participants, 
  onAddExpense 
}: AddExpenseDialogProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [customSplit, setCustomSplit] = useState(false);
  const [participantShares, setParticipantShares] = useState<{ [id: string]: string }>({});

  // Calculate equal split when amount or participants change
  useEffect(() => {
    if (!customSplit && amount && selectedParticipants.length > 0) {
      const amountNum = parseFloat(amount);
      if (!isNaN(amountNum)) {
        const perPerson = amountNum / selectedParticipants.length;
        const newShares: { [id: string]: string } = {};
        selectedParticipants.forEach(id => {
          newShares[id] = perPerson.toFixed(2);
        });
        setParticipantShares(newShares);
      }
    }
  }, [amount, selectedParticipants, customSplit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Podaj nazwę wydatku');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('Podaj poprawną kwotę');
      return;
    }

    if (!paidBy) {
      toast.error('Wybierz osobę, która zapłaciła');
      return;
    }

    if (selectedParticipants.length === 0) {
      toast.error('Wybierz przynajmniej jednego uczestnika');
      return;
    }

    // Validate custom shares if enabled
    if (customSplit) {
      const shares: { [id: string]: number } = {};
      let totalShares = 0;

      for (const participantId of selectedParticipants) {
        const shareAmount = parseFloat(participantShares[participantId] || '0');
        if (isNaN(shareAmount) || shareAmount < 0) {
          toast.error('Wszystkie kwoty muszą być liczbami nieujemnymi');
          return;
        }
        shares[participantId] = shareAmount;
        totalShares += shareAmount;
      }

      // Check if total matches (with small tolerance for floating point)
      if (Math.abs(totalShares - amountNum) > 0.01) {
        toast.error(`Suma kwot (${totalShares.toFixed(2)} zł) musi być równa całkowitej kwocie (${amountNum.toFixed(2)} zł)`);
        return;
      }

      onAddExpense({
        name,
        amount: amountNum,
        paidBy,
        participants: selectedParticipants,
        participantShares: shares
      });
    } else {
      onAddExpense({
        name,
        amount: amountNum,
        paidBy,
        participants: selectedParticipants
      });
    }

    // Reset form
    setName('');
    setAmount('');
    setPaidBy('');
    setSelectedParticipants([]);
    setCustomSplit(false);
    setParticipantShares({});
  };

  const handleCancel = () => {
    setName('');
    setAmount('');
    setPaidBy('');
    setSelectedParticipants([]);
    setCustomSplit(false);
    setParticipantShares({});
    onClose();
  };

  const toggleParticipant = (participantId: string) => {
    setSelectedParticipants(prev => {
      const newSelected = prev.includes(participantId)
        ? prev.filter(id => id !== participantId)
        : [...prev, participantId];
      
      // Remove share if participant is deselected
      if (!newSelected.includes(participantId)) {
        const newShares = { ...participantShares };
        delete newShares[participantId];
        setParticipantShares(newShares);
      }
      
      return newSelected;
    });
  };

  const selectAll = () => {
    setSelectedParticipants(participants.map(p => p.id));
  };

  const handleShareChange = (participantId: string, value: string) => {
    setParticipantShares(prev => ({
      ...prev,
      [participantId]: value
    }));
  };

  const getTotalShares = () => {
    return selectedParticipants.reduce((sum, id) => {
      const share = parseFloat(participantShares[id] || '0');
      return sum + (isNaN(share) ? 0 : share);
    }, 0);
  };

  const amountNum = parseFloat(amount) || 0;
  const totalShares = getTotalShares();
  const sharesValid = customSplit && amountNum > 0 ? Math.abs(totalShares - amountNum) < 0.01 : true;

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Dodaj wydatek</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="expenseName">Nazwa wydatku</Label>
            <Input
              id="expenseName"
              placeholder="np. Zakupy spożywcze"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="amount">Kwota (zł)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-white"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="paidBy">Kto zapłacił?</Label>
            <Select value={paidBy} onValueChange={setPaidBy}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Wybierz osobę" />
              </SelectTrigger>
              <SelectContent>
                {participants.map((participant) => (
                  <SelectItem key={participant.id} value={participant.id}>
                    {participant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Uczestnicy wydatku</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={selectAll}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                Zaznacz wszystkich
              </Button>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto p-4 bg-gray-50 rounded-lg">
              {participants.map((participant) => (
                <div key={participant.id} className="flex items-center space-x-3">
                  <Checkbox
                    id={`participant-${participant.id}`}
                    checked={selectedParticipants.includes(participant.id)}
                    onCheckedChange={() => toggleParticipant(participant.id)}
                  />
                  <Label
                    htmlFor={`participant-${participant.id}`}
                    className="cursor-pointer flex-1"
                  >
                    {participant.name}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex-1">
                <Label htmlFor="customSplit" className="cursor-pointer">
                  Podział niestandardowy
                </Label>
                <p className="text-gray-600 mt-1">
                  Określ indywidualną kwotę dla każdego uczestnika
                </p>
              </div>
              <Switch
                id="customSplit"
                checked={customSplit}
                onCheckedChange={setCustomSplit}
              />
            </div>

            {customSplit && selectedParticipants.length > 0 && (
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <Label>Kwoty dla uczestników</Label>
                  <span className={`${sharesValid ? 'text-green-600' : 'text-red-600'}`}>
                    Suma: {totalShares.toFixed(2)} / {amountNum.toFixed(2)} zł
                  </span>
                </div>
                {selectedParticipants.map((participantId) => {
                  const participant = participants.find(p => p.id === participantId);
                  return (
                    <div key={participantId} className="flex items-center gap-3">
                      <Label className="flex-1">{participant?.name}</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={participantShares[participantId] || ''}
                          onChange={(e) => handleShareChange(participantId, e.target.value)}
                          className="w-24 bg-white"
                        />
                        <span className="text-gray-500">zł</span>
                      </div>
                    </div>
                  );
                })}
                {!sharesValid && amountNum > 0 && (
                  <p className="text-red-600 mt-2">
                    Suma kwot musi być równa całkowitej kwocie wydatku
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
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
              Zapisz wydatek
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
