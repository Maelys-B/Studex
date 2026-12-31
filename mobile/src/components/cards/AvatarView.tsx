import { Image, StyleSheet, View } from 'react-native'
import { getAvatarImage } from '@/services/cardImages'
import type { Avatar } from '@/types'

const POSES = ['standing', 'coffee', 'computer']

export function AvatarView({ avatar, blurRadius }: { avatar: Avatar, blurRadius?: number }) {
    const pose = POSES[avatar.pose]
    const body = getAvatarImage(`body_${pose}`)
    const layers = [
        `outfit_${pose}_${avatar.outfit}`,
        `hair_${avatar.hair}`,
        `mouth_${avatar.mouth}`,
        `eyes_${avatar.eyes}`,
        `prop_${pose}`,
    ]

    return (
        <View style={styles.avatar}>
            <View style={[styles.layer, styles.skin]}>
                <Image source={body} style={styles.layer} resizeMode="contain" blurRadius={blurRadius} />
                <Image source={body} style={[styles.layer, styles.tint]} tintColor={avatar.skin} resizeMode="contain" blurRadius={blurRadius} />
            </View>
            {layers.map(name => {
                const source = getAvatarImage(name)
                return source && <Image key={name} source={source} style={styles.layer} resizeMode="contain" blurRadius={blurRadius} />
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    avatar: {
        width: '100%',
        aspectRatio: 1,
    },
    layer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
    },
    skin: {
        isolation: 'isolate',
    },
    tint: {
        mixBlendMode: 'multiply',
    },
})
