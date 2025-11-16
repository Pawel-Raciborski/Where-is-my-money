import { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { CreateGroup } from './components/CreateGroup';
import { GroupView } from './components/GroupView';
import { BalanceView } from './components/BalanceView';
import { HistoryView } from './components/HistoryView';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

export type Participant = {
  id: string;
  name: string;
};

export type Expense = {
  id: string;
  name: string;
  amount: number;
  paidBy: string;
  participants: string[];
  participantShares?: { [participantId: string]: number }; // Custom amounts per participant
  addedBy: string;
  date: Date;
};

export type Group = {
  id: string;
  name: string;
  participants: Participant[];
  expenses: Expense[];
  link: string;
  creatorId: string;
};

type View = 'landing' | 'create-group' | 'group' | 'balance' | 'history';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);

  const handleCreateGroup = (groupName: string, userName: string) => {
    const newGroup: Group = {
      id: Math.random().toString(36).substring(7),
      name: groupName,
      participants: [{ id: '1', name: userName }],
      expenses: [],
      link: `https://whereismymoney.app/g/${Math.random().toString(36).substring(7)}`,
      creatorId: '1'
    };
    setCurrentGroup(newGroup);
    setCurrentView('group');
  };

  const handleAddParticipant = (name: string) => {
    if (!currentGroup) return;
    const newParticipant: Participant = {
      id: (currentGroup.participants.length + 1).toString(),
      name
    };
    setCurrentGroup({
      ...currentGroup,
      participants: [...currentGroup.participants, newParticipant]
    });
  };

  const handleAddExpense = (expense: Omit<Expense, 'id' | 'date' | 'addedBy'>) => {
    if (!currentGroup) return;
    const newExpense: Expense = {
      ...expense,
      id: Math.random().toString(36).substring(7),
      date: new Date(),
      addedBy: currentGroup.participants[0].name
    };
    setCurrentGroup({
      ...currentGroup,
      expenses: [...currentGroup.expenses, newExpense]
    });
  };

  const handleResetGroup = () => {
    if (!currentGroup) return;
    setCurrentGroup({
      ...currentGroup,
      expenses: []
    });
  };

  const handleJoinGroup = (link: string) => {
    // In a real app, this would fetch the group data from a backend
    // For this demo, we'll create a mock group
    const groupId = link.split('/g/')[1] || 'demo';
    
    // Create a demo group with some sample data
    const demoGroup: Group = {
      id: groupId,
      name: 'Wakacje w górach',
      participants: [
        { id: '1', name: 'Anna' },
        { id: '2', name: 'Tomek' },
        { id: '3', name: 'Kasia' }
      ],
      expenses: [
        {
          id: '1',
          name: 'Zakupy spożywcze',
          amount: 250.50,
          paidBy: '1',
          participants: ['1', '2', '3'],
          addedBy: 'Anna',
          date: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 day ago
        },
        {
          id: '2',
          name: 'Benzyna',
          amount: 180.00,
          paidBy: '2',
          participants: ['1', '2', '3'],
          addedBy: 'Tomek',
          date: new Date(Date.now() - 1000 * 60 * 60 * 12) // 12 hours ago
        }
      ],
      link,
      creatorId: '1'
    };

    setCurrentGroup(demoGroup);
    setCurrentView('group');
    toast.success('Dołączono do grupy!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {currentView === 'landing' && (
        <LandingPage 
          onCreateGroup={() => setCurrentView('create-group')}
          onJoinGroup={handleJoinGroup}
        />
      )}
      
      {currentView === 'create-group' && (
        <CreateGroup 
          onBack={() => setCurrentView('landing')}
          onCreateGroup={handleCreateGroup}
        />
      )}
      
      {currentView === 'group' && currentGroup && (
        <GroupView
          group={currentGroup}
          onAddParticipant={handleAddParticipant}
          onAddExpense={handleAddExpense}
          onViewBalance={() => setCurrentView('balance')}
          onViewHistory={() => setCurrentView('history')}
        />
      )}
      
      {currentView === 'balance' && currentGroup && (
        <BalanceView
          group={currentGroup}
          onBack={() => setCurrentView('group')}
          onResetGroup={handleResetGroup}
        />
      )}
      
      {currentView === 'history' && currentGroup && (
        <HistoryView
          group={currentGroup}
          onBack={() => setCurrentView('group')}
        />
      )}
      
      <Toaster />
    </div>
  );
}
