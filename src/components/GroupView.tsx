import { useState } from 'react';
import { Share2, Plus, Users, Receipt, TrendingUp, Copy, Check, UserPlus, Crown } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { AddExpenseDialog } from './AddExpenseDialog';
import { AddParticipantDialog } from './AddParticipantDialog';
import { toast } from 'sonner@2.0.3';
import type { Group, Expense } from '../App';

interface GroupViewProps {
  group: Group;
  onAddParticipant: (name: string) => void;
  onAddExpense: (expense: Omit<Expense, 'id' | 'date' | 'addedBy'>) => void;
  onViewBalance: () => void;
  onViewHistory: () => void;
}

export function GroupView({ 
  group, 
  onAddParticipant, 
  onAddExpense, 
  onViewBalance,
  onViewHistory 
}: GroupViewProps) {
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(group.link);
      setCopied(true);
      toast.success('Link skopiowany!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Nie udało się skopiować linku');
    }
  };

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

  const balances = calculateBalance();

  const getSimplifiedDebts = () => {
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

  const simplifiedDebts = getSimplifiedDebts();
  const totalExpenses = group.expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-gray-900 mb-2">{group.name}</h1>
              <p className="text-gray-600">
                {group.participants.length} {group.participants.length === 1 ? 'uczestnik' : 'uczestników'} · {group.expenses.length} {group.expenses.length === 1 ? 'wydatek' : 'wydatków'}
              </p>
            </div>
            <Button
              onClick={handleCopyLink}
              variant="outline"
              size="sm"
              className={copied ? 'bg-green-50 border-green-300' : ''}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-green-600" />
                  Skopiowano
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 mr-2" />
                  Udostępnij
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-4 bg-green-50 rounded-xl">
              <p className="text-gray-600 mb-1">Suma wydatków</p>
              <p className="text-gray-900">{totalExpenses.toFixed(2)} zł</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl">
              <p className="text-gray-600 mb-1">Do rozliczenia</p>
              <p className="text-gray-900">{simplifiedDebts.length} {simplifiedDebts.length === 1 ? 'transakcja' : 'transakcji'}</p>
            </div>
          </div>
        </Card>

        {/* Participants */}
        <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-gray-600" />
              <h2 className="text-gray-900">Uczestnicy</h2>
            </div>
            <Button
              onClick={() => setShowAddParticipant(true)}
              variant="outline"
              size="sm"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Dodaj
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {group.participants.map((participant) => {
              const isCreator = participant.id === group.creatorId;
              return (
                <Badge
                  key={participant.id}
                  variant="secondary"
                  className={
                    isCreator
                      ? "px-4 py-2 bg-gradient-to-r from-green-100 to-blue-100 text-green-800 border-green-300 shadow-sm"
                      : "px-4 py-2 bg-purple-50 text-purple-700 border-purple-200"
                  }
                >
                  {isCreator && (
                    <Crown className="w-4 h-4 inline-block mr-1 text-yellow-600" />
                  )}
                  {participant.name}
                </Badge>
              );
            })}
          </div>
        </Card>

        {/* Quick Balance */}
        {simplifiedDebts.length > 0 && (
          <Card className="p-6 bg-gradient-to-br from-green-50 to-blue-50 border-green-200 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h2 className="text-gray-900">Bilans</h2>
              </div>
              <Button
                onClick={onViewBalance}
                variant="ghost"
                size="sm"
                className="text-green-700 hover:text-green-800 hover:bg-green-100"
              >
                Zobacz pełny
              </Button>
            </div>
            <div className="space-y-3">
              {simplifiedDebts.slice(0, 3).map((debt, index) => (
                <div
                  key={index}
                  className="p-3 bg-white rounded-lg flex items-center justify-between"
                >
                  <span className="text-gray-700">
                    <span>{debt.from}</span>
                    <span className="text-gray-400 mx-2">→</span>
                    <span>{debt.to}</span>
                  </span>
                  <span className="text-green-600">{debt.amount.toFixed(2)} zł</span>
                </div>
              ))}
              {simplifiedDebts.length > 3 && (
                <p className="text-center text-gray-500">
                  +{simplifiedDebts.length - 3} więcej
                </p>
              )}
            </div>
          </Card>
        )}

        {/* Expenses */}
        <Card className="p-6 bg-white/90 backdrop-blur shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-gray-600" />
              <h2 className="text-gray-900">Wydatki</h2>
            </div>
            <Button
              onClick={onViewHistory}
              variant="ghost"
              size="sm"
              className="text-blue-700 hover:text-blue-800 hover:bg-blue-50"
            >
              Historia
            </Button>
          </div>

          {group.expenses.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Brak wydatków</p>
              <p className="text-gray-400">Dodaj pierwszy wydatek, aby rozpocząć</p>
            </div>
          ) : (
            <div className="space-y-3">
              {group.expenses.slice(-5).reverse().map((expense) => {
                const payer = group.participants.find(p => p.id === expense.paidBy);
                return (
                  <div
                    key={expense.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-gray-900">{expense.name}</p>
                        <p className="text-gray-500">Zapłacił: {payer?.name}</p>
                      </div>
                      <p className="text-gray-900">{expense.amount.toFixed(2)} zł</p>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {expense.participants.map(pId => {
                        const participant = group.participants.find(p => p.id === pId);
                        return (
                          <Badge
                            key={pId}
                            variant="outline"
                            className="text-xs bg-white"
                          >
                            {participant?.name}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {group.expenses.length > 5 && (
                <p className="text-center text-gray-500">
                  Wyświetlono 5 z {group.expenses.length} wydatków
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={() => setShowAddExpense(true)}
          size="lg"
          className="rounded-full w-16 h-16 shadow-2xl bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Dialogs */}
      <AddExpenseDialog
        open={showAddExpense}
        onClose={() => setShowAddExpense(false)}
        participants={group.participants}
        onAddExpense={(expense) => {
          onAddExpense(expense);
          setShowAddExpense(false);
          toast.success('Wydatek dodany!');
        }}
      />

      <AddParticipantDialog
        open={showAddParticipant}
        onClose={() => setShowAddParticipant(false)}
        onAddParticipant={(name) => {
          onAddParticipant(name);
          setShowAddParticipant(false);
          toast.success(`${name} został dodany do grupy!`);
        }}
      />
    </div>
  );
}
