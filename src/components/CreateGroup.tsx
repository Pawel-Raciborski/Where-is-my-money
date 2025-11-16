import { useState } from 'react';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';

interface CreateGroupProps {
  onBack: () => void;
  onCreateGroup: (groupName: string, userName: string) => void;
}

export function CreateGroup({ onBack, onCreateGroup }: CreateGroupProps) {
  const [groupName, setGroupName] = useState('');
  const [userName, setUserName] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !userName.trim()) {
      toast.error('Wypełnij wszystkie pola');
      return;
    }

    const link = `https://whereismymoney.app/g/${Math.random().toString(36).substring(7)}`;
    setGeneratedLink(link);
    setShowLink(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      toast.success('Link skopiowany do schowka!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Nie udało się skopiować linku');
    }
  };

  const handleContinue = () => {
    onCreateGroup(groupName, userName);
  };

  if (showLink) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur shadow-xl space-y-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-4 bg-green-100 rounded-full">
                <Check className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-gray-900">Grupa utworzona!</h2>
            <p className="text-gray-600">
              Udostępnij ten link swoim znajomym, aby mogli dołączyć do grupy.
            </p>
          </div>

          <div className="space-y-3">
            <Label>Link do grupy</Label>
            <div className="flex gap-2">
              <Input 
                value={generatedLink}
                readOnly
                className="bg-gray-50 border-gray-200"
              />
              <Button
                onClick={handleCopyLink}
                variant="outline"
                size="icon"
                className={copied ? 'bg-green-50 border-green-300' : ''}
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          <Button
            onClick={handleContinue}
            className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
          >
            Przejdź do grupy
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur shadow-xl">
        <Button
          onClick={onBack}
          variant="ghost"
          size="sm"
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Powrót
        </Button>

        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-gray-900">Utwórz nową grupę</h2>
            <p className="text-gray-600">
              Podaj nazwę grupy i swoje imię
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="groupName">Nazwa grupy</Label>
              <Input
                id="groupName"
                placeholder="np. Wakacje w górach"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="bg-white border-gray-200"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="userName">Twoje imię</Label>
              <Input
                id="userName"
                placeholder="np. Anna"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="bg-white border-gray-200"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
            >
              Utwórz grupę
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
