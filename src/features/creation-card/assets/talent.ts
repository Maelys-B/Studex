import type { Talent } from '@shared/talent'
import striker from './talents/striker.webp'
import guardian from './talents/guardian.webp'
import energizer from './talents/energizer.webp'

export const TALENTS: { id: Talent, label: string, description: string, icon: string }[] = [
    { id: 'striker', label: 'Attaquant', description: '+10 dégâts sur toutes les attaques de ton équipe', icon: striker },
    { id: 'guardian', label: 'Gardien', description: '+15 de bouclier sur toutes les défenses de ton équipe', icon: guardian },
    { id: 'energizer', label: 'Énergique', description: '+1 énergie au début du combat', icon: energizer },
]
