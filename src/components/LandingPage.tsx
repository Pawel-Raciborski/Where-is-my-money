import { useState } from 'react';
import { Wallet, Users, TrendingUp, ArrowRight, Link2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';

interface LandingPageProps {
  onCreateGroup: () => void;
  onJoinGroup?: (link: string) => void;
}

export function LandingPage({ onCreateGroup, onJoinGroup }: LandingPageProps) {
  const [groupLink, setGroupLink] = useState('');

  const handleJoinGroup = () => {
    if (!groupLink.trim()) {
      toast.error('Wklej link do grupy');
      return;
    }

    // Basic validation for group link format
    if (!groupLink.includes('whereismymoney.app/g/') && !groupLink.includes('/g/')) {
      toast.error('Nieprawidłowy format linku');
      return;
    }

    if (onJoinGroup) {
      onJoinGroup(groupLink);
    } else {
      toast.success('Przechodzenie do grupy...');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-12">
        {/* Logo and Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-green-400 to-blue-500 p-6 rounded-3xl shadow-lg">
              <Wallet className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-gray-900">
            Where is my money?
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Proste rozliczenia grupowe bez logowania. Utwórz grupę, udostępnij link i zacznij dzielić wydatki.
          </p>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <Button 
            onClick={onCreateGroup}
            size="lg"
            className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all"
          >
            Utwórz grupę
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>

        {/* Join Existing Group */}
        <div className="flex items-center gap-4 max-w-md mx-auto">
          <Separator className="flex-1" />
          <span className="text-gray-400">lub</span>
          <Separator className="flex-1" />
        </div>

        <Card className="max-w-md mx-auto p-6 bg-white/80 backdrop-blur border-gray-200 shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-gray-600" />
              <h3 className="text-gray-900">Dołącz do istniejącej grupy</h3>
            </div>
            <p className="text-gray-600">
              Wklej link otrzymany od organizatora grupy
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="https://whereismymoney.app/g/..."
                value={groupLink}
                onChange={(e) => setGroupLink(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoinGroup()}
                className="bg-white border-gray-300 flex-1"
              />
              <Button
                onClick={handleJoinGroup}
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                Przejdź
              </Button>
            </div>
          </div>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          <Card className="p-6 bg-white/80 backdrop-blur border-green-100 hover:shadow-lg transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-green-100 rounded-2xl">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-gray-900">Bez rejestracji</h3>
              <p className="text-gray-600">
                Dostęp przez link. Żadnych haseł ani logowania.
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur border-blue-100 hover:shadow-lg transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-blue-100 rounded-2xl">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-gray-900">Automatyczne wyliczenia</h3>
              <p className="text-gray-600">
                System sam obliczy, kto komu ile jest winien.
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-white/80 backdrop-blur border-purple-100 hover:shadow-lg transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-purple-100 rounded-2xl">
                <Wallet className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-gray-900">Proste rozliczenia</h3>
              <p className="text-gray-600">
                Dodawaj wydatki i śledź bilans w czasie rzeczywistym.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
