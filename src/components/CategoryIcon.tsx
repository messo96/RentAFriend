import {
  Clapperboard,
  Utensils,
  Coffee,
  Landmark,
  Trees,
  Music,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ActivityCategory } from '../types';

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: ActivityCategory;
  className?: string;
}) {
  switch (category) {
    case 'cinema':
      return <Clapperboard className={className} />;
    case 'ristorante':
      return <Utensils className={className} />;
    case 'caffe':
      return <Coffee className={className} />;
    case 'musei':
      return <Landmark className={className} />;
    case 'passeggiata':
      return <Trees className={className} />;
    case 'concerti':
      return <Music className={className} />;
    case 'eventi':
      return <Sparkles className={className} />;
    case 'sport':
      return <Trophy className={className} />;
  }
}
