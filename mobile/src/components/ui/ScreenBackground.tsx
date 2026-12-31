import type { ReactNode } from 'react'
import { ImageBackground, StyleSheet } from 'react-native'
import background from '../../../assets/background.webp'
import { colors } from '@/theme'

export function ScreenBackground({ children }: { children: ReactNode }) {
    return (
        <ImageBackground source={background} resizeMode="cover" style={styles.background}>
            {children}
        </ImageBackground>
    )
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: colors.background,
    },
})
