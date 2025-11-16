import { ArrowLeft, Receipt, Calendar, User } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import type { Group } from '../App';

interface HistoryViewProps {
  group: Group;
  onBack: () => void;
}

export function HistoryView({ group, onBack }: HistoryViewProps) {
  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes === 0 ? 'Przed chwilą' : `${minutes} min temu`;
      }
      return `${hours} godz. temu`;
    } else if (days === 1) {
      return 'Wczoraj';
    } else if (days < 7) {
      return `${days} dni temu`;
    }
    
    return date.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const sortedExpenses = [...group.expenses].sort((a, b) => 
    b.date.getTime() - a.date.getTime()
  );

  const totalAmount = group.expenses.reduce((sum, exp) => sum + exp.amount, 0);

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
            <h1 className="text-gray-900">Historia wydatków</h1>
            <p className="text-gray-600">{group.name}</p>
          </div>
        </div>

        {/* Summary */}
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500 rounded-full">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600">Łączna suma wydatków</p>
              <p className="text-gray-900">{totalAmount.toFixed(2)} zł</p>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600">Liczba transakcji</p>
              <p className="text-gray-900">{group.expenses.length}</p>
            </div>
            <div>
              <p className="text-gray-600">Średnia wartość</p>
              <p className="text-gray-900">
                {group.expenses.length > 0 
                  ? (totalAmount / group.expenses.length).toFixed(2)
                  : '0.00'} zł
              </p>
            </div>
          </div>
        </Card>

        {/* Expenses List */}
        {sortedExpenses.length === 0 ? (
          <Card className="p-12 bg-white/90 backdrop-blur shadow-lg text-center">
            <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-gray-900 mb-2">Brak historii</h3>
            <p className="text-gray-600">
              Nie ma jeszcze żadnych wydatków w tej grupie
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedExpenses.map((expense) => {
              const payer = group.participants.find(p => p.id === expense.paidBy);
              const perPersonAmount = expense.amount / expense.participants.length;
              const hasCustomShares = expense.participantShares && Object.keys(expense.participantShares).length > 0;

              return (
                <Card key={expense.id} className="p-6 bg-white/90 backdrop-blur shadow-lg hover:shadow-xl transition-shadow">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-gray-900 mb-1">{expense.name}</h3>
                        <div className="flex items-center gap-2 text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(expense.date)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900">{expense.amount.toFixed(2)} zł</p>
                        {!hasCustomShares && (
                          <p className="text-gray-500">{perPersonAmount.toFixed(2)} zł/os.</p>
                        )}
                        {hasCustomShares && (
                          <p className="text-blue-600">Podział niestandardowy</p>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Details */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Zapłacił:</span>
                        <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                          {payer?.name}
                        </Badge>
                      </div>

                      <div>
                        <p className="text-gray-600 mb-2">Uczestnicy ({expense.participants.length}):</p>
                        <div className="flex flex-wrap gap-2">
                          {expense.participants.map(pId => {
                            const participant = group.participants.find(p => p.id === pId);
                            const share = hasCustomShares ? expense.participantShares![pId] : perPersonAmount;
                            return (
                              <Badge
                                key={pId}
                                variant="outline"
                                className="bg-white"
                              >
                                {participant?.name}
                                {hasCustomShares && ` (${share.toFixed(2)} zł)`}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-gray-500">
                          Dodane przez: {expense.addedBy}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
