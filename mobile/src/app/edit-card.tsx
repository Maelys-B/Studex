import { useRouter } from 'expo-router'
import { CardEditor } from '@/components/profile/CardEditor'

export default function EditCardScreen() {
    const router = useRouter()

    return <CardEditor onSaved={() => router.back()} />
}
