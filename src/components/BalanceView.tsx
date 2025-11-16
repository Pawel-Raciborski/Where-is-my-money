import { ArrowLeft, TrendingUp, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { toast } from 'sonner@2.0.3';
import type { Group } from '../App';

interface BalanceViewProps {
  group: Group;
  onBack: () => void;
  onResetGroup: () => void;
}

export function BalanceView({ group, onBack, onResetGroup }: BalanceViewProps) {
  const calculateBalance = () => {
    const balances: { [key: string]: number } = {};
    
    // Initialize balances
    group.participants.forEach(p => {
      balances[p.id] = 0;
    });

    // Calculate who owes what
    group.expenses.forEach(expense => {
      expense.participants.forEach(participantId => {
        if (participantId !== expense.paidBy) {
          // Use custom share if available, otherwise split equally
          const participantShare = expense.participantShares 
            ? expense.participantShares[participantId] 
            : expense.amount / expense.participants.length;
          
          balances[participantId] -= participantShare;
          balances[expense.paidBy] += participantShare;
        }
      });
    });

    return balances;
  };

  const getSimplifiedDebts = () => {
    const balances = calculateBalance();
    const debts: Array<{ from: string; to: string; amount: number }> = [];
    const sortedBalances = Object.entries(balances)
      .map(([id, amount]) => ({
        id,
        name: group.participants.find(p => p.id === id)?.name || '',
        amount
      }))
      .sort((a, b) => a.amount - b.amount);

    let i = 0;
    let j = sortedBalances.length - 1;
    const tempBalances = sortedBalances.map(b => ({ ...b }));

    while (i < j) {
      const debtor = tempBalances[i];
      const creditor = tempBalances[j];

      if (Math.abs(debtor.amount) < 0.01) {
        i++;
        continue;
      }
      if (Math.abs(creditor.amount) < 0.01) {
        j--;
        continue;
      }

      const amount = Math.min(Math.abs(debtor.amount), creditor.amount);
      debts.push({
        from: debtor.name,
        to: creditor.name,
        amount: Math.round(amount * 100) / 100
      });

      tempBalances[i].amount += amount;
      tempBalances[j].amount -= amount;
    }

    return debts;
  };

  const getIndividualBalances = () => {
    const balances = calculateBalance();
    return Object.entries(balances).map(([id, amount]) => ({
      name: group.participants.find(p => p.id === id)?.name || '',
      amount: Math.round(amount * 100) / 100
    })).sort((a, b) => b.amount - a.amount);
  };

  const simplifiedDebts = getSimplifiedDebts();
  const individualBalances = getIndividualBalances();
  const totalExpenses = group.expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleReset = () => {
    onResetGroup();
    toast.success('Rozliczenie zostało zresetowane');
    onBack();
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            onClick={onBack}
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-gray-900">Podsumowanie rozliczeń</h1>
            <p className="text-gray-600">{group.name}</p>
          </div>
        </div>

        {/* Summary Card */}
        <Card className="p-6 bg-gradient-to-br from-green-50 to-blue-50 border-green-200 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-green-500 rounded-full">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600">Całkowite wydatki</p>
              <p className="text-gray-900">{totalExpenses.toFixed(2)} zł</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="p-3 bg-white rounded-lg">
              <p className="text-gray-600 mb-1">Liczba transakcji</p>
              <p className="text-gray-900">{group.expenses.length}</p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <p className="text-gray-600 mb-1">Do rozliczenia</p>
              <p className="text-gray-900">{simplifiedDebts.length}</p>
            </div>
          </div>
        </Card>

        {/* Simplified Debts */}
        {simplifiedDebts.length > 0 ? (
          <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
            <h2 className="text-gray-900 mb-4">Rozliczenia</h2>
            <div className="space-y-4">
              {simplifiedDebts.map((debt, index) => (
                <div
                  key={index}
                  className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-gray-900">
                        {debt.from}
                      </p>
                      <p className="text-gray-500 mt-1">
                        płaci → {debt.to}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600">{debt.amount.toFixed(2)} zł</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="p-12 bg-white/90 backdrop-blur shadow-lg text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-green-100 rounded-full">
                <TrendingUp className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-900 mb-2">Wszystko rozliczone!</h3>
            <p className="text-gray-600">
              Nie ma żadnych zaległych płatności
            </p>
          </Card>
        )}

        {/* Individual Balances */}
        <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
          <h2 className="text-gray-900 mb-4">Bilans uczestników</h2>
          <div className="space-y-3">
            {individualBalances.map((balance, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 rounded-lg flex items-center justify-between"
              >
                <span className="text-gray-700">{balance.name}</span>
                <span
                  className={
                    balance.amount > 0.01
                      ? 'text-green-600'
                      : balance.amount < -0.01
                      ? 'text-red-600'
                      : 'text-gray-600'
                  }
                >
                  {balance.amount > 0 && '+'}
                  {balance.amount.toFixed(2)} zł
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-blue-800">
              Wartości dodatnie oznaczają, że osoba powinna otrzymać zwrot. Wartości ujemne oznaczają, że osoba ma do zwrócenia.
            </p>
          </div>
        </Card>

        {/* Reset Button */}
        <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="w-full"
              >
                Resetuj rozliczenie
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-white">
              <AlertDialogHeader>
                <AlertDialogTitle>Czy na pewno?</AlertDialogTitle>
                <AlertDialogDescription>
                  Ta akcja usunie wszystkie wydatki z grupy. Uczestnicy pozostaną, ale historia transakcji zostanie wyczyszczona.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Anuluj</AlertDialogCancel>
                <AlertDialogAction onClick={handleReset} className="bg-red-600 hover:bg-red-700">
                  Resetuj
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Card>
      </div>
    </div>
  );
}
