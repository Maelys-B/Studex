import { CardEditor } from '@/components/profile/CardEditor'
import { useSession } from '@/context/SessionContext'

export default function CreateCardScreen() {
    const { unlockGame } = useSession()

    return <CardEditor onSaved={unlockGame} />
}
